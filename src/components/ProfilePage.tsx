import { PRODUCTS } from '@/data/products';
import type { Product } from '@/data/products';
import { useI18n } from '@/i18n/I18nContext';
import { useAuth } from '@/lib/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Order, OrderItem, Profile } from '@/lib/types';
import {
  Shirt,
  Ruler,
  Footprints,
  Sparkles,
  Mail,
  MapPin,
  Phone,
  Package,
  History,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

interface ProfilePageProps {
  profile: Profile | null;
  onSaved: () => Promise<void>;
}

const TOP_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const BOTTOM_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const SHOE_SIZES = ['38', '39', '40', '41', '42', '43', '44', '45'];

export default function ProfilePage({ profile, onSaved }: ProfilePageProps) {
  const { t } = useI18n();
  const { user: authUser } = useAuth();
  const [tab, setTab] = useState<'details' | 'orders'>('details');
  const userEmail = authUser?.email ?? t.profile.notSet;
  const user = profile;
  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [topSize, setTopSize] = useState(user?.top_size ?? '');
  const [bottomSize, setBottomSize] = useState(user?.bottom_size ?? '');
  const [shoeSize, setShoeSize] = useState(user?.shoe_size ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);

  // Fill the form if the profile arrives after the page has opened.
  // Keyed on the id so a background refresh doesn't overwrite unsaved edits.
  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name ?? '');
    setAddress(profile.address ?? '');
    setPhone(profile.phone ?? '');
    setTopSize(profile.top_size ?? '');
    setBottomSize(profile.bottom_size ?? '');
    setShoeSize(profile.shoe_size ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaveError(false);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          address,
          phone,
          top_size: topSize || null,
          bottom_size: bottomSize || null,
          shoe_size: shoeSize || null,
        })
        .eq('id', user.id);
      if (error) throw error;
      await onSaved();
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const sizeBtn = (
    value: string,
    current: string,
    pick: (v: string) => void
  ) => (
    <button
      type="button"
      key={value}
      onClick={() => pick(value)}
      className={`min-w-11 rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
        current === value
          ? 'border-volt-400 bg-volt-400/10 text-volt-300'
          : 'border-ink-700 text-zinc-300 hover:border-zinc-500'
      }`}
    >
      {value}
    </button>
  );

  const inputCls =
    'w-full rounded-lg border border-ink-700 bg-ink-950 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-volt-500 focus:ring-2 focus:ring-volt-500/20';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-white">
        {t.profile.title}
      </h1>
      <p className="mt-1 text-sm text-zinc-500">{t.profile.subtitle}</p>

      <div className="mt-6 flex gap-2">
        <button
          onClick={() => setTab('details')}
          className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
            tab === 'details'
              ? 'bg-volt-400 text-ink-950'
              : 'text-zinc-400 hover:bg-ink-800 hover:text-white'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          {t.profile.tabDetails}
        </button>
        <button
          onClick={() => setTab('orders')}
          className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
            tab === 'orders'
              ? 'bg-volt-400 text-ink-950'
              : 'text-zinc-400 hover:bg-ink-800 hover:text-white'
          }`}
        >
          <History className="h-4 w-4" />
          {t.profile.tabOrders}
        </button>
      </div>

      {tab === 'details' ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-ink-800 bg-ink-900 p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              {t.profile.details}
            </h2>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <p className="flex items-center gap-2 text-zinc-300">
                <Mail className="h-4 w-4 text-volt-400" />
                <span className="font-medium text-white">{userEmail}</span>
              </p>
              <p className="flex items-center gap-2 text-zinc-300">
                <Phone className="h-4 w-4 text-volt-400" />
                {user?.phone || t.profile.notSet}
              </p>
              <p className="flex items-start gap-2 text-zinc-300">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-volt-400" />
                {user?.address || t.profile.notSet}
              </p>
            </div>

            <form onSubmit={handleSave} className="mt-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {t.profile.name}
                </span>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputCls}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {t.profile.phone}
                </span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputCls}
                  placeholder="+351 900 000 000"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {t.profile.address}
                </span>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={`${inputCls} resize-none`}
                />
              </label>

              <div className="flex flex-col gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <Shirt className="h-3.5 w-3.5" /> {t.profile.topSize}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TOP_SIZES.map((s) => sizeBtn(s, topSize, setTopSize))}
                  </div>
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <Ruler className="h-3.5 w-3.5" /> {t.profile.bottomSize}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {BOTTOM_SIZES.map((s) => sizeBtn(s, bottomSize, setBottomSize))}
                  </div>
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <Footprints className="h-3.5 w-3.5" /> {t.profile.shoeSize}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SHOE_SIZES.map((s) => sizeBtn(s, shoeSize, setShoeSize))}
                  </div>
                </div>
              </div>

              {saveError && (
                <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
                  {t.auth.genericError}
                </p>
              )}

              <button
                type="submit"
                disabled={saving || !user}
                className="rounded-full bg-volt-400 py-2.5 font-display text-sm font-bold uppercase tracking-wide text-ink-950 transition hover:bg-volt-300 disabled:opacity-60"
              >
                {saved ? t.profile.saved : saving ? t.profile.saving : t.profile.save}
              </button>
            </form>
          </section>

          <Recommendations
            topSize={topSize}
            bottomSize={bottomSize}
            shoeSize={shoeSize}
          />
        </div>
      ) : (
        <OrderHistory />
      )}
    </div>
  );
}

interface RecommendationsProps {
  topSize: string;
  bottomSize: string;
  shoeSize: string;
}

function Recommendations({ topSize, bottomSize, shoeSize }: RecommendationsProps) {
  const { t, lang } = useI18n();

  const sizeFor = (p: Product) => {
    switch (p.category) {
      case 'Tops':
      case 'Hoodies':
        return topSize;
      case 'Leggings':
      case 'Shorts':
      case 'Pants':
        return bottomSize;
      case 'Sneakers':
        return shoeSize;
      default:
        return '';
    }
  };

  const hasSizes = Boolean(topSize || bottomSize || shoeSize);
  const matches = PRODUCTS.filter((p) => p.sizes.includes(sizeFor(p)))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);

  return (
    <section className="self-start rounded-2xl border border-ink-800 bg-ink-900 p-6">
      <h2 className="font-display text-lg font-semibold text-white">
        {t.profile.recTitle}
      </h2>
      {!hasSizes || matches.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">
          {hasSizes ? t.profile.recNone : t.profile.recNoSizes}
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {matches.map((p) => (
            <li key={p.id} className="flex items-center gap-3">
              <img
                src={p.colors[0].images[0]}
                alt={p.name[lang]}
                loading="lazy"
                className="h-20 w-16 shrink-0 rounded-lg bg-ink-800 object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-white">
                  {p.name[lang]}
                </p>
                <p className="text-xs text-zinc-500">
                  {t.profile.recInYourSize} {sizeFor(p)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OrderHistory() {
  const { t } = useI18n();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    void supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setOrders((data as Order[]) ?? []));
    void supabase
      .from('order_items')
      .select('*')
      .then(({ data }) => setItems((data as OrderItem[]) ?? []));
  }, []);

  if (orders === null) {
    return <p className="mt-8 text-sm text-zinc-500">Loading...</p>;
  }

  if (orders.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-ink-700 py-16 text-center">
        <Package className="h-12 w-12 text-zinc-700" />
        <p className="mt-4 font-display text-lg font-semibold text-zinc-300">
          {t.profile.ordersEmpty}
        </p>
        <p className="mt-1 text-sm text-zinc-500">{t.profile.ordersEmptyHint}</p>
        <a
          href="#shop"
          className="mt-6 rounded-full bg-volt-400 px-6 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-volt-300"
        >
          {t.profile.browse}
        </a>
      </div>
    );
  }

  return (
    <div className="mt-8 flex flex-col gap-4">
      {orders.map((o) => {
        const lines = items.filter((i) => i.order_id === o.id);
        const isOpen = expanded === o.id;
        return (
          <div
            key={o.id}
            className="overflow-hidden rounded-2xl border border-ink-800 bg-ink-900"
          >
            <button
              onClick={() => setExpanded(isOpen ? null : o.id)}
              className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-left transition hover:bg-ink-800/50"
            >
              <Package className="h-5 w-5 text-volt-400" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold text-white">
                  #{o.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="text-xs text-zinc-500">
                  {t.profile.orderDate}:{' '}
                  {new Date(o.created_at).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                  {' · '}
                  {lines.reduce((s, l) => s + l.quantity, 0)} {t.profile.orderItems.toLowerCase()}
                </p>
              </div>
              <span className="rounded-full bg-volt-400/10 px-3 py-1 text-xs font-semibold capitalize text-volt-300">
                {o.status}
              </span>
              <span className="font-display text-base font-bold text-white">
                ${Number(o.total).toFixed(2)}
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-ink-800 px-5 py-4">
                <ul className="flex flex-col gap-2">
                  {lines.map((l) => (
                    <li
                      key={l.id}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="min-w-0 truncate text-zinc-200">
                        {l.quantity}× {l.name}
                        {l.color ? ` (${l.color}${l.size ? `, ${t.cart.size} ${l.size}` : ''})` : ''}
                      </span>
                      <span className="shrink-0 font-semibold text-white">
                        ${(Number(l.unit_price) * l.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-col items-end gap-0.5 border-t border-ink-800 pt-3 text-sm">
                  <p className="text-zinc-400">
                    {t.profile.orderShipping}:{' '}
                    {Number(o.shipping) === 0 ? t.cart.free : `$${Number(o.shipping).toFixed(2)}`}
                  </p>
                  <p className="font-display font-bold text-white">
                    {t.profile.orderTotal}: ${Number(o.total).toFixed(2)}
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
