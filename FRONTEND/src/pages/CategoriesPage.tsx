import { useEffect, useMemo, useState, type KeyboardEvent } from "react"
import { Link } from "react-router-dom"
import { AreaIcon } from "../components/AreaIcon.tsx"
import { api } from "../services/api.ts"
import { GROUP_TAB_LABEL, availableLabel } from "../services/categoryGroups.ts"
import type { Category } from "../types/api.ts"
import cat from "../styles/categories.module.css"
import home from "../styles/home.module.css"
import ui from "../styles/ui.module.css"

function buildTabs(categories: Category[]) {
  const tabs: { key: string; label: string; full: string }[] = []
  const seen = new Set<string>()
  for (const category of categories) {
    if (seen.has(category.group)) continue
    seen.add(category.group)
    tabs.push({
      key: category.group,
      label: GROUP_TAB_LABEL[category.group] ?? category.group_label,
      full: category.group_label,
    })
  }
  return tabs
}

function SearchGlyph() {
  return (
    <svg className={cat.searchIcon} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [query, setQuery] = useState("")
  const [groupFilter, setGroupFilter] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = "Categorias · SeniorHub"
    let cancel = false
    api
      .categories()
      .then((items) => {
        if (!cancel) setCategories(items)
      })
      .catch((err: unknown) => {
        if (!cancel) {
          setError(err instanceof Error ? err.message : "Não foi possível carregar as categorias.")
        }
      })
      .finally(() => {
        if (!cancel) setLoading(false)
      })
    return () => {
      cancel = true
    }
  }, [])

  const tabs = useMemo(() => buildTabs(categories), [categories])

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase()
    return categories.filter((item) => {
      if (groupFilter && item.group !== groupFilter) return false
      if (!needle) return true
      const blob = `${item.name} ${item.group_label} ${item.description}`.toLocaleLowerCase()
      return blob.includes(needle)
    })
  }, [categories, query, groupFilter])

  const groups = useMemo(() => {
    const map = new Map<string, { label: string; items: Category[] }>()
    for (const category of visible) {
      const bucket = map.get(category.group) ?? { label: category.group_label, items: [] }
      bucket.items.push(category)
      map.set(category.group, bucket)
    }
    for (const bucket of map.values()) {
      bucket.items.sort((a, b) => b.professional_count - a.professional_count || a.name.localeCompare(b.name, "pt-BR"))
    }
    return map
  }, [visible])

  const orderedGroupKeys = useMemo(() => {
    const order = tabs.map((tab) => tab.key)
    return [...groups.keys()].sort((a, b) => {
      const ia = order.indexOf(a)
      const ib = order.indexOf(b)
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
    })
  }, [groups, tabs])

  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    const keys = [null, ...tabs.map((tab) => tab.key)]
    const current = groupFilter
    const index = keys.findIndex((key) => key === current)
    const step = event.key === "ArrowRight" ? 1 : -1
    const next = keys[(index + step + keys.length) % keys.length] ?? null
    event.preventDefault()
    setGroupFilter(next)
    const focusId = next === null ? "aba-todos" : `aba-${next}`
    document.getElementById(focusId)?.focus()
  }

  return (
    <>
      <section className={cat.hero}>
        <div className={ui.wrap}>
          <p className={ui.kicker}>Catálogo de serviços</p>
          <h1 className={cat.title}>Categorias</h1>
          <p className={cat.lead}>
            Navegue por área de cuidado e encontre o profissional certo. A lista cresce sem mudar o restante do site.
          </p>
          <div className={cat.toolbar}>
            <label className={cat.search}>
              <SearchGlyph />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar fisioterapia, enfermagem, transporte…"
                aria-label="Buscar categoria"
              />
            </label>
            <div className={cat.summary}>
              <span className={ui.pill}>{categories.length} serviços</span>
              {query.trim() ? <span className={`${ui.pill} ${ui.warn}`}>{visible.length} resultados</span> : null}
            </div>
          </div>
        </div>
      </section>

      <div className={`${ui.wrap} ${cat.body}`}>
        {error ? <p className={ui.error}>{error}</p> : null}
        {loading ? <p className={cat.loading} role="status">Carregando categorias…</p> : null}

        {!loading && !error && categories.length > 0 ? (
          <div className={cat.tabsWrap}>
            <div className={home.tabs} role="tablist" aria-label="Filtrar por área" onKeyDown={onTabKey}>
              <button
                id="aba-todos"
                type="button"
                role="tab"
                className={`${home.tab} ${home.tabTodos}`}
                aria-selected={groupFilter === null}
                tabIndex={groupFilter === null ? 0 : -1}
                onClick={() => setGroupFilter(null)}
              >
                <span className={home.tabIcon} aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <rect x="4" y="4" width="7" height="7" rx="1.5" />
                    <rect x="13" y="4" width="7" height="7" rx="1.5" />
                    <rect x="4" y="13" width="7" height="7" rx="1.5" />
                    <rect x="13" y="13" width="7" height="7" rx="1.5" />
                  </svg>
                </span>
                <span className={home.tabLabel}>Todas</span>
              </button>
              {tabs.map((tab) => {
                const active = groupFilter === tab.key
                return (
                  <button
                    key={tab.key}
                    id={`aba-${tab.key}`}
                    type="button"
                    role="tab"
                    className={home.tab}
                    aria-selected={active}
                    tabIndex={active ? 0 : -1}
                    title={tab.full}
                    onClick={() => setGroupFilter(tab.key)}
                  >
                    <span className={home.tabIcon}>
                      <AreaIcon group={tab.key} />
                    </span>
                    <span className={home.tabLabel}>{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}

        {!loading && !error && groups.size === 0 ? (
          <div className={cat.empty}>
            <p>Nenhuma categoria com esse nome.</p>
            {query.trim() || groupFilter ? (
              <button
                type="button"
                className={`${ui.btn} ${ui.quiet}`}
                onClick={() => {
                  setQuery("")
                  setGroupFilter(null)
                }}
              >
                Limpar filtros
              </button>
            ) : null}
          </div>
        ) : null}

        {orderedGroupKeys.map((key, sectionIndex) => {
          const group = groups.get(key)
          if (!group) return null
          const totalPros = group.items.reduce((sum, item) => sum + item.professional_count, 0)
          return (
            <section
              key={key}
              className={cat.block}
              style={{ animationDelay: `${sectionIndex * 0.06}s` }}
              aria-labelledby={`grupo-${key}`}
            >
              <header className={cat.blockHead}>
                <span className={cat.groupIcon}>
                  <AreaIcon group={key} size={24} />
                </span>
                <div>
                  <h2 id={`grupo-${key}`} className={cat.blockTitle}>
                    {group.label}
                  </h2>
                  <p className={cat.blockMeta}>
                    {group.items.length} {group.items.length === 1 ? "serviço" : "serviços"} ·{" "}
                    {availableLabel(totalPros)}
                  </p>
                </div>
              </header>
              <div className={cat.grid}>
                {group.items.map((item) => (
                  <Link key={item.id} className={cat.tile} to={`/categorias/${item.slug}`}>
                    <span className={cat.chevron} aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <h3 className={cat.tileName}>{item.name}</h3>
                    <p className={cat.tileDesc}>{item.description}</p>
                    <div className={cat.tileFoot}>
                      <span className={cat.count}>{availableLabel(item.professional_count)}</span>
                      <span className={ui.mute} style={{ fontSize: "0.88rem", fontWeight: 700 }}>
                        Ver profissionais
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}