export const WEEKDAYS = [
  ["seg", "Segunda"],
  ["ter", "Terça"],
  ["qua", "Quarta"],
  ["qui", "Quinta"],
  ["sex", "Sexta"],
  ["sab", "Sábado"],
  ["dom", "Domingo"],
] as const

const STATUS: Record<string, string> = {
  aberta: "Aberta",
  pausada: "Pausada",
  cancelada: "Cancelada",
  preenchida: "Preenchida",
}

const AVAILABILITY: Record<string, string> = {
  disponivel: "Disponível",
  agenda_limitada: "Agenda limitada",
  indisponivel: "Indisponível",
}

const UNIT: Record<string, string> = {
  hora: "/hora",
  diaria: "/diária",
  servico: "/serviço",
}

export function money(value: number | null | undefined) {
  if (value === null || value === undefined) return "Valor a combinar"
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
}

export function priceLabel(value: number | null | undefined, unit: string | null | undefined) {
  if (value === null || value === undefined) return "Valor a combinar"
  return `${money(value)}${UNIT[unit ?? ""] ?? ""}`
}

export function statusLabel(status: string) {
  return STATUS[status] ?? status
}

export function availabilityLabel(value: string) {
  return AVAILABILITY[value] ?? value
}

export function weekdayLabel(code: string) {
  return WEEKDAYS.find(([key]) => key === code)?.[1] ?? code
}

const ATTENDANCE_LABELS = {
  home_visit: "Domiciliar",
  in_person: "Presencial",
  remote_visit: "Remoto",
} as const

export function attendanceModes(modes: {
  home_visit?: boolean
  in_person?: boolean
  remote_visit?: boolean
}) {
  return (Object.keys(ATTENDANCE_LABELS) as (keyof typeof ATTENDANCE_LABELS)[])
    .filter((key) => Boolean(modes[key]))
    .map((key) => ({ key, label: ATTENDANCE_LABELS[key] }))
}

export function attendanceSummary(modes: {
  home_visit?: boolean
  in_person?: boolean
  remote_visit?: boolean
}) {
  const items = attendanceModes(modes)
  return items.length ? items.map((item) => item.label).join(" · ") : "A combinar"
}

export function formatDate(iso: string) {
  const day = iso.slice(0, 10)
  const [year, month, date] = day.split("-")
  if (!year || !month || !date) return iso
  return `${date}/${month}/${year}`
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "?"
}

export function monogramColor(id: string) {
  const palette = ["#1239C5", "#3189E8", "#1E4FBF", "#4C7FE0"]
  const index = id.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return palette[index % palette.length]
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name
}
