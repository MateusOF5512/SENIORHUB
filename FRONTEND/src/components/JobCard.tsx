import { Link } from "react-router-dom"
import { formatDate, priceLabel, statusLabel } from "../services/format.ts"
import type { Job } from "../types/api.ts"
import card from "../styles/serviceCard.module.css"
import ui from "../styles/ui.module.css"
import { AttendancePills } from "./AttendancePills.tsx"
import { CategoryBadge } from "./CategoryBadge.tsx"

export function JobCard({ job }: { job: Job }) {
  return (
    <article className={card.shell}>
      <div className={card.top}>
        <CategoryBadge group={job.category_group} label={job.category_name} />
        <span className={ui.pill}>{statusLabel(job.status)}</span>
      </div>
      <div className={card.main}>
        <h3 className={ui.h3}>
          <Link to={`/vagas/${job.id}`}>{job.title}</Link>
        </h3>
        <p className={card.role}>
          {job.city}, {job.state} · {job.professional_type} · {job.frequency}
        </p>
        <p className={card.summary}>{job.summary}</p>
        <AttendancePills modes={job} />
        <div className={card.metrics}>
          <span className={card.price}>{priceLabel(job.estimated_value, job.price_unit)}</span>
          <span className={ui.mute}>{job.schedule}</span>
          <span className={ui.mute}>
            {job.elderly_count} {job.elderly_count === 1 ? "pessoa" : "pessoas"}
          </span>
          <span className={ui.mute}>{formatDate(job.created_at)}</span>
        </div>
        <div className={card.foot}>
          <Link className={`${ui.btn} ${ui.primary}`} to={`/vagas/${job.id}`}>
            Ver vaga
          </Link>
        </div>
      </div>
    </article>
  )
}