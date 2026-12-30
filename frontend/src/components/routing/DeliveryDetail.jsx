import { useEffect, useState } from "react";
import { fetchDelivery, updateDeliveryStatus } from "../../api/deliveriesApi";
import { useAuth } from "../../context/AuthContext";
import { useLive } from "../../context/LiveContext";
import { useToast } from "../../context/ToastContext";
import { useApi } from "../../hooks/useApi";
import { useSubmit } from "../../hooks/useSubmit";
import { DELIVERY_STATUS, formatDateTime } from "../../utils/format";
import { canDispatch } from "../../utils/permissions";
import Button from "../common/Button";
import FormError from "../common/FormError";
import Modal from "../common/Modal";
import { LoadError, Loading } from "../common/States";
import { DeliveryTag } from "../common/Tag";
import MapPanel from "../map/MapPanel";
import RouteSummary, { NoRoute } from "./RouteSummary";

const NEXT_STEP = {
  pending: { status: "in-transit", label: "Dispatch" },
  "in-transit": { status: "completed", label: "Mark completed" }
};

function DeliveryActions({ delivery, onChanged }) {
  const toast = useToast();
  const [cancelling, setCancelling] = useState(false);
  const [target, setTarget] = useState(null);
  const { submit, busy, message } = useSubmit(async () => {
    await updateDeliveryStatus(delivery._id, target);
    toast(`${delivery.reference} is now ${DELIVERY_STATUS[target].toLowerCase()}`);
    onChanged();
  });
  // Submit once the chosen status is in state.
  useEffect(() => {
    if (target) submit().finally(() => setTarget(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const next = NEXT_STEP[delivery.status];
  if (!next) return null;
  if (cancelling) {
    return (
      <div className="form-actions">
        <span>Cancel this delivery for good?</span>
        <Button onClick={() => setCancelling(false)}>Keep delivery</Button>
        <Button variant="danger" busy={busy} onClick={() => setTarget("cancelled")}>Cancel delivery</Button>
      </div>
    );
  }
  return (
    <>
      <FormError>{message}</FormError>
      <div className="form-actions">
        <Button variant="quiet" onClick={() => setCancelling(true)}>Cancel delivery</Button>
        <Button variant="primary" busy={busy} disabled={next.status === "in-transit" && delivery.totalCost === null} onClick={() => setTarget(next.status)}>
          {next.label}
        </Button>
      </div>
    </>
  );
}

export default function DeliveryDetail({ id, network, onClose }) {
  const { user } = useAuth();
  const { revision, socket, connected } = useLive();
  const { data: delivery, error, reload } = useApi(() => fetchDelivery(id), `delivery:${id}:${revision}`);

  // Follow this delivery's own channel while it is open.
  useEffect(() => {
    if (!socket || !connected) return undefined;
    socket.emit("delivery:subscribe", id);
    return () => socket.emit("delivery:unsubscribe", id);
  }, [socket, connected, id]);

  return (
    <Modal title={delivery ? `Delivery ${delivery.reference}` : "Delivery"} onClose={onClose} wide>
      {error && !delivery ? <LoadError error={error} onRetry={reload} /> : !delivery ? <Loading /> : (
        <div className="detail">
          <div>
            <p><DeliveryTag status={delivery.status} /> {delivery.description}</p>
            {delivery.totalCost === null ? (
              <NoRoute>
                <h3 className="route-card__title">No open route</h3>
                <p>{delivery.sourceHub?.city} to {delivery.destinationHub?.city} is cut off. This delivery gets a route as soon as a road opens.</p>
              </NoRoute>
            ) : (
              <RouteSummary heading="h3" cities={delivery.optimizedPath.map((hub) => hub.city)} {...delivery} />
            )}
            <p className="muted">
              Created {formatDateTime(delivery.createdAt)}
              {delivery.recalculatedAt && <>. Route last recalculated {formatDateTime(delivery.recalculatedAt)}</>}
            </p>
            {canDispatch(user) && <DeliveryActions delivery={delivery} onChanged={reload} />}
          </div>
          <MapPanel network={network} path={delivery.optimizedPath.map((hub) => hub._id)} pathLabel="Delivery route" />
        </div>
      )}
    </Modal>
  );
}
