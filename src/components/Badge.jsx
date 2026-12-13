const variants = ['neutral', 'primary', 'success', 'warning', 'danger']

export default function Badge({ variant = 'neutral', children, className = '', ...props }) {
  const safeVariant = variants.includes(variant) ? variant : 'neutral'
  return <span className={`gf-badge gf-badge--${safeVariant} ${className}`.trim()} {...props}>{children}</span>
}
