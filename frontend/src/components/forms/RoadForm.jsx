import { useState } from "react";
import { createRoute } from "../../api/routesApi";
import { useToast } from "../../context/ToastContext";
import { useSubmit } from "../../hooks/useSubmit";
import Button from "../common/Button";
import Field from "../common/Field";
import FormError from "../common/FormError";
import Modal from "../common/Modal";
import HubSelect from "./HubSelect";
import NeedHubs from "./NeedHubs";

export default function RoadForm({ hubs, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ sourceHub: "", destinationHub: "", distance: "", travelTime: "", fuelCost: "", bothWays: true });
  const bind = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });
  const sameHub = form.sourceHub && form.sourceHub === form.destinationHub;

  const { submit, busy, fieldErrors, message } = useSubmit(async () => {
    const road = {
      sourceHub: form.sourceHub, destinationHub: form.destinationHub,
      distance: Number(form.distance), travelTime: Number(form.travelTime), fuelCost: Number(form.fuelCost)
    };
    await createRoute(road);
    if (form.bothWays) {
      try {
        await createRoute({ ...road, sourceHub: road.destinationHub, destinationHub: road.sourceHub });
      } catch (error) {
        toast(error.status === 409 ? "Road added. The return direction already existed" : `Road added one way only: ${error.message}`, "warn");
        return onSaved();
      }
    }
    toast("Road added");
    return onSaved();
  });

  if (hubs && hubs.length < 2) return <NeedHubs title="Add road" onClose={onClose} />;
  return (
    <Modal title="Add road" onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="From" error={fieldErrors.sourceHub}><HubSelect required hubs={hubs} {...bind("sourceHub")} /></Field>
        <Field label="To" error={sameHub ? "Choose a different hub from the start" : fieldErrors.destinationHub}>
          <HubSelect required hubs={hubs} {...bind("destinationHub")} />
        </Field>
        <div className="field-row">
          <Field label="Distance (km)" error={fieldErrors.distance}><input required type="number" min="0.1" step="any" {...bind("distance")} /></Field>
          <Field label="Drive time (min)" hint="In clear traffic" error={fieldErrors.travelTime}><input required type="number" min="1" step="any" {...bind("travelTime")} /></Field>
          <Field label="Fuel (₹ hundreds)" hint="₹7,000 is 70" error={fieldErrors.fuelCost}><input required type="number" min="0" step="any" {...bind("fuelCost")} /></Field>
        </div>
        <label className="check">
          <input type="checkbox" checked={form.bothWays} onChange={(event) => setForm({ ...form, bothWays: event.target.checked })} />
          Open in both directions
        </label>
        <FormError>{message}</FormError>
        <div className="form-actions">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" busy={busy} disabled={Boolean(sameHub)}>Add road</Button>
        </div>
      </form>
    </Modal>
  );
}
