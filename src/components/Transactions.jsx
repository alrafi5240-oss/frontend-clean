import Icon from './Icon.jsx'
import { transactions, account, formatBDT } from '../data.js'

// Transaction list — clean rows, directional color cues (in = brand,
// out = ink), hairline dividers, and tabular figures for tidy alignment.
export default function Transactions() {
  return (
    <section className="px-4">
      <div className="mx-auto max-w-md">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">Recent Activity</h2>
          <button className="section-link">See all</button>
        </div>

        <div className="overflow-hidden rounded-[1.5rem] glass shadow-card hairline-top">
          {transactions.map((t, i) => {
            const incoming = t.direction === 'in'
            return (
              <button
                key={t.id}
                className="press flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/50"
                style={{
                  borderTop: i === 0 ? 'none' : '1px solid rgba(12,69,62,0.06)',
                }}
              >
                <span
                  className={[
                    'grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1',
                    incoming
                      ? 'bg-brand-50 text-brand-600 ring-brand-100'
                      : 'bg-ink-50 text-ink-500 ring-ink-100',
                  ].join(' ')}
                >
                  <Icon name={t.icon} size={20} />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-ink-900">{t.title}</p>
                  <p className="truncate text-[11.5px] text-ink-400">
                    {t.sub} · {t.time}
                  </p>
                </div>

                <div className="text-right">
                  <p
                    className={[
                      'text-[13.5px] font-bold tabular-nums',
                      incoming ? 'text-brand-600' : 'text-ink-800',
                    ].join(' ')}
                  >
                    {incoming ? '+' : '−'}
                    {account.currency}
                    {formatBDT(t.amount)}
                  </p>
                  <p className="text-[10px] font-medium text-ink-400">
                    {incoming ? 'Received' : 'Paid'}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
