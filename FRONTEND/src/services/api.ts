import type {
  Category,
  Client,
  ClientPublic,
  ClientWrite,
  Dashboard,
  Elderly,
  ElderlyWrite,
  Favorite,
  Job,
  JobDetail,
  JobWrite,
  Page,
  Professional,
  ProfessionalDetail,
  Query,
} from "../types/api.ts"

const BASE =
  import.meta.env.VITE_API_URL ??
  `${window.location.protocol}//${window.location.hostname}:8000/api/v1`

export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

function query(params?: Query) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === "") continue
    search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ""
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  })
  if (!response.ok) {
    let code = "error"
    let message = "Não foi possível concluir a operação."
    try {
      const body = (await response.json()) as { code?: string; message?: string }
      code = body.code ?? code
      message = body.message ?? message
    } catch {
      message = "A API não respondeu. Confira se o backend está no ar."
    }
    throw new ApiError(response.status, code, message)
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export const api = {
  categories: () => request<Category[]>("/categories"),
  category: (id: string) => request<Category>(`/categories/${id}`),
  professionals: (params?: Query) => request<Page<Professional>>(`/professionals${query(params)}`),
  categoryProfessionals: (id: string, params?: Query) =>
    request<Page<Professional>>(`/categories/${id}/professionals${query(params)}`),
  featured: () => request<Professional[]>("/professionals/featured"),
  professional: (id: string) => request<ProfessionalDetail>(`/professionals/${id}`),
  jobs: (params?: Query) => request<Page<Job>>(`/jobs${query(params)}`),
  job: (id: string) => request<JobDetail>(`/jobs/${id}`),
  createJob: (body: JobWrite) => request<JobDetail>("/jobs", { method: "POST", body: JSON.stringify(body) }),
  updateJob: (id: string, body: JobWrite) =>
    request<JobDetail>(`/jobs/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  setJobStatus: (id: string, status: string) =>
    request<JobDetail>(`/jobs/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  clients: () => request<ClientPublic[]>("/clients"),
  client: (id: string) => request<Client>(`/clients/${id}`),
  createClient: (body: ClientWrite) => request<Client>("/clients", { method: "POST", body: JSON.stringify(body) }),
  updateClient: (id: string, body: ClientWrite) =>
    request<Client>(`/clients/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  dashboard: (id: string) => request<Dashboard>(`/clients/${id}/dashboard`),
  elderly: (clientId: string) => request<Elderly[]>(`/clients/${clientId}/elderly`),
  createElderly: (clientId: string, body: ElderlyWrite) =>
    request<Elderly>(`/clients/${clientId}/elderly`, { method: "POST", body: JSON.stringify(body) }),
  updateElderly: (id: string, body: ElderlyWrite) =>
    request<Elderly>(`/elderly/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteElderly: (id: string) => request<void>(`/elderly/${id}`, { method: "DELETE" }),
  favorites: (clientId: string) => request<Favorite[]>(`/clients/${clientId}/favorites`),
  addFavorite: (clientId: string, professionalId: string) =>
    request<Favorite>(`/clients/${clientId}/favorites`, {
      method: "POST",
      body: JSON.stringify({ professional_id: professionalId }),
    }),
  removeFavorite: (clientId: string, professionalId: string) =>
    request<void>(`/clients/${clientId}/favorites/${professionalId}`, { method: "DELETE" }),
}
