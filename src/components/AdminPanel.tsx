import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Complaint, DbProduct, ProductChange } from '@/lib/types';
import type { Profile } from '@/lib/types';
import { AlertTriangle, Package, ScrollText, Save, Users } from 'lucide-react';
import { useI18n } from '@/i18n/I18nContext';

type Tab = 'complaints' | 'stock' | 'changes' | 'customers';

const STATUS_OPTIONS = ['open', 'in_progress', 'resolved'] as const;

export default function AdminPanel() {
  const [tab, setTab] = useState<Tab>('complaints');
  const [complaints, setComplaints] = useState<Complaint[] | null>(null);
  const [products, setProducts] = useState<DbProduct[] | null>(null);
  const [changes, setChanges] = useState<ProductChange[] | null>(null);
  const [stockDraft, setStockDraft] = useState<Record<string, { stock: number; price: number }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [customers, setCustomers] = useState<Profile[] | null>(null);
  const [customerDraft, setCustomerDraft] = useState<Record<string, { email: string; phone: string; full_name: string }>>({});
  const [savedCustomer, setSavedCustomer] = useState<string | null>(null);
  const { t } = useI18n();

  useEffect(() => {
    void supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setComplaints((data as Complaint[]) ?? []));

    void supabase
      .from('products')
      .select('id, name_en, name_pt, category, price, stock, sizes, active')
      .order('category')
      .then(({ data }) => {
        const rows = (data as DbProduct[]) ?? [];
        setProducts(rows);
        setStockDraft(
          Object.fromEntries(rows.map((p) => [p.id, { stock: p.stock, price: p.price }]))
        );
      });

    void supabase
      .from('product_changes')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => setChanges((data as ProductChange[]) ?? []));

    void supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        const rows = (data as Profile[]) ?? [];
        setCustomers(rows);
        setCustomerDraft(
          Object.fromEntries(
            rows.map((c) => [
              c.id,
              {
                email: c.email ?? '',
                phone: c.phone ?? '',
                full_name: c.full_name ?? '',
              },
            ])
          )
        );
      });
  }, []);

  const updateComplaint = async (id: string, patch: Partial<Complaint>) => {
    setComplaints((prev) =>
      prev ? prev.map((c) => (c.id === id ? { ...c, ...patch } : c)) : prev
    );
    await supabase.from('complaints').update(patch).eq('id', id);
  };

  const saveProduct = async (id: string) => {
    const draft = stockDraft[id];
    if (!draft) return;
    setSavingId(id);
    const { error } = await supabase
      .from('products')
      .update({ stock: draft.stock, price: draft.price })
      .eq('id', id);
    setSavingId(null);
    if (!error) {
      setSavedId(id);
      setTimeout(() => setSavedId(null), 1500);
      setProducts((prev) =>
        prev
          ? prev.map((p) =>
              p.id === id ? { ...p, stock: draft.stock, price: draft.price } : p
            )
          : prev
      );
    }
  };

  const saveCustomer = async (id: string) => {
    const draft = customerDraft[id];
    if (!draft) return;
    setSavingId(id);
    await supabase
      .from('profiles')
      .update({
        email: draft.email,
        phone: draft.phone,
        full_name: draft.full_name,
      })
      .eq('id', id);
    setSavingId(null);
    setSavedCustomer(id);
    setTimeout(() => setSavedCustomer(null), 1500);
  };

  const tabBtn = (key: Tab, label: string, Icon: typeof AlertTriangle) => (
    <button
      key={key}
      onClick={() => setTab(key)}
      className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
        tab === key
          ? 'bg-volt-400 text-ink-950'
          : 'text-zinc-400 hover:bg-ink-800 hover:text-white'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-white">Admin Panel</h1>
      <div className="mt-6 flex gap-2">
        {tabBtn('complaints', 'Complaints', AlertTriangle)}
        {tabBtn('stock', 'Stock & Prices', Package)}
        {tabBtn('customers', t.profile.customers, Users)}
        {tabBtn('changes', 'Change Log', ScrollText)}
      </div>

      {tab === 'complaints' && (
        <div className="mt-8 flex flex-col gap-4">
          {complaints === null && <p className="text-zinc-500">Loading...</p>}
          {complaints?.length === 0 && (
            <p className="rounded-2xl border border-dashed border-ink-700 py-16 text-center text-zinc-500">
              No complaints yet.
            </p>
          )}
          {complaints?.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-ink-800 bg-ink-900 p-5"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-volt-400/10 px-3 py-1 text-xs font-semibold capitalize text-volt-300">
                  {c.category.replace('_', ' ')}
                </span>
                <select
                  value={c.status}
                  onChange={(e) =>
                    void updateComplaint(c.id, {
                      status: e.target.value as Complaint['status'],
                    })
                  }
                  className="rounded-full border border-ink-700 bg-ink-950 px-3 py-1 text-xs font-semibold text-zinc-200 outline-none focus:border-volt-500"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.replace('_', ' ')}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-zinc-500">
                  {new Date(c.created_at).toLocaleString()}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-200">
                {c.message}
              </p>
              <p className="mt-2 text-xs text-zinc-500">
                {c.name} · {c.email}
                {c.order_number ? ` · Order ${c.order_number}` : ''}
              </p>
              <input
                value={c.admin_note ?? ''}
                onChange={(e) =>
                  setComplaints((prev) =>
                    prev
                      ? prev.map((x) =>
                          x.id === c.id ? { ...x, admin_note: e.target.value } : x
                        )
                      : prev
                  )
                }
                onBlur={() =>
                  void updateComplaint(c.id, { admin_note: c.admin_note ?? '' })
                }
                placeholder="Internal note..."
                className="mt-3 w-full rounded-lg border border-ink-700 bg-ink-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-volt-500"
              />
            </div>
          ))}
        </div>
      )}

      {tab === 'stock' && (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-ink-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-ink-900 text-xs uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price ($)</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-800">
              {products === null && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-zinc-500">
                    Loading...
                  </td>
                </tr>
              )}
              {products?.map((p) => {
                const draft = stockDraft[p.id] ?? { stock: p.stock, price: p.price };
                return (
                  <tr key={p.id} className="bg-ink-950/40">
                    <td className="px-4 py-3 font-medium text-white">
                      {p.name_en}
                    </td>
                    <td className="px-4 py-3 text-zinc-400">{p.category}</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={draft.price}
                        onChange={(e) =>
                          setStockDraft((prev) => ({
                            ...prev,
                            [p.id]: { ...draft, price: Number(e.target.value) },
                          }))
                        }
                        className="w-24 rounded-lg border border-ink-700 bg-ink-950 px-2 py-1.5 text-white outline-none focus:border-volt-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        value={draft.stock}
                        onChange={(e) =>
                          setStockDraft((prev) => ({
                            ...prev,
                            [p.id]: { ...draft, stock: Number(e.target.value) },
                          }))
                        }
                        className="w-20 rounded-lg border border-ink-700 bg-ink-950 px-2 py-1.5 text-white outline-none focus:border-volt-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => void saveProduct(p.id)}
                        disabled={savingId === p.id}
                        className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                          savedId === p.id
                            ? 'bg-emerald-500 text-white'
                            : 'bg-volt-400 text-ink-950 hover:bg-volt-300'
                        }`}
                      >
                        <Save className="h-3.5 w-3.5" />
                        {savedId === p.id ? 'Saved' : 'Save'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'customers' && (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-ink-800">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-ink-900 text-xs uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-4 py-3">{t.profile.customerName}</th>
                <th className="px-4 py-3">{t.profile.customerEmail}</th>
                <th className="px-4 py-3">{t.profile.customerPhone}</th>
                <th className="px-4 py-3">{t.profile.customerRole}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-800">
              {customers === null && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-zinc-500">
                    Loading...
                  </td>
                </tr>
              )}
              {customers?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                    {t.profile.noCustomers}
                  </td>
                </tr>
              )}
              {customers?.map((c) => {
                const draft =
                  customerDraft[c.id] ?? {
                    email: c.email ?? '',
                    phone: c.phone ?? '',
                    full_name: c.full_name ?? '',
                  };
                return (
                  <tr key={c.id} className="bg-ink-950/40">
                    <td className="px-4 py-3">
                      <input
                        value={draft.full_name}
                        onChange={(e) =>
                          setCustomerDraft((prev) => ({
                            ...prev,
                            [c.id]: { ...draft, full_name: e.target.value },
                          }))
                        }
                        className="w-36 rounded-lg border border-ink-700 bg-ink-950 px-2 py-1.5 text-white outline-none focus:border-volt-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="email"
                        value={draft.email}
                        onChange={(e) =>
                          setCustomerDraft((prev) => ({
                            ...prev,
                            [c.id]: { ...draft, email: e.target.value },
                          }))
                        }
                        className="w-52 rounded-lg border border-ink-700 bg-ink-950 px-2 py-1.5 text-white outline-none focus:border-volt-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="tel"
                        value={draft.phone}
                        onChange={(e) =>
                          setCustomerDraft((prev) => ({
                            ...prev,
                            [c.id]: { ...draft, phone: e.target.value },
                          }))
                        }
                        className="w-40 rounded-lg border border-ink-700 bg-ink-950 px-2 py-1.5 text-white outline-none focus:border-volt-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          c.role === 'admin'
                            ? 'bg-volt-400/15 text-volt-300'
                            : 'bg-ink-800 text-zinc-300'
                        }`}
                      >
                        {c.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => void saveCustomer(c.id)}
                        disabled={savingId === c.id}
                        className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                          savedCustomer === c.id
                            ? 'bg-emerald-500 text-white'
                            : 'bg-volt-400 text-ink-950 hover:bg-volt-300'
                        }`}
                      >
                        <Save className="h-3.5 w-3.5" />
                        {savedCustomer === c.id ? t.profile.customerSaved : 'Save'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'changes' && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-ink-800">
          <ul className="divide-y divide-ink-800">
            {changes === null && (
              <li className="px-4 py-8 text-zinc-500">Loading...</li>
            )}
            {changes?.length === 0 && (
              <li className="px-4 py-8 text-center text-zinc-500">
                No changes recorded yet.
              </li>
            )}
            {changes?.map((ch) => (
              <li
                key={ch.id}
                className="flex flex-wrap items-center gap-2 bg-ink-950/40 px-4 py-3 text-sm"
              >
                <span className="font-display font-semibold text-white">
                  {ch.product_id}
                </span>
                <span className="rounded-full bg-ink-800 px-2 py-0.5 text-xs capitalize text-zinc-300">
                  {ch.field}
                </span>
                <span className="text-zinc-500">
                  {ch.old_value ?? '—'} → {ch.new_value ?? '—'}
                </span>
                <span className="ml-auto text-xs text-zinc-600">
                  {new Date(ch.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
