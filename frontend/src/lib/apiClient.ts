import { fetchAuthSession } from 'aws-amplify/auth';

import { ApiEnvelope } from '../types/expense';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const LOCAL_AUTH_BYPASS = import.meta.env.VITE_LOCAL_AUTH_BYPASS === 'true';

const buildHeaders = async (): Promise<HeadersInit> => {
  if (LOCAL_AUTH_BYPASS) {
    const localUserId = localStorage.getItem('local-auth-username') ?? 'local-user';
    return {
      'Content-Type': 'application/json',
      'x-user-id': localUserId
    };
  }

  const session = await fetchAuthSession();
  const token = session.tokens?.accessToken?.toString();

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export const apiRequest = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(await buildHeaders()),
      ...init.headers
    }
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !payload.success) {
    throw new Error(payload.error?.message ?? 'Request failed');
  }

  return payload.data;
};
