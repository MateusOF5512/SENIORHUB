import { Link } from "react-router-dom"
import { useSession } from "../contexts/Session.tsx"
import { useToast } from "../contexts/Toast.tsx"
import { availabilityLabel, priceLabel } from "../services/format.ts"
import type { Professional } from "../types/api.ts"
import ui from "../styles/ui.module.css"
import { Monogram } from "./Monogram.tsx"

export function ProfessionalCard({ professional }: { professional: Professional }) {
  const { favoriteIds, toggleFavorite, clientId } = useSession()
  const toast = useToast()
  const saved = favoriteIds.includes(professional.id)
  const availabilityClass =
    professional.availability === "disponivel" ? ui.ok : professional.availability === "indisponivel" ? ui.bad : ui.warn

  async function favorite() {
    if (!clientId) {
      toast.push("Escolha uma conta em Entrar para favoritar.")
      return
    }
    try {
      await toggleFavorite(professional.id)
      toast.push(saved ? "Removido dos favoritos." : "Adicionado aos favoritos.")
    } catch (error) {
      toast.push(error instanceof Error ? error.message : "Não foi possível atualizar os favoritos.")
    }
  }

  return (
    <article className={`${ui.card} ${ui.pro}`}>
      <Monogram name={professional.name} id={professional.id} />
      <div className={ui.stack}>
        <div className={ui.row} style={{ justifyContent: "space-between" }}>
          <div>
            <h3 className={ui.h3}>{professional.name}</h3>
            <p className={ui.mute}>
              {professional.profession} · {professional.city}
            </p>
          </div>
          <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => void favorite()}>
            {saved ? "Favorito" : "Favoritar"}
          </button>
        </div>
        <p>{professional.specialties.join(" · ")}</p>
        <p className={ui.mute}>{professional.summary}</p>
        <div className={ui.row}>
          <strong>
            {professional.rating_avg.toFixed(1).replace(".", ",")} ({professional.review_count})
          </strong>
          <span className={ui.price}>{priceLabel(professional.reference_price, professional.price_unit)}</span>
          <span className={`${ui.pill} ${availabilityClass}`}>{availabilityLabel(professional.availability)}</span>
          {professional.home_visit ? <span className={ui.pill}>Domiciliar</span> : null}
        </div>
        <Link className={`${ui.btn} ${ui.primary}`} to={`/profissionais/${professional.id}`} style={{ justifySelf: "start" }}>
          Ver perfil
        </Link>
      </div>
    </article>
  )
}
