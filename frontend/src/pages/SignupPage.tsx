import { zodResolver } from '@hookform/resolvers/zod';
import { FC } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';

import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const signupSchema = z
  .object({
    email: z.string().email('Enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 chars'),
    confirmPassword: z.string().min(8)
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match'
  });

type SignupInput = z.infer<typeof signupSchema>;

export const SignupPage: FC = () => {
  const navigate = useNavigate();
  const { register: signup } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema)
  });

  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h1 className="mb-4 text-2xl font-semibold">Create account</h1>
      <form
        className="space-y-4"
        onSubmit={handleSubmit(async (values) => {
          try {
            await signup({ email: values.email, password: values.password });
            toast.success('Account created. Confirm user in Cognito and log in.');
            navigate('/login');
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
        <Input
          id="confirmPassword"
          type="password"
          label="Confirm Password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Sign up'}
        </Button>
      </form>
      <p className="mt-4 text-sm text-slate-500">
        Already have an account?{' '}
        <Link className="text-brand" to="/login">
          Login
        </Link>
      </p>
    </div>
  );
};
