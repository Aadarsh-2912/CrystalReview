import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

export function useLoad(path) {
  const [state, setState] = useState({ path: null, data: null, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    api(path).then(
      (data) => live && setState({ path, data, error: null }),
      (e) => live && setState({ path, data: null, error: e.message }),
    );
    return () => {
      live = false;
    };
  }, [path, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  // Never show data that belongs to a previously requested path.
  const current = state.path === path;
  return { data: current ? state.data : null, error: current ? state.error : null, reload };
}
