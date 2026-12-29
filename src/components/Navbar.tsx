import {
  Dumbbell,
  Languages,
  LogIn,
  LogOut,
  ShoppingCart,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useI18n } from '@/i18n/I18nContext';
import { useAuth } from '@/lib/AuthContext';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenComplaints: () => void;
  lang: 'en' | 'pt';
  onToggleLang: () => void;
  onNavigate: (page: 'shop' | 'profile' | 'admin') => void;
  page: 'shop' | 'profile' | 'admin';
}

export default function Navbar({
  cartCount,
  onOpenCart,
  onOpenComplaints,
  lang,
  onToggleLang,
  onNavigate,
  page,
}: NavbarProps) {
  const { t } = useI18n();
  const { user, isAdmin, setAuthOpen, signOut } = useAuth();

  const navBtn = (
    active: boolean,
    label: string,
    Icon: typeof UserRound,
    onClick: () => void
  ) => (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
        active
          ? 'bg-volt-400/15 text-volt-300 border border-volt-500/50'
          : 'border border-ink-700 bg-ink-900 text-zinc-100 hover:border-volt-500 hover:text-volt-300'
      }`}
    >
      <Icon className="h-4 w-4" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-ink-800/80 bg-ink-950/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <button onClick={() => onNavigate('shop')} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-volt-400 text-ink-950">
            <Dumbbell className="h-5 w-5" />
          </span>
          <span className="hidden font-display text-xl font-bold tracking-tight text-white sm:inline">
            IRON<span className="text-volt-400">PULSE</span>
          </span>
        </button>

        {navBtn(false, t.nav.shop, Dumbbell, () => onNavigate('shop'))}

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleLang}
            aria-label="Change language"
            className="flex items-center gap-1.5 rounded-full border border-ink-700 bg-ink-900 px-3 py-2 text-xs font-bold uppercase tracking-wide text-zinc-300 transition hover:border-volt-500 hover:text-volt-300"
          >
            <Languages className="h-4 w-4" />
            {lang === 'en' ? 'EN' : 'PT'}
          </button>

          {user ? (
            <>
              {navBtn(page === 'profile', t.profile.title, UserRound, () =>
                onNavigate('profile')
              )}
              {isAdmin &&
                navBtn(page === 'admin', t.profile.adminPanel, ShieldCheck, () =>
                  onNavigate('admin')
                )}
              <button
                onClick={() => void signOut()}
                aria-label={t.nav.logout}
                className="flex items-center gap-2 rounded-full border border-ink-700 bg-ink-900 px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:border-volt-500 hover:text-volt-300"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">{t.nav.logout}</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => setAuthOpen(true)}
              className="flex items-center gap-2 rounded-full border border-ink-700 bg-ink-900 px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:border-volt-500 hover:text-volt-300"
            >
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">{t.nav.login}</span>
            </button>
          )}

          <button
            onClick={onOpenComplaints}
            aria-label={t.complaints.openButton}
            className="flex items-center gap-2 rounded-full border border-ink-700 bg-ink-900 px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:border-volt-500 hover:text-volt-300"
          >
            <span className="hidden md:inline">{t.complaints.openButton}</span>
            <span className="md:hidden">!</span>
          </button>

          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 rounded-full border border-ink-700 bg-ink-900 px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:border-volt-500 hover:text-volt-300"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-volt-400 px-1.5 text-xs font-bold text-ink-950">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}
