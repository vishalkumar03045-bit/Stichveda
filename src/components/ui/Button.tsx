import React from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps {
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  children?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export function Button({ 
  className, 
  variant = 'secondary', 
  children, 
  ...props 
}: ButtonProps) {
  const variants = {
    primary: 'bg-brand text-white hover:bg-accent transition-all uppercase tracking-[0.2em] text-xs shadow-[0_10px_25px_rgba(216,27,96,0.25)]',
    secondary: 'bg-accent text-white hover:bg-brand transition-all uppercase tracking-[0.2em] text-xs shadow-[0_10px_25px_rgba(0,172,193,0.25)]',
    outline: 'border-2 border-brand text-brand hover:bg-brand/5 transition-all uppercase tracking-[0.2em] text-xs',
  };

  return (
    <button 
      className={cn(
        "py-5 px-10 rounded-2xl font-black transition-all flex items-center justify-center disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
