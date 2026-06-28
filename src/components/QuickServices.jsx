import Icon from './Icon.jsx'
import { quickServices } from '../data.js'

// Quick-service grid — soft 4-up tiles with tint-aware icon chips,
// gentle press feedback, and a staggered entrance for polish.
export default function QuickServices() {
  return (
    <section className="px-4">
      <div className="mx-auto max-w-md">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">Quick Services</h2>
          <button className="section-link">All Services</button>
        </div>

        <div className="grid grid-cols-4 gap-2.5 rounded-[1.5rem] glass p-3 shadow-card hairline-top">
          {quickServices.map((s, i) => {
            const gold = s.tint === 'gold'
            return (
              <button
                key={s.id}
                style={{ animationDelay: `${i * 35}ms` }}
                className="press group flex animate-fade-up flex-col items-center gap-2 rounded-2xl py-2.5"
              >
                <span
                  className={[
                    'grid h-12 w-12 place-items-center rounded-2xl shadow-soft ring-1 transition-transform duration-200 group-hover:-translate-y-0.5',
                    gold
                      ? 'bg-gold-gradient text-brand-950 ring-gold-300/50'
                      : 'bg-brand-50 text-brand-600 ring-brand-100',
                  ].join(' ')}
                >
                  <Icon name={s.icon} size={22} />
                </span>
                <span className="text-center text-[11px] font-medium leading-tight text-ink-700">
                  {s.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
