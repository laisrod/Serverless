import { FC } from 'react';
import { Link } from 'react-router-dom';

import { Expense } from '../types/expense';
import { Button } from './ui/Button';

interface ExpenseListProps {
  expenses: Expense[];
  isLoading: boolean;
  isError: boolean;
  onDelete: (id: string) => Promise<void>;
}

export const ExpenseList: FC<ExpenseListProps> = ({ expenses, isLoading, isError, onDelete }) => {
  if (isLoading) {
    return <p className="text-sm text-slate-500">Loading expenses...</p>;
  }

  if (isError) {
    return <p className="text-sm text-red-500">Failed to load expenses.</p>;
  }

  if (expenses.length === 0) {
    return <p className="text-sm text-slate-500">No expenses found.</p>;
  }

  return (
    <ul className="space-y-3">
      {expenses.map((expense) => (
        <li
          key={expense.id}
          className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center"
        >
          <div>
            <p className="font-medium">{expense.description}</p>
            <p className="text-sm text-slate-500">
              {expense.category} - ${expense.amount.toFixed(2)} -{' '}
              {new Date(expense.date).toLocaleDateString()}
            </p>
          </div>
          <div className="flex gap-2">
            <Link to={`/expenses/${expense.id}`}>
              <Button variant="secondary">View</Button>
            </Link>
            <Button
              variant="danger"
              onClick={async () => {
                await onDelete(expense.id);
              }}
            >
              Delete
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
};
