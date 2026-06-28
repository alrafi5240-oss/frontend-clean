import Icon from './Icon.jsx'
import { user } from '../data.js'

// Premium floating topbar — frosted glass, detaches from the page with a
// soft float shadow, and stays pinned for thumb-friendly access.
export default function TopBar() {
  return (
    <header className="sticky top-0 z-40 px-4 pt-3">
      <div className="glass mx-auto flex max-w-md items-center gap-3 rounded-3xl px-3.5 py-2.5 shadow-float hairline-top">
        {/* Avatar */}
        <button className="press relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-gradient text-[13px] font-bold text-white shadow-soft">
          {user.avatar}
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-gold-400" />
        </button>

        {/* Greeting */}
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[11px] font-medium text-ink-400">Good afternoon</p>
          <p className="flex items-center gap-1 truncate text-[14px] font-semibold text-ink-900">
            {user.name}
            <span className="rounded-full bg-gold-100 px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-gold-700">
              {user.tier}
            </span>
          </p>
        </div>

        {/* Actions */}
        <button
          aria-label="Search"
          className="press grid h-10 w-10 place-items-center rounded-2xl bg-white/70 text-ink-600 ring-1 ring-black/[0.04] hover:text-brand-600"
        >
          <Icon name="search" size={20} />
        </button>
        <button
          aria-label="Notifications"
          className="press relative grid h-10 w-10 place-items-center rounded-2xl bg-white/70 text-ink-600 ring-1 ring-black/[0.04] hover:text-brand-600"
        >
          <Icon name="bell" size={20} />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>
      </div>
    </header>
  )
}
