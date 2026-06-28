import Icon from './Icon.jsx'

// Single, tasteful promo strip — gold gradient ties back to the rewards
// system. Restrained so the dashboard never feels like a template.
export default function PromoBanner() {
  return (
    <section className="px-4">
      <div className="relative mx-auto flex max-w-md items-center gap-4 overflow-hidden rounded-[1.5rem] bg-gold-gradient p-4 shadow-gold-glow">
        <div className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/25 blur-xl" />
        <div className="relative min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-900/70">
            Limited offer
          </p>
          <p className="mt-0.5 text-[15px] font-bold leading-snug text-brand-950">
            Get 5% cashback on every bill payment
          </p>
          <button className="press mt-2 inline-flex items-center gap-1 rounded-full bg-brand-900 px-3 py-1.5 text-[11px] font-semibold text-white">
            Claim now
            <Icon name="chevron" size={13} />
          </button>
        </div>
        <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/30 ring-1 ring-white/40">
          <Icon name="bill" size={28} className="text-brand-950" />
        </div>
      </div>
    </section>
  )
}
