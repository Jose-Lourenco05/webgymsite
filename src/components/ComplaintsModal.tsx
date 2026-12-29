import { Check, Loader2, MessageSquareWarning, X } from 'lucide-react';
import { useI18n } from '@/i18n/I18nContext';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

interface ComplaintsModalProps {
  onClose: () => void;
}

const CATEGORY_KEYS = ['order', 'quality', 'delivery', 'website', 'other'] as const;

export default function ComplaintsModal({ onClose }: ComplaintsModalProps) {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [category, setCategory] =
    useState<(typeof CATEGORY_KEYS)[number]>('order');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: dbError } = await supabase.from('complaints').insert({
      name,
      email,
      order_number: orderNumber || null,
      category,
      message,
    });
    setLoading(false);
    if (dbError) {
      setError(t.complaints.error);
      return;
    }
    setDone(true);
  };

  const inputCls =
    'w-full rounded-lg border border-ink-700 bg-ink-950 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-volt-500 focus:ring-2 focus:ring-volt-500/20';

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.complaints.title}
    >
      <div
        className="animate-fade-up max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-ink-700 bg-ink-900 p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label={t.complaints.close}
          className="float-right rounded-full p-2 text-zinc-500 transition hover:bg-ink-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {done ? (
          <div className="flex flex-col items-center py-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check className="h-8 w-8" />
            </span>
            <p className="mt-4 max-w-80 text-sm text-zinc-300">
              {t.complaints.success}
            </p>
            <button
              onClick={onClose}
              className="mt-6 rounded-full bg-volt-400 px-6 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-volt-300"
            >
              {t.complaints.close}
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-volt-400/15 text-volt-400">
                <MessageSquareWarning className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {t.complaints.title}
                </h2>
                <p className="text-xs text-zinc-500">{t.complaints.subtitle}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    {t.complaints.name}
                  </span>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    {t.complaints.email}
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputCls}
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {t.complaints.orderNumber}
                </span>
                <input
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder={t.complaints.orderPlaceholder}
                  className={inputCls}
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {t.complaints.category}
                </span>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_KEYS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCategory(key)}
                      className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                        category === key
                          ? 'border-volt-400 bg-volt-400/10 text-volt-300'
                          : 'border-ink-700 text-zinc-300 hover:border-zinc-500'
                      }`}
                    >
                      {t.complaints.categories[key]}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {t.complaints.message}
                </span>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.complaints.messagePlaceholder}
                  className={`${inputCls} resize-none`}
                />
              </label>

              {error && (
                <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-full bg-volt-400 py-3 font-display text-sm font-bold uppercase tracking-wide text-ink-950 transition hover:bg-volt-300 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? t.complaints.submitting : t.complaints.submit}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
