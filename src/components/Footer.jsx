import Icon from './Icon.jsx'

// Professional footer — trust signals, tidy link columns, and a regulatory
// line. Deep brand surface to close the page with weight, not clutter.
export default function Footer() {
  const columns = [
    { title: 'Company', links: ['About', 'Careers', 'Newsroom', 'Contact'] },
    { title: 'Products', links: ['Send Money', 'Pay Bills', 'Savings', 'Merchant'] },
    { title: 'Support', links: ['Help Center', 'Security', 'Terms', 'Privacy'] },
  ]

  return (
    <footer className="relative mt-8 overflow-hidden bg-brand-900 text-white">
      <div className="pointer-events-none absolute -left-12 -top-12 h-44 w-44 rounded-full bg-brand-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-10 bottom-0 h-40 w-40 rounded-full bg-gold-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-md px-6 pb-28 pt-8">
        {/* Brand + trust */}
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-gradient text-[13px] font-extrabold text-brand-950">
            P
          </span>
          <div className="leading-tight">
            <p className="text-[15px] font-bold tracking-tight">PayBangla</p>
            <p className="text-[10.5px] text-white/50">Smart payments for Bangladesh</p>
          </div>
        </div>

        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 ring-1 ring-white/10">
          <Icon name="shield" size={14} className="text-gold-300" />
          <span className="text-[10.5px] font-medium text-white/70">
            Bank-grade encryption · PCI-DSS compliant
          </span>
        </div>

        {/* Link columns */}
        <div className="mt-7 grid grid-cols-3 gap-4">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-300/80">
                {col.title}
              </p>
              <ul className="mt-2.5 space-y-2">
                {col.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      className="text-[12px] text-white/65 transition-colors hover:text-white"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider + fine print */}
        <div className="mt-7 border-t border-white/10 pt-5">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] text-white/45">© 2026 PayBangla Ltd.</p>
            <div className="flex gap-2">
              {['qr', 'cards', 'profile'].map((n) => (
                <span
                  key={n}
                  className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 text-white/55 ring-1 ring-white/10"
                >
                  <Icon name={n} size={14} />
                </span>
              ))}
            </div>
          </div>
          <p className="mt-3 text-[9.5px] leading-relaxed text-white/35">
            PayBangla is a licensed Payment Service Provider regulated by Bangladesh Bank. All
            transactions are processed over secured channels.
          </p>
        </div>
      </div>
    </footer>
  )
}
