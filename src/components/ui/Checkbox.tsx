import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'

// Turunan Checkbox PPEB-ADMIN: label boleh beberapa baris (rata atas) dan bisa menampilkan error.
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode
  error?: string
  wrapperClassName?: string
}

export default function Checkbox({
  label,
  error,
  id,
  className = '',
  wrapperClassName = '',
  disabled = false,
  readOnly = false,
  onClick,
  onChange,
  'aria-describedby': ariaDescribedBy,
  ...props
}: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const describedBy = [ariaDescribedBy, error ? errorId : undefined].filter(Boolean).join(' ')

  return (
    <div className={wrapperClassName}>
      <div className="flex items-start gap-2.5">
        <input
          {...props}
          id={inputId}
          type="checkbox"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-readonly={readOnly || undefined}
          // readOnly: tampil normal (tidak pudar seperti disabled) tetapi tidak bisa diubah.
          onClick={(event) => (readOnly ? event.preventDefault() : onClick?.(event))}
          onChange={readOnly ? () => {} : onChange}
          aria-describedby={describedBy || undefined}
          className={`mt-0.5 size-4 shrink-0 ${readOnly ? 'cursor-default' : 'cursor-pointer'} rounded border bg-white accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${
            error ? 'border-danger' : 'border-border'
          } ${className}`.trim()}
        />
        {label ? (
          <label
            htmlFor={inputId}
            className={`text-sm leading-relaxed text-text select-none ${
              disabled ? 'cursor-not-allowed opacity-50' : readOnly ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            {label}
          </label>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
