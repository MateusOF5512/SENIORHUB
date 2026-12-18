import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useSession } from "../contexts/Session.tsx"
import { api } from "../services/api.ts"
import type { ClientPublic } from "../types/api.ts"
import ui from "../styles/ui.module.css"

export function LoginPage() {
  const [people, setPeople] = useState<ClientPublic[]>([])
  const [error, setError] = useState<string | null>(null)
  const { choose } = useSession()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = "Entrar · SeniorHub"
    api.clients().then(setPeople).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Não foi possível listar as contas.")
    })
  }, [])

  return (
    <div className={`${ui.wrap} ${ui.page} ${ui.stack}`} style={{ maxWidth: 640 }}>
      <h1 className={ui.h1}>Entrar</h1>
      <p className={ui.banner}>Conta demonstrativa, sem senha. Trocar de pessoa só muda de quem são a família, as vagas e os favoritos.</p>
      {error ? <p className={ui.error}>{error}</p> : null}
      {people.map((person) => (
        <button
          key={person.id}
          className={`${ui.btn} ${ui.ghost}`}
          type="button"
          onClick={() => {
            choose(person.id)
            navigate("/minha-conta")
          }}
        >
          Continuar como {person.name} · {person.city}
        </button>
      ))}
    </div>
  )
}
