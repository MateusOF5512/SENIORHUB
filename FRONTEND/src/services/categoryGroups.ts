/** Rótulos curtos para abas e filtros; o nome completo vem de `group_label` na API. */
export const GROUP_TAB_LABEL: Record<string, string> = {
  saude: "Saúde",
  cuidados: "Cuidados",
  transporte: "Transporte",
  atividades: "Atividades",
  domestico: "Apoio em casa",
}

export function availableLabel(count: number) {
  if (count === 0) return "Nenhum disponível"
  if (count === 1) return "1 profissional"
  return `${count.toLocaleString("pt-BR")} profissionais`
}