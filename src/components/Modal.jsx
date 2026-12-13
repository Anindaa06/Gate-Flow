import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

export default function Modal({ open, onClose, title, description, children, footer, closeOnBackdrop = true, className = '' }) {
  const generatedId = useId()
  const titleId = `${generatedId}-title`
  const descriptionId = description ? `${generatedId}-description` : undefined
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose?.()
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = dialogRef.current.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [open, onClose])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div className="gf-modal-backdrop" onMouseDown={(event) => { if (closeOnBackdrop && event.target === event.currentTarget) onClose?.() }}>
      <section ref={dialogRef} className={`gf-modal ${className}`.trim()} role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined} aria-describedby={descriptionId} tabIndex={-1}>
        <header className="gf-modal__header">
          <div>
            {title && <h2 className="gf-modal__title" id={titleId}>{title}</h2>}
            {description && <p className="gf-modal__description" id={descriptionId}>{description}</p>}
          </div>
          {onClose && <button className="gf-modal__close" type="button" onClick={onClose} aria-label="Close dialog">×</button>}
        </header>
        <div className="gf-modal__body">{children}</div>
        {footer && <footer className="gf-modal__footer">{footer}</footer>}
      </section>
    </div>,
    document.body,
  )
}
