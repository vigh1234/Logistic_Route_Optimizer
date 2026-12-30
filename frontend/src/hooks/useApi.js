import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Loads data and reloads it when `key` changes. Earlier data stays on screen
 * during a reload, and a slow old response never replaces a newer one.
 * Pass a null key to skip loading.
 */
export function useApi(fetcher, key) {
  const [state, setState] = useState({ data: null, error: null, loading: key !== null });
  const [attempt, setAttempt] = useState(0);
  const latestFetcher = useRef(fetcher);
  useEffect(() => { latestFetcher.current = fetcher; });

  useEffect(() => {
    if (key === null) {
      setState({ data: null, error: null, loading: false });
      return undefined;
    }
    let active = true;
    setState((previous) => ({ ...previous, loading: true }));
    latestFetcher.current().then(
      (data) => active && setState({ data, error: null, loading: false }),
      (error) => active && setState((previous) => ({
        // A failed lookup clears old data; a dropped connection keeps it visible.
        data: error.status >= 400 && error.status < 500 ? null : previous.data, error, loading: false
      }))
    );
    return () => { active = false; };
  }, [key, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, reload };
}
