import type { ReactNode } from "react"
import ui from "../styles/ui.module.css"

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={ui.card}>
      <h2 className={ui.h3}>{title}</h2>
      {children ? <p className={ui.mute}>{children}</p> : null}
    </div>
  )
}
