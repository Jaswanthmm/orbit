import React, { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', icon, error, ...props }, ref) => {
    return (
      <div className="relative w-full text-left">
        <div className="relative flex items-center">
          {icon && (
            <div className="absolute left-4 text-orbit-textMuted">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`flex h-14 w-full rounded-xl border border-orbit-border bg-orbit-dark/50 px-4 py-2 text-white placeholder:text-orbit-textMuted focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent transition-all backdrop-blur-sm ${
              icon ? 'pl-11' : ''
            } ${error ? 'border-red-500/50 focus:ring-red-500/20' : ''} ${className}`}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1 text-sm text-red-500 ml-1">{error}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';
