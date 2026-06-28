import { useState } from 'react'
import Icon from './Icon.jsx'
import { account, formatBDT } from '../data.js'

// Hero balance card — deep brand gradient, layered glow orbs for depth,
// and a frosted action rail. Anchors the premium fintech identity.
export default function BalanceCard() {
  const [hidden, setHidden] = useState(false)

  const actions = [
    { id: 'add', label: 'Add Money', icon: 'plus' },
    { id: 'in', label: 'Receive', icon: 'arrowDown' },
    { id: 'out', label: 'Send', icon: 'arrowUp' },
  ]

  return (
    <section className="px-4">
      <div className="relative mx-auto max-w-md overflow-hidden rounded-[1.75rem] bg-brand-gradient p-5 text-white shadow-glow">
        {/* Depth orbs — soft, blended, never harsh */}
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-gold-400/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-brand-400/30 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-white/15" />

        <div className="relative">
          {/* Header row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/15 ring-1 ring-white/20">
                <Icon name="shield" size={15} className="text-gold-200" />
              </span>
              <span className="text-[12px] font-medium text-white/70">Available Balance</span>
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white/80 ring-1 ring-white/15">
              •••• {account.cardLast4}
            </span>
          </div>

          {/* Amount */}
          <div className="mt-3 flex items-end gap-2">
            <span className="text-[22px] font-medium text-gold-200">{account.currency}</span>
            <span className="text-[34px] font-bold leading-none tracking-tight tabular-nums">
              {hidden ? '••••••' : formatBDT(account.balance)}
            </span>
            <button
              onClick={() => setHidden((v) => !v)}
              className="press mb-1 ml-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80 ring-1 ring-white/15"
            >
              {hidden ? 'Show' : 'Hide'}
            </button>
          </div>

          {/* Points pill */}
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold-gradient px-3 py-1 text-[11px] font-bold text-brand-950 shadow-gold-glow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-900" />
            {account.points.toLocaleString()} {account.pointsLabel}
          </div>

          {/* Action rail */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {actions.map((a) => (
              <button
                key={a.id}
                className="press flex flex-col items-center gap-1.5 rounded-2xl bg-white/10 py-3 ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <Icon name={a.icon} size={18} className="text-white" />
                <span className="text-[11px] font-semibold text-white/90">{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
