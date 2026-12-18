import { Link } from "react-router-dom"
import { useSession } from "../contexts/Session.tsx"
import { useToast } from "../contexts/Toast.tsx"
import { availabilityLabel, priceLabel } from "../services/format.ts"
import type { Professional } from "../types/api.ts"
import card from "../styles/serviceCard.module.css"
import ui from "../styles/ui.module.css"
import { AttendancePills } from "./AttendancePills.tsx"
import { CategoryBadge } from "./CategoryBadge.tsx"
import { Monogram } from "./Monogram.tsx"

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20.5s-6.2-4.1-8.4-7.6C1.8 10.1 3.6 6.8 7 6.3c1.9-.3 3.7.5 5 2 1.3-1.5 3.1-2.3 5-2 3.4.5 5.2 3.8 3.4 6.6C18.2 16.4 12 20.5 12 20.5Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ProfessionalCard({ professional }: { professional: Professional }) {
  const { favoriteIds, toggleFavorite, clientId } = useSession()
  const toast = useToast()
  const saved = favoriteIds.includes(professional.id)
  const profileTo = `/profissionais/${professional.id}`
  const availabilityClass =
    professional.availability === "disponivel" ? ui.ok : professional.availability === "indisponivel" ? ui.bad : ui.warn

  async function favorite(event: { preventDefault: () => void; stopPropagation: () => void }) {
    event.preventDefault()
    event.stopPropagation()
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
    <article className={card.shell}>
      <div className={card.body}>
        <Link className={card.photoLink} to={profileTo} aria-label={`Ver perfil de ${professional.name}`}>
          <Monogram name={professional.name} id={professional.id} photoUrl={professional.photo_url} />
        </Link>
        <div className={card.main}>
          <div className={card.proHead}>
            <div className={card.identity}>
              <div className={card.nameRow}>
                <Link className={card.nameLink} to={profileTo}>
                  <h3 className={ui.h3}>{professional.name}</h3>
                </Link>
                <span className={`${ui.pill} ${availabilityClass}`}>{availabilityLabel(professional.availability)}</span>
              </div>
              <CategoryBadge
                group={professional.category_group}
                label={professional.category_name ?? professional.profession}
                plain
              />
              <p className={card.role}>
                {professional.profession} · {professional.city}, {professional.state}
              </p>
            </div>
            <div className={card.proActions}>
              <button
                type="button"
                className={card.heartBtn}
                data-saved={saved}
                aria-label={saved ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                aria-pressed={saved}
                onClick={(event) => void favorite(event)}
              >
                <HeartIcon filled={saved} />
              </button>
              <Link className={`${ui.btn} ${ui.primary} ${card.profileBtn}`} to={profileTo}>
                Ver perfil
              </Link>
            </div>
          </div>
          <p className={card.specialties}>{professional.specialties.join(" · ")}</p>
          <p className={card.summary}>{professional.summary}</p>
          <div className={card.metrics}>
            <span className={card.rating}>
              {professional.rating_avg.toFixed(1).replace(".", ",")} ★ ({professional.review_count})
            </span>
            <span className={card.price}>{priceLabel(professional.reference_price, professional.price_unit)}</span>
          </div>
          <AttendancePills modes={professional} />
        </div>
      </div>
    </article>
  )
}