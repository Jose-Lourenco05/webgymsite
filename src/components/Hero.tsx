import { ArrowDown, Zap } from 'lucide-react';
import { PRODUCTS } from '@/data/products';
import { useI18n } from '@/i18n/I18nContext';

export default function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden border-b border-ink-800">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{
          backgroundImage:
            "url('https://images.pexels.com/photos/41830259/pexels-photo-41830259.jpeg?auto=compress&cs=tinysrgb&w=1600')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/70 via-ink-950/80 to-ink-950" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-28 text-center sm:px-6 sm:py-36 lg:px-8">
        <span className="animate-fade-in flex items-center gap-2 rounded-full border border-volt-500/40 bg-volt-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-volt-300">
          <Zap className="h-3.5 w-3.5" />
          {t.hero.badge}
        </span>
        <h1 className="animate-fade-up mt-6 max-w-3xl font-display text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-6xl">
          {t.hero.titleA}{' '}
          <span className="text-volt-400">{t.hero.titleB}</span>
        </h1>
        <p className="animate-fade-up mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          {t.hero.subtitle}
        </p>
        <div className="animate-fade-up mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href="#shop"
            className="rounded-full bg-volt-400 px-8 py-3 font-display text-sm font-bold uppercase tracking-wide text-ink-950 shadow-[0_0_30px_rgba(196,240,74,0.35)] transition hover:bg-volt-300 hover:shadow-[0_0_40px_rgba(196,240,74,0.5)]"
          >
            {t.hero.cta}
          </a>
          <a
            href="#shop"
            className="rounded-full border border-zinc-700 px-8 py-3 font-display text-sm font-bold uppercase tracking-wide text-zinc-200 transition hover:border-volt-500 hover:text-volt-300"
          >
            {t.hero.browse.replace('{n}', String(PRODUCTS.length))}
          </a>
        </div>
        <a
          href="#shop"
          aria-label="Scroll to products"
          className="mt-14 flex h-10 w-10 items-center justify-center rounded-full border border-ink-700 text-zinc-500 transition hover:border-volt-500 hover:text-volt-400"
        >
          <ArrowDown className="h-4 w-4 animate-bounce" />
        </a>
      </div>
    </section>
  );
}
