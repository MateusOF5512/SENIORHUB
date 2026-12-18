import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { api } from "../services/api.ts"
import type { Client } from "../types/api.ts"

const STORAGE = "seniorhub.clientId"
const FOR_WHOM = "seniorhub.forWhom"

type SessionValue = {
  clientId: string | null
  client: Client | null
  ready: boolean
  favoriteIds: string[]
  forWhomId: string | null
  choose: (id: string) => void
  refresh: () => Promise<void>
  setForWhom: (id: string | null) => void
  toggleFavorite: (professionalId: string) => Promise<void>
}

const SessionContext = createContext<SessionValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [clientId, setClientId] = useState<string | null>(() => localStorage.getItem(STORAGE))
  const [client, setClient] = useState<Client | null>(null)
  const [ready, setReady] = useState(false)
  const [favoriteIds, setFavoriteIds] = useState<string[]>([])
  const [forWhomId, setForWhomId] = useState<string | null>(() => sessionStorage.getItem(FOR_WHOM))

  const choose = useCallback((id: string) => {
    localStorage.setItem(STORAGE, id)
    setClientId(id)
  }, [])

  const refresh = useCallback(async () => {
    if (!clientId) return
    const person = await api.client(clientId)
    setClient(person)
  }, [clientId])

  const setForWhom = useCallback((id: string | null) => {
    if (id) sessionStorage.setItem(FOR_WHOM, id)
    else sessionStorage.removeItem(FOR_WHOM)
    setForWhomId(id)
  }, [])

  useEffect(() => {
    let cancel = false
    async function load() {
      try {
        if (!clientId) {
          const people = await api.clients()
          if (cancel) return
          if (people[0]) {
            localStorage.setItem(STORAGE, people[0].id)
            setClientId(people[0].id)
            return
          }
          setClient(null)
        } else {
          const person = await api.client(clientId)
          if (!cancel) setClient(person)
        }
      } catch {
        if (cancel) return
        localStorage.removeItem(STORAGE)
        if (clientId) setClientId(null)
        setClient(null)
      } finally {
        if (!cancel) setReady(true)
      }
    }
    setReady(false)
    void load()
    return () => {
      cancel = true
    }
  }, [clientId])

  useEffect(() => {
    if (!clientId) {
      setFavoriteIds([])
      return
    }
    let cancel = false
    api
      .favorites(clientId)
      .then((items) => {
        if (!cancel) setFavoriteIds(items.map((item) => item.professional_id))
      })
      .catch(() => {
        if (!cancel) setFavoriteIds([])
      })
    return () => {
      cancel = true
    }
  }, [clientId])

  const toggleFavorite = useCallback(
    async (professionalId: string) => {
      if (!clientId) throw new Error("Escolha uma conta em Entrar para favoritar.")
      const had = favoriteIds.includes(professionalId)
      setFavoriteIds((current) =>
        had ? current.filter((id) => id !== professionalId) : [...current, professionalId],
      )
      try {
        if (had) await api.removeFavorite(clientId, professionalId)
        else await api.addFavorite(clientId, professionalId)
      } catch (error) {
        setFavoriteIds((current) =>
          had ? [...current, professionalId] : current.filter((id) => id !== professionalId),
        )
        throw error
      }
    },
    [clientId, favoriteIds],
  )

  const value = useMemo(
    () => ({ clientId, client, ready, favoriteIds, forWhomId, choose, refresh, setForWhom, toggleFavorite }),
    [clientId, client, ready, favoriteIds, forWhomId, choose, refresh, setForWhom, toggleFavorite],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const context = useContext(SessionContext)
  if (!context) throw new Error("Sessão ausente")
  return context
}
