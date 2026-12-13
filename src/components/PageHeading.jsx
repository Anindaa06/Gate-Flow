export default function PageHeading({ eyebrow, title, description, actions, className = '' }) {
  return (
    <header className={`page-heading ${className}`.trim()}>
      <div className="page-heading__copy">
        {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {actions && <div className="page-heading__actions">{actions}</div>}
    </header>
  )
}
