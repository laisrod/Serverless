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

export const useAuth = (): UseAuthResult => {
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated, username, setAuthenticated } = useAuthStore();

  useEffect(() => {
    const load = async (): Promise<void> => {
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
    const response = await signIn({ username: input.email, password: input.password });
    if (response.isSignedIn) {
      setAuthenticated(true, input.email);
    }
  };

  const register = async (input: SignUpInput): Promise<void> => {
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
