import { ValidationError } from '../../src/lib/errors';
import {
  createExpenseSchema,
  listExpensesQuerySchema,
  updateExpenseSchema,
  validateSchema
} from '../../src/lib/validation';

describe('validation', () => {
  it('validates create payload', () => {
    const payload = validateSchema(createExpenseSchema, {
      description: 'Groceries',
      amount: 120.45,
      date: '2026-03-06T12:00:00.000Z',
      category: 'Food'
    });

    expect(payload.description).toBe('Groceries');
  });

  it('rejects invalid payload', () => {
    expect(() =>
      validateSchema(createExpenseSchema, {
        description: 'x',
        amount: -1,
        date: 'not-date',
        category: ''
      })
    ).toThrow(ValidationError);
  });

  it('validates update payload has at least one key', () => {
    expect(() => validateSchema(updateExpenseSchema, {})).toThrow(ValidationError);
  });

  it('parses list query defaults', () => {
    const query = validateSchema(listExpensesQuerySchema, {});

    expect(query.limit).toBe(10);
  });
});
