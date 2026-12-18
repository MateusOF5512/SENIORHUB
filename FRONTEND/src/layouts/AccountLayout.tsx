import { NavLink, Outlet } from "react-router-dom"
import ui from "../styles/ui.module.css"

const links = [
  ["/minha-conta", "Visão geral"],
  ["/minha-conta/perfil", "Meu perfil"],
  ["/minha-conta/familia", "Minha família"],
  ["/minha-conta/vagas", "Minhas vagas"],
  ["/minha-conta/favoritos", "Profissionais favoritos"],
]

export function AccountLayout() {
  return (
    <div className={`${ui.wrap} ${ui.page} ${ui.side}`}>
      <nav className={ui.menu} aria-label="Conta">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === "/minha-conta"}>
            {label}
          </NavLink>
        ))}
      </nav>
      <div>
        <Outlet />
      </div>
    </div>
  )
}
