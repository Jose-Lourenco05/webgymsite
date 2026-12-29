import type { Product } from '@/data/products';
import { PRODUCTS } from '@/data/products';
import { I18nProvider, useI18n } from '@/i18n/I18nContext';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import ProductCard from '@/components/ProductCard';
import ProductModal from '@/components/ProductModal';
import CartDrawer from '@/components/CartDrawer';
import AuthModal from '@/components/AuthModal';
import ComplaintsModal from '@/components/ComplaintsModal';
import AdminPanel from '@/components/AdminPanel';
import ProfilePage from '@/components/ProfilePage';
import Footer from '@/components/Footer';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import type { CartItem } from '@/data/products';
import { useCatalogOverrides } from '@/lib/useCatalog';

const CATEGORIES = [
  'All',
  'Tops',
  'Hoodies',
  'Leggings',
  'Shorts',
  'Pants',
  'Sneakers',
  'Accessories',
] as const;
type Category = (typeof CATEGORIES)[number];

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

type Page = 'shop' | 'profile' | 'admin';

function Store() {
  const { t, lang, setLang } = useI18n();
  const { user, profile, isAdmin, refreshProfile } = useAuth();
  const [page, setPage] = useState<Page>('shop');
  const [category, setCategory] = useState<Category>('All');
  const [sort, setSort] = useState<SortKey>('featured');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [complaintsOpen, setComplaintsOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('ironpulse-cart');
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const overrides = useCatalogOverrides(Boolean(user));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const key = (c: CartItem) => `${c.productId}-${c.color}-${c.size}`;
      const existing = prev.find((c) => key(c) === key(item));
      if (existing) {
        return prev.map((c) =>
          key(c) === key(item)
            ? { ...c, quantity: Math.min(c.quantity + item.quantity, 99) }
            : c
        );
      }
      return [...prev, item];
    });
    setCartOpen(true);
  };

  const updateQuantity = (lineKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          const k = `${c.productId}-${c.color}-${c.size}`;
          return k === lineKey ? { ...c, quantity: c.quantity + delta } : c;
        })
        .filter((c) => c.quantity > 0)
    );
  };

  const removeLine = (lineKey: string) => {
    setCart((prev) =>
      prev.filter((c) => `${c.productId}-${c.color}-${c.size}` !== lineKey)
    );
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = PRODUCTS.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        (q === '' ||
          p.name[lang].toLowerCase().includes(q) ||
          p.tagline[lang].toLowerCase().includes(q))
    );
    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'name':
        list = [...list].sort((a, b) => a.name[lang].localeCompare(b.name[lang]));
        break;
    }
    return list;
  }, [category, sort, query, lang]);

  const livePrice = (id: string, fallback: number) =>
    overrides?.[id] != null ? Number(overrides[id].price) : fallback;

  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <div className="min-h-screen bg-ink-950 font-body text-zinc-100 antialiased">
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenComplaints={() => setComplaintsOpen(true)}
        lang={lang}
        onToggleLang={() => setLang(lang === 'en' ? 'pt' : 'en')}
        onNavigate={setPage}
        page={page}
      />
      {page === 'shop' && (
        <>
          <Hero />
          <main id="shop" className="mx-auto max-w-7xl px-4 pb-24 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.3em] text-volt-400">
              {t.shop.collection}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.shop.title}
            </h2>
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
            <label className="relative flex-1 md:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.shop.search}
                className="w-full rounded-full border border-ink-700 bg-ink-900 py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-volt-500 focus:ring-2 focus:ring-volt-500/20"
              />
            </label>
            <label className="relative md:w-52">
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="w-full appearance-none rounded-full border border-ink-700 bg-ink-900 py-2.5 pl-10 pr-4 text-sm text-zinc-100 outline-none transition focus:border-volt-500"
              >
                <option value="featured">{t.shop.featured}</option>
                <option value="price-asc">{t.shop.priceAsc}</option>
                <option value="price-desc">{t.shop.priceDesc}</option>
                <option value="name">{t.shop.name}</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`whitespace-nowrap rounded-full border px-5 py-2 text-sm font-semibold transition-all duration-200 ${
                category === c
                  ? 'border-volt-400 bg-volt-400 text-ink-950 shadow-[0_0_20px_rgba(196,240,74,0.3)]'
                  : 'border-ink-700 bg-ink-900 text-zinc-300 hover:border-volt-500 hover:text-volt-300'
              }`}
            >
              {t.categories[c]}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                priceOverride={
                  overrides?.[p.id] != null
                    ? Number(overrides[p.id].price)
                    : undefined
                }
                soldOut={overrides?.[p.id]?.active === false}
                onView={() => setSelected(p)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-16 flex flex-col items-center rounded-2xl border border-dashed border-ink-700 py-20 text-center">
            <Search className="h-10 w-10 text-zinc-600" />
            <p className="mt-4 font-display text-lg font-semibold text-zinc-300">
              {t.shop.noResults}
            </p>
            <p className="mt-1 text-sm text-zinc-500">{t.shop.noResultsHint}</p>
            <button
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
              className="mt-6 rounded-full bg-volt-400 px-6 py-2 text-sm font-semibold text-ink-950 transition hover:bg-volt-300"
            >
              {t.shop.reset}
            </button>
          </div>
        )}
      </main>
        </>
      )}

      {page === 'profile' && user && (
        <ProfilePage profile={profile} onSaved={refreshProfile} />
      )}
      {page === 'admin' && isAdmin && <AdminPanel />}

      <Footer
        onOpenComplaints={() => setComplaintsOpen(true)}
        onNavigate={setPage}
      />

      {selected && (
        <ProductModal
          product={selected}
          onClose={() => setSelected(null)}
          onAddToCart={addToCart}
        />
      )}
      {cartOpen && (
        <CartDrawer
          cart={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={updateQuantity}
          onRemove={removeLine}
        />
      )}
      <AuthModal />
      {complaintsOpen && (
        <ComplaintsModal onClose={() => setComplaintsOpen(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <Store />
      </AuthProvider>
    </I18nProvider>
  );
}
