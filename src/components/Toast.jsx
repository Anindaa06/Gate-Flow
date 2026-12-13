export default function Toast({ id, title, message, variant = 'info', onDismiss }) {
  const role = variant === 'error' ? 'alert' : 'status'

  return (
    <div className={`gf-toast gf-toast--${variant}`} role={role}>
      <span className="gf-toast__indicator" aria-hidden="true" />
      <div className="gf-toast__content">
        {title && <p className="gf-toast__title">{title}</p>}
        {message && <p className="gf-toast__message">{message}</p>}
      </div>
      <button className="gf-toast__close" type="button" onClick={() => onDismiss?.(id)} aria-label="Dismiss notification">×</button>
    </div>
  )
}
