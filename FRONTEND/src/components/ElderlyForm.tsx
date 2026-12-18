import { useState, type FormEvent } from "react"
import type { Elderly, ElderlyWrite } from "../types/api.ts"
import ui from "../styles/ui.module.css"

const empty: ElderlyWrite = {
  full_name: "",
  birth_date: "",
  relationship: "",
  city: "",
  state: "SC",
  address: "",
  reference_contact: "",
  notes: "",
  mobility_aid: false,
  needs_companion: false,
  special_care: false,
  home_care: false,
  preferences: "",
}

export function toWrite(person: Elderly): ElderlyWrite {
  return {
    full_name: person.full_name,
    birth_date: person.birth_date,
    relationship: person.relationship,
    city: person.city,
    state: person.state,
    address: person.address,
    reference_contact: person.reference_contact,
    notes: person.notes,
    mobility_aid: person.mobility_aid,
    needs_companion: person.needs_companion,
    special_care: person.special_care,
    home_care: person.home_care,
    preferences: person.preferences,
  }
}

export function ElderlyForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: ElderlyWrite
  submitLabel: string
  onSubmit: (value: ElderlyWrite) => Promise<void>
}) {
  const [form, setForm] = useState<ElderlyWrite>(initial ?? empty)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  function set<K extends keyof ElderlyWrite>(key: K, value: ElderlyWrite[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setPending(true)
    try {
      await onSubmit({ ...form, state: form.state.toUpperCase() })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form className={ui.stack} onSubmit={(event) => void submit(event)}>
      <div className={ui.grid2}>
        <label className={ui.field}>Nome completo
          <input className={ui.input} required minLength={3} value={form.full_name} onChange={(event) => set("full_name", event.target.value)} />
        </label>
        <label className={ui.field}>Data de nascimento
          <input className={ui.input} required type="date" value={form.birth_date} onChange={(event) => set("birth_date", event.target.value)} />
        </label>
        <label className={ui.field}>Parentesco
          <input className={ui.input} required value={form.relationship} onChange={(event) => set("relationship", event.target.value)} />
        </label>
        <label className={ui.field}>Cidade
          <input className={ui.input} required value={form.city} onChange={(event) => set("city", event.target.value)} />
        </label>
        <label className={ui.field}>Estado
          <input className={ui.input} required minLength={2} maxLength={2} value={form.state} onChange={(event) => set("state", event.target.value)} />
        </label>
        <label className={ui.field}>Contato de referência
          <input className={ui.input} value={form.reference_contact} onChange={(event) => set("reference_contact", event.target.value)} />
        </label>
      </div>
      <label className={ui.field}>Endereço de atendimento
        <input className={ui.input} required minLength={5} value={form.address} onChange={(event) => set("address", event.target.value)} />
      </label>
      <label className={ui.field}>Observações para a contratação
        <textarea className={ui.area} maxLength={500} value={form.notes} onChange={(event) => set("notes", event.target.value)} />
      </label>
      <label className={ui.field}>Preferências de atendimento
        <input className={ui.input} value={form.preferences} onChange={(event) => set("preferences", event.target.value)} />
      </label>
      <div className={ui.grid2}>
        <label className={ui.check}><input type="checkbox" checked={form.mobility_aid} onChange={(event) => set("mobility_aid", event.target.checked)} /> Mobilidade assistida</label>
        <label className={ui.check}><input type="checkbox" checked={form.needs_companion} onChange={(event) => set("needs_companion", event.target.checked)} /> Precisa de acompanhamento</label>
        <label className={ui.check}><input type="checkbox" checked={form.special_care} onChange={(event) => set("special_care", event.target.checked)} /> Cuidados especiais</label>
        <label className={ui.check}><input type="checkbox" checked={form.home_care} onChange={(event) => set("home_care", event.target.checked)} /> Atendimento domiciliar</label>
      </div>
      {error ? <p className={ui.error}>{error}</p> : null}
      <button className={`${ui.btn} ${ui.primary}`} type="submit" disabled={pending} style={{ justifySelf: "start" }}>
        {pending ? "Salvando…" : submitLabel}
      </button>
    </form>
  )
}
