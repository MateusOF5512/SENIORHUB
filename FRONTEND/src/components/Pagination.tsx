import ui from "../styles/ui.module.css"

export function Pagination({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (total <= pageSize) return null
  return (
    <div className={ui.pager}>
      <button className={`${ui.btn} ${ui.ghost}`} type="button" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Página anterior
      </button>
      <span>
        {page} de {pages}
      </span>
      <button className={`${ui.btn} ${ui.ghost}`} type="button" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Próxima página
      </button>
    </div>
  )
}
