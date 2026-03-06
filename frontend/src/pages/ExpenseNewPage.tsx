import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { ExpenseForm } from '../components/ExpenseForm';
import { Layout } from '../components/Layout';
import { useCreateExpense } from '../hooks/useExpenses';
import { CreateExpenseInput } from '../types/expense';

export const ExpenseNewPage: FC = () => {
  const navigate = useNavigate();
  const createExpenseMutation = useCreateExpense();

  return (
    <Layout>
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="mb-4 text-2xl font-semibold">Create Expense</h1>
        <ExpenseForm
          isSubmitting={createExpenseMutation.isPending}
          onSubmit={async (values: CreateExpenseInput) => {
            try {
              const created = await createExpenseMutation.mutateAsync(values);
              toast.success('Expense created successfully');
              navigate(`/expenses/${created.id}`);
            } catch (error) {
              toast.error((error as Error).message);
            }
          }}
        />
      </div>
    </Layout>
  );
};
