import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { JSX } from 'react';

const LoginPage = lazy(async () =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignupPage = lazy(async () =>
  import('./pages/SignupPage').then((m) => ({ default: m.SignupPage }))
);
const ExpensesPage = lazy(async () =>
  import('./pages/ExpensesPage').then((m) => ({ default: m.ExpensesPage }))
);
const ExpenseNewPage = lazy(async () =>
  import('./pages/ExpenseNewPage').then((m) => ({ default: m.ExpenseNewPage }))
);
const ExpenseDetailPage = lazy(async () =>
  import('./pages/ExpenseDetailPage').then((m) => ({ default: m.ExpenseDetailPage }))
);
const NotFoundPage = lazy(async () =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

export const App = (): JSX.Element => (
  <ErrorBoundary>
    <Suspense fallback={<p className="p-6">Loading page...</p>}>
      <Routes>
        <Route path="/" element={<Navigate to="/expenses" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/expenses"
          element={
            <ProtectedRoute>
              <ExpensesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses/new"
          element={
            <ProtectedRoute>
              <ExpenseNewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses/:id"
          element={
            <ProtectedRoute>
              <ExpenseDetailPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  </ErrorBoundary>
);
