export default function FormError({ children }) {
  return children ? <p className="form-error" role="alert">{children}</p> : null;
}
