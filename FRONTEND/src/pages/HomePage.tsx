import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Monogram } from "../components/Monogram.tsx"
import { SearchPanel } from "../components/SearchPanel.tsx"
import { api } from "../services/api.ts"
import { availabilityLabel, priceLabel } from "../services/format.ts"
import type { Category, Job, Professional } from "../types/api.ts"
import home from "../styles/home.module.css"
import ui from "../styles/ui.module.css"

const popular = [
  ["Fisioterapia em casa", "fisioterapia"],
  ["Cuidador diurno", "cuidador"],
  ["Motorista para consultas", "motorista"],
  ["Enfermagem domiciliar", "enfermagem"],
  ["Companhia à tarde", "companhia"],
  ["Oficina de memória", "memória"],
]

const steps = [
  ["1", "Busque o profissional", "Filtre por cidade, preço, nota e tipo de atendimento.", "/profissionais", "Encontrar profissionais"],
  ["2", "Diga para quem é o cuidado", "A pessoa da família entra na busca e na vaga, sem preencher tudo de novo.", "/minha-conta/familia", "Ver minha família"],
  ["3", "Publique a vaga", "Revise e publique. A contratação ainda não acontece por aqui.", "/publicar-vaga", "Publicar vaga"],
]

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [talent, setTalent] = useState<Professional[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = "SeniorHub"
    let cancel = false
    Promise.all([
      api.categories(),
      api.professionals({ sort: "rating", page_size: 6 }),
      api.jobs({ status: "aberta", page_size: 4 }),
    ])
      .then(([nextCategories, nextTalent, nextJobs]) => {
        if (cancel) return
        setCategories(nextCategories)
        setTalent(nextTalent.items)
        setJobs(nextJobs.items)
      })
      .catch((err: unknown) => {
        if (!cancel) setError(err instanceof Error ? err.message : "Não foi possível carregar a página.")
      })
    return () => {
      cancel = true
    }
  }, [])

  const ranked = [...categories].sort((a, b) => b.professional_count - a.professional_count).slice(0, 9)
  const groups = new Map<string, { label: string; items: Category[] }>()
  for (const category of categories) {
    const bucket = groups.get(category.group) ?? { label: category.group_label, items: [] }
    bucket.items.push(category)
    groups.set(category.group, bucket)
  }

  return (
    <>
      <section className={home.hero}>
        <div className={ui.wrap}>
          <h1 className={`${ui.h1} ${home.thesis}`}>Encontre profissionais de confiança para cuidar de quem você ama.</h1>
          <p className={home.lead}>
            Fisioterapia, cuidado diário, transporte e companhia. A busca começa pelo serviço e pela pessoa da família.
          </p>
          <SearchPanel />
          <div className={home.popular}>
            <span>Buscas frequentes</span>
            {popular.map(([label, query]) => (
              <Link key={query} to={`/profissionais?q=${encodeURIComponent(query)}`}>{label}</Link>
            ))}
          </div>
          {error ? <p className={ui.error}>{error}</p> : null}
        </div>
      </section>

      <div className={ui.wrap}>
        <section className={home.section} aria-labelledby="tipos">
          <div className={home.sectionHead}>
            <h2 id="tipos" className={ui.h2}>Profissionais para cada tipo de cuidado</h2>
            <Link to="/categorias">Ver categorias</Link>
          </div>
          <div className={home.roles}>
            {ranked.map((category) => (
              <Link className={home.role} key={category.id} to={`/categorias/${category.slug}`}>
                <span>{category.name}</span>
                <small>{category.professional_count === 1 ? "1 disponível" : `${category.professional_count} disponíveis`}</small>
              </Link>
            ))}
          </div>
        </section>

        <section className={home.section} aria-labelledby="destaques">
          <div className={home.sectionHead}>
            <h2 id="destaques" className={ui.h2}>Profissionais em destaque</h2>
            <Link to="/profissionais">Ver todos</Link>
          </div>
          <div className={home.talent}>
            {talent.map((person) => (
              <article key={person.id} className={home.talentCard}>
                <div className={home.who}>
                  <Monogram name={person.name} id={person.id} />
                  <div>
                    <h3 className={ui.h3}>{person.name}</h3>
                    <p className={ui.mute}>{person.profession}</p>
                    <p className={ui.mute}>{person.city}</p>
                  </div>
                </div>
                <p>
                  <strong>{person.rating_avg.toFixed(1).replace(".", ",")}</strong>
                  <span className={ui.mute}> ({person.review_count})</span>
                  <span> · {priceLabel(person.reference_price, person.price_unit)}</span>
                </p>
                <p>{person.summary}</p>
                <div className={home.tags}>
                  {person.specialties.slice(0, 3).map((tag) => (
                    <span className={home.tag} key={tag}>{tag}</span>
                  ))}
                  <span className={home.tag}>{availabilityLabel(person.availability)}</span>
                </div>
                <Link to={`/profissionais/${person.id}`}>Ver perfil</Link>
              </article>
            ))}
          </div>
        </section>

        <section className={home.section} aria-labelledby="grupos">
          <h2 id="grupos" className={ui.h2}>Por categoria</h2>
          <div className={home.groups} style={{ marginTop: 16 }}>
            {[...groups.entries()].map(([key, group]) => (
              <div key={key}>
                <h3>{group.label}</h3>
                {group.items.map((item) => (
                  <Link key={item.id} to={`/categorias/${item.slug}`}>
                    <span>{item.name}</span>
                    <small className={ui.mute}>{item.professional_count}</small>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </section>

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
                  <p className={ui.kicker}>{job.category_name}</p>
                  <h3>{job.title}</h3>
                  <p className={ui.mute}>{job.city} · {job.home_visit ? "Domiciliar" : "Presencial"} · {job.frequency}</p>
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
