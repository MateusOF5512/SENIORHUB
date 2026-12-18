import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { EmptyState } from "../components/EmptyState.tsx"
import { ProfessionalCard } from "../components/ProfessionalCard.tsx"
import { api } from "../services/api.ts"
import type { Category, Professional } from "../types/api.ts"
import ui from "../styles/ui.module.css"

export function CategoryPage() {
  const { slug = "" } = useParams()
  const [category, setCategory] = useState<Category | null>(null)
  const [items, setItems] = useState<Professional[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancel = false
    Promise.all([api.category(slug), api.categoryProfessionals(slug, { page_size: 24 })])
      .then(([nextCategory, page]) => {
        if (cancel) return
        setCategory(nextCategory)
        setItems(page.items)
        document.title = `${nextCategory.name} · SeniorHub`
      })
      .catch((err: unknown) => {
        if (!cancel) setError(err instanceof Error ? err.message : "Categoria não encontrada.")
      })
    return () => {
      cancel = true
    }
  }, [slug])

  if (error) {
    return (
      <div className={`${ui.wrap} ${ui.page}`}>
        <p className={ui.error}>{error}</p>
        <Link to="/categorias">Voltar às categorias</Link>
      </div>
    )
  }
  if (!category) return <div className={`${ui.wrap} ${ui.page}`}><p role="status">Carregando…</p></div>

  return (
    <div className={`${ui.wrap} ${ui.page} ${ui.stack}`}>
      <p className={ui.kicker}>{category.group_label}</p>
      <h1 className={ui.h1}>{category.name}</h1>
      <p className={ui.mute}>{category.description}</p>
      {items.length === 0 ? (
        <EmptyState title="Nenhum profissional nesta categoria ainda.">
          <Link to="/profissionais">Ver todas as pessoas</Link>
        </EmptyState>
      ) : (
        items.map((professional) => <ProfessionalCard key={professional.id} professional={professional} />)
      )}
    </div>
  )
}
