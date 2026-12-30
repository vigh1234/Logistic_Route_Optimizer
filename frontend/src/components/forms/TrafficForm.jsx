import { useState } from "react";
import { updateTraffic } from "../../api/trafficApi";
import { useToast } from "../../context/ToastContext";
import { useSubmit } from "../../hooks/useSubmit";
import { formatDuration } from "../../utils/format";
import Button from "../common/Button";
import Field from "../common/Field";
import FormError from "../common/FormError";
import Modal from "../common/Modal";

const PRESETS = [["Clear", 1], ["Slow", 1.5], ["Heavy", 2], ["Standstill", 4]];

/** road: { _id, travelTime, trafficMultiplier, isBlocked }. reverse: the opposite lane, if any. */
export default function TrafficForm({ road, from, to, reverse, onClose, onSaved }) {
  const toast = useToast();
  const [multiplier, setMultiplier] = useState(String(road.trafficMultiplier));
  const [isBlocked, setIsBlocked] = useState(road.isBlocked);
  const [bothWays, setBothWays] = useState(Boolean(reverse));

  const { submit, busy, message } = useSubmit(async () => {
    const change = { trafficMultiplier: Number(multiplier), isBlocked };
    await updateTraffic({ routeId: road._id, ...change });
    if (reverse && bothWays) await updateTraffic({ routeId: reverse._id, ...change });
    toast(isBlocked ? `${from} to ${to} closed` : `${from} to ${to} updated`);
    onSaved();
  });

  return (
    <Modal title={`${from} to ${to}`} onClose={onClose}>
      <form onSubmit={submit}>
        <fieldset className="choice">
          <legend>Is the road open?</legend>
          <label><input type="radio" name="open" checked={!isBlocked} onChange={() => setIsBlocked(false)} /><span>Open</span></label>
          <label><input type="radio" name="open" checked={isBlocked} onChange={() => setIsBlocked(true)} /><span>Closed</span></label>
        </fieldset>
        {!isBlocked && (
          <>
            <fieldset className="choice">
              <legend>Traffic</legend>
              {PRESETS.map(([label, value]) => (
                <label key={label}>
                  <input type="radio" name="traffic" checked={Number(multiplier) === value} onChange={() => setMultiplier(String(value))} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <Field label="Time multiplier"
              hint={`Drive time ${formatDuration(road.travelTime * (Number(multiplier) || 1))}, normally ${formatDuration(road.travelTime)}`}>
              <input type="number" required min="0.1" max="10" step="0.1" value={multiplier} onChange={(event) => setMultiplier(event.target.value)} />
            </Field>
          </>
        )}
        {reverse && (
          <label className="check">
            <input type="checkbox" checked={bothWays} onChange={(event) => setBothWays(event.target.checked)} />
            Apply to {to} to {from} as well
          </label>
        )}
        <FormError>{message}</FormError>
        <div className="form-actions">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant={isBlocked ? "danger" : "primary"} type="submit" busy={busy}>{isBlocked ? "Close road" : "Update road"}</Button>
        </div>
      </form>
    </Modal>
  );
}
