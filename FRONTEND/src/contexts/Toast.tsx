import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import ui from "../styles/ui.module.css"

type ToastContextValue = { push: (message: string) => void }

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)

  const push = useCallback((next: string) => {
    setMessage(next)
    window.setTimeout(() => setMessage((current) => (current === next ? null : current)), 4200)
  }, [])

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? (
        <div className={ui.toast} role="status">
          {message}
        </div>
      ) : null}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error("Toast ausente")
  return context
}
