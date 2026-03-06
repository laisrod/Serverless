export interface Expense {
  userId: string;
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  receiptUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExpenseInput {
  description: string;
  amount: number;
  date: string;
  category: string;
}

export interface UpdateExpenseInput {
  description?: string;
  amount?: number;
  date?: string;
  category?: string;
  receiptUrl?: string;
}

export interface ExpensesListResponse {
  items: Expense[];
  nextToken?: string;
}

export interface ExpenseFilters {
  category?: string;
  dateFrom?: string;
  limit: number;
  nextToken?: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}
