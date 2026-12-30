import { useSearchParams } from "react-router-dom";

/** Keeps list filters in the address, so they survive reloads and can be shared. */
export function useListParams() {
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(params);
  const page = Math.max(Number.parseInt(values.page, 10) || 1, 1);

  /** Changing any filter returns to page 1. Empty values are removed. */
  const update = (changes) => setParams((current) => {
    const next = new URLSearchParams(current);
    if (!("page" in changes) && !("open" in changes)) next.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    return next;
  }, { replace: true });

  return { ...values, page, update };
}
