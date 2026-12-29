import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { DbProduct } from '@/lib/types';

/**
 * Live catalog overrides (price, stock, active) fetched from the database for
 * signed-in users. Returns null while loading and {} when unavailable
 * (anonymous visitors just see the bundled catalog).
 */
export function useCatalogOverrides(signedIn: boolean) {
  const [overrides, setOverrides] = useState<Record<string, DbProduct> | null>(null);

  useEffect(() => {
    if (!signedIn) {
      setOverrides(null);
      return;
    }
    let cancelled = false;
    supabase
      .from('products')
      .select('id, name_en, name_pt, category, price, stock, sizes, active')
      .then(({ data }) => {
        if (cancelled) return;
        if (!data) {
          setOverrides({});
          return;
        }
        const map: Record<string, DbProduct> = {};
        for (const row of data as DbProduct[]) map[row.id] = row;
        setOverrides(map);
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  return overrides;
}
