import { attendanceModes } from "../services/format.ts"
import card from "../styles/serviceCard.module.css"

type Modes = {
  home_visit?: boolean
  in_person?: boolean
  remote_visit?: boolean
}

export function AttendancePills({ modes }: { modes: Modes }) {
  const items = attendanceModes(modes)
  if (items.length === 0) return null
  return (
    <div className={card.modes} role="list" aria-label="Formas de atendimento">
      {items.map((item) => (
        <span key={item.key} className={card.mode} role="listitem">
          {item.label}
        </span>
      ))}
    </div>
  )
}