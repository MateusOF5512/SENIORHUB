import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { CollapsibleFilters } from "../components/CollapsibleFilters.tsx"
import { EmptyState } from "../components/EmptyState.tsx"
import { Pagination } from "../components/Pagination.tsx"
import { ProfessionalCard } from "../components/ProfessionalCard.tsx"
import { useSession } from "../contexts/Session.tsx"
import { api } from "../services/api.ts"
import type { Category, Page, Professional } from "../types/api.ts"
import list from "../styles/listing.module.css"
import ui from "../styles/ui.module.css"

function read(params: URLSearchParams) {
  return {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    specialty: params.get("specialty") ?? "",
    city: params.get("city") ?? "",
    region: params.get("region") ?? "",
    price_min: params.get("price_min") ?? "",
    price_max: params.get("price_max") ?? "",
    min_rating: params.get("min_rating") ?? "",
    availability: params.get("availability") ?? "",
    home_visit: params.get("home_visit") === "1",
    in_person: params.get("in_person") === "1",
    remote_visit: params.get("remote_visit") === "1",
    price_unit: params.get("price_unit") ?? "",
    sort: params.get("sort") ?? "relevance",
    page: params.get("page") ?? "1",
  }
}

export function ProfessionalsPage() {
  const [params, setParams] = useSearchParams()
  const filters = read(params)
  const [draft, setDraft] = useState(filters)
  const [categories, setCategories] = useState<Category[]>([])
  const [result, setResult] = useState<Page<Professional> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const { forWhomId } = useSession()
  const [forWhomName, setForWhomName] = useState<string | null>(null)
  const { clientId } = useSession()

  useEffect(() => {
    document.title = "Profissionais · SeniorHub"
    setDraft(read(params))
  }, [params])

  useEffect(() => {
    api.categories().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    if (!clientId || !forWhomId) {
      setForWhomName(null)
      return
    }
    api.elderly(clientId).then((people) => {
      const person = people.find((item) => item.id === forWhomId)
      setForWhomName(person ? person.full_name.split(" ")[0] : null)
    }).catch(() => setForWhomName(null))
  }, [clientId, forWhomId])

  useEffect(() => {
    let cancel = false
    setLoading(true)
    api
      .professionals({
        q: filters.q,
        category: filters.category,
        specialty: filters.specialty,
        city: filters.city,
        region: filters.region,
        price_min: filters.price_min,
        price_max: filters.price_max,
        min_rating: filters.min_rating,
        availability: filters.availability,
        home_visit: filters.home_visit ? true : undefined,
        in_person: filters.in_person ? true : undefined,
        remote_visit: filters.remote_visit ? true : undefined,
        price_unit: filters.price_unit,
        sort: filters.sort,
        page: filters.page,
      })
      .then((page) => {
        if (!cancel) setResult(page)
      })
      .catch((err: unknown) => {
        if (!cancel) setError(err instanceof Error ? err.message : "Não foi possível carregar os profissionais.")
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
      ["q", next.q],
      ["category", next.category],
      ["specialty", next.specialty],
      ["city", next.city],
      ["region", next.region],
      ["price_min", next.price_min],
      ["price_max", next.price_max],
      ["min_rating", next.min_rating],
      ["availability", next.availability],
      ["price_unit", next.price_unit],
      ["sort", next.sort === "relevance" ? "" : next.sort],
      ["page", page === "1" ? "" : page],
    ]
    for (const [key, value] of entries) {
      if (value.trim()) search.set(key, value.trim())
    }
    if (next.home_visit) search.set("home_visit", "1")
    if (next.in_person) search.set("in_person", "1")
    if (next.remote_visit) search.set("remote_visit", "1")
    setParams(search)
  }

  return (
    <div className={`${ui.wrap} ${ui.page}`}>
      <div className={list.head}>
        <div>
          <h1 className={ui.h1}>Profissionais</h1>
          {forWhomName ? <p className={ui.mute}>Busca para {forWhomName}. O filtro não restringe a lista — ele segue com você até a vaga.</p> : null}
        </div>
        <label className={ui.field}>
          Ordenar
          <select
            className={ui.select}
            value={filters.sort}
            onChange={(event) => apply({ ...draft, sort: event.target.value })}
          >
            <option value="relevance">Mais relevantes</option>
            <option value="rating">Melhor avaliados</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
            <option value="recent">Mais recentes</option>
          </select>
        </label>
      </div>
      <div className={list.layout}>
        <CollapsibleFilters>
        <form
          className={list.filters}
          onSubmit={(event) => {
            event.preventDefault()
            apply(draft)
          }}
        >
          <label className={ui.field}>Busca
            <input className={ui.input} value={draft.q} onChange={(event) => setDraft({ ...draft, q: event.target.value })} />
          </label>
          <label className={ui.field}>Categoria
            <select className={ui.select} value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
              <option value="">Todas</option>
              {categories.map((item) => (
                <option key={item.id} value={item.slug}>{item.name}</option>
              ))}
            </select>
          </label>
          <label className={ui.field}>Especialidade
            <input className={ui.input} value={draft.specialty} onChange={(event) => setDraft({ ...draft, specialty: event.target.value })} />
          </label>
          <label className={ui.field}>Cidade
            <input className={ui.input} value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} />
          </label>
          <label className={ui.field}>Região
            <input className={ui.input} value={draft.region} onChange={(event) => setDraft({ ...draft, region: event.target.value })} />
          </label>
          <div className={ui.grid2}>
            <label className={ui.field}>Preço mín.
              <input className={ui.input} inputMode="decimal" value={draft.price_min} onChange={(event) => setDraft({ ...draft, price_min: event.target.value })} />
            </label>
            <label className={ui.field}>Preço máx.
              <input className={ui.input} inputMode="decimal" value={draft.price_max} onChange={(event) => setDraft({ ...draft, price_max: event.target.value })} />
            </label>
          </div>
          <label className={ui.field}>Nota mínima
            <select className={ui.select} value={draft.min_rating} onChange={(event) => setDraft({ ...draft, min_rating: event.target.value })}>
              <option value="">Qualquer</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
              <option value="4.5">4,5+</option>
            </select>
          </label>
          <label className={ui.field}>Disponibilidade
            <select className={ui.select} value={draft.availability} onChange={(event) => setDraft({ ...draft, availability: event.target.value })}>
              <option value="">Qualquer</option>
              <option value="disponivel">Disponível</option>
              <option value="agenda_limitada">Agenda limitada</option>
              <option value="indisponivel">Indisponível</option>
            </select>
          </label>
          <label className={ui.field}>Valor por
            <select className={ui.select} value={draft.price_unit} onChange={(event) => setDraft({ ...draft, price_unit: event.target.value })}>
              <option value="">Qualquer</option>
              <option value="hora">Hora</option>
              <option value="diaria">Diária</option>
              <option value="servico">Serviço</option>
            </select>
          </label>
          <label className={ui.check}><input type="checkbox" checked={draft.home_visit} onChange={(event) => setDraft({ ...draft, home_visit: event.target.checked })} /> Domiciliar</label>
          <label className={ui.check}><input type="checkbox" checked={draft.in_person} onChange={(event) => setDraft({ ...draft, in_person: event.target.checked })} /> Presencial</label>
          <label className={ui.check}><input type="checkbox" checked={draft.remote_visit} onChange={(event) => setDraft({ ...draft, remote_visit: event.target.checked })} /> Remoto</label>
          <button className={`${ui.btn} ${ui.primary}`} type="submit">Aplicar filtros</button>
          <button
            className={`${ui.btn} ${ui.ghost}`}
            type="button"
            onClick={() => {
              const cleared = { ...draft, q: "", category: "", specialty: "", city: "", region: "", price_min: "", price_max: "", min_rating: "", availability: "", home_visit: false, in_person: false, remote_visit: false, price_unit: "", sort: "relevance" }
              setDraft(cleared)
              apply(cleared)
            }}
          >
            Limpar filtros
          </button>
        </form>
        </CollapsibleFilters>
        <div className={list.list}>
          {loading ? <p role="status">Carregando…</p> : null}
          {error ? <p className={ui.error}>{error}</p> : null}
          {!loading && result && result.items.length === 0 ? (
            <EmptyState title="Nenhum profissional com esses filtros.">Limpe um filtro ou tente outra cidade.</EmptyState>
          ) : null}
          {result?.items.map((professional) => (
            <ProfessionalCard key={professional.id} professional={professional} />
          ))}
          {result ? (
            <Pagination
              page={result.page}
              pageSize={result.page_size}
              total={result.total}
              onPage={(page) => apply(read(params), String(page))}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
