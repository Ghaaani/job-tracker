import { useEffect, useRef, useState } from "react";
import { describeError } from "../errors";
import { completeLink, emptyForm, formErrors, formFrom } from "../jobs";
import Dialog from "./Dialog";
import Field from "./Field";

/** Adds an application, or edits "job" when one is given. */
function JobForm({ job, statuses, onSave, onClose }) {
  const [initial] = useState(() => (job ? formFrom(job) : emptyForm()));
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const formRef = useRef(null);

  const changed = Object.keys(form).some((name) => form[name] !== initial[name]);

  useEffect(() => {
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
  });

  const dismiss = () => {
    if (busy) return;
    if (changed && !leaving) setLeaving(true);
    else onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = formErrors(form);
    setErrors(found);
    setMessage("");
    setLeaving(false);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await onSave({ ...form, application_link: completeLink(form.application_link) });
      onClose();
    } catch (error) {
      const gone = error.response?.status === 404;
      const { message: text, fields } = describeError(error, "The application was not saved. Try again in a moment.");
      setErrors(fields);
      setMessage(gone ? "This application was deleted on another device. Copy your notes before you close." : text);
      setBusy(false);
    }
  };

  return (
    <Dialog title={job ? "Edit application" : "Add application"} onDismiss={dismiss}>
      <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Company" error={errors.company_name}>
          {(control) => <input {...control} {...field("company_name")} maxLength={255} autoComplete="off" autoFocus />}
        </Field>
        <Field label="Position" error={errors.position}>
          {(control) => <input {...control} {...field("position")} maxLength={255} autoComplete="off" />}
        </Field>
        <Field label="Stage" error={errors.status}>
          {(control) => (
            <select {...control} {...field("status")}>
              {statuses.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Applied on" error={errors.date_applied}>
          {(control) => <input {...control} {...field("date_applied")} type="date" />}
        </Field>
        <div className="sm:col-span-2">
          <Field label="Link to the job" optional error={errors.application_link}>
            {(control) => (
              <input {...control} {...field("application_link")} type="url" inputMode="url" maxLength={2048} placeholder="https://" />
            )}
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Notes" optional error={errors.notes}>
            {(control) => <textarea {...control} {...field("notes")} rows={4} maxLength={10000} />}
          </Field>
        </div>

        <div role="alert" className="empty:hidden sm:col-span-2">
          {message && <p className="font-medium text-danger">{message}</p>}
          {leaving && <p className="font-medium">Close without saving your changes?</p>}
        </div>

        <div className="flex flex-wrap justify-end gap-3 sm:col-span-2">
          {leaving ? (
            <>
              <button type="button" onClick={onClose} className="button button-quiet text-danger">
                Discard changes
              </button>
              <button type="button" onClick={() => setLeaving(false)} className="button button-primary">
                Keep editing
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={dismiss} disabled={busy} className="button button-quiet">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="button button-primary">
                {busy ? "Saving…" : job ? "Save changes" : "Add application"}
              </button>
            </>
          )}
        </div>
      </form>
    </Dialog>
  );
}

export default JobForm;
