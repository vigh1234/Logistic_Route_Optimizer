import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext(() => {});
const VISIBLE_MS = 6000;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);
  const show = useCallback((message, tone = "ok") => {
    const id = nextId.current++;
    setToasts((list) => [...list.slice(-2), { id, message, tone }]);
    setTimeout(() => dismiss(id), VISIBLE_MS);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map(({ id, message, tone }) => (
          <div key={id} className={`toast toast--${tone}`}>
            <span>{message}</span>
            <button type="button" className="icon-button" aria-label="Dismiss" onClick={() => dismiss(id)}>×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
