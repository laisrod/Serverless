import { FC } from 'react';

import { ExpenseFilters as Filters } from '../types/expense';
import { Input } from './ui/Input';

interface ExpenseFiltersProps {
  filters: Filters;
  onChange: (next: Filters) => void;
}

export const ExpenseFilters: FC<ExpenseFiltersProps> = ({ filters, onChange }) => (
  <div className="grid gap-3 md:grid-cols-3">
    <Input
      id="category-filter"
      label="Category"
      placeholder="Food"
      value={filters.category ?? ''}
      onChange={(event) => {
        onChange({ ...filters, category: event.target.value || undefined, nextToken: undefined });
      }}
    />
    <Input
      id="date-filter"
      label="Date Prefix (YYYY-MM)"
      placeholder="2026-03"
      value={filters.dateFrom ?? ''}
      onChange={(event) => {
        onChange({ ...filters, dateFrom: event.target.value || undefined, nextToken: undefined });
      }}
    />
    <Input
      id="limit-filter"
      label="Limit"
      type="number"
      value={String(filters.limit)}
      onChange={(event) => {
        const limit = Number(event.target.value || 10);
        onChange({ ...filters, limit, nextToken: undefined });
      }}
    />
  </div>
);
