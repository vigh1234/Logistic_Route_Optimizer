import { Link } from "react-router-dom";

/** variant: "primary" | "plain" | "danger" | "quiet". Renders a link when `to` is given. */
export default function Button({ variant = "plain", size, busy, to, children, className = "", ...rest }) {
  const classes = ["button", `button--${variant}`, size && `button--${size}`, className].filter(Boolean).join(" ");
  if (to) return <Link className={classes} to={to} {...rest}>{children}</Link>;
  return (
    <button type="button" className={classes} {...rest} disabled={busy || rest.disabled} aria-busy={busy || undefined}>
      {children}
    </button>
  );
}
