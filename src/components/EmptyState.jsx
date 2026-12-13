import { Inbox } from 'lucide-react'

export default function EmptyState({ icon: Icon = Inbox, title, description, action, className = '' }) {
  return (
    <section className={`gf-empty-state ${className}`.trim()} aria-label={title || 'Empty state'}>
      <div className="gf-empty-state__icon" aria-hidden="true"><Icon size={22} strokeWidth={1.8} /></div>
      {title && <h2 className="gf-empty-state__title">{title}</h2>}
      {description && <p className="gf-empty-state__description">{description}</p>}
      {action && <div className="gf-empty-state__action">{action}</div>}
    </section>
  )
}
