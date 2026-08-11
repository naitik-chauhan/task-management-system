import { ButtonHTMLAttributes, forwardRef } from 'react';
import clsx from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
          size === 'md' ? 'px-4 py-2.5 text-sm' : 'px-3 py-1.5 text-xs',
          variant === 'primary' &&
            'bg-accent text-accent-foreground hover:bg-accent-hover',
          variant === 'secondary' &&
            'border border-base-border bg-base-card text-base-text hover:bg-base-sidebar',
          variant === 'ghost' &&
            'text-base-text hover:bg-base-sidebar',
          variant === 'danger' &&
            'bg-red-600 text-white hover:bg-red-700',
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
