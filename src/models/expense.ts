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
  gsi1pk: string;
  gsi1sk: string;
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

export interface ListExpensesQuery {
  limit?: number;
  nextToken?: string;
  category?: string;
  date?: string;
}

export interface PaginatedExpensesResponse {
  items: Expense[];
  nextToken?: string;
}
