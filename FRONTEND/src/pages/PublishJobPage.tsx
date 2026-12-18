import { useEffect, useRef, useState, type FormEvent } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ElderlyForm } from "../components/ElderlyForm.tsx"
import { useSession } from "../contexts/Session.tsx"
import { api } from "../services/api.ts"
import { WEEKDAYS, attendanceSummary, money, weekdayLabel } from "../services/format.ts"
import type { Category, Elderly, ElderlyWrite, JobWrite } from "../types/api.ts"
import pub from "../styles/publishJob.module.css"
import ui from "../styles/ui.module.css"

type Draft = {
  title: string
  category_id: string
  specialty: string
  description: string
  professional_type: string
  elderly_ids: string[]
  elderly_count: number
  city: string
  state: string
  address: string
  home_visit: boolean
  in_person: boolean
  remote_visit: boolean
  attendance_notes: string
  weekdays: string[]
  schedule: string
  workload: string
  frequency: string
  start_date: string
  duration: string
  estimated_value: string
  payment_method: string
  price_unit: string
  requirements: string
  benefits: string
}

const blank: Draft = {
  title: "",
  category_id: "",
  specialty: "",
  description: "",
  professional_type: "",
  elderly_ids: [],
  elderly_count: 1,
  city: "",
  state: "SC",
  address: "",
  home_visit: false,
  in_person: true,
  remote_visit: false,
  attendance_notes: "",
  weekdays: [],
  schedule: "",
  workload: "",
  frequency: "",
  start_date: "",
  duration: "",
  estimated_value: "",
  payment_method: "Pix",
  price_unit: "hora",
  requirements: "",
  benefits: "",
}

const steps = ["Informações", "Atendimento", "Jornada", "Remuneração", "Revisão"]

const stepHints = [
  "Título, categoria e o que você precisa.",
  "Para quem é a vaga e onde acontece.",
  "Dias, horários e duração.",
  "Valor e forma de pagamento.",
  "Confira tudo antes de publicar.",
]

function validate(step: number, draft: Draft) {
  const errors: Record<string, string> = {}
  if (step === 0) {
    if (draft.title.trim().length < 6) errors.title = "Use um título com pelo menos 6 caracteres."
    if (!draft.category_id) errors.category_id = "Escolha uma categoria."
    if (draft.specialty.trim().length < 2) errors.specialty = "Informe a especialidade."
    if (draft.description.trim().length < 20) errors.description = "Descreva o pedido com pelo menos 20 caracteres."
    if (draft.professional_type.trim().length < 2) errors.professional_type = "Diga que tipo de profissional você procura."
  }
  if (step === 1) {
    if (draft.elderly_ids.length === 0) errors.elderly_ids = "Selecione uma pessoa ou cadastre agora."
    if (draft.elderly_count < draft.elderly_ids.length) errors.elderly_count = "A quantidade não pode ser menor que as pessoas selecionadas."
    if (draft.city.trim().length < 2) errors.city = "Informe a cidade."
    if (draft.state.trim().length !== 2) errors.state = "Use a sigla do estado, com 2 letras."
    if (draft.address.trim().length < 5) errors.address = "Informe o endereço de atendimento."
    if (!draft.home_visit && !draft.in_person && !draft.remote_visit) {
      errors.attendance_modes = "Marque pelo menos uma forma de atendimento."
    }
  }
  if (step === 2) {
    if (draft.weekdays.length === 0) errors.weekdays = "Marque ao menos um dia."
    if (draft.schedule.trim().length < 2) errors.schedule = "Informe o horário."
    if (!draft.workload.trim()) errors.workload = "Informe a carga horária."
    if (draft.frequency.trim().length < 2) errors.frequency = "Informe a frequência."
    if (!draft.start_date) errors.start_date = "Informe a data de início."
    if (draft.duration.trim().length < 2) errors.duration = "Informe a duração estimada."
  }
  if (step === 3) {
    const value = Number(draft.estimated_value.replace(",", "."))
    if (!Number.isFinite(value) || value <= 0) errors.estimated_value = "Informe um valor maior que zero."
    if (draft.payment_method.trim().length < 2) errors.payment_method = "Informe a forma de pagamento."
  }
  return errors
}

function payload(draft: Draft, clientId: string): JobWrite {
  return {
    client_id: clientId,
    title: draft.title.trim(),
    category_id: draft.category_id,
    specialty: draft.specialty.trim(),
    description: draft.description.trim(),
    professional_type: draft.professional_type.trim(),
    elderly_ids: draft.elderly_ids,
    elderly_count: draft.elderly_count,
    city: draft.city.trim(),
    state: draft.state.trim().toUpperCase(),
    address: draft.address.trim(),
    home_visit: draft.home_visit,
    in_person: draft.in_person,
    remote_visit: draft.remote_visit,
    attendance_notes: draft.attendance_notes.trim(),
    weekdays: draft.weekdays,
    schedule: draft.schedule.trim(),
    workload: draft.workload.trim(),
    frequency: draft.frequency.trim(),
    start_date: draft.start_date,
    duration: draft.duration.trim(),
    estimated_value: Number(draft.estimated_value.replace(",", ".")),
    payment_method: draft.payment_method.trim(),
    price_unit: draft.price_unit,
    requirements: draft.requirements.trim(),
    benefits: draft.benefits.trim(),
  }
}

export function PublishJobPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const { clientId, ready, forWhomId } = useSession()
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<Draft>(blank)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [categories, setCategories] = useState<Category[]>([])
  const [people, setPeople] = useState<Elderly[]>([])
  const [creatingPerson, setCreatingPerson] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [loaded, setLoaded] = useState(!editing)
  const appliedForWhom = useRef(false)

  useEffect(() => {
    document.title = editing ? "Editar vaga · SeniorHub" : "Publicar vaga · SeniorHub"
  }, [editing])

  useEffect(() => {
    api.categories().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    if (!clientId) return
    api.elderly(clientId).then(setPeople).catch(() => setPeople([]))
  }, [clientId])

  useEffect(() => {
    if (!editing || !id) return
    api.job(id).then((job) => {
      setDraft({
        title: job.title,
        category_id: job.category_id,
        specialty: job.specialty,
        description: job.description,
        professional_type: job.professional_type,
        elderly_ids: job.elderly.map((person) => person.id),
        elderly_count: job.elderly_count,
        city: job.city,
        state: job.state,
        address: job.address,
        home_visit: job.home_visit,
        in_person: job.in_person,
        remote_visit: job.remote_visit,
        attendance_notes: job.attendance_notes,
        weekdays: job.weekdays,
        schedule: job.schedule,
        workload: job.workload,
        frequency: job.frequency,
        start_date: job.start_date,
        duration: job.duration,
        estimated_value: String(job.estimated_value),
        payment_method: job.payment_method,
        price_unit: job.price_unit,
        requirements: job.requirements,
        benefits: job.benefits,
      })
      setLoaded(true)
    }).catch((err: unknown) => {
      setFormError(err instanceof Error ? err.message : "Não foi possível abrir a vaga.")
    })
  }, [editing, id])

  useEffect(() => {
    if (editing || appliedForWhom.current || !forWhomId) return
    const person = people.find((item) => item.id === forWhomId)
    if (!person) return
    appliedForWhom.current = true
    setDraft((current) => ({
      ...current,
      elderly_ids: current.elderly_ids.length ? current.elderly_ids : [person.id],
      elderly_count: Math.max(current.elderly_count, 1),
      city: current.city || person.city,
      state: current.state || person.state,
      address: current.address || person.address,
      home_visit: current.home_visit || person.home_care,
      attendance_notes: current.attendance_notes || person.preferences || person.notes,
    }))
  }, [editing, forWhomId, people])

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function toggleWeekday(code: string) {
    setDraft((current) => ({
      ...current,
      weekdays: current.weekdays.includes(code)
        ? current.weekdays.filter((item) => item !== code)
        : [...current.weekdays, code],
    }))
  }

  function togglePerson(person: Elderly) {
    setDraft((current) => {
      const has = current.elderly_ids.includes(person.id)
      const ids = has ? current.elderly_ids.filter((item) => item !== person.id) : [...current.elderly_ids, person.id]
      if (has) return { ...current, elderly_ids: ids, elderly_count: Math.max(ids.length, 1) }
      return {
        ...current,
        elderly_ids: ids,
        elderly_count: Math.max(current.elderly_count, ids.length),
        city: person.city,
        state: person.state,
        address: person.address,
        home_visit: person.home_care,
        attendance_notes: current.attendance_notes || person.preferences || person.notes,
      }
    })
  }

  async function addPerson(value: ElderlyWrite) {
    if (!clientId) return
    const created = await api.createElderly(clientId, value)
    setPeople((current) => [...current, created])
    togglePerson(created)
    setCreatingPerson(false)
  }

  function next() {
    const found = validate(step, draft)
    setErrors(found)
    if (Object.keys(found).length === 0) setStep((current) => Math.min(current + 1, 4))
  }

  async function publish(event: FormEvent) {
    event.preventDefault()
    if (!clientId) return
    for (let index = 0; index <= 3; index += 1) {
      const found = validate(index, draft)
      if (Object.keys(found).length) {
        setStep(index)
        setErrors(found)
        return
      }
    }
    setPending(true)
    setFormError(null)
    try {
      const body = payload(draft, clientId)
      const saved = editing && id ? await api.updateJob(id, body) : await api.createJob(body)
      navigate(`/vagas/${saved.id}`)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Não foi possível publicar a vaga.")
    } finally {
      setPending(false)
    }
  }

  if (ready && !clientId) {
    return (
      <div className={pub.shell}>
        <div className={pub.panel}>
          <h1 className={ui.h1}>{editing ? "Editar vaga" : "Publicar vaga"}</h1>
          <p className={pub.panelHint}>Entre com uma conta demonstrativa para publicar vagas e gerenciar sua família.</p>
          <Link className={`${ui.btn} ${ui.primary}`} to="/entrar" style={{ marginTop: 20 }}>
            Entrar
          </Link>
        </div>
      </div>
    )
  }
  if (!loaded) {
    return (
      <div className={pub.shell}>
        <p role="status" className={ui.mute}>Carregando…</p>
      </div>
    )
  }

  const categoryName = categories.find((item) => item.id === draft.category_id)?.name ?? "—"
  const selectedPeople = people.filter((person) => draft.elderly_ids.includes(person.id))

  const progress = ((step + 1) / steps.length) * 100

  return (
    <div className={pub.shell}>
      <header>
        <p className={ui.kicker}>Vagas</p>
        <h1 className={ui.h1}>{editing ? "Editar vaga" : "Publicar vaga"}</h1>
        <p className={pub.lead}>
          {editing
            ? "Atualize os dados da vaga em poucos passos."
            : "Descreva o que você precisa. Profissionais demonstrativos podem ver o anúncio na listagem."}
        </p>
      </header>

      <nav className={pub.stepper} aria-label="Etapas do formulário">
        <div className={pub.progress} aria-hidden="true">
          <div className={pub.progressBar} style={{ width: `${progress}%` }} />
        </div>
        <p className={pub.mobileStep}>
          Passo {step + 1} de {steps.length} · {steps[step]}
        </p>
        <ol className={pub.steps}>
          {steps.map((label, index) => (
            <li
              key={label}
              className={`${pub.stepItem} ${index === step ? pub.stepOn : ""} ${index < step ? pub.stepDone : ""}`}
            >
              <button
                type="button"
                className={pub.stepBtn}
                data-clickable={index < step ? "true" : "false"}
                aria-current={index === step ? "step" : undefined}
                onClick={() => index < step && setStep(index)}
              >
                <span className={pub.stepNum}>{index + 1}</span>
                <span className={pub.stepLabel}>{label}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {step === 4 ? (
        <form className={pub.panel} onSubmit={(event) => void publish(event)}>
          <h2 className={pub.panelTitle}>{steps[step]}</h2>
          <p className={pub.panelHint}>{stepHints[step]}</p>
          <div className={`${pub.panelBody} ${pub.review}`}>
            <section className={pub.reviewBlock}>
              <h3>Vaga</h3>
              <p>
                <strong>{draft.title}</strong>
                <br />
                {categoryName} · {draft.specialty} · {draft.professional_type}
              </p>
              <p style={{ marginTop: 10 }}>{draft.description}</p>
            </section>
            <section className={pub.reviewBlock}>
              <h3>Atendimento</h3>
              <p>
                {selectedPeople.map((person) => person.full_name.split(" ")[0]).join(", ") || "—"} · {draft.elderly_count}{" "}
                {draft.elderly_count === 1 ? "pessoa" : "pessoas"}
                <br />
                {draft.address}, {draft.city}/{draft.state.toUpperCase()} · {attendanceSummary(draft)}
              </p>
              {draft.attendance_notes ? <p style={{ marginTop: 10 }}>{draft.attendance_notes}</p> : null}
            </section>
            <section className={pub.reviewBlock}>
              <h3>Jornada</h3>
              <p>
                {draft.weekdays.map(weekdayLabel).join(", ")} · {draft.schedule}
                <br />
                {draft.frequency} · início {draft.start_date} · {draft.duration} ({draft.workload})
              </p>
            </section>
            <section className={pub.reviewBlock}>
              <h3>Remuneração</h3>
              <p>
                {money(Number(draft.estimated_value.replace(",", ".")) || 0)} · {draft.price_unit} · {draft.payment_method}
              </p>
              {draft.requirements || draft.benefits ? (
                <p style={{ marginTop: 10 }}>
                  {[draft.requirements, draft.benefits].filter(Boolean).join(" · ")}
                </p>
              ) : null}
            </section>
            <div className={pub.editRow}>
              <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => setStep(0)}>Informações</button>
              <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => setStep(1)}>Atendimento</button>
              <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => setStep(2)}>Jornada</button>
              <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => setStep(3)}>Remuneração</button>
            </div>
          </div>
          {formError ? <p className={ui.error}>{formError}</p> : null}
          <div className={`${pub.actions} ${pub.actionsEnd}`}>
            <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => setStep(3)}>Voltar</button>
            <button className={`${ui.btn} ${ui.primary}`} type="submit" disabled={pending}>
              {pending ? "Salvando…" : editing ? "Salvar alterações" : "Publicar vaga"}
            </button>
          </div>
        </form>
      ) : (
        <div className={pub.panel}>
          <h2 className={pub.panelTitle}>{steps[step]}</h2>
          <p className={pub.panelHint}>{stepHints[step]}</p>

          {step === 0 ? (
            <div className={pub.panelBody}>
              <label className={ui.field}>
                Título da vaga
                <input
                  className={ui.input}
                  placeholder="Ex.: Fisioterapia em casa para minha mãe"
                  value={draft.title}
                  onChange={(event) => set("title", event.target.value)}
                />
                {errors.title ? <small className={ui.error}>{errors.title}</small> : null}
              </label>
              <label className={ui.field}>
                Categoria
                <select className={ui.select} value={draft.category_id} onChange={(event) => set("category_id", event.target.value)}>
                  <option value="">Escolher categoria</option>
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
                {errors.category_id ? <small className={ui.error}>{errors.category_id}</small> : null}
              </label>
              <div className={ui.grid2}>
                <label className={ui.field}>
                  Especialidade
                  <input className={ui.input} placeholder="Mobilidade, companhia…" value={draft.specialty} onChange={(event) => set("specialty", event.target.value)} />
                  {errors.specialty ? <small className={ui.error}>{errors.specialty}</small> : null}
                </label>
                <label className={ui.field}>
                  Tipo de profissional
                  <input className={ui.input} placeholder="Fisioterapeuta, cuidador…" value={draft.professional_type} onChange={(event) => set("professional_type", event.target.value)} />
                  {errors.professional_type ? <small className={ui.error}>{errors.professional_type}</small> : null}
                </label>
              </div>
              <label className={ui.field}>
                Descrição
                <textarea
                  className={ui.area}
                  placeholder="Conte a rotina, o que importa para a família e o que espera do profissional."
                  value={draft.description}
                  onChange={(event) => set("description", event.target.value)}
                />
                {errors.description ? <small className={ui.error}>{errors.description}</small> : null}
              </label>
            </div>
          ) : null}

          {step === 1 ? (
            <div className={pub.panelBody}>
              <section className={pub.section}>
                <h3 className={pub.sectionTitle}>Para quem</h3>
                <p className={pub.sectionHint}>Selecione quem será atendido nesta vaga.</p>
                <div className={ui.chips}>
                  {people.map((person) => (
                    <button
                      key={person.id}
                      type="button"
                      className={ui.chip}
                      aria-pressed={draft.elderly_ids.includes(person.id)}
                      onClick={() => togglePerson(person)}
                    >
                      {person.full_name.split(" ")[0]}, {person.age ?? "—"} anos
                    </button>
                  ))}
                </div>
                {errors.elderly_ids ? <p className={ui.error}>{errors.elderly_ids}</p> : null}
                <button className={`${ui.btn} ${ui.quiet}`} type="button" onClick={() => setCreatingPerson((value) => !value)}>
                  {creatingPerson ? "Fechar cadastro" : "+ Cadastrar familiar"}
                </button>
              </section>
              {creatingPerson ? <ElderlyForm submitLabel="Salvar familiar" onSubmit={addPerson} /> : null}
              <p className={ui.mute}>Cidade e endereço vêm do cadastro. Mudar aqui não altera a ficha da pessoa.</p>
              <div className={ui.grid2}>
                <label className={ui.field}>
                  Quantidade de idosos
                  <input className={ui.input} type="number" min={1} max={10} value={draft.elderly_count} onChange={(event) => set("elderly_count", Number(event.target.value))} />
                  {errors.elderly_count ? <small className={ui.error}>{errors.elderly_count}</small> : null}
                </label>
              <section className={pub.section}>
                <h3 className={pub.sectionTitle}>Forma de atendimento</h3>
                <p className={pub.sectionHint}>Pode marcar mais de uma opção.</p>
                <div className={ui.chips}>
                  <button
                    type="button"
                    className={ui.chip}
                    aria-pressed={draft.home_visit}
                    onClick={() => set("home_visit", !draft.home_visit)}
                  >
                    Domiciliar
                  </button>
                  <button
                    type="button"
                    className={ui.chip}
                    aria-pressed={draft.in_person}
                    onClick={() => set("in_person", !draft.in_person)}
                  >
                    Presencial
                  </button>
                  <button
                    type="button"
                    className={ui.chip}
                    aria-pressed={draft.remote_visit}
                    onClick={() => set("remote_visit", !draft.remote_visit)}
                  >
                    Remoto
                  </button>
                </div>
                {errors.attendance_modes ? <p className={ui.error}>{errors.attendance_modes}</p> : null}
              </section>
                <label className={ui.field}>
                  Cidade
                  <input className={ui.input} value={draft.city} onChange={(event) => set("city", event.target.value)} />
                  {errors.city ? <small className={ui.error}>{errors.city}</small> : null}
                </label>
                <label className={ui.field}>
                  Estado
                  <input className={ui.input} maxLength={2} value={draft.state} onChange={(event) => set("state", event.target.value)} />
                  {errors.state ? <small className={ui.error}>{errors.state}</small> : null}
                </label>
              </div>
              <label className={ui.field}>
                Endereço do atendimento
                <input className={ui.input} value={draft.address} onChange={(event) => set("address", event.target.value)} />
                {errors.address ? <small className={ui.error}>{errors.address}</small> : null}
              </label>
              <label className={ui.field}>
                Informações desta vaga
                <textarea className={ui.area} placeholder="Detalhes que ajudam o profissional a entender o contexto." value={draft.attendance_notes} onChange={(event) => set("attendance_notes", event.target.value)} />
              </label>
            </div>
          ) : null}

          {step === 2 ? (
            <div className={pub.panelBody}>
              <section className={pub.section}>
                <h3 className={pub.sectionTitle}>Dias da semana</h3>
                <div className={ui.chips}>
                  {WEEKDAYS.map(([code, label]) => (
                    <button key={code} type="button" className={ui.chip} aria-pressed={draft.weekdays.includes(code)} onClick={() => toggleWeekday(code)}>
                      {label}
                    </button>
                  ))}
                </div>
                {errors.weekdays ? <p className={ui.error}>{errors.weekdays}</p> : null}
              </section>
              <div className={ui.grid2}>
                <label className={ui.field}>
                  Horários
                  <input className={ui.input} placeholder="08:30–10:00" value={draft.schedule} onChange={(event) => set("schedule", event.target.value)} />
                  {errors.schedule ? <small className={ui.error}>{errors.schedule}</small> : null}
                </label>
                <label className={ui.field}>
                  Carga horária
                  <input className={ui.input} placeholder="4h por semana" value={draft.workload} onChange={(event) => set("workload", event.target.value)} />
                  {errors.workload ? <small className={ui.error}>{errors.workload}</small> : null}
                </label>
                <label className={ui.field}>
                  Frequência
                  <input className={ui.input} placeholder="3 vezes por semana" value={draft.frequency} onChange={(event) => set("frequency", event.target.value)} />
                  {errors.frequency ? <small className={ui.error}>{errors.frequency}</small> : null}
                </label>
                <label className={ui.field}>
                  Data de início
                  <input className={ui.input} type="date" value={draft.start_date} onChange={(event) => set("start_date", event.target.value)} />
                  {errors.start_date ? <small className={ui.error}>{errors.start_date}</small> : null}
                </label>
              </div>
              <label className={ui.field}>
                Duração estimada
                <input className={ui.input} placeholder="2 meses, contínuo…" value={draft.duration} onChange={(event) => set("duration", event.target.value)} />
                {errors.duration ? <small className={ui.error}>{errors.duration}</small> : null}
              </label>
            </div>
          ) : null}

          {step === 3 ? (
            <div className={`${pub.panelBody} ${ui.grid2}`}>
              <label className={ui.field}>
                Valor estimado
                <input className={ui.input} inputMode="decimal" placeholder="140" value={draft.estimated_value} onChange={(event) => set("estimated_value", event.target.value)} />
                {errors.estimated_value ? <small className={ui.error}>{errors.estimated_value}</small> : null}
              </label>
              <label className={ui.field}>
                Unidade
                <select className={ui.select} value={draft.price_unit} onChange={(event) => set("price_unit", event.target.value)}>
                  <option value="hora">Por hora</option>
                  <option value="diaria">Por diária</option>
                  <option value="servico">Por serviço</option>
                </select>
              </label>
              <label className={ui.field}>
                Forma de pagamento
                <input className={ui.input} placeholder="Pix, transferência…" value={draft.payment_method} onChange={(event) => set("payment_method", event.target.value)} />
                {errors.payment_method ? <small className={ui.error}>{errors.payment_method}</small> : null}
              </label>
              <label className={ui.field}>
                Requisitos
                <input className={ui.input} placeholder="Experiência com idosos, referências…" value={draft.requirements} onChange={(event) => set("requirements", event.target.value)} />
              </label>
              <label className={ui.field} style={{ gridColumn: "1 / -1" }}>
                Condições adicionais
                <input className={ui.input} placeholder="Intervalo, almoço, materiais…" value={draft.benefits} onChange={(event) => set("benefits", event.target.value)} />
              </label>
            </div>
          ) : null}

          <div className={`${pub.actions} ${step === 0 ? pub.actionsEnd : ""}`}>
            {step > 0 ? (
              <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => setStep((current) => current - 1)}>Voltar</button>
            ) : null}
            <button className={`${ui.btn} ${ui.primary}`} type="button" onClick={next}>Continuar</button>
          </div>
        </div>
      )}
    </div>
  )
}
