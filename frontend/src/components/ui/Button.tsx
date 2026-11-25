import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',

  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',

  outline: 'border border-input-border bg-transparent text-foreground hover:bg-background',

  ghost: 'bg-transparent text-foreground hover:bg-background',

  danger: 'bg-error text-white hover:bg-error-foreground',
} as const;

const buttonSizes = {
  sm: 'min-h-11 px-3 text-sm',
  md: 'min-h-11 px-5 text-sm',
  lg: 'min-h-12 px-6 text-base',
  icon: 'size-11',
} as const;

interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2',
        'rounded-lg font-semibold transition-colors',
        'disabled:pointer-events-none disabled:opacity-50',
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
