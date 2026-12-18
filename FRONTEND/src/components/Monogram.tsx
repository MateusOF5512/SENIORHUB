import { initials, monogramColor } from "../services/format.ts"
import ui from "../styles/ui.module.css"

export function Monogram({ name, id }: { name: string; id: string }) {
  return (
    <span className={ui.mono} style={{ background: monogramColor(id) }} aria-hidden="true">
      {initials(name)}
    </span>
  )
}
