import { useAuth } from "../../context/AuthContext";
import { isAdmin } from "../../utils/permissions";
import Button from "../common/Button";
import Modal from "../common/Modal";
import { Empty } from "../common/States";

/** Shown in place of a form that joins two hubs when there aren't two to choose. */
export default function NeedHubs({ title, onClose }) {
  const { user } = useAuth();
  return (
    <Modal title={title} onClose={onClose}>
      <Empty title="Add two hubs first">
        <p>{isAdmin(user) ? "Roads and deliveries run between hubs, so there must be at least two." : "Roads and deliveries run between hubs. Ask an admin to add at least two."}</p>
      </Empty>
      <div className="form-actions">
        <Button onClick={onClose}>Close</Button>
        {isAdmin(user) && <Button variant="primary" to="/app/hubs">Go to hubs</Button>}
      </div>
    </Modal>
  );
}
