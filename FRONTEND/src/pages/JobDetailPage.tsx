import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useSession } from "../contexts/Session.tsx"
import { useToast } from "../contexts/Toast.tsx"
import { api } from "../services/api.ts"
import { formatDate, priceLabel, statusLabel, weekdayLabel } from "../services/format.ts"
import type { JobDetail } from "../types/api.ts"
import ui from "../styles/ui.module.css"

export function JobDetailPage() {
  const { id = "" } = useParams()
  const [job, setJob] = useState<JobDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { clientId } = useSession()
  const toast = useToast()

  useEffect(() => {
    let cancel = false
    api.job(id).then((item) => {
      if (cancel) return
      setJob(item)
      document.title = `${item.title} · SeniorHub`
    }).catch((err: unknown) => {
      if (!cancel) setError(err instanceof Error ? err.message : "Vaga não encontrada.")
    })
    return () => {
      cancel = true
    }
  }, [id])

  if (error) return <div className={`${ui.wrap} ${ui.page}`}><p className={ui.error}>{error}</p></div>
  if (!job) return <div className={`${ui.wrap} ${ui.page}`}><p role="status">Carregando…</p></div>

  const mine = clientId === job.client_id

  async function status(next: string) {
    try {
      const updated = await api.setJobStatus(job!.id, next)
      setJob(updated)
      toast.push(`Vaga ${statusLabel(next).toLocaleLowerCase()}.`)
    } catch (err) {
      toast.push(err instanceof Error ? err.message : "Não foi possível alterar o status.")
    }
  }

  return (
    <div className={`${ui.wrap} ${ui.page} ${ui.stack}`}>
      <p className={ui.kicker}>{job.category_name}</p>
      <div className={ui.row} style={{ justifyContent: "space-between" }}>
        <h1 className={ui.h1}>{job.title}</h1>
        <span className={ui.pill}>{statusLabel(job.status)}</span>
      </div>
      <p className={ui.price}>{priceLabel(job.estimated_value, job.price_unit)} · {job.payment_method}</p>
      <p>{job.description}</p>
      <dl className={ui.dl}>
        <dt>Profissional</dt><dd>{job.professional_type} · {job.specialty}</dd>
        <dt>Lugar</dt><dd>{job.address}, {job.city}/{job.state}</dd>
        <dt>Atendimento</dt><dd>{job.home_visit ? "Domiciliar" : "Presencial"}</dd>
        <dt>Notas</dt><dd>{job.attendance_notes || "—"}</dd>
        <dt>Dias</dt><dd>{job.weekdays.map(weekdayLabel).join(", ")}</dd>
        <dt>Horário</dt><dd>{job.schedule}</dd>
        <dt>Carga</dt><dd>{job.workload} · {job.frequency}</dd>
        <dt>Início</dt><dd>{formatDate(job.start_date)} · {job.duration}</dd>
        <dt>Pessoas</dt><dd>{job.elderly_count}</dd>
        <dt>Publicada</dt><dd>{formatDate(job.created_at)}</dd>
        <dt>Requisitos</dt><dd>{job.requirements || "—"}</dd>
        <dt>Condições</dt><dd>{job.benefits || "—"}</dd>
      </dl>
      <section className={ui.stack}>
        <h2 className={ui.h2}>Pessoa vinculada</h2>
        {job.elderly.map((person) => (
          <article key={person.id} className={ui.card}>
            <h3 className={ui.h3}>{person.full_name}, {person.age ?? "—"} anos</h3>
            <p className={ui.mute}>{person.relationship} · {person.city}</p>
          </article>
        ))}
      </section>
      {mine ? (
        <div className={ui.row}>
          <Link className={`${ui.btn} ${ui.primary}`} to={`/minha-conta/vagas/${job.id}/editar`}>Editar vaga</Link>
          {job.status !== "pausada" ? <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => void status("pausada")}>Pausar vaga</button> : null}
          {job.status !== "aberta" ? <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => void status("aberta")}>Reabrir vaga</button> : null}
          {job.status !== "cancelada" ? <button className={`${ui.btn} ${ui.danger}`} type="button" onClick={() => void status("cancelada")}>Cancelar vaga</button> : null}
        </div>
      ) : null}
    </div>
  )
}
