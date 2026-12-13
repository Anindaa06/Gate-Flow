import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Toast from './Toast.jsx'

export const ToastContext = createContext(null)

export function ToastProvider({ children, defaultDuration = 5000, position = 'bottom-right' }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current.clear()
  }, [])

  const dismiss = useCallback((id) => {
    const timer = timers.current.get(id)
    if (timer) window.clearTimeout(timer)
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback((message, options = {}) => {
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`
    const item = {
      id,
      message: typeof message === 'string' ? message : options.message,
      title: options.title,
      variant: options.variant || 'info',
    }
    setToasts((current) => [...current, item].slice(-5))
    const duration = options.duration ?? defaultDuration
    if (duration > 0) timers.current.set(id, window.setTimeout(() => dismiss(id), duration))
    return id
  }, [defaultDuration, dismiss])

  const toast = useMemo(() => Object.assign(notify, {
    success: (message, options = {}) => notify(message, { ...options, variant: 'success' }),
    error: (message, options = {}) => notify(message, { ...options, variant: 'error' }),
    warning: (message, options = {}) => notify(message, { ...options, variant: 'warning' }),
    info: (message, options = {}) => notify(message, { ...options, variant: 'info' }),
  }), [notify])

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={`gf-toast-region gf-toast-region--${position}`} aria-label="Notifications">
        {toasts.map((item) => <Toast key={item.id} {...item} onDismiss={dismiss} />)}
      </div>
    </ToastContext.Provider>
  )
}
