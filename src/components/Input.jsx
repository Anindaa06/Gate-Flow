import { forwardRef, useId } from 'react'

const Input = forwardRef(function Input(
  { id, label, hint, error, required = false, className = '', inputClassName = '', ...props },
  ref,
) {
  const generatedId = useId()
  const inputId = id || generatedId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [props['aria-describedby'], hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={`gf-input-field ${className}`.trim()}>
      {label && <label className="gf-input-label" htmlFor={inputId}>{label}{required && <span className="gf-input-required" aria-hidden="true">*</span>}</label>}
      <input
        ref={ref}
        id={inputId}
        className={`gf-input-control ${error ? 'gf-input-control--error' : ''} ${inputClassName}`.trim()}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      />
      {hint && !error && <p className="gf-input-hint" id={hintId}>{hint}</p>}
      {error && <p className="gf-input-error" id={errorId} role="alert">{error}</p>}
    </div>
  )
})

export default Input
