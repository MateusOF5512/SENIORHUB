import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSession } from "../../contexts/Session.tsx"
import { api } from "../../services/api.ts"
import { formatDate } from "../../services/format.ts"
import type { Activity, Dashboard } from "../../types/api.ts"
import ov from "../../styles/overview.module.css"
import ui from "../../styles/ui.module.css"

const activityTypeLabel: Record<string, string> = {
  familiar: "Familiar",
  vaga: "Vaga",
  favorito: "Favorito",
}

function activityDisplayLabel(item: Activity): string {
  if (item.type === "favorito" && item.label.startsWith("Favorito: ")) {
    return item.label.slice("Favorito: ".length)
  }
  return item.label
}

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

  const firstName = client?.name.split(" ")[0] ?? ""

  return (
    <div className={ov.page}>
      <header className={ov.head}>
        <p className={ui.kicker}>Visão geral</p>
        <h1 className={ui.h1}>Olá, {firstName}</h1>
        <p className={ov.sub}>
          Acompanhe sua família, vagas e profissionais favoritos em um só lugar.
        </p>
      </header>

      {error ? <p className={ui.error}>{error}</p> : null}

      <div className={ov.stats} aria-label="Resumo">
        <article className={ov.stat}>
          <span className={ov.statLabel}>Pessoas na família</span>
          <span className={`${ov.statValue}${data ? "" : ` ${ov.statValueMuted}`}`}>
            {data?.elderly_count ?? "—"}
          </span>
        </article>
        <article className={ov.stat}>
          <span className={ov.statLabel}>Vagas publicadas</span>
          <span className={`${ov.statValue}${data ? "" : ` ${ov.statValueMuted}`}`}>
            {data?.jobs_count ?? "—"}
          </span>
        </article>
        <article className={ov.stat}>
          <span className={ov.statLabel}>Vagas abertas</span>
          <span className={`${ov.statValue}${data ? "" : ` ${ov.statValueMuted}`}`}>
            {data?.open_jobs_count ?? "—"}
          </span>
        </article>
        <article className={ov.stat}>
          <span className={ov.statLabel}>Favoritos</span>
          <span className={`${ov.statValue}${data ? "" : ` ${ov.statValueMuted}`}`}>
            {data?.favorites_count ?? "—"}
          </span>
        </article>
      </div>

      <section className={ov.quick} aria-labelledby="quick-actions-title">
        <h2 className={ov.sectionTitle} id="quick-actions-title">
          Ações rápidas
        </h2>
        <div className={ov.quickGrid}>
          <Link className={ov.quickPrimary} to="/profissionais">
            Encontrar profissional
            <span aria-hidden="true">→</span>
          </Link>
          <Link className={ov.quickLink} to="/publicar-vaga">
            Publicar vaga
          </Link>
          <Link className={ov.quickLink} to="/minha-conta/familia">
            Cadastrar familiar
          </Link>
          <Link className={ov.quickLink} to="/minha-conta/vagas">
            Consultar minhas vagas
          </Link>
        </div>
      </section>

      <section className={ov.activity} aria-labelledby="recent-activity-title">
        <h2 className={ui.h2} id="recent-activity-title">
          Últimas atividades
        </h2>
        <div className={ov.activityPanel}>
          {data && data.recent_activity.length === 0 ? (
            <p className={ov.empty}>
              Quando você cadastrar alguém ou publicar uma vaga, o registro aparece aqui.
            </p>
          ) : (
            <ul className={ov.activityList}>
              {data?.recent_activity.map((item) => (
                <li className={ov.activityItem} key={`${item.type}-${item.at}-${item.label}`}>
                  <span className={ov.activityBadge} data-type={item.type}>
                    {activityTypeLabel[item.type] ?? item.type}
                  </span>
                  <span className={ov.activityText}>{activityDisplayLabel(item)}</span>
                  <time className={ov.activityWhen} dateTime={item.at}>
                    {formatDate(item.at)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}