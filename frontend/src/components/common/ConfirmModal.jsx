import { useSubmit } from "../../hooks/useSubmit";
import Button from "./Button";
import FormError from "./FormError";
import Modal from "./Modal";

export default function ConfirmModal({ title, children, confirmLabel, cancelLabel = "Keep it", onConfirm, onClose }) {
  const { submit, busy, message } = useSubmit(onConfirm);
  return (
    <Modal title={title} onClose={onClose}>
      <p>{children}</p>
      <FormError>{message}</FormError>
      <div className="form-actions">
        <Button onClick={onClose}>{cancelLabel}</Button>
        <Button variant="danger" busy={busy} onClick={submit}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
