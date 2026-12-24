import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { FormField } from './FormField.jsx'

export function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
  hint,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      id={id}
      label={label}
      error={error}
      hint={hint}
      required
    >
      {(accessibilityProps) => (
        <div className="relative">
          <input
            {...accessibilityProps}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={onChange}
            autoComplete={autoComplete}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-11 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-500 hover:text-slate-700"
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </FormField>
  )
}
