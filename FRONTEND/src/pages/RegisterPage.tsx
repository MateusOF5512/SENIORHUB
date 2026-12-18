import { useEffect, useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { useSession } from "../contexts/Session.tsx"
import { api } from "../services/api.ts"
import ui from "../styles/ui.module.css"

export function RegisterPage() {
  const navigate = useNavigate()
  const { choose } = useSession()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("SC")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    document.title = "Cadastrar · SeniorHub"
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      const client = await api.createClient({ name, email, phone, city, state: state.toUpperCase() })
      choose(client.id)
      navigate("/minha-conta")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível criar a conta.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form className={`${ui.wrap} ${ui.page} ${ui.stack}`} style={{ maxWidth: 640 }} onSubmit={(event) => void submit(event)}>
      <h1 className={ui.h1}>Cadastrar</h1>
      <p className={ui.mute}>Cria uma conta local para publicar vagas e cadastrar familiares. Sem senha nesta versão.</p>
      <label className={ui.field}>Nome<input className={ui.input} required minLength={3} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label className={ui.field}>E-mail<input className={ui.input} required type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label className={ui.field}>Telefone<input className={ui.input} required minLength={8} value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
      <div className={ui.grid2}>
        <label className={ui.field}>Cidade<input className={ui.input} required value={city} onChange={(event) => setCity(event.target.value)} /></label>
        <label className={ui.field}>Estado<input className={ui.input} required minLength={2} maxLength={2} value={state} onChange={(event) => setState(event.target.value)} /></label>
      </div>
      {error ? <p className={ui.error}>{error}</p> : null}
      <button className={`${ui.btn} ${ui.primary}`} type="submit" disabled={pending} style={{ justifySelf: "start" }}>
        {pending ? "Salvando…" : "Criar conta"}
      </button>
    </form>
  )
}
