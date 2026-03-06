import { zodResolver } from '@hookform/resolvers/zod';
import { FC } from 'react';
import { useForm } from 'react-hook-form';

import { createExpenseSchema, CreateExpenseFormInput } from '../schemas/expenseSchemas';
import { toIsoDate } from '../lib/utils';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface ExpenseFormProps {
  defaultValues?: Partial<CreateExpenseFormInput>;
  isSubmitting?: boolean;
  onSubmit: (values: CreateExpenseFormInput) => Promise<void>;
  submitLabel?: string;
}

export const ExpenseForm: FC<ExpenseFormProps> = ({
  defaultValues,
  isSubmitting = false,
  onSubmit,
  submitLabel = 'Save expense'
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<CreateExpenseFormInput>({
    resolver: zodResolver(createExpenseSchema),
    defaultValues
  });

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit({
          ...values,
          date: toIsoDate(values.date)
        });
      })}
    >
      <Input
        id="description"
        label="Description"
        error={errors.description?.message}
        {...register('description')}
      />
      <Input
        id="amount"
        label="Amount"
        type="number"
        step="0.01"
        error={errors.amount?.message}
        {...register('amount')}
      />
      <Input
        id="date"
        label="Date"
        type="datetime-local"
        error={errors.date?.message}
        {...register('date')}
      />
      <Input
        id="category"
        label="Category"
        error={errors.category?.message}
        {...register('category')}
      />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : submitLabel}
      </Button>
    </form>
  );
};
