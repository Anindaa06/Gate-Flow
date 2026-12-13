export default function Spinner({ size = 'medium', label = 'Loading', className = '' }) {
  const safeSize = ['small', 'medium', 'large'].includes(size) ? size : 'medium'
  return <span className={`gf-spinner gf-spinner--${safeSize} ${className}`.trim()} role="status" aria-label={label} />
}
