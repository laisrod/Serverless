import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

import { handler } from '../../src/handlers/uploadReceipt';

jest.mock('../../src/lib/auth', () => ({
  authenticateRequest: jest.fn().mockResolvedValue('user-1')
}));

jest.mock('../../src/lib/dependencies', () => ({
  expenseRepository: {
    getById: jest.fn().mockResolvedValue({ id: 'exp-1' }),
    updateReceiptUrl: jest.fn().mockResolvedValue({ id: 'exp-1', receiptUrl: 'https://x' })
  },
  receiptService: {
    generateUploadUrl: jest.fn().mockResolvedValue({
      uploadUrl: 'https://signed-url',
      fileUrl: 'https://bucket/file',
      expiresIn: 900,
      key: 'k'
    })
  }
}));

describe('uploadReceipt handler', () => {
  const invoke = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const result = await handler(event, {} as never, () => undefined);
    if (!result) {
      throw new Error('Handler returned void');
    }
    return result;
  };

  const baseEvent: APIGatewayProxyEvent = {
    body: JSON.stringify({ fileName: 'receipt.png', contentType: 'image/png' }),
    headers: { Authorization: 'Bearer token' },
    multiValueHeaders: {},
    httpMethod: 'POST',
    isBase64Encoded: false,
    path: '/expenses/exp-1/receipt',
    pathParameters: { id: 'exp-1' },
    queryStringParameters: null,
    multiValueQueryStringParameters: null,
    stageVariables: null,
    requestContext: {} as APIGatewayProxyEvent['requestContext'],
    resource: '/expenses/{id}/receipt'
  };

  it('returns presigned url and updates expense receiptUrl', async () => {
    const result = await invoke(baseEvent);
    const deps = await import('../../src/lib/dependencies');
    const generateUploadUrl = deps.receiptService.generateUploadUrl as jest.Mock;
    const updateReceiptUrl = deps.expenseRepository.updateReceiptUrl as jest.Mock;

    expect(result.statusCode).toBe(200);
    expect(generateUploadUrl).toHaveBeenCalledTimes(1);
    expect(updateReceiptUrl).toHaveBeenCalledTimes(1);
  });

  it('returns 400 when id is missing', async () => {
    const result = await invoke(
      {
        ...baseEvent,
        pathParameters: null
      } as APIGatewayProxyEvent
    );

    expect(result.statusCode).toBe(400);
  });

  it('returns 400 for invalid receipt payload', async () => {
    const result = await invoke({
      ...baseEvent,
      body: JSON.stringify({ fileName: '' })
    });

    expect(result.statusCode).toBe(400);
  });

  it('returns 500 when upload service fails', async () => {
    const deps = await import('../../src/lib/dependencies');
    const generateUploadUrl = deps.receiptService.generateUploadUrl as jest.Mock;
    generateUploadUrl.mockRejectedValueOnce(new Error('s3 unavailable'));

    const result = await invoke(baseEvent);
    expect(result.statusCode).toBe(500);
  });
});
