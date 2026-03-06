import { ButtonHTMLAttributes, FC } from 'react';

import { cn } from '../../lib/utils';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-brand text-brand-foreground hover:bg-blue-700',
  secondary: 'bg-slate-700 text-white hover:bg-slate-800',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'bg-transparent hover:bg-slate-200 dark:hover:bg-slate-800'
};

export const Button: FC<ButtonProps> = ({ className, variant = 'primary', ...props }) => (
  <button
    className={cn(
      'rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
      variantClasses[variant],
      className
    )}
    {...props}
  />
);
