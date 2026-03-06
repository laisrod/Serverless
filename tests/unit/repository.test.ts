import { DynamoDBDocumentClient, QueryCommand } from '@aws-sdk/lib-dynamodb';

import { ExpenseRepository } from '../../src/repositories/expenseRepository';

const createMockDdb = (): DynamoDBDocumentClient => ({
  send: jest.fn()
}) as unknown as DynamoDBDocumentClient;

describe('ExpenseRepository', () => {
  it('queries category using GSI', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send.mockResolvedValue({ Items: [] });

    const repo = new ExpenseRepository(ddb, 'tbl');

    await repo.list('u1', { category: 'Food', limit: 5 });

    const command = send.mock.calls[0][0] as QueryCommand;
    expect(command.input.IndexName).toBe('GSI1');
    expect(command.input.ExpressionAttributeValues?.[':gsi1pk']).toBe('u1#food');
  });

  it('returns encoded nextToken on list', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send.mockResolvedValue({
      Items: [],
      LastEvaluatedKey: { userId: 'u1', id: 'x1' }
    });

    const repo = new ExpenseRepository(ddb, 'tbl');
    const result = await repo.list('u1', { limit: 10 });

    expect(result.nextToken).toBeDefined();
  });
});
