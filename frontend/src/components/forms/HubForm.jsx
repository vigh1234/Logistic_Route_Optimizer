import { useState } from "react";
import { createHub, updateHub } from "../../api/hubsApi";
import { useToast } from "../../context/ToastContext";
import { useSubmit } from "../../hooks/useSubmit";
import Button from "../common/Button";
import Field from "../common/Field";
import FormError from "../common/FormError";
import Modal from "../common/Modal";

export default function HubForm({ hub, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    city: hub?.city || "", name: hub?.name || "",
    latitude: hub?.location?.latitude ?? "", longitude: hub?.location?.longitude ?? "",
    status: hub?.status || "active"
  });
  const bind = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });

  const { submit, busy, fieldErrors, message } = useSubmit(async () => {
    const payload = {
      city: form.city, name: form.name,
      location: { latitude: Number(form.latitude), longitude: Number(form.longitude) }
    };
    if (!hub) await createHub(payload);
    // Only send a status that changed: it recalculates every pending delivery.
    else await updateHub(hub._id, form.status === hub.status ? payload : { ...payload, status: form.status });
    toast(hub ? "Hub saved" : `${form.city} hub added`);
    onSaved();
  });

  return (
    <Modal title={hub ? `Edit ${hub.city} hub` : "Add hub"} onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="City" error={fieldErrors.city}><input required minLength={2} maxLength={80} {...bind("city")} /></Field>
        <Field label="Hub name" error={fieldErrors.name}><input required minLength={2} maxLength={80} {...bind("name")} /></Field>
        <div className="field-row">
          <Field label="Latitude" error={fieldErrors.location}><input required type="number" step="any" min={-90} max={90} {...bind("latitude")} /></Field>
          <Field label="Longitude"><input required type="number" step="any" min={-180} max={180} {...bind("longitude")} /></Field>
        </div>
        {hub && (
          <Field label="Status" hint="Deliveries are routed around inactive hubs.">
            <select {...bind("status")}><option value="active">Active</option><option value="inactive">Inactive</option></select>
          </Field>
        )}
        <FormError>{message}</FormError>
        <div className="form-actions">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" busy={busy}>{hub ? "Save hub" : "Add hub"}</Button>
        </div>
      </form>
    </Modal>
  );
}
