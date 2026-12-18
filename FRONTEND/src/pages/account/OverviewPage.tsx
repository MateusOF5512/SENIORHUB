import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSession } from "../../contexts/Session.tsx"
import { api } from "../../services/api.ts"
import { formatDate } from "../../services/format.ts"
import type { Dashboard } from "../../types/api.ts"
import ui from "../../styles/ui.module.css"

export function OverviewPage() {
  const { client, clientId } = useSession()
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = "Minha conta · SeniorHub"
    if (!clientId) return
    api.dashboard(clientId).then(setData).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Não foi possível carregar o painel.")
    })
  }, [clientId])

  return (
    <div className={ui.stack}>
      <h1 className={ui.h1}>Olá, {client?.name.split(" ")[0] ?? ""}</h1>
      {error ? <p className={ui.error}>{error}</p> : null}
      <div className={ui.stats}>
        <div className={ui.stat}><b>{data?.elderly_count ?? "—"}</b><span>Pessoas na família</span></div>
        <div className={ui.stat}><b>{data?.jobs_count ?? "—"}</b><span>Vagas publicadas</span></div>
        <div className={ui.stat}><b>{data?.open_jobs_count ?? "—"}</b><span>Vagas abertas</span></div>
        <div className={ui.stat}><b>{data?.favorites_count ?? "—"}</b><span>Favoritos</span></div>
      </div>
      <div className={ui.row}>
        <Link className={`${ui.btn} ${ui.primary}`} to="/profissionais">Encontrar profissional</Link>
        <Link className={`${ui.btn} ${ui.ghost}`} to="/publicar-vaga">Publicar vaga</Link>
        <Link className={`${ui.btn} ${ui.ghost}`} to="/minha-conta/familia">Cadastrar familiar</Link>
        <Link className={`${ui.btn} ${ui.ghost}`} to="/minha-conta/vagas">Consultar minhas vagas</Link>
      </div>
      <section>
        <h2 className={ui.h2}>Últimas atividades</h2>
        <div className={ui.stack} style={{ marginTop: 12 }}>
          {data && data.recent_activity.length === 0 ? <p className={ui.mute}>Quando você cadastrar alguém ou publicar uma vaga, o registro aparece aqui.</p> : null}
          {data?.recent_activity.map((item) => (
            <p key={`${item.type}-${item.at}-${item.label}`}>
              {item.label} <span className={ui.mute}>{formatDate(item.at)}</span>
            </p>
          ))}
        </div>
      </section>
    </div>
  )
}
