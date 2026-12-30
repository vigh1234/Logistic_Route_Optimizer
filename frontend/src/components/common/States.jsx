import Button from "./Button";

export function Loading({ label = "Loading" }) {
  return <p className="state" role="status">{label}…</p>;
}
export function LoadError({ error, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <p>{error.message}</p>
      {onRetry && <Button onClick={onRetry}>Try again</Button>}
    </div>
  );
}
export function Empty({ title, children }) {
  return (
    <div className="state">
      <p className="state__title">{title}</p>
      {children}
    </div>
  );
}
