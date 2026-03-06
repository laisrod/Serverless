import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';

import { apiRequest } from '../lib/apiClient';
import {
  CreateExpenseInput,
  Expense,
  ExpenseFilters,
  ExpensesListResponse,
  UpdateExpenseInput
} from '../types/expense';

const expensesListKey = (filters: ExpenseFilters) => ['expenses', filters] as const;

export const useExpensesList = (
  filters: ExpenseFilters
): UseQueryResult<ExpensesListResponse, Error> =>
  useQuery({
    queryKey: expensesListKey(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('limit', String(filters.limit));
      if (filters.nextToken) {
        params.set('nextToken', filters.nextToken);
      }
      if (filters.category) {
        params.set('category', filters.category);
      }
      if (filters.dateFrom) {
        params.set('date', filters.dateFrom);
      }

      return apiRequest<ExpensesListResponse>(`/expenses?${params.toString()}`);
    }
  });

export const useExpenseById = (id: string): UseQueryResult<Expense, Error> =>
  useQuery({
    queryKey: ['expense', id],
    queryFn: async () => apiRequest<Expense>(`/expenses/${id}`),
    enabled: Boolean(id)
  });

export const useCreateExpense = (): UseMutationResult<Expense, Error, CreateExpenseInput> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateExpenseInput) =>
      apiRequest<Expense>('/expenses', {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['expenses'] });
    }
  });
};

export const useUpdateExpense = (
  id: string
): UseMutationResult<Expense, Error, UpdateExpenseInput> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateExpenseInput) =>
      apiRequest<Expense>(`/expenses/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      }),
    onMutate: async (payload) => {
      const key = ['expense', id] as const;
      const previousExpense = queryClient.getQueryData<Expense>(key);
      if (previousExpense) {
        queryClient.setQueryData<Expense>(key, { ...previousExpense, ...payload });
      }
      return { previousExpense };
    },
    onError: (_error, _payload, context) => {
      if (context?.previousExpense) {
        queryClient.setQueryData(['expense', id], context.previousExpense);
      }
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['expense', id] }),
        queryClient.invalidateQueries({ queryKey: ['expenses'] })
      ]);
    }
  });
};

export const useDeleteExpense = (): UseMutationResult<void, Error, string> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) =>
      apiRequest<void>(`/expenses/${id}`, {
        method: 'DELETE'
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['expenses'] });
    }
  });
};

interface UploadReceiptInput {
  id: string;
  file: File;
}

interface UploadReceiptResponse {
  uploadUrl: string;
  expiresIn: number;
  expense: Expense;
}

export const useUploadReceipt = (): UseMutationResult<Expense, Error, UploadReceiptInput> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, file }: UploadReceiptInput) => {
      const presigned = await apiRequest<UploadReceiptResponse>(`/expenses/${id}/receipt`, {
        method: 'POST',
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type
        })
      });

      const uploadResponse = await fetch(presigned.uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type
        },
        body: file
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file to S3');
      }

      return presigned.expense;
    },
    onSuccess: async (expense) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['expense', expense.id] }),
        queryClient.invalidateQueries({ queryKey: ['expenses'] })
      ]);
    }
  });
};
