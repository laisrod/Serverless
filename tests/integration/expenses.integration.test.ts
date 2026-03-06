import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

import { handler as createHandler } from '../../src/handlers/createExpense';
import { handler as listHandler } from '../../src/handlers/listExpenses';

jest.mock('../../src/lib/auth', () => ({
  authenticateRequest: jest.fn().mockResolvedValue('integration-user')
}));

jest.mock('../../src/lib/dependencies', () => ({
  expenseRepository: {
    create: jest
      .fn()
      .mockImplementation(async (_userId: string, payload: { description: string }) => ({
        id: 'exp-1',
        userId: 'integration-user',
        ...payload
      })),
    list: jest.fn().mockResolvedValue({ items: [{ id: 'exp-1' }], nextToken: undefined })
  }
}));

describe('expenses flow integration', () => {
  const invoke = async (
    fn: typeof createHandler,
    event: APIGatewayProxyEvent
  ): Promise<APIGatewayProxyResult> => {
    const result = await fn(event, {} as never, () => undefined);
    if (!result) {
      throw new Error('Handler returned void');
    }
    return result;
  };

  it('creates and lists expenses for same user', async () => {
    const createEvent = {
      body: JSON.stringify({
        description: 'Book',
        amount: 30,
        date: '2026-03-06T12:00:00.000Z',
        category: 'Education'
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
    } as APIGatewayProxyEvent;

    const listEvent = {
      ...createEvent,
      body: null,
      httpMethod: 'GET',
      path: '/expenses',
      resource: '/expenses',
      queryStringParameters: { limit: '10' }
    } as APIGatewayProxyEvent;

    const createResult = await invoke(createHandler, createEvent);
    const listResult = await invoke(listHandler, listEvent);
    const deps = await import('../../src/lib/dependencies');
    const create = deps.expenseRepository.create as jest.Mock;
    const list = deps.expenseRepository.list as jest.Mock;

    expect(createResult.statusCode).toBe(201);
    expect(listResult.statusCode).toBe(200);
    expect(create).toHaveBeenCalledTimes(1);
    expect(list).toHaveBeenCalledTimes(1);
  });
});
