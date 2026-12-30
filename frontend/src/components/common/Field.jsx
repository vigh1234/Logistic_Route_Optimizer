import { cloneElement, useId } from "react";

/** Label, control, hint and error, wired together for assistive technology. */
export default function Field({ label, hint, error, children }) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || hint;
  return (
    <div className={`field ${error ? "field--error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": note ? noteId : undefined
      })}
      {note && <p id={noteId} className="field__note">{note}</p>}
    </div>
  );
}
