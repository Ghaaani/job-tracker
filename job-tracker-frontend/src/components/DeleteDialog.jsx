import { useState } from "react";
import { describeError } from "../errors";
import Dialog from "./Dialog";

function DeleteDialog({ job, onDelete, onClose }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const confirm = async () => {
    setBusy(true);
    setMessage("");
    try {
      await onDelete(job.id);
      onClose();
    } catch (error) {
      setMessage(describeError(error, "The application was not deleted. Try again in a moment.").message);
      setBusy(false);
    }
  };

  return (
    <Dialog title="Delete this application?" onDismiss={() => !busy && onClose()}>
      <p className="break-words">
        <strong>{job.company_name}</strong>, {job.position}. Its notes and link are deleted too, and this can’t be undone.
      </p>
      <p role="alert" className="mt-3 font-medium text-danger empty:hidden">{message}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onClose} disabled={busy} className="button button-quiet" autoFocus>
          Keep it
        </button>
        <button type="button" onClick={confirm} disabled={busy} className="button button-danger">
          {busy ? "Deleting…" : "Delete"}
        </button>
      </div>
    </Dialog>
  );
}

export default DeleteDialog;
