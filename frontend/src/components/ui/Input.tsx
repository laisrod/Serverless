import { FC, InputHTMLAttributes } from 'react';

import { cn } from '../../lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: FC<InputProps> = ({ label, error, className, id, ...props }) => (
  <div className="flex w-full flex-col gap-1">
    {label ? (
      <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
    ) : null}
    <input
      id={id}
      className={cn(
        'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-brand focus:ring-2 dark:border-slate-700 dark:bg-slate-900',
        className
      )}
      {...props}
    />
    {error ? <p className="text-xs text-red-500">{error}</p> : null}
  </div>
);
