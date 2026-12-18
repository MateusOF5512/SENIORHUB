import { useEffect, useState, type FormEvent } from "react"
import { useSession } from "../../contexts/Session.tsx"
import { useToast } from "../../contexts/Toast.tsx"
import { api } from "../../services/api.ts"
import { Monogram } from "../../components/Monogram.tsx"
import ui from "../../styles/ui.module.css"

export function ProfilePage() {
  const { client, refresh } = useSession()
  const toast = useToast()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = "Meu perfil · SeniorHub"
    if (!client) return
    setName(client.name)
    setEmail(client.email)
    setPhone(client.phone)
    setCity(client.city)
    setState(client.state)
  }, [client])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!client) return
    setError(null)
    try {
      await api.updateClient(client.id, { name, email, phone, city, state: state.toUpperCase() })
      await refresh()
      toast.push("Perfil salvo.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar o perfil.")
    }
  }

  if (!client) return <p role="status">Carregando…</p>

  return (
    <form className={ui.stack} onSubmit={(event) => void save(event)}>
      <h1 className={ui.h1}>Meu perfil</h1>
      <Monogram name={name || client.name} id={client.id} photoUrl={client.photo_url} />
      <div className={ui.grid2}>
        <label className={ui.field}>Nome<input className={ui.input} required minLength={3} value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className={ui.field}>E-mail<input className={ui.input} required type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className={ui.field}>Telefone<input className={ui.input} required minLength={8} value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
        <label className={ui.field}>Cidade<input className={ui.input} required value={city} onChange={(event) => setCity(event.target.value)} /></label>
        <label className={ui.field}>Estado<input className={ui.input} required minLength={2} maxLength={2} value={state} onChange={(event) => setState(event.target.value)} /></label>
      </div>
      {error ? <p className={ui.error}>{error}</p> : null}
      <button className={`${ui.btn} ${ui.primary}`} type="submit" style={{ justifySelf: "start" }}>Salvar perfil</button>
    </form>
  )
}
