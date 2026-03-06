import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuid } from 'uuid';

import {
  CreateExpenseInput,
  Expense,
  ListExpensesQuery,
  PaginatedExpensesResponse,
  UpdateExpenseInput
} from '../models/expense';
import { NotFoundError, ValidationError } from '../lib/errors';
import { decodeNextToken, encodeNextToken } from '../lib/pagination';

export class ExpenseRepository {
  constructor(
    private readonly ddb: DynamoDBDocumentClient,
    private readonly tableName: string
  ) {}

  private buildGsiValues(userId: string, category: string, date: string): Pick<Expense, 'gsi1pk' | 'gsi1sk'> {
    return {
      gsi1pk: `${userId}#${category.toLowerCase()}`,
      gsi1sk: date
    };
  }

  public async create(userId: string, input: CreateExpenseInput): Promise<Expense> {
    const now = new Date().toISOString();
    const id = uuid();
    const gsi = this.buildGsiValues(userId, input.category, input.date);

    const item: Expense = {
      userId,
      id,
      ...input,
      createdAt: now,
      updatedAt: now,
      ...gsi
    };

    await this.ddb.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
        ConditionExpression: 'attribute_not_exists(#id)',
        ExpressionAttributeNames: {
          '#id': 'id'
        }
      })
    );

    return item;
  }

  public async list(userId: string, query: ListExpensesQuery): Promise<PaginatedExpensesResponse> {
    const limit = query.limit ?? 10;
    const exclusiveStartKey = decodeNextToken(query.nextToken);

    const dateFilter = query.date;

    if (query.nextToken && !exclusiveStartKey) {
      throw new ValidationError('Invalid nextToken value');
    }

    if (query.category) {
      const gsiPk = `${userId}#${query.category.toLowerCase()}`;
      const dateExpression = dateFilter ? ' AND begins_with(#gsi1sk, :date)' : '';

      const result = await this.ddb.send(
        new QueryCommand({
          TableName: this.tableName,
          IndexName: 'GSI1',
          KeyConditionExpression: `#gsi1pk = :gsi1pk${dateExpression}`,
          ExpressionAttributeNames: {
            '#gsi1pk': 'gsi1pk',
            '#gsi1sk': 'gsi1sk'
          },
          ExpressionAttributeValues: {
            ':gsi1pk': gsiPk,
            ...(dateFilter ? { ':date': dateFilter } : {})
          },
          Limit: limit,
          ExclusiveStartKey: exclusiveStartKey
        })
      );

      return {
        items: (result.Items as Expense[] | undefined) ?? [],
        nextToken: result.LastEvaluatedKey ? encodeNextToken(result.LastEvaluatedKey) : undefined
      };
    }

    const result = await this.ddb.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: '#userId = :userId',
        FilterExpression: dateFilter ? 'begins_with(#date, :date)' : undefined,
        ExpressionAttributeNames: {
          '#userId': 'userId',
          ...(dateFilter ? { '#date': 'date' } : {})
        },
        ExpressionAttributeValues: {
          ':userId': userId,
          ...(dateFilter ? { ':date': dateFilter } : {})
        },
        Limit: limit,
        ExclusiveStartKey: exclusiveStartKey
      })
    );

    return {
      items: (result.Items as Expense[] | undefined) ?? [],
      nextToken: result.LastEvaluatedKey ? encodeNextToken(result.LastEvaluatedKey) : undefined
    };
  }

  public async getById(userId: string, id: string): Promise<Expense> {
    const result = await this.ddb.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { userId, id }
      })
    );

    if (!result.Item) {
      throw new NotFoundError('Expense not found');
    }

    return result.Item as Expense;
  }

  public async update(userId: string, id: string, input: UpdateExpenseInput): Promise<Expense> {
    const current = await this.getById(userId, id);
    const merged = {
      ...current,
      ...input,
      updatedAt: new Date().toISOString()
    };

    if (input.category || input.date) {
      const gsi = this.buildGsiValues(userId, merged.category, merged.date);
      merged.gsi1pk = gsi.gsi1pk;
      merged.gsi1sk = gsi.gsi1sk;
    }

    await this.ddb.send(
      new PutCommand({
        TableName: this.tableName,
        Item: merged,
        ConditionExpression: 'attribute_exists(#id)',
        ExpressionAttributeNames: {
          '#id': 'id'
        }
      })
    );

    return merged;
  }

  public async updateReceiptUrl(userId: string, id: string, receiptUrl: string): Promise<Expense> {
    const result = await this.ddb.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { userId, id },
        UpdateExpression: 'SET #receiptUrl = :receiptUrl, #updatedAt = :updatedAt',
        ConditionExpression: 'attribute_exists(#id)',
        ExpressionAttributeNames: {
          '#receiptUrl': 'receiptUrl',
          '#updatedAt': 'updatedAt',
          '#id': 'id'
        },
        ExpressionAttributeValues: {
          ':receiptUrl': receiptUrl,
          ':updatedAt': new Date().toISOString()
        },
        ReturnValues: 'ALL_NEW'
      })
    );

    if (!result.Attributes) {
      throw new NotFoundError('Expense not found');
    }

    return result.Attributes as Expense;
  }

  public async delete(userId: string, id: string): Promise<void> {
    await this.ddb.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { userId, id },
        ConditionExpression: 'attribute_exists(#id)',
        ExpressionAttributeNames: {
          '#id': 'id'
        }
      })
    );
  }
}
