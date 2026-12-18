import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { ElderlyForm, toWrite } from "../../components/ElderlyForm.tsx"
import { useSession } from "../../contexts/Session.tsx"
import { useToast } from "../../contexts/Toast.tsx"
import { api } from "../../services/api.ts"
import type { Elderly, ElderlyWrite } from "../../types/api.ts"
import ui from "../../styles/ui.module.css"

export function FamilyPage() {
  const { clientId } = useSession()
  const toast = useToast()
  const [params] = useSearchParams()
  const [people, setPeople] = useState<Elderly[]>([])
  const [error, setError] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(params.get("novo") === "1" ? "new" : null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  async function load(id: string) {
    const items = await api.elderly(id)
    setPeople(items)
  }

  useEffect(() => {
    document.title = "Minha família · SeniorHub"
    if (!clientId) return
    load(clientId).catch((err: unknown) => setError(err instanceof Error ? err.message : "Não foi possível carregar a família."))
  }, [clientId])

  async function create(value: ElderlyWrite) {
    if (!clientId) return
    await api.createElderly(clientId, value)
    await load(clientId)
    setEditing(null)
    toast.push("Familiar salvo.")
  }

  async function update(person: Elderly, value: ElderlyWrite) {
    if (!clientId) return
    await api.updateElderly(person.id, value)
    await load(clientId)
    setEditing(null)
    toast.push("Cadastro atualizado.")
  }

  async function remove(person: Elderly) {
    if (!clientId) return
    await api.deleteElderly(person.id)
    await load(clientId)
    setConfirmId(null)
    setOpenId(null)
    toast.push("Cadastro excluído.")
  }

  return (
    <div className={ui.stack}>
      <div className={ui.row} style={{ justifyContent: "space-between" }}>
        <h1 className={ui.h1}>Minha família</h1>
        <button className={`${ui.btn} ${ui.primary}`} type="button" onClick={() => setEditing(editing === "new" ? null : "new")}>
          Cadastrar familiar
        </button>
      </div>
      <p className={ui.mute}>Pessoas sob seus cuidados. Os dados ficam no arquivo local desta demonstração, sem prontuário.</p>
      {error ? <p className={ui.error}>{error}</p> : null}
      {editing === "new" ? (
        <div className={ui.card}><ElderlyForm submitLabel="Salvar familiar" onSubmit={create} /></div>
      ) : null}
      {people.length === 0 ? <p>Nenhuma pessoa ainda. Cadastre quem vai receber o cuidado para não repetir os dados em cada vaga.</p> : null}
      {people.map((person) => (
        <article key={person.id} className={ui.card}>
          <h2 className={ui.h3}>{person.full_name}</h2>
          <p className={ui.mute}>{person.age ?? "—"} anos · {person.relationship} · {person.city}</p>
          <p>{person.notes || person.preferences || "Sem observações."}</p>
          <div className={ui.row}>
            <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => setOpenId(openId === person.id ? null : person.id)}>
              {openId === person.id ? "Ocultar informações" : "Ver informações"}
            </button>
            <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => setEditing(editing === person.id ? null : person.id)}>
              Editar cadastro
            </button>
          </div>
          {openId === person.id ? (
            <dl className={ui.dl} style={{ marginTop: 12 }}>
              <dt>Nascimento</dt><dd>{person.birth_date.split("-").reverse().join("/")}</dd>
              <dt>Endereço</dt><dd>{person.address}</dd>
              <dt>Contato</dt><dd>{person.reference_contact || "—"}</dd>
              <dt>Preferências</dt><dd>{person.preferences || "—"}</dd>
              <dt>Apoios</dt>
              <dd>
                {[
                  person.mobility_aid ? "mobilidade assistida" : "",
                  person.needs_companion ? "acompanhamento" : "",
                  person.special_care ? "cuidados especiais" : "",
                  person.home_care ? "domicílio" : "",
                ].filter(Boolean).join(", ") || "Nenhum informado"}
              </dd>
            </dl>
          ) : null}
          {editing === person.id ? (
            <div style={{ marginTop: 12 }}>
              <ElderlyForm initial={toWrite(person)} submitLabel="Salvar familiar" onSubmit={(value) => update(person, value)} />
            </div>
          ) : null}
          <div className={ui.row} style={{ marginTop: 8 }}>
            {confirmId === person.id ? (
              <>
                <span>Excluir o cadastro de {person.full_name.split(" ")[0]}?</span>
                <button className={`${ui.btn} ${ui.danger}`} type="button" onClick={() => void remove(person)}>Excluir cadastro</button>
                <button className={`${ui.btn} ${ui.ghost}`} type="button" onClick={() => setConfirmId(null)}>Manter</button>
              </>
            ) : (
              <button className={`${ui.btn} ${ui.quiet}`} type="button" onClick={() => setConfirmId(person.id)}>Excluir cadastro</button>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
