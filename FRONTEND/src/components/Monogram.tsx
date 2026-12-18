import { initials, monogramColor } from "../services/format.ts"
import ui from "../styles/ui.module.css"

export function Monogram({
  name,
  id,
  photoUrl,
}: {
  name: string
  id: string
  photoUrl?: string | null
}) {
  if (photoUrl) {
    return (
      <img
        className={ui.mono}
        src={photoUrl}
        alt=""
        loading="lazy"
        decoding="async"
        style={{ objectFit: "cover" }}
      />
    )
  }
  return (
    <span className={ui.mono} style={{ background: monogramColor(id) }} aria-hidden="true">
      {initials(name)}
    </span>
  )
}
