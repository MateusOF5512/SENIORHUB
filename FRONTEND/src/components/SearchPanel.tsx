import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import home from "../styles/home.module.css"
import ui from "../styles/ui.module.css"
import { ForWhom } from "./ForWhom.tsx"

export function SearchPanel() {
  const navigate = useNavigate()
  const [q, setQ] = useState("")
  const [city, setCity] = useState("")

  function submit(event: FormEvent) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (q.trim()) params.set("q", q.trim())
    if (city.trim()) params.set("city", city.trim())
    navigate(`/profissionais?${params.toString()}`)
  }

  return (
    <form className={home.slab} onSubmit={submit}>
      <div className={home.search}>
        <input
          className={home.query}
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="Busque fisioterapia, cuidador, motorista…"
          aria-label="O que você está procurando?"
        />
        <input
          className={home.city}
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Cidade"
          aria-label="Cidade"
        />
        <button className={`${ui.btn} ${ui.primary}`} type="submit">Buscar</button>
      </div>
      <ForWhom />
    </form>
  )
}
