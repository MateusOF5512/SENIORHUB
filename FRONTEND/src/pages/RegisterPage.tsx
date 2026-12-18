import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useSession } from "../contexts/Session.tsx"
import { api } from "../services/api.ts"
import reg from "../styles/register.module.css"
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
    <div className={reg.shell}>
      <header className={reg.hero}>
        <p className={ui.kicker}>Conta</p>
        <h1 className={ui.h1}>Cadastrar</h1>
        <p className={reg.lead}>
          Abra sua conta familiar para cadastrar quem precisa de cuidado, publicar vagas e salvar profissionais.
        </p>
      </header>

      <form className={reg.panel} onSubmit={(event) => void submit(event)}>
        <div>
          <h2 className={reg.panelTitle}>Nova conta</h2>
          <p className={reg.panelHint}>Use dados reais ou fictícios — esta versão é demonstrativa e não pede senha.</p>
        </div>

        <p className={reg.notice} role="note">
          Depois de criar a conta, você entra direto em <strong>Minha conta</strong>. Para voltar depois, use{" "}
          <strong>Entrar</strong> e escolha seu nome na lista.
        </p>

        <div className={reg.panelBody}>
          <section className={reg.section} aria-labelledby="register-personal">
            <h3 className={reg.sectionTitle} id="register-personal">
              Dados pessoais
            </h3>
            <div className={reg.sectionFields}>
              <label className={ui.field}>
                <span>Nome completo</span>
                <input
                  className={ui.input}
                  required
                  minLength={3}
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Como aparece para profissionais"
                />
              </label>
              <label className={ui.field}>
                <span>E-mail</span>
                <input
                  className={ui.input}
                  required
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="voce@email.com"
                />
              </label>
              <label className={ui.field}>
                <span>Telefone</span>
                <input
                  className={ui.input}
                  required
                  minLength={8}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="Com DDD"
                />
              </label>
            </div>
          </section>

          <section className={reg.section} aria-labelledby="register-location">
            <h3 className={reg.sectionTitle} id="register-location">
              Onde você está
            </h3>
            <div className={reg.locationRow}>
              <label className={ui.field}>
                <span>Cidade</span>
                <input
                  className={ui.input}
                  required
                  autoComplete="address-level2"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="Sua cidade"
                />
              </label>
              <label className={ui.field}>
                <span>UF</span>
                <input
                  className={`${ui.input} ${reg.stateInput}`}
                  required
                  minLength={2}
                  maxLength={2}
                  autoComplete="address-level1"
                  aria-label="Estado (sigla com 2 letras)"
                  value={state}
                  onChange={(event) => setState(event.target.value.toUpperCase().slice(0, 2))}
                  placeholder="SC"
                />
              </label>
            </div>
          </section>
        </div>

        {error ? (
          <p className={ui.error} role="alert" style={{ marginTop: 18 }}>
            {error}
          </p>
        ) : null}

        <div className={reg.actions}>
          <p className={reg.footerLink}>
            Já tem conta? <Link to="/entrar">Entrar</Link>
          </p>
          <div className={reg.actionsPrimary}>
            <button className={`${ui.btn} ${ui.primary}`} type="submit" disabled={pending}>
              {pending ? "Criando conta…" : "Criar conta"}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}