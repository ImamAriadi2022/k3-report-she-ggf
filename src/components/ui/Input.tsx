import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, type = 'text', id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-text-heading"
          >
            {label}
          </label>
        )}
        <div
          className={cn(
            'flex h-12 w-full items-center overflow-hidden rounded-xl border border-border-input bg-white/85 transition-all duration-150 focus-within:border-brand-primary focus-within:ring-[3px] focus-within:ring-brand-primary/10',
            error && 'border-red-500 focus-within:border-red-500 focus-within:ring-red-500/10',
            props.disabled && 'bg-slate-50 opacity-75'
          )}
        >
          <input
            ref={ref}
            id={inputId}
            type={isPassword && showPassword ? 'text' : type}
            className={cn(
              'h-full w-full bg-transparent px-4 text-sm text-text-heading placeholder:text-text-muted focus:outline-none disabled:cursor-not-allowed',
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="flex h-full items-center justify-center border-l border-border-input bg-[#F8FAFC] px-3.5 text-text-muted transition-colors hover:text-text-heading"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
        {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        {!error && helperText && <p className="text-xs text-text-muted">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
