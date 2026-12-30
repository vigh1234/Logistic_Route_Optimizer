import { useState } from "react";
import { createDelivery } from "../../api/deliveriesApi";
import { useToast } from "../../context/ToastContext";
import { useSubmit } from "../../hooks/useSubmit";
import Button from "../common/Button";
import Field from "../common/Field";
import FormError from "../common/FormError";
import Modal from "../common/Modal";
import HubSelect from "./HubSelect";
import NeedHubs from "./NeedHubs";

export default function DeliveryForm({ hubs, initial = {}, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ sourceHub: "", destinationHub: "", description: "", ...initial });
  const bind = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });
  const sameHub = form.sourceHub && form.sourceHub === form.destinationHub;

  const { submit, busy, fieldErrors, message } = useSubmit(async () => {
    const delivery = await createDelivery(form);
    const reachable = delivery.totalCost !== null;
    toast(reachable ? `Delivery ${delivery.reference} created` : `Delivery ${delivery.reference} created, but no route is open yet`, reachable ? "ok" : "warn");
    onSaved(delivery);
  });

  if (hubs && hubs.length < 2) return <NeedHubs title="Create delivery" onClose={onClose} />;
  return (
    <Modal title="Create delivery" onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="From" error={fieldErrors.sourceHub}><HubSelect required hubs={hubs} {...bind("sourceHub")} /></Field>
        <Field label="To" error={sameHub ? "Choose a different hub from the start" : fieldErrors.destinationHub}>
          <HubSelect required hubs={hubs} {...bind("destinationHub")} />
        </Field>
        <Field label="What is being delivered?" hint="Optional" error={fieldErrors.description}>
          <input maxLength={200} {...bind("description")} />
        </Field>
        <FormError>{message}</FormError>
        <div className="form-actions">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" busy={busy} disabled={Boolean(sameHub)}>Create delivery</Button>
        </div>
      </form>
    </Modal>
  );
}
