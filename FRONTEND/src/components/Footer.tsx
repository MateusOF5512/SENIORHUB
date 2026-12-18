import ui from "../styles/ui.module.css"

export function Footer() {
  return (
    <footer className={ui.footer}>
      <div className={ui.wrap}>
        <strong>SeniorHub</strong>
        <p>Dados demonstrativos. Nesta versão não há contratação, pagamento nem contato real com profissionais.</p>
      </div>
    </footer>
  )
}
