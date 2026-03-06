import { z } from 'zod';

export const createExpenseSchema = z.object({
  description: z.string().trim().min(3, 'Description must have at least 3 characters').max(300),
  amount: z.coerce.number().positive('Amount must be positive'),
  date: z
    .string()
    .min(1, 'Date is required')
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Date must be valid'),
  category: z.string().trim().min(2, 'Category must have at least 2 characters').max(100)
});

export const updateExpenseSchema = createExpenseSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required'
  });

export const uploadReceiptSchema = z.object({
  fileName: z.string().min(1, 'File is required'),
  contentType: z.string().min(1, 'Content type is required')
});

export type CreateExpenseFormInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseFormInput = z.infer<typeof updateExpenseSchema>;
