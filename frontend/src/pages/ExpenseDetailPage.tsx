import { zodResolver } from '@hookform/resolvers/zod';
import { FC } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { Layout } from '../components/Layout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useExpenseById, useUpdateExpense, useUploadReceipt } from '../hooks/useExpenses';
import { updateExpenseSchema, uploadReceiptSchema } from '../schemas/expenseSchemas';
import { toInputDateTime, toIsoDate } from '../lib/utils';
import { UpdateExpenseInput } from '../types/expense';

export const ExpenseDetailPage: FC = () => {
  const navigate = useNavigate();
  const { id = '' } = useParams();
  const { data: expense, isLoading } = useExpenseById(id);
  const updateMutation = useUpdateExpense(id);
  const uploadMutation = useUploadReceipt();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<UpdateExpenseInput>({
    resolver: zodResolver(updateExpenseSchema),
    values: expense
      ? {
          description: expense.description,
          amount: expense.amount,
          date: toInputDateTime(expense.date),
          category: expense.category
        }
      : undefined
  });

  const {
    register: registerUpload,
    handleSubmit: handleUploadSubmit,
    formState: { errors: uploadErrors }
  } = useForm({
    resolver: zodResolver(uploadReceiptSchema)
  });

  if (isLoading) {
    return <Layout>Loading expense...</Layout>;
  }

  if (!expense) {
    return <Layout>Expense not found</Layout>;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="mb-4 text-2xl font-semibold">Expense details</h1>
          <form
            className="space-y-4"
            onSubmit={handleSubmit(async (values) => {
              try {
                const payload: UpdateExpenseInput = {
                  ...values,
                  ...(values.date ? { date: toIsoDate(values.date) } : {})
                };
                await updateMutation.mutateAsync(payload);
                toast.success('Expense updated');
              } catch (error) {
                toast.error((error as Error).message);
              }
            })}
          >
            <Input
              label="Description"
              error={errors.description?.message}
              {...register('description')}
            />
            <Input
              label="Amount"
              type="number"
              step="0.01"
              error={errors.amount?.message}
              {...register('amount')}
            />
            <Input
              label="Date"
              type="datetime-local"
              error={errors.date?.message}
              {...register('date')}
            />
            <Input label="Category" error={errors.category?.message} {...register('category')} />
            <div className="flex gap-2">
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Saving...' : 'Save changes'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => navigate('/expenses')}>
                Back to list
              </Button>
            </div>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-xl font-semibold">Receipt upload</h2>
          <form
            className="space-y-3"
            onSubmit={handleUploadSubmit(async (values) => {
              const file = (values as { fileName?: FileList }).fileName?.item(0);
              if (!file) {
                toast.error('Please select a file');
                return;
              }

              try {
                await uploadMutation.mutateAsync({
                  id,
                  file
                });
                toast.success('Receipt uploaded');
              } catch (error) {
                toast.error((error as Error).message);
              }
            })}
          >
            <Input
              type="file"
              error={uploadErrors.fileName?.message as string | undefined}
              {...registerUpload('fileName')}
            />
            <Button type="submit" disabled={uploadMutation.isPending}>
              {uploadMutation.isPending ? 'Uploading...' : 'Upload receipt'}
            </Button>
            {expense.receiptUrl ? (
              <a
                className="block text-sm text-brand underline"
                href={expense.receiptUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open receipt
              </a>
            ) : null}
          </form>
        </div>
      </div>
    </Layout>
  );
};
