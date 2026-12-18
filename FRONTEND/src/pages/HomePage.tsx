import { useEffect, useState, type KeyboardEvent } from "react"
import { Link } from "react-router-dom"
import { AreaIcon } from "../components/AreaIcon.tsx"
import { AttendancePills } from "../components/AttendancePills.tsx"
import { CategoryBadge } from "../components/CategoryBadge.tsx"
import { Monogram } from "../components/Monogram.tsx"
import { SearchPanel } from "../components/SearchPanel.tsx"
import { api } from "../services/api.ts"
import { attendanceSummary, initials, monogramColor, priceLabel } from "../services/format.ts"
import { GROUP_TAB_LABEL } from "../services/categoryGroups.ts"
import type { Category, Job, Professional } from "../types/api.ts"
import home from "../styles/home.module.css"
import ui from "../styles/ui.module.css"

const steps = [
  ["1", "Busque o profissional", "Filtre por cidade, preço, nota e tipo de atendimento.", "/profissionais", "Encontrar profissionais"],
  ["2", "Diga para quem é o cuidado", "A pessoa da família entra na busca e na vaga, sem preencher tudo de novo.", "/minha-conta/familia", "Ver minha família"],
  ["3", "Publique a vaga", "Revise e publique. A contratação ainda não acontece por aqui.", "/publicar-vaga", "Publicar vaga"],
]

function availableLabel(count: number) {
  if (count === 0) return "Nenhum disponível"
  if (count === 1) return "1 disponível"
  return `${count.toLocaleString("pt-BR")} disponíveis`
}

function reviewLabel(count: number) {
  if (count === 0) return "Sem avaliações"
  if (count === 1) return "1 avaliação"
  return `${count.toLocaleString("pt-BR")} avaliações`
}

function topInGroup(categories: Category[], group: string) {
  return [...categories.filter((item) => item.group === group)].sort(
    (a, b) => b.professional_count - a.professional_count || a.name.localeCompare(b.name, "pt-BR"),
  )[0]
}

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [group, setGroup] = useState<string | null>(null)
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [people, setPeople] = useState<Professional[]>([])
  const [peopleLoading, setPeopleLoading] = useState(false)
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = "SeniorHub"
    let cancel = false
    Promise.all([api.categories(), api.jobs({ status: "aberta", page_size: 4 })])
      .then(([nextCategories, nextJobs]) => {
        if (cancel) return
        setCategories(nextCategories)
        setJobs(nextJobs.items)
        const first = nextCategories[0]
        if (!first) return
        const lead = topInGroup(nextCategories, first.group) ?? first
        setGroup(first.group)
        setCategoryId(lead.id)
      })
      .catch((err: unknown) => {
        if (!cancel) setError(err instanceof Error ? err.message : "Não foi possível carregar a página.")
      })
    return () => {
      cancel = true
    }
  }, [])

  useEffect(() => {
    const selected = categories.find((item) => item.id === categoryId)
    if (!selected) return
    let cancel = false
    setPeopleLoading(true)
    setPeople([])
    api
      .professionals({ category: selected.slug, sort: "rating", page_size: 3 })
      .then((page) => {
        if (!cancel) {
          setPeople(page.items)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancel) setError(err instanceof Error ? err.message : "Não foi possível carregar os profissionais.")
      })
      .finally(() => {
        if (!cancel) setPeopleLoading(false)
      })
    return () => {
      cancel = true
    }
  }, [categoryId, categories])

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

  const areas = categories.filter((item) => item.group === group)
  const selected = categories.find((item) => item.id === categoryId) ?? null

  function chooseGroup(key: string) {
    setGroup(key)
    const lead = topInGroup(categories, key)
    setCategoryId(lead?.id ?? null)
    setPeople([])
    setPeopleLoading(Boolean(lead))
  }

  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    if (tabs.length === 0 || !group) return
    event.preventDefault()
    const index = tabs.findIndex((tab) => tab.key === group)
    const step = event.key === "ArrowRight" ? 1 : -1
    const next = tabs[(index + step + tabs.length) % tabs.length]
    if (!next) return
    chooseGroup(next.key)
    document.getElementById(`aba-${next.key}`)?.focus()
  }

  return (
    <>
      <section className={home.finder}>
        <div className={ui.wrap}>
          <h1 className={home.thesis}>Encontre profissionais para cada tipo de cuidado</h1>
          <p className={home.lead}>Saúde, cuidado diário, transporte, atividades e apoio em casa.</p>
          <div className={home.finderSearch}>
            <SearchPanel />
          </div>
          {error ? <p className={ui.error}>{error}</p> : null}

          <div className={home.tabs} role="tablist" aria-label="Áreas de cuidado" onKeyDown={onTabKey}>
            {tabs.map((tab) => {
              const active = tab.key === group
              return (
                <button
                  key={tab.key}
                  id={`aba-${tab.key}`}
                  className={home.tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="painel-areas"
                  tabIndex={active ? 0 : -1}
                  title={tab.full}
                  onClick={() => chooseGroup(tab.key)}
                >
                  <span className={home.tabIcon}>
                    <AreaIcon group={tab.key} />
                  </span>
                  <span className={home.tabLabel}>{tab.label}</span>
                </button>
              )
            })}
          </div>

          <div id="painel-areas" role="tabpanel" aria-labelledby={group ? `aba-${group}` : undefined} className={home.panel}>
            <h2 className={home.visuallyHidden}>
              {selected ? `Profissionais de ${selected.name}` : "Profissionais"}
            </h2>
            <div className={home.areas}>
              {areas.map((category) => {
                const active = category.id === categoryId
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={home.area}
                    aria-pressed={active}
                    title={category.name}
                    onClick={() => {
                      setCategoryId(category.id)
                      setPeople([])
                      setPeopleLoading(true)
                    }}
                  >
                    <span className={home.areaName}>{category.name}</span>
                    <span className={home.areaMeta}>
                      <span>{availableLabel(category.professional_count)}</span>
                      {active && people.length > 0 ? (
                        <span className={home.faces} aria-hidden="true">
                          {people.slice(0, 3).map((person) => (
                            <span key={person.id} className={home.face} style={{ background: monogramColor(person.id) }}>
                              {initials(person.name)}
                            </span>
                          ))}
                        </span>
                      ) : null}
                    </span>
                  </button>
                )
              })}
            </div>

            {selected ? (
              <div className={home.panelHead}>
                <Link to={`/categorias/${selected.slug}`}>Ver todos</Link>
              </div>
            ) : (
              <p className={home.statusLine} role="status">{error ? null : "Carregando áreas…"}</p>
            )}

            {selected && peopleLoading ? (
              <p className={home.statusLine} role="status">Carregando profissionais…</p>
            ) : null}
            {selected && !peopleLoading && !error && people.length === 0 ? (
              <p className={home.statusLine}>
                Nenhum profissional nesta área ainda.{" "}
                <Link to="/categorias">Ver todas as categorias</Link>
              </p>
            ) : null}
            {selected && !peopleLoading && people.length > 0 ? (
              <div className={home.talent}>
                {people.map((person) => (
                  <article key={person.id} className={home.talentCard}>
                    <CategoryBadge group={person.category_group} label={person.category_name} />
                    <div className={home.who}>
                      <Monogram name={person.name} id={person.id} photoUrl={person.photo_url} />
                      <div>
                        <h3 className={ui.h3}>{person.name}</h3>
                        <p className={home.where}>{person.profession} · {person.city}, {person.state}</p>
                      </div>
                    </div>
                    <p className={home.meta}>
                      <strong>{priceLabel(person.reference_price, person.price_unit)}</strong>
                      <span className={home.rating}>
                        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                          <path fill="currentColor" d="M8 1.4 9.9 5.8l4.7.5-3.5 3.2.9 4.6L8 12.2 4 14.1l.9-4.6L1.4 6.3l4.7-.5L8 1.4Z" />
                        </svg>
                        {person.rating_avg.toFixed(1).replace(".", ",")}
                      </span>
                      <span className={home.reviews}>{reviewLabel(person.review_count)}</span>
                    </p>
                    <p className={home.blurb}>{person.summary}</p>
                    <AttendancePills modes={person} />
                    <div className={home.tags}>
                      {person.specialties.slice(0, 2).map((tag) => (
                        <span className={home.tag} key={tag}>{tag}</span>
                      ))}
                    </div>
                    <Link className={home.see} to={`/profissionais/${person.id}`}>
                      Ver perfil
                    </Link>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className={ui.wrap}>
        <section className={home.section} aria-labelledby="como">
          <h2 id="como" className={ui.h2}>Como funciona</h2>
          <div className={home.steps}>
            {steps.map(([index, title, text, to, action]) => (
              <article key={index} className={home.step}>
                <b>{index}</b>
                <h3 className={ui.h3}>{title}</h3>
                <p className={ui.mute}>{text}</p>
                <Link to={to}>{action}</Link>
              </article>
            ))}
          </div>
        </section>

        <section className={home.section} aria-labelledby="vagas" style={{ paddingBottom: 48 }}>
          <div className={home.sectionHead}>
            <h2 id="vagas" className={ui.h2}>Vagas recentes</h2>
            <Link to="/vagas">Ver vagas</Link>
          </div>
          <div className={home.jobs}>
            {jobs.map((job) => (
              <Link className={home.job} key={job.id} to={`/vagas/${job.id}`}>
                <div>
                  <CategoryBadge group={job.category_group} label={job.category_name} />
                  <h3>{job.title}</h3>
                  <p className={ui.mute}>{job.city} · {attendanceSummary(job)} · {job.frequency}</p>
                </div>
                <div className={home.pay}>
                  <strong>{priceLabel(job.estimated_value, job.price_unit)}</strong>
                  <p className={ui.mute}>{job.elderly_count} {job.elderly_count === 1 ? "pessoa" : "pessoas"}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
