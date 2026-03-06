import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand
} from '@aws-sdk/lib-dynamodb';

import { NotFoundError, ValidationError } from '../../src/lib/errors';
import { ExpenseRepository } from '../../src/repositories/expenseRepository';

const createMockDdb = (): DynamoDBDocumentClient => ({
  send: jest.fn()
}) as unknown as DynamoDBDocumentClient;

describe('ExpenseRepository more paths', () => {
  it('creates expense with put command', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send.mockResolvedValue({});

    const repo = new ExpenseRepository(ddb, 'tbl');
    const item = await repo.create('u1', {
      description: 'Taxi',
      amount: 20,
      date: '2026-03-06T12:00:00.000Z',
      category: 'Transport'
    });

    const cmd = send.mock.calls[0][0] as PutCommand;
    expect(cmd.input.TableName).toBe('tbl');
    expect(item.userId).toBe('u1');
  });

  it('throws not found when item does not exist', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send.mockResolvedValue({});

    const repo = new ExpenseRepository(ddb, 'tbl');

    await expect(repo.getById('u1', 'i1')).rejects.toThrow(NotFoundError);
    const cmd = send.mock.calls[0][0] as GetCommand;
    expect(cmd.input.Key).toEqual({ userId: 'u1', id: 'i1' });
  });

  it('updates receipt url', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send.mockResolvedValue({ Attributes: { id: 'i1', receiptUrl: 'https://x' } });

    const repo = new ExpenseRepository(ddb, 'tbl');
    const out = await repo.updateReceiptUrl('u1', 'i1', 'https://x');

    const cmd = send.mock.calls[0][0] as UpdateCommand;
    expect(cmd.input.TableName).toBe('tbl');
    expect(out.receiptUrl).toBe('https://x');
  });

  it('deletes item with condition expression', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send.mockResolvedValue({});

    const repo = new ExpenseRepository(ddb, 'tbl');
    await repo.delete('u1', 'i1');

    const cmd = send.mock.calls[0][0] as DeleteCommand;
    expect(cmd.input.Key).toEqual({ userId: 'u1', id: 'i1' });
  });

  it('throws validation error for invalid next token', async () => {
    const ddb = createMockDdb();
    const repo = new ExpenseRepository(ddb, 'tbl');

    await expect(repo.list('u1', { nextToken: 'not-base64' })).rejects.toThrow(ValidationError);
  });

  it('queries category and date with GSI', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send.mockResolvedValue({ Items: [] });

    const repo = new ExpenseRepository(ddb, 'tbl');
    await repo.list('u1', { category: 'Food', date: '2026-03', limit: 3 });

    const cmd = send.mock.calls[0][0] as QueryCommand;
    expect(cmd.input.KeyConditionExpression).toContain('begins_with');
  });

  it('updates existing expense merging fields', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send
      .mockResolvedValueOnce({
        Item: {
          userId: 'u1',
          id: 'i1',
          description: 'Old',
          amount: 10,
          date: '2026-03-06T10:00:00.000Z',
          category: 'Food',
          createdAt: '2026-03-06T10:00:00.000Z',
          updatedAt: '2026-03-06T10:00:00.000Z',
          gsi1pk: 'u1#food',
          gsi1sk: '2026-03-06T10:00:00.000Z'
        }
      })
      .mockResolvedValueOnce({});

    const repo = new ExpenseRepository(ddb, 'tbl');
    const out = await repo.update('u1', 'i1', { category: 'Transport' });

    expect(out.gsi1pk).toBe('u1#transport');
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('updates existing expense without rebuilding GSI when category/date not provided', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send
      .mockResolvedValueOnce({
        Item: {
          userId: 'u1',
          id: 'i1',
          description: 'Old',
          amount: 10,
          date: '2026-03-06T10:00:00.000Z',
          category: 'Food',
          createdAt: '2026-03-06T10:00:00.000Z',
          updatedAt: '2026-03-06T10:00:00.000Z',
          gsi1pk: 'u1#food',
          gsi1sk: '2026-03-06T10:00:00.000Z'
        }
      })
      .mockResolvedValueOnce({});

    const repo = new ExpenseRepository(ddb, 'tbl');
    const out = await repo.update('u1', 'i1', { description: 'New' });

    expect(out.gsi1pk).toBe('u1#food');
    expect(out.description).toBe('New');
  });

  it('throws not found when receipt update has no attributes', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send.mockResolvedValue({});

    const repo = new ExpenseRepository(ddb, 'tbl');

    await expect(repo.updateReceiptUrl('u1', 'i1', 'https://x')).rejects.toThrow(NotFoundError);
  });

  it('lists by user with date filter without category', async () => {
    const ddb = createMockDdb();
    const send = ddb.send as jest.Mock;
    send.mockResolvedValue({ Items: [] });

    const repo = new ExpenseRepository(ddb, 'tbl');
    await repo.list('u1', { date: '2026-03', limit: 2 });

    const cmd = send.mock.calls[0][0] as QueryCommand;
    expect(cmd.input.FilterExpression).toContain('begins_with');
  });
});
