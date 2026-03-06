import { zodResolver } from '@hookform/resolvers/zod';
import { FC } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';

import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 chars')
});

type LoginInput = z.infer<typeof loginSchema>;

export const LoginPage: FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema)
  });

  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h1 className="mb-4 text-2xl font-semibold">Login</h1>
      <form
        className="space-y-4"
        onSubmit={handleSubmit(async (values) => {
          try {
            await login(values);
            toast.success('Welcome back');
            navigate('/expenses');
          } catch (error) {
            toast.error((error as Error).message);
          }
        })}
      >
        <Input id="email" label="Email" error={errors.email?.message} {...register('email')} />
        <Input
          id="password"
          type="password"
          label="Password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Login'}
        </Button>
      </form>
      <p className="mt-4 text-sm text-slate-500">
        No account?{' '}
        <Link className="text-brand" to="/signup">
          Create one
        </Link>
      </p>
    </div>
  );
};
