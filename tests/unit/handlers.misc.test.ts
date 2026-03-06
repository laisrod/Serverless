import { APIGatewayProxyEvent, APIGatewayProxyHandler, APIGatewayProxyResult } from 'aws-lambda';

import { handler as healthHandler } from '../../src/handlers/health';
import { handler as listHandler } from '../../src/handlers/listExpenses';
import { handler as getHandler } from '../../src/handlers/getExpense';
import { handler as updateHandler } from '../../src/handlers/updateExpense';
import { handler as deleteHandler } from '../../src/handlers/deleteExpense';

jest.mock('../../src/lib/auth', () => ({
  authenticateRequest: jest.fn().mockResolvedValue('user-1')
}));

jest.mock('../../src/lib/dependencies', () => ({
  expenseRepository: {
    list: jest.fn().mockResolvedValue({ items: [], nextToken: undefined }),
    getById: jest.fn().mockResolvedValue({ id: 'exp-1' }),
    update: jest.fn().mockResolvedValue({ id: 'exp-1', description: 'Updated' }),
    delete: jest.fn().mockResolvedValue(undefined)
  }
}));

const baseEvent: APIGatewayProxyEvent = {
  body: null,
  headers: { Authorization: 'Bearer token' },
  multiValueHeaders: {},
  httpMethod: 'GET',
  isBase64Encoded: false,
  path: '/expenses',
  pathParameters: null,
  queryStringParameters: null,
  multiValueQueryStringParameters: null,
  stageVariables: null,
  requestContext: {} as APIGatewayProxyEvent['requestContext'],
  resource: '/expenses'
};

const invoke = async (
  fn: APIGatewayProxyHandler,
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const result = await fn(event, {} as never, () => undefined);
  return result as APIGatewayProxyResult;
};

describe('misc handlers', () => {
  it('health returns 200', async () => {
    const result = (await healthHandler(baseEvent, {} as never, () => undefined)) as {
      statusCode: number;
    };

    expect(result.statusCode).toBe(200);
  });

  it('list returns 200', async () => {
    const result = await invoke(listHandler, {
      ...baseEvent,
      queryStringParameters: { limit: '10' }
    });

    expect(result.statusCode).toBe(200);
  });

  it('get returns 200', async () => {
    const result = await invoke(getHandler, {
      ...baseEvent,
      path: '/expenses/exp-1',
      pathParameters: { id: 'exp-1' },
      resource: '/expenses/{id}'
    });

    expect(result.statusCode).toBe(200);
  });

  it('update returns 200', async () => {
    const result = await invoke(updateHandler, {
      ...baseEvent,
      httpMethod: 'PUT',
      body: JSON.stringify({ description: 'Updated' }),
      path: '/expenses/exp-1',
      pathParameters: { id: 'exp-1' },
      resource: '/expenses/{id}'
    });

    expect(result.statusCode).toBe(200);
  });

  it('delete returns 204', async () => {
    const result = await invoke(deleteHandler, {
      ...baseEvent,
      httpMethod: 'DELETE',
      path: '/expenses/exp-1',
      pathParameters: { id: 'exp-1' },
      resource: '/expenses/{id}'
    });

    expect(result.statusCode).toBe(204);
  });

  it('get returns 404 when id missing', async () => {
    const result = await invoke(getHandler, {
      ...baseEvent,
      pathParameters: null,
      resource: '/expenses/{id}'
    });

    expect(result.statusCode).toBe(404);
  });

  it('update returns 400 when id missing', async () => {
    const result = await invoke(updateHandler, {
      ...baseEvent,
      httpMethod: 'PUT',
      body: JSON.stringify({ description: 'Updated' }),
      pathParameters: null,
      resource: '/expenses/{id}'
    });

    expect(result.statusCode).toBe(400);
  });

  it('delete returns 400 when id missing', async () => {
    const result = await invoke(deleteHandler, {
      ...baseEvent,
      httpMethod: 'DELETE',
      pathParameters: null,
      resource: '/expenses/{id}'
    });

    expect(result.statusCode).toBe(400);
  });

  it('list returns 400 for invalid query params', async () => {
    const result = await invoke(listHandler, {
      ...baseEvent,
      queryStringParameters: { limit: '0' }
    });

    expect(result.statusCode).toBe(400);
  });

  it('list returns 500 when repository throws', async () => {
    const deps = await import('../../src/lib/dependencies');
    const list = deps.expenseRepository.list as jest.Mock;
    list.mockRejectedValueOnce(new Error('ddb down'));

    const result = await invoke(listHandler, {
      ...baseEvent,
      queryStringParameters: { limit: '10' }
    });

    expect(result.statusCode).toBe(500);
  });
});
