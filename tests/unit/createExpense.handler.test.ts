import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

import { handler } from '../../src/handlers/createExpense';

jest.mock('../../src/lib/auth', () => ({
  authenticateRequest: jest.fn().mockResolvedValue('user-1')
}));

jest.mock('../../src/lib/dependencies', () => ({
  expenseRepository: {
    create: jest.fn().mockResolvedValue({ id: 'exp-1', description: 'Lunch' })
  }
}));

describe('createExpense handler', () => {
  const invoke = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const result = await handler(event, {} as never, () => undefined);
    if (!result) {
      throw new Error('Handler returned void');
    }
    return result;
  };

  const baseEvent: APIGatewayProxyEvent = {
    body: JSON.stringify({
      description: 'Lunch',
      amount: 10,
      date: '2026-03-06T12:00:00.000Z',
      category: 'Food'
    }),
    headers: { Authorization: 'Bearer token' },
    multiValueHeaders: {},
    httpMethod: 'POST',
    isBase64Encoded: false,
    path: '/expenses',
    pathParameters: null,
    queryStringParameters: null,
    multiValueQueryStringParameters: null,
    stageVariables: null,
    requestContext: {} as APIGatewayProxyEvent['requestContext'],
    resource: '/expenses'
  };

  it('creates an expense and returns 201', async () => {
    const result = await invoke(baseEvent);

    expect(result.statusCode).toBe(201);
  });

  it('returns 400 for invalid payload', async () => {
    const result = await invoke(
      {
        ...baseEvent,
        body: JSON.stringify({ description: 'x' })
      } as APIGatewayProxyEvent
    );

    expect(result.statusCode).toBe(400);
  });
});
