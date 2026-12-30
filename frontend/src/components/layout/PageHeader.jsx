import { useTitle } from "../../hooks/useTitle";

export default function PageHeader({ title, children }) {
  useTitle(title);
  return (
    <div className="page-header">
      <h1>{title}</h1>
      {children && <div className="page-header__actions">{children}</div>}
    </div>
  );
}
