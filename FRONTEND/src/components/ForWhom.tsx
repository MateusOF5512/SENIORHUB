import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSession } from "../contexts/Session.tsx"
import { api } from "../services/api.ts"
import type { Elderly } from "../types/api.ts"
import home from "../styles/home.module.css"
import ui from "../styles/ui.module.css"

export function ForWhom() {
  const { clientId, forWhomId, setForWhom } = useSession()
  const [people, setPeople] = useState<Elderly[]>([])

  useEffect(() => {
    if (!clientId) return
    let cancel = false
    api.elderly(clientId).then((items) => {
      if (cancel) return
      setPeople(items)
      if (forWhomId && !items.some((item) => item.id === forWhomId)) setForWhom(null)
    }).catch(() => {
      if (!cancel) setPeople([])
    })
    return () => {
      cancel = true
    }
  }, [clientId, forWhomId, setForWhom])

  return (
    <div className={home.forWhom}>
      <strong>Para quem</strong>
      {people.length === 0 ? (
        <span className={ui.mute}>
          Nenhuma pessoa ainda. <Link to="/minha-conta/familia">Cadastrar familiar</Link>
        </span>
      ) : (
        <div className={ui.chips} role="group" aria-label="Pessoa da família">
          {people.map((person) => (
            <button
              key={person.id}
              type="button"
              className={ui.chip}
              aria-pressed={forWhomId === person.id}
              onClick={() => setForWhom(forWhomId === person.id ? null : person.id)}
            >
              {person.full_name.split(" ")[0]}, {person.age ?? "—"}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
