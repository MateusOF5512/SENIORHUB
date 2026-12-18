import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ProfessionalCard } from "../../components/ProfessionalCard.tsx"
import { useSession } from "../../contexts/Session.tsx"
import { api } from "../../services/api.ts"
import type { Professional } from "../../types/api.ts"
import ui from "../../styles/ui.module.css"

export function FavoritesPage() {
  const { clientId, favoriteIds } = useSession()
  const [items, setItems] = useState<Professional[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = "Favoritos · SeniorHub"
    if (!clientId) return
    const controller = new AbortController()
    setError(null)
    void api
      .favorites(clientId, { signal: controller.signal })
      .then((favorites) => {
        setItems(favorites.map((item) => item.professional))
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setError(err instanceof Error ? err.message : "Não foi possível carregar os favoritos.")
      })
    return () => controller.abort()
  }, [clientId, favoriteIds])

  return (
    <div className={ui.stack}>
      <h1 className={ui.h1}>Profissionais favoritos</h1>
      {error ? <p className={ui.error}>{error}</p> : null}
      {items.length === 0 && !error ? (
        <p>Nenhum favorito ainda. <Link to="/profissionais">Encontrar profissional</Link></p>
      ) : null}
      {items.map((professional) => <ProfessionalCard key={professional.id} professional={professional} />)}
    </div>
  )
}
