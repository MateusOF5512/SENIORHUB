import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { api } from "../services/api.ts"
import type { Category } from "../types/api.ts"
import home from "../styles/home.module.css"
import ui from "../styles/ui.module.css"

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [query, setQuery] = useState("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = "Categorias · SeniorHub"
    api.categories().then(setCategories).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Não foi possível carregar as categorias.")
    })
  }, [])

  const visible = categories.filter((item) => {
    const blob = `${item.name} ${item.group_label} ${item.description}`.toLocaleLowerCase()
    return blob.includes(query.trim().toLocaleLowerCase())
  })
  const groups = new Map<string, { label: string; items: Category[] }>()
  for (const category of visible) {
    const bucket = groups.get(category.group) ?? { label: category.group_label, items: [] }
    bucket.items.push(category)
    groups.set(category.group, bucket)
  }

  return (
    <div className={`${ui.wrap} ${ui.page}`}>
      <h1 className={ui.h1}>Categorias</h1>
      <p className={ui.mute}>Os serviços entram e saem da lista sem mudar o restante da navegação.</p>
      <label className={ui.field} style={{ maxWidth: 420, margin: "16px 0" }}>
        Buscar categoria
        <input className={ui.input} value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {error ? <p className={ui.error}>{error}</p> : null}
      {groups.size === 0 && !error ? <p>Nenhuma categoria com esse nome.</p> : null}
      {[...groups.entries()].map(([key, group]) => (
        <section key={key} className={home.group}>
          <h2 className={ui.h3}>{group.label}</h2>
          <div className={ui.stack}>
            {group.items.map((item) => (
              <Link key={item.id} to={`/categorias/${item.slug}`}>
                {item.name}
                <span className={ui.mute}> · {item.professional_count} {item.professional_count === 1 ? "profissional" : "profissionais"}</span>
                <span className={ui.mute}> — {item.description}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
