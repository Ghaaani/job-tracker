import { displayDate, isWebLink, stageKey } from "../jobs";

/** The contents of one application, shared by the board and the list. */
function JobCard({ job, statuses, moving, onMove, onEdit, onDelete, wide }) {
  const name = `${job.company_name}, ${job.position}`;

  return (
    <article
      aria-label={name}
      className={wide ? "grid gap-x-6 gap-y-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_auto] md:items-start" : "grid gap-3"}
    >
      <div className="min-w-0">
        <h3 className="text-base leading-snug font-bold break-words">{job.company_name}</h3>
        <p className="break-words">{job.position}</p>
        <p className="mt-1 text-sm text-muted">Applied {displayDate(job.date_applied)}</p>
      </div>

      <div className="min-w-0 text-sm empty:hidden md:empty:block">
        {job.notes && <p className="line-clamp-4 break-words whitespace-pre-wrap text-muted">{job.notes}</p>}
        {isWebLink(job.application_link) && (
          <a
            href={job.application_link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-9 items-center font-semibold text-action underline underline-offset-4"
          >
            Open application<span className="sr-only"> for {name} in a new tab</span>
            <span aria-hidden="true">&nbsp;↗</span>
          </a>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <select
          data-stage={stageKey(job.status)}
          aria-label={`Stage for ${name}`}
          value={job.status}
          disabled={moving}
          onChange={(event) => onMove(job, event.target.value)}
          className="mr-auto min-h-9 max-w-36 rounded-md bg-(--stage-soft) px-2 text-sm font-semibold text-(--stage-text) disabled:opacity-70 md:mr-1"
        >
          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        <button type="button" onClick={() => onEdit(job)} aria-label={`Edit ${name}`} className="button-text text-action hover:bg-page">
          Edit
        </button>
        <button type="button" onClick={() => onDelete(job)} aria-label={`Delete ${name}`} className="button-text text-danger hover:bg-page">
          Delete
        </button>
      </div>
    </article>
  );
}

export default JobCard;
