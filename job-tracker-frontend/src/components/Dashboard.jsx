import { lazy, Suspense, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import API from "../api";
import { describeError } from "../errors";
import { useJobs } from "../hooks/useJobs";
import { boardStatuses, countByStatus, visibleJobs } from "../jobs";
import Board from "./Board";
import DeleteDialog from "./DeleteDialog";
import JobForm from "./JobForm";
import JobList from "./JobList";
import Logo from "./Logo";
import StageSummary from "./StageSummary";
import Toolbar from "./Toolbar";

const Analytics = lazy(() => import("./Analytics"));

// Cards are hard to drag on a phone, so the list comes first there.
const firstView = () => (window.matchMedia("(min-width: 48rem)").matches ? "Board" : "List");

function Dashboard({ onSignOut }) {
  const { jobs, state, movingIds, retry, create, update, move, remove } = useJobs();
  const [user, setUser] = useState(null);
  const [view, setView] = useState(firstView);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [dialog, setDialog] = useState(null); // { type: "add" } | { type: "edit" | "delete", job }
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const headingRef = useRef(null);

  useEffect(() => {
    document.title = "Applications · Job Tracker";
    const controller = new AbortController();
    // Only a label. The page works without it.
    API.get("/user", { signal: controller.signal })
      .then(({ data }) => setUser(data))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const statuses = boardStatuses(jobs);
  const counts = countByStatus(jobs);
  // A custom stage disappears with its last card, and so does a filter on it.
  const activeStatus = statuses.includes(status) ? status : "";
  const shown = visibleJobs(jobs, { search, status: activeStatus, sort });
  const filtered = Boolean(activeStatus || search.trim());

  const clearFilters = () => {
    setStatus("");
    setSearch("");
  };

  const save = async (values) => {
    if (dialog.type === "edit") {
      await update(dialog.job.id, values);
      toast.success("Changes saved");
    } else {
      await create(values);
      toast.success("Application added");
    }
  };

  const moveJob = async (job, newStatus) => {
    try {
      await move(job, newStatus);
      toast.success(`${job.company_name} moved to ${newStatus}`);
    } catch (error) {
      const { message } = describeError(error, "It was put back. Try again in a moment.");
      toast.error(`${job.company_name} was not moved. ${message}`);
    }
  };

  const deleteJob = async (id) => {
    await remove(id);
    toast.success("Application deleted");
    // The button that opened the dialog is gone, so continue from the heading.
    setTimeout(() => headingRef.current?.focus());
  };

  const signOut = async () => {
    setLeaving(true);
    try {
      await API.post("/logout");
      onSignOut();
    } catch (error) {
      if (error.response?.status === 401) return;
      toast.error(describeError(error, "You are still logged in. Try again in a moment.").message);
      setLeaving(false);
    }
  };

  const cardActions = {
    statuses,
    movingIds,
    onMove: moveJob,
    onEdit: (job) => setDialog({ type: "edit", job }),
    onDelete: (job) => setDialog({ type: "delete", job }),
  };

  return (
    <>
      <header className="on-night bg-night text-white">
        <div className="mx-auto max-w-screen-2xl px-4 pt-4 pb-6 md:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <Logo />
            <span className="ml-auto hidden max-w-60 truncate text-sm text-white/80 sm:block">{user?.name}</span>
            <button
              type="button"
              onClick={signOut}
              disabled={leaving}
              title="Logs you out on every device"
              className="button-text ml-auto min-h-11 text-white hover:bg-night-soft sm:ml-0"
            >
              {leaving ? "Logging out…" : "Log out"}
            </button>
          </div>
          {state === "ready" && (
            <div className="mt-5">
              <StageSummary counts={counts} selected={activeStatus} onSelect={setStatus} />
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-screen-2xl space-y-5 px-4 py-6 md:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none md:text-3xl">
            Applications
          </h1>
          {state === "ready" && jobs.length > 0 && (
            <p role="status" className="text-muted">
              {filtered ? `${shown.length} of ${jobs.length}` : jobs.length}
            </p>
          )}
          {filtered && (
            <button type="button" onClick={clearFilters} className="button-text text-action underline underline-offset-4">
              Clear filters
            </button>
          )}
          <button
            type="button"
            disabled={state !== "ready"}
            onClick={() => setDialog({ type: "add" })}
            className="button button-primary ml-auto"
          >
            <span aria-hidden="true">+</span> Add application
          </button>
        </div>

        {state === "loading" && (
          <div role="status">
            <span className="sr-only">Loading your applications…</span>
            <div className="grid animate-pulse gap-4 md:grid-cols-4" aria-hidden="true">
              {[1, 2, 3, 4].map((column) => (
                <div key={column} className="h-40 rounded-xl bg-[#e0e5ef] md:h-64" />
              ))}
            </div>
          </div>
        )}

        {state === "failed" && (
          <div role="alert" className="rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-bold">Your applications could not be loaded.</p>
            <p className="mt-1 text-muted">They are still saved. Check your connection, then try again.</p>
            <button type="button" onClick={retry} className="button button-primary mt-5">
              Try again
            </button>
          </div>
        )}

        {state === "ready" && jobs.length === 0 && (
          <div className="rounded-xl bg-white px-6 py-14 text-center shadow-sm">
            <p className="text-xl font-bold">Add the first job you applied for</p>
            <p className="mx-auto mt-2 max-w-md text-muted">
              Enter the company and position, then move the card when you hear back.
            </p>
          </div>
        )}

        {state === "ready" && jobs.length > 0 && (
          <>
            <Toolbar search={search} onSearch={setSearch} sort={sort} onSort={setSort} view={view} onView={setView} />
            {shown.length === 0 ? (
              <p className="rounded-xl bg-white p-8 text-center text-muted shadow-sm">
                No applications match. Try another company or position, or clear the filters.
              </p>
            ) : view === "List" ? (
              <JobList jobs={shown} {...cardActions} />
            ) : (
              <Board jobs={shown} {...cardActions} />
            )}
            <details onToggle={(event) => setShowAnalytics(event.currentTarget.open)} className="rounded-xl bg-white shadow-sm">
              <summary className="rounded-xl p-5 font-bold">Application analytics</summary>
              {showAnalytics && (
                <Suspense fallback={<p role="status" className="px-5 pb-6">Loading charts…</p>}>
                  <Analytics counts={counts} />
                </Suspense>
              )}
            </details>
          </>
        )}
      </main>

      {(dialog?.type === "add" || dialog?.type === "edit") && (
        <JobForm job={dialog.job} statuses={statuses} onSave={save} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === "delete" && <DeleteDialog job={dialog.job} onDelete={deleteJob} onClose={() => setDialog(null)} />}
    </>
  );
}

export default Dashboard;
