import { useEffect, useState } from 'react';
import api from '../services/api';

export function useApi(url, params, reload = 0) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const key = JSON.stringify(params || {});
  useEffect(() => {
    let off = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    api.get(url, { params })
      .then((r) => !off && setState({ data: r.data.data, meta: r.data.meta, loading: false, error: null }))
      .catch((e) => !off && setState({ data: null, meta: null, loading: false, error: e.response?.data?.message || e.message }));
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, key, reload]);
  return state;
}
