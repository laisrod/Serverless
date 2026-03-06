import { create } from 'zustand';

interface AuthState {
  isAuthenticated: boolean;
  username?: string;
  setAuthenticated: (value: boolean, username?: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  username: undefined,
  setAuthenticated: (value: boolean, username?: string): void => {
    set({ isAuthenticated: value, username });
  }
}));
