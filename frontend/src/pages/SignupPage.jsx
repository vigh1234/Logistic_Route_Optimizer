import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "../components/common/Button";
import Field from "../components/common/Field";
import FormError from "../components/common/FormError";
import AuthLayout from "../components/layout/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { useSubmit } from "../hooks/useSubmit";

export default function SignupPage() {
  const { signup } = useAuth();
  const { state } = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const bind = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });
  const { submit, busy, fieldErrors, message } = useSubmit(() => signup(form));

  return (
    <AuthLayout title="Create account" intro="You start with view access. An admin can give you more.">
      <form onSubmit={submit}>
        <Field label="Full name" error={fieldErrors.name}><input required minLength={2} maxLength={80} autoComplete="name" autoFocus {...bind("name")} /></Field>
        <Field label="Work email" error={fieldErrors.email}><input type="email" required autoComplete="email" {...bind("email")} /></Field>
        <Field label="Password" hint="At least 8 characters" error={fieldErrors.password}>
          <input type="password" required minLength={8} maxLength={72} autoComplete="new-password" {...bind("password")} />
        </Field>
        <FormError>{message}</FormError>
        <Button variant="primary" type="submit" busy={busy} className="button--full">Create account</Button>
      </form>
      <p className="auth__switch">Already have an account? <Link to="/login" state={state}>Log in</Link></p>
    </AuthLayout>
  );
}
