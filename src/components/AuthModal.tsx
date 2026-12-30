import { Loader2, ShieldCheck, UserRound, X } from 'lucide-react';
import { useI18n } from '@/i18n/I18nContext';
import { useAuth } from '@/lib/AuthContext';
import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import type { FormEvent } from 'react';

type Portal = 'customer' | 'admin';
type Mode = 'signin' | 'signup';

export default function AuthModal() {
  const { t } = useI18n();
  const { authOpen, setAuthOpen, refreshProfile } = useAuth();
  const [portal, setPortal] = useState<Portal>('customer');
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authOpen) return null;

  const close = () => {
    setAuthOpen(false);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const result =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    if (result.error) {
      setLoading(false);
      const code = (result.error as { code?: string }).code;
      if (code === 'invalid_credentials') {
        setError(t.auth.wrongCredentials);
      } else if (code === 'weak_password') {
        setError(t.auth.weakPassword);
      } else if (
        code === 'user_already_exists' ||
        code === 'over_email_send_rate_limit'
      ) {
        setError(t.auth.accountExists);
      } else {
        setError(t.auth.genericError);
      }
      return;
    }
    if (mode === 'signup' && phone.trim() && result.data.user) {
      await supabase
        .from('profiles')
        .update({ phone: phone.trim() })
        .eq('id', result.data.user.id);
    }
    if (portal === 'admin') {
      // First-ever account claims the admin role; afterwards only real admins
      // keep the role (the server-side rule rejects everyone else).
      const { error: rpcError } = await supabase.rpc('promote_first_admin');
      if (rpcError) {
        setLoading(false);
        setError(t.auth.notAdminError);
        await supabase.auth.signOut();
        return;
      }
      await refreshProfile();
    }
    setLoading(false);
    close();
  };

  const inputCls =
    'w-full rounded-lg border border-ink-700 bg-ink-950 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-volt-500 focus:ring-2 focus:ring-volt-500/20';

  const portalBtn = (key: Portal, label: string, Icon: typeof UserRound) => (
    <button
      type="button"
      key={key}
      onClick={() => {
        setPortal(key);
        setError(null);
      }}
      className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
        portal === key
          ? key === 'admin'
            ? 'border-volt-400 bg-volt-400/10 text-volt-300'
            : 'border-volt-400 bg-volt-400/10 text-volt-300'
          : 'border-ink-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'signin' ? t.auth.signInTitle : t.auth.signUpTitle}
    >
      <div
        className="animate-fade-up relative w-full max-w-sm rounded-2xl border border-ink-700 bg-ink-900 p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={close}
          aria-label={t.auth.close}
          className="absolute right-4 top-4 rounded-full p-2 text-zinc-500 transition hover:bg-ink-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="font-display text-2xl font-bold text-white">
          {mode === 'signin' ? t.auth.signInTitle : t.auth.signUpTitle}
        </h2>

        <div className="mt-5 flex gap-2">
          {portalBtn('customer', t.auth.customerLogin, UserRound)}
          {portalBtn('admin', t.auth.adminLogin, ShieldCheck)}
        </div>
        {portal === 'admin' && mode === 'signup' && (
          <p className="mt-2 text-xs leading-relaxed text-zinc-500">
            {t.auth.adminSignupHint}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {t.auth.email}
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              placeholder="voce@email.com"
            />
          </label>
          {mode === 'signup' && (
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {t.auth.phone}
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputCls}
                placeholder="+351 900 000 000"
              />
            </label>
          )}
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {t.auth.password}
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
            <span className="text-xs text-zinc-500">{t.auth.passwordHint}</span>
          </label>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex items-center justify-center gap-2 rounded-full bg-volt-400 py-3 font-display text-sm font-bold uppercase tracking-wide text-ink-950 transition hover:bg-volt-300 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signin' ? t.auth.signInCta : t.auth.signUpCta}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-400">
          {mode === 'signin' ? t.auth.noAccount : t.auth.haveAccount}{' '}
          <button
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin');
              setError(null);
            }}
            className="font-semibold text-volt-400 transition hover:text-volt-300"
          >
            {mode === 'signin' ? t.auth.signUp : t.auth.signIn}
          </button>
        </p>
      </div>
    </div>
  );
}
