import { FC, PropsWithChildren } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { DarkModeToggle } from './DarkModeToggle';
import { Button } from './ui/Button';

export const Layout: FC<PropsWithChildren> = ({ children }) => {
  const { logout, username } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/expenses" className="text-lg font-semibold text-brand">
            Expenses Tracker
          </Link>
          <div className="flex items-center gap-2">
            <p className="hidden text-sm text-slate-600 dark:text-slate-300 md:block">{username}</p>
            <DarkModeToggle />
            <Button
              variant="secondary"
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
            >
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
};
