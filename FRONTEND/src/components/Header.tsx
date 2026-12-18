import { NavLink } from "react-router-dom"
import { useSession } from "../contexts/Session.tsx"
import { firstName } from "../services/format.ts"
import ui from "../styles/ui.module.css"
import { Wordmark } from "./Wordmark.tsx"

const links = [
  ["/profissionais", "Encontrar profissionais"],
  ["/categorias", "Categorias"],
  ["/vagas", "Vagas"],
  ["/publicar-vaga", "Publicar vaga"],
]

export function Header() {
  const { client } = useSession()
  return (
    <header className={ui.header}>
      <a className="skip" href="#conteudo">Ir para o conteúdo</a>
      <div className={`${ui.wrap} ${ui.bar}`}>
        <Wordmark />
        <nav className={ui.nav} aria-label="Principal">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className={ui.actions}>
          {client ? (
            <NavLink className={`${ui.btn} ${ui.ghost}`} to="/minha-conta">
              {firstName(client.name)}
            </NavLink>
          ) : (
            <NavLink className={`${ui.btn} ${ui.ghost}`} to="/entrar">Entrar</NavLink>
          )}
          <NavLink className={`${ui.btn} ${ui.primary}`} to="/cadastrar">Cadastrar</NavLink>
        </div>
      </div>
    </header>
  )
}
