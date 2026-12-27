import { useId } from "react";

/** A label, one control and its message. "children" receives the attributes that link them. */
function Field({ label, optional, hint, error, children }) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error || hint;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children({
        id,
        className: "control",
        "aria-invalid": error ? true : undefined,
        "aria-describedby": message ? messageId : undefined,
      })}
      {message && (
        <p id={messageId} className={`mt-1 text-sm ${error ? "font-medium text-danger" : "text-muted"}`}>
          {message}
        </p>
      )}
    </div>
  );
}

export default Field;
