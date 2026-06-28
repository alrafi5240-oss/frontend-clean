import { useState } from 'react'
import Icon from './Icon.jsx'
import { navItems } from '../data.js'

// Floating bottom navigation — frosted pill detached from the screen edge,
// safe-area aware, with a raised gold "Scan" action as the focal CTA.
export default function BottomNav() {
  const [active, setActive] = useState('home')

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-safe">
      <div className="pointer-events-auto mx-auto flex max-w-md items-center justify-between rounded-[1.5rem] glass px-2.5 py-2 shadow-float hairline-top">
        {navItems.map((item) => {
          if (item.primary) {
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                aria-label={item.label}
                className="press -mt-7 grid h-14 w-14 place-items-center rounded-2xl bg-gold-gradient text-brand-950 shadow-gold-glow ring-4 ring-white/70"
              >
                <Icon name={item.icon} size={24} strokeWidth={1.9} />
              </button>
            )
          }
          const isActive = active === item.id
          return (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className="press relative flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5"
            >
              <Icon
                name={item.icon}
                size={22}
                strokeWidth={isActive ? 2 : 1.7}
                className={isActive ? 'text-brand-600' : 'text-ink-400'}
              />
              <span
                className={[
                  'text-[10px] font-semibold transition-colors',
                  isActive ? 'text-brand-700' : 'text-ink-400',
                ].join(' ')}
              >
                {item.label}
              </span>
              {isActive && (
                <span className="absolute -top-0.5 h-1 w-1 rounded-full bg-gold-400" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
