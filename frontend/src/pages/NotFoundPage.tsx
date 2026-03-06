import { FC } from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: FC = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6">
    <h1 className="text-3xl font-bold">404</h1>
    <p className="text-sm text-slate-500">Page not found.</p>
    <Link className="text-brand underline" to="/expenses">
      Go to expenses
    </Link>
  </div>
);
