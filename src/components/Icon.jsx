// Single source of truth for icons — every glyph rides a 24x24 grid,
// inherits color via `currentColor`, and shares one stroke weight so
// sizing and optical alignment stay consistent across the whole app.

const paths = {
  send: (
    <path d="M21 12 4 4l2.5 8L4 20l17-8Zm-14.5 0H21" />
  ),
  cashout: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2.5" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M7 12h.01M17 12h.01" />
    </>
  ),
  recharge: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M11 5.5h2" />
      <path d="M12 9.5 10 13h4l-2 3.5" />
    </>
  ),
  bill: (
    <>
      <path d="M6 2.5h9l4 4V21a.5.5 0 0 1-.7.46L16 20.5l-2 1-2-1-2 1-2-1-1.3.96A.5.5 0 0 1 6 21V2.5Z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  addmoney: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2.5" />
      <path d="M12 9v6M9 12h6" />
    </>
  ),
  payment: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3 10h18" />
      <path d="M7 15h3" />
    </>
  ),
  savings: (
    <>
      <path d="M4 12a7 5 0 0 1 14 0v3.5l2 1.5h-2a7 5 0 0 1-14 0Z" />
      <path d="M9 9.5h4" />
      <circle cx="6.5" cy="11.5" r=".6" fill="currentColor" stroke="none" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  home: <path d="M3 11 12 4l9 7M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9" />,
  qr: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <path d="M14 14h3v3M21 14v.01M14 21h.01M17.5 17.5v.01M21 17.5V21h-3.5" />
    </>
  ),
  cards: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2.5" />
      <path d="M3 10h18" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
  bell: (
    <>
      <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
  scan: (
    <>
      <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
      <path d="M4 12h16" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3-3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />
      <path d="m9.5 12 2 2 3.5-4" />
    </>
  ),
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  arrowDown: <path d="M12 5v14M18 13l-6 6-6-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
}

export default function Icon({ name, size = 22, strokeWidth = 1.7, className = '', ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {paths[name] || null}
    </svg>
  )
}
