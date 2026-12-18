import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { CollapsibleFilters } from "../components/CollapsibleFilters.tsx"
import { EmptyState } from "../components/EmptyState.tsx"
import { JobCard } from "../components/JobCard.tsx"
import { Pagination } from "../components/Pagination.tsx"
import { api } from "../services/api.ts"
import type { Category, Job, Page } from "../types/api.ts"
import list from "../styles/listing.module.css"
import ui from "../styles/ui.module.css"

function read(params: URLSearchParams) {
  return {
    category: params.get("category") ?? "",
    city: params.get("city") ?? "",
    attendance: params.get("attendance") ?? "",
    frequency: params.get("frequency") ?? "",
    pay_min: params.get("pay_min") ?? "",
    pay_max: params.get("pay_max") ?? "",
    status: params.get("status") ?? "",
    published_after: params.get("published_after") ?? "",
    page: params.get("page") ?? "1",
  }
}

export function JobsPage() {
  const [params, setParams] = useSearchParams()
  const filters = read(params)
  const [draft, setDraft] = useState(filters)
  const [categories, setCategories] = useState<Category[]>([])
  const [result, setResult] = useState<Page<Job> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.title = "Vagas · SeniorHub"
    setDraft(read(params))
  }, [params])

  useEffect(() => {
    api.categories().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    let cancel = false
    setLoading(true)
    api
      .jobs({
        category: filters.category,
        city: filters.city,
        attendance: filters.attendance,
        frequency: filters.frequency,
        pay_min: filters.pay_min,
        pay_max: filters.pay_max,
        status: filters.status,
        published_after: filters.published_after,
        page: filters.page,
      })
      .then((page) => {
        if (!cancel) setResult(page)
      })
      .catch((err: unknown) => {
        if (!cancel) setError(err instanceof Error ? err.message : "Não foi possível carregar as vagas.")
      })
      .finally(() => {
        if (!cancel) setLoading(false)
      })
    return () => {
      cancel = true
    }
  }, [params])

  function apply(next: typeof draft, page = "1") {
    const search = new URLSearchParams()
    const entries: [string, string][] = [
      ["category", next.category],
      ["city", next.city],
      ["attendance", next.attendance],
      ["frequency", next.frequency],
      ["pay_min", next.pay_min],
      ["pay_max", next.pay_max],
      ["status", next.status],
      ["published_after", next.published_after],
      ["page", page === "1" ? "" : page],
    ]
    for (const [key, value] of entries) {
      if (value.trim()) search.set(key, value.trim())
    }
    setParams(search)
  }

  return (
    <div className={`${ui.wrap} ${ui.page}`}>
      <h1 className={ui.h1}>Vagas</h1>
      <p className={ui.mute}>Pedidos publicados por famílias. Nada aqui contrata sozinho.</p>
      <div className={list.layout} style={{ marginTop: 18 }}>
        <CollapsibleFilters>
        <form className={list.filters} onSubmit={(event) => { event.preventDefault(); apply(draft) }}>
          <label className={ui.field}>Categoria
            <select className={ui.select} value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
              <option value="">Todas</option>
              {categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
            </select>
          </label>
          <label className={ui.field}>Cidade
            <input className={ui.input} value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} />
          </label>
          <label className={ui.field}>Atendimento
            <select className={ui.select} value={draft.attendance} onChange={(event) => setDraft({ ...draft, attendance: event.target.value })}>
              <option value="">Qualquer</option>
              <option value="domiciliar">Domiciliar</option>
              <option value="presencial">Presencial</option>
              <option value="remoto">Remoto</option>
            </select>
          </label>
          <label className={ui.field}>Jornada
            <input className={ui.input} value={draft.frequency} onChange={(event) => setDraft({ ...draft, frequency: event.target.value })} placeholder="Semanal, diária…" />
          </label>
          <label className={ui.field}>Remuneração mín.
            <input className={ui.input} inputMode="decimal" value={draft.pay_min} onChange={(event) => setDraft({ ...draft, pay_min: event.target.value })} />
          </label>
          <label className={ui.field}>Remuneração máx.
            <input className={ui.input} inputMode="decimal" value={draft.pay_max} onChange={(event) => setDraft({ ...draft, pay_max: event.target.value })} />
          </label>
          <label className={ui.field}>Publicada a partir de
            <input className={ui.input} type="date" value={draft.published_after} onChange={(event) => setDraft({ ...draft, published_after: event.target.value })} />
          </label>
          <label className={ui.field}>Status
            <select className={ui.select} value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>
              <option value="">Todos</option>
              <option value="aberta">Aberta</option>
              <option value="pausada">Pausada</option>
              <option value="preenchida">Preenchida</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </label>
          <button className={`${ui.btn} ${ui.primary}`} type="submit">Aplicar filtros</button>
          <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => {
            const cleared = { category: "", city: "", attendance: "", frequency: "", pay_min: "", pay_max: "", status: "", published_after: "", page: "1" }
            setDraft(cleared)
            apply(cleared)
          }}>Limpar filtros</button>
        </form>
        </CollapsibleFilters>
        <div className={list.list}>
          {loading ? <p role="status">Carregando…</p> : null}
          {error ? <p className={ui.error}>{error}</p> : null}
          {!loading && result && result.items.length === 0 ? (
            <EmptyState title="Nenhuma vaga com esses filtros.">Publique um pedido ou limpe os filtros.</EmptyState>
          ) : null}
          {result?.items.map((job) => <JobCard key={job.id} job={job} />)}
          {result ? (
            <Pagination page={result.page} pageSize={result.page_size} total={result.total} onPage={(page) => apply(read(params), String(page))} />
          ) : null}
        </div>
      </div>
    </div>
  )
}
