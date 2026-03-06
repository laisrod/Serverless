import { z } from 'zod';

import { ValidationError } from './errors';

const isoDate = z
  .string()
  .datetime({ message: 'date must be a valid ISO datetime string' });

export const createExpenseSchema = z.object({
  description: z.string().trim().min(3).max(300),
  amount: z.number().positive(),
  date: isoDate,
  category: z.string().trim().min(2).max(100)
});

export const updateExpenseSchema = createExpenseSchema
  .partial()
  .extend({
    receiptUrl: z.string().url().optional()
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: 'At least one field must be provided for update'
  });

export const listExpensesQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(50).default(10),
  nextToken: z.string().optional(),
  category: z.string().trim().min(2).max(100).optional(),
  date: z.string().min(10).max(30).optional()
});

export const uploadReceiptSchema = z.object({
  contentType: z.string().trim().min(3),
  fileName: z.string().trim().min(1).max(200)
});

export const validateSchema = <T>(schema: z.ZodSchema<T>, input: unknown): T => {
  const result = schema.safeParse(input);

  if (!result.success) {
    throw new ValidationError('Invalid request input', result.error.flatten());
  }

  return result.data;
};
