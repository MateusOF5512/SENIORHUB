type AreaIconProps = {
  group: string
  size?: number
}

export function AreaIcon({ group, size = 22 }: AreaIconProps) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  }
  if (group === "saude") {
    return (
      <svg {...props}>
        <path d="M3.5 12h3.4l2-5.2 4.2 10.4L15.2 12H20.5" />
      </svg>
    )
  }
  if (group === "cuidados") {
    return (
      <svg {...props}>
        <circle cx="12" cy="8" r="2.7" />
        <path d="M6.8 19.2c.8-3 2.8-4.6 5.2-4.6s4.4 1.6 5.2 4.6" />
      </svg>
    )
  }
  if (group === "transporte") {
    return (
      <svg {...props}>
        <path d="M5 16h14" />
        <path d="M6.4 16 7.8 11a2 2 0 0 1 1.9-1.4h4.6A2 2 0 0 1 16.2 11L17.6 16" />
        <circle cx="8.2" cy="16.6" r="1.2" />
        <circle cx="15.8" cy="16.6" r="1.2" />
      </svg>
    )
  }
  if (group === "atividades") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 4.2v1.8M12 18v1.8M4.2 12h1.8M18 12h1.8M6.5 6.5l1.3 1.3M16.2 16.2l1.3 1.3M17.5 6.5l-1.3 1.3M7.8 16.2l-1.3 1.3" />
      </svg>
    )
  }
  return (
    <svg {...props}>
      <path d="M4 11.2 12 4.8l8 6.4" />
      <path d="M7 10.6V19h10v-8.4" />
      <path d="M10.4 19v-4h3.2V19" />
    </svg>
  )
}