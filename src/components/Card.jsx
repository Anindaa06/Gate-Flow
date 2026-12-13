export default function Card({ children, className = '', raised = false, interactive = false, as: Element = 'div', ...props }) {
  const classes = ['gf-card', raised && 'gf-card--raised', interactive && 'gf-card--interactive', className].filter(Boolean).join(' ')
  return <Element className={classes} {...props}>{children}</Element>
}

export function CardHeader({ children, className = '', ...props }) {
  return <div className={`gf-card__header ${className}`.trim()} {...props}>{children}</div>
}

export function CardBody({ children, className = '', ...props }) {
  return <div className={`gf-card__body ${className}`.trim()} {...props}>{children}</div>
}

export function CardFooter({ children, className = '', ...props }) {
  return <div className={`gf-card__footer ${className}`.trim()} {...props}>{children}</div>
}
