import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '../utils/format'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  leftElement?: ReactNode
  rightElement?: ReactNode
}

export function Input({
  label,
  hint,
  error,
  leftElement,
  rightElement,
  className,
  id,
  required,
  ...rest
}: InputProps) {
  const inputId = id ?? rest.name

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {leftElement && (
          <div className="pointer-events-none absolute left-3 flex items-center text-slate-400">
            {leftElement}
          </div>
        )}
        <input
          id={inputId}
          required={required}
          className={cn(
            'h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2',
            error
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20',
            Boolean(leftElement) && 'pl-9',
            Boolean(rightElement) && 'pr-9',
            'disabled:bg-slate-50 disabled:text-slate-500',
            className,
          )}
          aria-invalid={Boolean(error)}
          {...rest}
        />
        {rightElement && (
          <div className="absolute right-2.5 flex items-center text-slate-400">{rightElement}</div>
        )}
      </div>
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  )
}
