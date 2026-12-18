import { Link } from "react-router-dom"
import { formatDate, priceLabel, statusLabel } from "../services/format.ts"
import type { Job } from "../types/api.ts"
import ui from "../styles/ui.module.css"

export function JobCard({ job }: { job: Job }) {
  return (
    <article className={ui.card}>
      <div className={ui.row} style={{ justifyContent: "space-between" }}>
        <p className={ui.kicker}>{job.category_name}</p>
        <span className={ui.pill}>{statusLabel(job.status)}</span>
      </div>
      <h3 className={ui.h3} style={{ marginTop: 8 }}>
        <Link to={`/vagas/${job.id}`}>{job.title}</Link>
      </h3>
      <p className={ui.mute}>
        {job.city} · {job.home_visit ? "Domiciliar" : "Presencial"} · {job.frequency}
      </p>
      <p>{job.summary}</p>
      <div className={ui.row}>
        <span className={ui.price}>{priceLabel(job.estimated_value, job.price_unit)}</span>
        <span className={ui.mute}>{job.schedule}</span>
        <span className={ui.mute}>
          {job.elderly_count} {job.elderly_count === 1 ? "pessoa" : "pessoas"}
        </span>
        <span className={ui.mute}>{formatDate(job.created_at)}</span>
      </div>
    </article>
  )
}
