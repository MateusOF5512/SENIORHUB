import { AreaIcon } from "./AreaIcon.tsx"
import card from "../styles/serviceCard.module.css"

export function CategoryBadge({
  group,
  label,
  plain = false,
}: {
  group: string
  label: string
  plain?: boolean
}) {
  if (plain) {
    return (
      <span className={card.categoryPlain}>
        <AreaIcon group={group} size={18} />
        <span>{label}</span>
      </span>
    )
  }
  return (
    <span className={card.category}>
      <span className={card.categoryIcon} aria-hidden="true">
        <AreaIcon group={group} size={18} />
      </span>
      <span className={card.categoryLabel}>{label}</span>
    </span>
  )
}