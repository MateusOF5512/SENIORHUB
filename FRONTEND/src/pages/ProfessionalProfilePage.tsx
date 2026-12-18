import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { AttendancePills } from "../components/AttendancePills.tsx"
import { CategoryBadge } from "../components/CategoryBadge.tsx"
import { Monogram } from "../components/Monogram.tsx"
import { useSession } from "../contexts/Session.tsx"
import { useToast } from "../contexts/Toast.tsx"
import { api } from "../services/api.ts"
import { attendanceSummary, availabilityLabel, formatDate, priceLabel } from "../services/format.ts"
import type { ProfessionalDetail } from "../types/api.ts"
import ui from "../styles/ui.module.css"

export function ProfessionalProfilePage() {
  const { id = "" } = useParams()
  const [profile, setProfile] = useState<ProfessionalDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { favoriteIds, toggleFavorite, clientId } = useSession()
  const toast = useToast()

  useEffect(() => {
    let cancel = false
    api.professional(id).then((item) => {
      if (cancel) return
      setProfile(item)
      document.title = `${item.name} · SeniorHub`
    }).catch((err: unknown) => {
      if (!cancel) setError(err instanceof Error ? err.message : "Perfil não encontrado.")
    })
    return () => {
      cancel = true
    }
  }, [id])

  if (error) return <div className={`${ui.wrap} ${ui.page}`}><p className={ui.error}>{error}</p></div>
  if (!profile) return <div className={`${ui.wrap} ${ui.page}`}><p role="status">Carregando…</p></div>

  const saved = favoriteIds.includes(profile.id)

  async function favorite() {
    if (!clientId) {
      toast.push("Escolha uma conta em Entrar para favoritar.")
      return
    }
    try {
      await toggleFavorite(profile!.id)
      toast.push(saved ? "Removido dos favoritos." : "Adicionado aos favoritos.")
    } catch (err) {
      toast.push(err instanceof Error ? err.message : "Não foi possível atualizar os favoritos.")
    }
  }

  return (
    <div className={`${ui.wrap} ${ui.page} ${ui.stack}`}>
      <p className={ui.banner}>Perfil demonstrativo. Pessoa fictícia, sem registro profissional real.</p>
      <section className={`${ui.card} ${ui.pro}`}>
        <Monogram name={profile.name} id={profile.id} photoUrl={profile.photo_url} />
        <div className={ui.stack}>
          <CategoryBadge group={profile.category_group} label={profile.category_name} />
          <h1 className={ui.h1}>{profile.name}</h1>
          <p className={ui.mute}>{profile.profession} · {profile.city}, {profile.state} · {profile.region}</p>
          <p>
            <strong>{profile.rating_avg.toFixed(1).replace(".", ",")} </strong>
            <span className={ui.mute}>({profile.review_count} avaliações)</span>
          </p>
          <p className={ui.price}>{priceLabel(profile.reference_price, profile.price_unit)}</p>
          <div className={ui.row}>
            <span className={ui.pill}>{availabilityLabel(profile.availability)}</span>
            <span className={ui.mute}>{attendanceSummary(profile)}</span>
          </div>
          <div className={`${ui.row} ${ui.actionStack}`}>
            <button className={`${ui.btn} ${ui.primary}`} type="button" onClick={() => toast.push("Mensagem demonstrativa. Nesta versão o contato não é enviado.")}>
              Entrar em contato
            </button>
            <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => toast.push("Interesse registrado só nesta tela. Nada foi enviado ao profissional.")}>
              Demonstrar interesse
            </button>
            <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => void favorite()}>
              {saved ? "Remover favorito" : "Favoritar"}
            </button>
            {profile.categories[0] ? (
              <Link className={`${ui.btn} ${ui.quiet}`} to={`/vagas?category=${profile.categories[0].slug}`}>
                Ver vagas relacionadas
              </Link>
            ) : null}
          </div>
        </div>
      </section>
      <section className={ui.card}>
        <h2 className={ui.h2}>Apresentação</h2>
        <p style={{ marginTop: 10 }}>{profile.bio}</p>
        <p style={{ marginTop: 10 }}>{profile.experience}</p>
        <p className={ui.mute}>{profile.years_active} anos de atuação demonstrativa.</p>
        <p style={{ marginTop: 10 }}><strong>Especialidades. </strong>{profile.specialties.join(", ")}</p>
        <p><strong>Serviços. </strong>{profile.services.join(", ")}</p>
      </section>
      <section className={ui.card}>
        <h2 className={ui.h2}>Qualificações</h2>
        <ul>
          {profile.education.map((item) => <li key={item}>{item}</li>)}
          {profile.certifications.map((item) => <li key={item}>{item}</li>)}
          {profile.courses.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
      <section className={ui.card}>
        <h2 className={ui.h2}>Atendimento</h2>
        <p>Regiões: {profile.regions_served.join(", ")}</p>
        <p>Horários: {profile.schedule}</p>
        <AttendancePills modes={profile} />
      </section>
      <section className={ui.stack}>
        <h2 className={ui.h2}>Avaliações</h2>
        {profile.reviews.length === 0 ? <p className={ui.mute}>Ainda sem comentários.</p> : null}
        {profile.reviews.map((review) => (
          <article key={review.id} className={ui.card}>
            <strong>{review.rating.toFixed(1).replace(".", ",")} · {review.author_name}</strong>
            <p>{review.comment}</p>
            <p className={ui.mute}>{formatDate(review.created_at)}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
