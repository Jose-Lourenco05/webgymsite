import { Dumbbell, Instagram, Twitter, Youtube } from 'lucide-react';
import { useI18n } from '@/i18n/I18nContext';

interface FooterProps {
  onOpenComplaints: () => void;
  onNavigate: (page: 'shop' | 'profile' | 'admin') => void;
}

export default function Footer({ onOpenComplaints, onNavigate }: FooterProps) {
  const { t } = useI18n();
  return (
    <footer className="border-t border-ink-800 bg-ink-900/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="text-center md:text-left">
            <span className="flex items-center justify-center gap-2 md:justify-start">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-volt-400 text-ink-950">
                <Dumbbell className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold text-white">
                IRON<span className="text-volt-400">PULSE</span>
              </span>
            </span>
            <p className="mt-3 max-w-60 text-sm text-zinc-500">
              {t.footer.tagline}
            </p>
            <button
              onClick={onOpenComplaints}
              className="mt-4 rounded-full border border-ink-700 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-volt-500 hover:text-volt-300"
            >
              {t.complaints.openButton}
            </button>
          </div>
          <nav className="flex gap-10 text-sm">
            <div className="flex flex-col gap-2">
              <p className="font-semibold text-zinc-300">{t.footer.shop}</p>
              <a
                href="#shop"
                onClick={() => onNavigate('shop')}
                className="text-zinc-500 transition hover:text-volt-300"
              >
                {t.categories.Tops}
              </a>
              <a href="#shop" className="text-zinc-500 transition hover:text-volt-300">
                {t.categories.Hoodies}
              </a>
              <a href="#shop" className="text-zinc-500 transition hover:text-volt-300">
                {t.categories.Sneakers}
              </a>
              <a href="#shop" className="text-zinc-500 transition hover:text-volt-300">
                {t.categories.Accessories}
              </a>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-semibold text-zinc-300">{t.footer.company}</p>
              <a href="#" className="text-zinc-500 transition hover:text-volt-300">
                {t.footer.about}
              </a>
              <a href="#" className="text-zinc-500 transition hover:text-volt-300">
                {t.footer.contact}
              </a>
              <a href="#" className="text-zinc-500 transition hover:text-volt-300">
                {t.footer.careers}
              </a>
            </div>
          </nav>
          <div className="flex gap-3">
            {[Instagram, Twitter, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label={t.footer.social}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-700 text-zinc-400 transition hover:border-volt-500 hover:text-volt-300"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        <p className="mt-10 border-t border-ink-800 pt-6 text-center text-xs text-zinc-600">
          {t.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
