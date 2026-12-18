import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSession } from "../../contexts/Session.tsx"
import { useToast } from "../../contexts/Toast.tsx"
import { api } from "../../services/api.ts"
import { formatDate, priceLabel, statusLabel } from "../../services/format.ts"
import type { Job } from "../../types/api.ts"
import ui from "../../styles/ui.module.css"

const statuses = ["aberta", "pausada", "preenchida", "cancelada"]

export function MyJobsPage() {
  const { clientId } = useSession()
  const toast = useToast()
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = "Minhas vagas · SeniorHub"
    if (!clientId) return
    api.jobs({ client_id: clientId, page_size: 50 }).then((page) => setJobs(page.items)).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Não foi possível carregar as vagas.")
    })
  }, [clientId])

  async function status(job: Job, next: string) {
    try {
      const updated = await api.setJobStatus(job.id, next)
      setJobs((current) => current.map((item) => (item.id === job.id ? { ...item, status: updated.status } : item)))
      toast.push(next === "cancelada" ? "Vaga cancelada." : "Status atualizado.")
    } catch (err) {
      toast.push(err instanceof Error ? err.message : "Não foi possível alterar o status.")
    }
  }

  return (
    <div className={ui.stack}>
      <div className={ui.row} style={{ justifyContent: "space-between" }}>
        <h1 className={ui.h1}>Minhas vagas</h1>
        <Link className={`${ui.btn} ${ui.primary}`} to="/publicar-vaga">Publicar vaga</Link>
      </div>
      {error ? <p className={ui.error}>{error}</p> : null}
      {jobs.length === 0 && !error ? <p>Você ainda não publicou. O pedido aparece na listagem geral assim que for salvo.</p> : null}
      {jobs.map((job) => (
        <article key={job.id} className={ui.card}>
          <h2 className={ui.h3}><Link to={`/vagas/${job.id}`}>{job.title}</Link></h2>
          <p className={ui.mute}>{job.city} · {priceLabel(job.estimated_value, job.price_unit)} · {formatDate(job.created_at)}</p>
          <div className={ui.row}>
            <label className={ui.field}>Status
              <select className={ui.select} value={job.status} onChange={(event) => void status(job, event.target.value)}>
                {statuses.map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}
              </select>
            </label>
            <Link className={`${ui.btn} ${ui.ghost}`} to={`/minha-conta/vagas/${job.id}/editar`}>Editar vaga</Link>
            {job.status !== "cancelada" ? (
              <button className={`${ui.btn} ${ui.danger}`} type="button" onClick={() => void status(job, "cancelada")}>Cancelar vaga</button>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  )
}
