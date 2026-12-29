import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem } from '@/data/products';
import { useI18n } from '@/i18n/I18nContext';
import { useAuth } from '@/lib/AuthContext';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

interface CartDrawerProps {
  cart: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (lineKey: string, delta: number) => void;
  onRemove: (lineKey: string) => void;
}

const FREE_SHIPPING = 75;

export default function CartDrawer({
  cart,
  onClose,
  onUpdateQuantity,
  onRemove,
}: CartDrawerProps) {
  const { t } = useI18n();
  const { user } = useAuth();
  const [ordered, setOrdered] = useState(false);
  const [orderError, setOrderError] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const subtotal = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      <aside
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-ink-700 bg-ink-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-ink-800 px-6 py-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <ShoppingBag className="h-5 w-5 text-volt-400" />
            {t.cart.title}
          </h2>
          <button
            onClick={onClose}
            aria-label={t.modal.close}
            className="rounded-full p-2 text-zinc-500 transition hover:bg-ink-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {cart.length > 0 && !ordered && (
          <div className="border-b border-ink-800 px-6 py-3">
            <p className="text-xs text-zinc-400">
              {subtotal >= FREE_SHIPPING ? (
                <span className="font-semibold text-volt-400">
                  {t.cart.freeUnlocked}
                </span>
              ) : (
                t.cart.freeRemaining.replace(
                  '{amount}',
                  `$${(FREE_SHIPPING - subtotal).toFixed(2)}`
                )
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-700">
              <div
                className="h-full rounded-full bg-volt-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {ordered ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <Check className="h-8 w-8" />
              </span>
              <p className="mt-4 font-display text-xl font-bold text-white">
                {t.cart.orderPlaced}
              </p>
              <p className="mt-1 max-w-72 text-sm text-zinc-400">
                {t.cart.orderNote}
              </p>
              <button
                onClick={onClose}
                className="mt-6 rounded-full bg-volt-400 px-6 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-volt-300"
              >
                {t.cart.keepShopping}
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-zinc-700" />
              <p className="mt-4 font-display text-lg font-semibold text-zinc-300">
                {t.cart.empty}
              </p>
              <p className="mt-1 text-sm text-zinc-500">{t.cart.emptyHint}</p>
              <a
                href="#shop"
                onClick={onClose}
                className="mt-6 rounded-full border border-ink-700 px-6 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-volt-500 hover:text-volt-300"
              >
                {t.cart.browse}
              </a>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {cart.map((item) => {
                const key = `${item.productId}-${item.color}-${item.size}`;
                return (
                  <li
                    key={key}
                    className="flex gap-3 rounded-xl border border-ink-800 bg-ink-950/50 p-3"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-20 w-16 shrink-0 rounded-lg object-cover"
                      onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate font-display text-sm font-semibold text-white">
                          {item.name}
                        </p>
                        <button
                          onClick={() => onRemove(key)}
                          aria-label={t.cart.remove}
                          className="text-zinc-500 transition hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {item.color} · {t.cart.size} {item.size}
                      </p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-ink-700">
                          <button
                            onClick={() => onUpdateQuantity(key, -1)}
                            className="p-1.5 text-zinc-400 transition hover:text-white"
                            aria-label={t.modal.decrease}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(key, 1)}
                            className="p-1.5 text-zinc-400 transition hover:text-white"
                            aria-label={t.modal.increase}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-display text-sm font-bold text-white">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && !ordered && (
          <footer className="border-t border-ink-800 px-6 py-5">
            <div className="flex items-center justify-between text-sm text-zinc-400">
              <span>{t.cart.shipping}</span>
              <span>
                {subtotal >= FREE_SHIPPING ? t.cart.free : '$6.90'}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between font-display text-lg font-bold text-white">
              <span>{t.cart.total}</span>
              <span>
                ${(subtotal + (subtotal >= FREE_SHIPPING ? 0 : 6.9)).toFixed(2)}
              </span>
            </div>
            <button
              onClick={async () => {
                if (user) {
                  // Signed in: persist a real order. The server re-prices every
                  // line from its own product table, so totals cannot be forged.
                  const { error } = await supabase.rpc('create_order', {
                    p_items: cart.map((c) => ({
                      productId: c.productId,
                      color: c.color,
                      size: c.size,
                      quantity: c.quantity,
                    })),
                  });
                  if (error) {
                    setOrderError(true);
                    return;
                  }
                }
                setOrdered(true);
              }}
              className="mt-4 w-full rounded-full bg-volt-400 py-3 font-display text-sm font-bold uppercase tracking-wide text-ink-950 shadow-[0_0_25px_rgba(196,240,74,0.3)] transition hover:bg-volt-300"
            >
              {t.cart.checkout}
            </button>
            {orderError && (
              <p className="mt-2 text-center text-xs text-red-400">
                {t.cart.orderError}
              </p>
            )}
            <p className="mt-3 text-center text-xs text-zinc-600">
              {user ? t.cart.savedNote : t.cart.demoNote}
            </p>
          </footer>
        )}
      </aside>
    </div>
  );
}
