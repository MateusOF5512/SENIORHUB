import { Link } from "react-router-dom"

export function Wordmark() {
  return (
    <Link to="/" style={{ textDecoration: "none", fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "1.35rem", letterSpacing: "-0.04em", minHeight: 44, display: "inline-flex", alignItems: "center" }}>
      <span style={{ color: "#1239C5" }}>Senior</span>
      <span style={{ color: "#3189E8" }}>Hub</span>
    </Link>
  )
}
