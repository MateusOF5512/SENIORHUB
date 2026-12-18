import { useEffect, useState, type ReactNode } from "react"
import list from "../styles/listing.module.css"

const MQ = "(max-width: 900px)"

function useNarrowListing() {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(MQ).matches : false,
  )
  useEffect(() => {
    const mq = window.matchMedia(MQ)
    const onChange = () => setNarrow(mq.matches)
    mq.addEventListener("change", onChange)
    onChange()
    return () => mq.removeEventListener("change", onChange)
  }, [])
  return narrow
}

export function CollapsibleFilters({ children }: { children: ReactNode }) {
  const narrow = useNarrowListing()
  const [open, setOpen] = useState(false)
  const showForm = !narrow || open

  return (
    <div className={list.filtersWrap}>
      {narrow ? (
        <button
          type="button"
          className={list.filtersToggle}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          Filtros
          <span className={list.filtersChevron} aria-hidden>
            {open ? "▴" : "▾"}
          </span>
        </button>
      ) : null}
      {showForm ? children : null}
    </div>
  )
}