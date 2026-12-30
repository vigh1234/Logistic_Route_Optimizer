import { useState } from "react";

/** Tracks one form submission: busy state, general error and field errors. */
export function useSubmit(action) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function submit(event) {
    event?.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(caught);
    } finally {
      setBusy(false);
    }
  }
  const fieldErrors = error?.fieldErrors || {};
  const message = error && !Object.keys(fieldErrors).length ? error.message : null;
  return { submit, busy, fieldErrors, message };
}
