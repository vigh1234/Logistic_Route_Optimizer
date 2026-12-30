import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "../components/common/Button";
import Field from "../components/common/Field";
import FormError from "../components/common/FormError";
import AuthLayout from "../components/layout/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { useSubmit } from "../hooks/useSubmit";

export default function LoginPage() {
  const { login } = useAuth();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const bind = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });
  const { submit, busy, fieldErrors, message } = useSubmit(() => login(form));

  return (
    <AuthLayout title="Log in" intro="See how your network is running right now.">
      <form onSubmit={submit}>
        <Field label="Email" error={fieldErrors.email}><input type="email" required autoComplete="email" autoFocus {...bind("email")} /></Field>
        <Field label="Password" error={fieldErrors.password}><input type="password" required autoComplete="current-password" {...bind("password")} /></Field>
        <FormError>{message}</FormError>
        <Button variant="primary" type="submit" busy={busy} className="button--full">Log in</Button>
      </form>
      <p className="auth__switch">New here? <Link to="/signup" state={state}>Create an account</Link></p>
    </AuthLayout>
  );
}
