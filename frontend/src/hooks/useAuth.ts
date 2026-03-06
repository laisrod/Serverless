import { useEffect, useState } from 'react';
import { fetchAuthSession, getCurrentUser, signIn, signOut, signUp } from 'aws-amplify/auth';

import { useAuthStore } from '../store/authStore';

interface SignUpInput {
  email: string;
  password: string;
}

interface SignInInput {
  email: string;
  password: string;
}

interface UseAuthResult {
  isLoading: boolean;
  isAuthenticated: boolean;
  username?: string;
  login: (input: SignInInput) => Promise<void>;
  register: (input: SignUpInput) => Promise<void>;
  logout: () => Promise<void>;
}

const isLocalAuthBypassEnabled = import.meta.env.VITE_LOCAL_AUTH_BYPASS === 'true';
const LOCAL_USERNAME_KEY = 'local-auth-username';

export const useAuth = (): UseAuthResult => {
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated, username, setAuthenticated } = useAuthStore();

  useEffect(() => {
    const load = async (): Promise<void> => {
      if (isLocalAuthBypassEnabled) {
        const localUsername = localStorage.getItem(LOCAL_USERNAME_KEY);
        setAuthenticated(Boolean(localUsername), localUsername ?? undefined);
        setIsLoading(false);
        return;
      }

      try {
        const user = await getCurrentUser();
        const session = await fetchAuthSession();
        const hasToken = Boolean(session.tokens?.accessToken);
        setAuthenticated(hasToken, user.username);
      } catch {
        setAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [setAuthenticated]);

  const login = async (input: SignInInput): Promise<void> => {
    if (isLocalAuthBypassEnabled) {
      localStorage.setItem(LOCAL_USERNAME_KEY, input.email);
      setAuthenticated(true, input.email);
      return;
    }

    const response = await signIn({ username: input.email, password: input.password });
    if (response.isSignedIn) {
      setAuthenticated(true, input.email);
    }
  };

  const register = async (input: SignUpInput): Promise<void> => {
    if (isLocalAuthBypassEnabled) {
      localStorage.setItem(LOCAL_USERNAME_KEY, input.email);
      return;
    }

    await signUp({
      username: input.email,
      password: input.password,
      options: {
        userAttributes: {
          email: input.email
        }
      }
    });
  };

  const logout = async (): Promise<void> => {
    if (isLocalAuthBypassEnabled) {
      localStorage.removeItem(LOCAL_USERNAME_KEY);
      setAuthenticated(false);
      return;
    }

    await signOut();
    setAuthenticated(false);
  };

  return {
    isLoading,
    isAuthenticated,
    username,
    login,
    register,
    logout
  };
};
