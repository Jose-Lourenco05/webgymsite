import { Eye, Heart, Star } from 'lucide-react';
import type { Product } from '@/data/products';
import { useI18n } from '@/i18n/I18nContext';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
  onView: () => void;
  priceOverride?: number;
  soldOut?: boolean;
}

export default function ProductCard({
  product,
  onView,
  priceOverride,
  soldOut,
}: ProductCardProps) {
  const { t, lang } = useI18n();
  const [liked, setLiked] = useState(false);
  const main = product.colors[0].images[0];
  const hover = product.colors[0].images[1] ?? main;

  const badgeStyle =
    product.badge === 'Sale'
      ? 'bg-red-500 text-white'
      : product.badge === 'New'
        ? 'bg-volt-400 text-ink-950'
        : 'bg-white/90 text-ink-950';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ink-800 bg-ink-900 transition-all duration-300 hover:-translate-y-1 hover:border-volt-500/50 hover:shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
      <button
        onClick={onView}
        className="relative aspect-[3/4] w-full overflow-hidden bg-ink-800"
        aria-label={t.shop.quickView + ' — ' + product.name[lang]}
      >
        <img
          src={main}
          alt={product.name[lang]}
          loading="lazy"
          onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-0"
        />
        <img
          src={hover}
          alt={`${product.name[lang]} — 2`}
          loading="lazy"
          onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        {product.badge && (
          <span
            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${badgeStyle}`}
          >
            {t.badges[product.badge]}
          </span>
        )}
        <span className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink-950/80 px-4 py-2 text-xs font-semibold text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100">
          <Eye className="h-3.5 w-3.5" />
          {t.shop.quickView}
        </span>
      </button>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-sm font-semibold leading-snug text-white">
            {product.name[lang]}
          </h3>
          <button
            onClick={() => setLiked(!liked)}
            aria-label={t.shop.wishlist}
            className="shrink-0 transition hover:scale-110"
          >
            <Heart
              className={`h-5 w-5 transition-colors ${
                liked ? 'fill-red-500 text-red-500' : 'text-zinc-500'
              }`}
            />
          </button>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500">
          {product.tagline[lang]}
        </p>
        <div className="mt-2 flex items-center gap-1 text-xs text-zinc-400">
          <Star className="h-3.5 w-3.5 fill-volt-400 text-volt-400" />
          {product.rating}
          <span className="text-zinc-600">
            ({product.reviews} {t.shop.reviews})
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          {soldOut ? (
            <span className="rounded-full bg-red-500/15 px-3 py-1 text-xs font-bold text-red-400">
              {t.shop.soldOut}
            </span>
          ) : (
            <span className="font-display text-lg font-bold text-white">
              ${priceOverride ?? product.price}
            </span>
          )}
          <div className="flex gap-1.5">
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="h-4 w-4 rounded-full border border-white/20"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
