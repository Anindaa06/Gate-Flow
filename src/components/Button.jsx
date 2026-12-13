import { forwardRef } from 'react'
import Spinner from './Spinner.jsx'

const Button = forwardRef(function Button(
  { variant = 'primary', size = 'medium', fullWidth = false, loading = false, loadingText, disabled, className = '', children, type = 'button', ...props },
  ref,
) {
  const classes = ['gf-button', `gf-button--${variant}`, size !== 'medium' && `gf-button--${size}`, fullWidth && 'gf-button--full', className].filter(Boolean).join(' ')

  return (
    <button ref={ref} type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <Spinner size="small" label={loadingText || 'Loading'} />}
      {loading && loadingText ? loadingText : children}
    </button>
  )
})

export default Button
