'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import api, { qs } from '@/services/adminApi';
import { useUi } from '@/components/admin/ui';

/** Paginated list loader with params state */
export function useList(path, initialParams = {}) {
  const [params, setParams] = useState({ page: 1, ...initialParams });
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const seq = useRef(0);

  const load = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true);
    try {
      const json = await api.get(`${path}${qs(params)}`);
      if (id !== seq.current) return;
      setData(json.data || []);
      setMeta(json.meta || null);
      setError(null);
    } catch (e) {
      if (id === seq.current) setError(e.message);
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, [path, params]);

  useEffect(() => {
    load();
  }, [load]);

  const update = useCallback((patch) => setParams((p) => ({ ...p, page: 1, ...patch })), []);
  return { data, meta, loading, error, params, setParams: update, setPage: (page) => setParams((p) => ({ ...p, page })), reload: load, setData };
}

/** Load a single resource (or nothing for "new") */
export function useResource(path, { enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    setLoading(true);
    api
      .get(path)
      .then((j) => alive && setData(j.data))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [path, enabled]);
  return { data, setData, loading, error };
}

/** Nested form state helper: set('price.min', 100) */
export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);

  const set = useCallback((path, value) => {
    setDirty(true);
    setValues((prev) => {
      const next = structuredClone(prev ?? {});
      const keys = path.split('.');
      let o = next;
      for (let i = 0; i < keys.length - 1; i++) {
        if (o[keys[i]] === undefined || o[keys[i]] === null || typeof o[keys[i]] !== 'object') o[keys[i]] = {};
        o = o[keys[i]];
      }
      o[keys[keys.length - 1]] = value;
      return next;
    });
    setErrors((e) => (e[path] ? { ...e, [path]: undefined } : e));
  }, []);

  const bind = useCallback(
    (path) => ({
      value: path.split('.').reduce((o, k) => (o == null ? o : o[k]), values) ?? '',
      onChange: (e) => set(path, e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e),
    }),
    [values, set]
  );

  const get = useCallback((path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), values), [values]);

  return { values, setValues: (v) => { setValues(v); setDirty(false); }, set, bind, get, errors, setErrors, dirty, setDirty };
}

/** Save handler with toast + field errors */
export function useSaver() {
  const { toast } = useUi();
  const [saving, setSaving] = useState(false);
  const run = useCallback(
    async (fn, { success, setErrors } = {}) => {
      setSaving(true);
      try {
        const res = await fn();
        if (success !== false) toast(success || res?.message || 'Saved');
        setErrors?.({});
        return res;
      } catch (e) {
        setErrors?.(e.errors || {});
        toast(e.message || 'Something went wrong', 'error');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [toast]
  );
  return { saving, run };
}

/** Warn before leaving with unsaved changes */
export function useUnsavedWarning(dirty) {
  useEffect(() => {
    const h = (e) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
}
