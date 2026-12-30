import { Check, LogIn, Minus, Plus, ShoppingCart, Star, X } from 'lucide-react';
import type { CartItem, Product } from '@/data/products';
import { useI18n } from '@/i18n/I18nContext';
import { useAuth } from '@/lib/AuthContext';
import { useEffect, useState } from 'react';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export default function ProductModal({
  product,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const { t, lang } = useI18n();
  const { user, setAuthOpen } = useAuth();
  const [colorIdx, setColorIdx] = useState(0);
  const [imgIdx, setImgIdx] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const color = product.colors[colorIdx];
  const images = color.images;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const pickColor = (i: number) => {
    setColorIdx(i);
    setImgIdx(0);
  };

  const handleAdd = () => {
    if (!size) return;
    if (!user) {
      // Shopping requires an account: open the sign-in window instead.
      setAuthOpen(true);
      return;
    }
    onAddToCart({
      productId: product.id,
      name: product.name[lang],
      price: product.price,
      color: color.name,
      size,
      quantity: qty,
      image: images[imgIdx],
    });
    setAdded(true);
    setTimeout(onClose, 700);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name[lang]}
    >
      <div
        className="animate-fade-up grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-2xl border border-ink-700 bg-ink-900 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-ink-800 md:border-r md:border-ink-700">
          <img
            src={images[imgIdx]}
            alt={`${product.name[lang]} — ${color.name}`}
            className="h-72 w-full object-cover sm:h-96 md:h-full"
            onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
          />
          {product.badge && (
            <span className="absolute left-3 top-3 rounded-full bg-volt-400 px-3 py-1 text-xs font-bold text-ink-950">
              {t.badges[product.badge]}
            </span>
          )}
          {images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
              {images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setImgIdx(i)}
                  aria-label={`${t.modal.image} ${i + 1}`}
                  className={`h-2.5 w-2.5 rounded-full transition ${
                    i === imgIdx ? 'bg-volt-400' : 'bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="relative flex flex-col p-6 sm:p-8">
          <button
            onClick={onClose}
            aria-label={t.modal.close}
            className="absolute right-4 top-4 rounded-full p-2 text-zinc-500 transition hover:bg-ink-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <p className="text-xs font-semibold uppercase tracking-widest text-volt-400">
            {t.categories[product.category]}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-white">
            {product.name[lang]}
          </h2>
          <div className="mt-2 flex items-center gap-2 text-sm text-zinc-400">
            <Star className="h-4 w-4 fill-volt-400 text-volt-400" />
            {product.rating}
            <span className="text-zinc-600">
              · {product.reviews} {t.shop.reviews}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            {product.tagline[lang]}
          </p>
          <p className="mt-4 font-display text-3xl font-bold text-white">
            ${product.price}
          </p>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {t.modal.color} — <span className="text-white">{color.name}</span>
            </p>
            <div className="mt-2 flex gap-2">
              {product.colors.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => pickColor(i)}
                  title={c.name}
                  aria-label={`${t.modal.color} ${c.name}`}
                  className={`h-9 w-9 rounded-full border-2 transition ${
                    i === colorIdx
                      ? 'scale-110 border-volt-400'
                      : 'border-white/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {t.modal.size}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`min-w-11 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                    size === s
                      ? 'border-volt-400 bg-volt-400/10 text-volt-300'
                      : 'border-ink-700 text-zinc-300 hover:border-zinc-500'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {!size && (
              <p className="mt-2 text-xs text-zinc-500">{t.modal.chooseSize}</p>
            )}
          </div>

          <div className="mt-auto pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-ink-700">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-2.5 text-zinc-400 transition hover:text-white"
                  aria-label={t.modal.decrease}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-display font-semibold">
                  {qty}
                </span>
                <button
                  onClick={() => setQty(Math.min(10, qty + 1))}
                  className="p-2.5 text-zinc-400 transition hover:text-white"
                  aria-label={t.modal.increase}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={handleAdd}
                disabled={!size}
                className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3 font-display text-sm font-bold uppercase tracking-wide transition ${
                  added
                    ? 'bg-emerald-500 text-white'
                    : size
                      ? 'bg-volt-400 text-ink-950 hover:bg-volt-300'
                      : 'cursor-not-allowed bg-ink-700 text-zinc-500'
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" /> {t.modal.added}
                  </>
                ) : !user ? (
                  <>
                    <LogIn className="h-4 w-4" /> {t.modal.loginToAdd}
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" /> {t.modal.addToCart}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
