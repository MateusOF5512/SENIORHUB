import { NavLink, Outlet } from "react-router-dom"
import acct from "../styles/account.module.css"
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
    <div className={`${ui.wrap} ${ui.page} ${acct.shell}`}>
      <aside className={acct.aside}>
        <p className={acct.asideTitle}>Conta</p>
        <nav className={acct.menu} aria-label="Conta">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/minha-conta"}>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className={acct.main}>
        <Outlet />
      </main>
    </div>
  )
}
