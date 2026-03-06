import { FC, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { ExpenseFilters } from '../components/ExpenseFilters';
import { ExpenseList } from '../components/ExpenseList';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/Button';
import { useDeleteExpense, useExpensesList } from '../hooks/useExpenses';
import { ExpenseFilters as Filters } from '../types/expense';

const initialFilters: Filters = {
  limit: 10
};

export const ExpensesPage: FC = () => {
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const { data, isLoading, isError } = useExpensesList(filters);
  const deleteExpenseMutation = useDeleteExpense();

  const hasNextToken = useMemo(() => Boolean(data?.nextToken), [data?.nextToken]);

  return (
    <Layout>
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <h1 className="text-2xl font-semibold">Expenses</h1>
        <Link to="/expenses/new">
          <Button>Add Expense</Button>
        </Link>
      </div>

      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <ExpenseFilters filters={filters} onChange={setFilters} />
      </div>

      <ExpenseList
        expenses={data?.items ?? []}
        isLoading={isLoading}
        isError={isError}
        onDelete={async (id) => {
          try {
            await deleteExpenseMutation.mutateAsync(id);
            toast.success('Expense deleted');
          } catch (error) {
            toast.error((error as Error).message);
          }
        }}
      />

      <div className="mt-4 flex justify-end gap-2">
        <Button
          variant="secondary"
          disabled={!hasNextToken}
          onClick={() => {
            setFilters((prev) => ({ ...prev, nextToken: data?.nextToken }));
          }}
        >
          Next page
        </Button>
      </div>
    </Layout>
  );
};
