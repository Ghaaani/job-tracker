import { useEffect, useState } from "react";
import API from "../api";
import { boardStatuses, displayDate, localDate, normalizeJob } from "../jobs";
import toast from "react-hot-toast";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

async function fetchJobs(signal) {
  const { data } = await API.get("/jobs", { signal });
  return data.map(normalizeJob);
}

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [view, setView] = useState("Board");
  const [dateApplied, setDateApplied] = useState(localDate);
  const [editDate, setEditDate] = useState("");
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("Applied");
  const [notes, setNotes] = useState("");

  const [editingJobId, setEditingJobId] = useState(null);
  const [editCompany, setEditCompany] = useState("");
  const [editPosition, setEditPosition] = useState("");
  const [editStatus, setEditStatus] = useState("Applied");
  const [editNotes, setEditNotes] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [applicationLink, setApplicationLink] = useState("");

  const [editApplicationLink, setEditApplicationLink] = useState("");

  const getJobs = () =>
    fetchJobs()
      .then(setJobs)
      .catch(() => toast.error("Failed to load jobs"));

  useEffect(() => {
    const controller = new AbortController();
    fetchJobs(controller.signal)
      .then(setJobs)
      .catch(() => {
        if (!controller.signal.aborted) toast.error("Failed to load jobs");
      });
    return () => controller.abort();
  }, []);

  const createJob = async () => {
    try {
      if (!dateApplied) return toast.error("Select the application date");
      if (!company.trim() || !position.trim()) {
        toast.error("Company and position are required");
        return;
      }

      await API.post("/jobs", {
        company_name: company,
        position,
        status,
        notes,
        application_link: applicationLink,
        date_applied: dateApplied,
      });

      toast.success("Job created successfully");
      setCompany("");
      setDateApplied(localDate());
      setPosition("");
      setStatus("Applied");
      setNotes("");
      getJobs();
      setApplicationLink("");
    } catch {
      toast.error("Failed to create job");
    }
  };

  const deleteJob = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job application?",
    );

    if (!confirmed) return;

    try {
      await API.delete(`/jobs/${id}`);

      getJobs();

      toast.success("Job deleted successfully");
    } catch {
      toast.error("Failed to delete job");
    }
  };

  const updateJob = async (id) => {
    try {
      if (!editDate) return toast.error("Select the application date");
      if (!editCompany.trim() || !editPosition.trim()) {
        toast.error("Company and position are required");
        return;
      }

      await API.put(`/jobs/${id}`, {
        company_name: editCompany,
        position: editPosition,
        status: editStatus,
        notes: editNotes,
        date_applied: editDate,
        application_link: editApplicationLink,
      });

      toast.success("Job updated successfully");
      setEditingJobId(null);
      getJobs();
    } catch {
      toast.error("Failed to update job");
    }
  };

  const startEditing = (job) => {
    setEditingJobId(job.id);
    setEditCompany(job.company_name);
    setEditPosition(job.position);
    setEditStatus(job.status);
    setEditDate(job.date_applied?.slice(0, 10) || "");
    setEditNotes(job.notes || "");
    setEditApplicationLink(job.application_link || "");
  };

  const logout = async () => {
    try {
      await API.post("/logout");
      localStorage.removeItem("token");
      window.location.href = "/";
    } catch {
      toast.error("Could not log out. Check your connection and retry.");
    }
  };

  const handleDragEnd = async (result) => {
    if (
      !result.destination ||
      result.destination.droppableId === result.source.droppableId
    )
      return;

    const jobId = parseInt(result.draggableId);
    const newStatus = result.destination.droppableId;

    const jobToUpdate = jobs.find((job) => job.id === jobId);

    if (!jobToUpdate) return;

    try {
      await API.put(`/jobs/${jobId}`, {
        company_name: jobToUpdate.company_name,
        position: jobToUpdate.position,
        status: newStatus,
        notes: jobToUpdate.notes,
        application_link: jobToUpdate.application_link,
        date_applied: jobToUpdate.date_applied,
      });

      getJobs();
      toast.success(`Moved to ${newStatus}`);
    } catch {
      toast.error("Failed to move job");
    }
  };

  const filteredJobs = jobs
    .filter((job) => {
      const matchesSearch =
        job.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.position.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = filterStatus === "" || job.status === filterStatus;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.created_at) - new Date(a.created_at);

        case "oldest":
          return new Date(a.created_at) - new Date(b.created_at);

        case "az":
          return a.company_name.localeCompare(b.company_name);

        case "za":
          return b.company_name.localeCompare(a.company_name);

        default:
          return 0;
      }
    });

  const statuses = boardStatuses(jobs);
  const chartData = statuses.map((name) => ({
    name,
    value: jobs.filter((job) => job.status === name).length,
  }));
  const COLORS = ["#60a5fa", "#facc15", "#4ade80", "#f87171"];

  const jobContents = (job) =>
    editingJobId === job.id ? (
      <>
        <input
          aria-label="Company"
          value={editCompany}
          onChange={(e) => setEditCompany(e.target.value)}
          className="border border-slate-300 rounded-lg px-4 py-2 w-full mb-3"
        />

        <input
          aria-label="Position"
          value={editPosition}
          onChange={(e) => setEditPosition(e.target.value)}
          className="border border-slate-300 rounded-lg px-4 py-2 w-full mb-3"
        />

        <select
          aria-label="Application status"
          value={editStatus}
          onChange={(e) => setEditStatus(e.target.value)}
          className="border border-slate-300 rounded-lg px-4 py-2 w-full mb-3"
        >
          {statuses.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>

        <label className="text-sm text-slate-600">
          Edit application date
          <input
            type="date"
            required
            className="block w-full border rounded-lg py-2 px-3 mb-3"
            value={editDate}
            onChange={(e) => setEditDate(e.target.value)}
          />
        </label>
        <textarea
          aria-label="Notes"
          value={editNotes}
          onChange={(e) => setEditNotes(e.target.value)}
          className="border border-slate-300 rounded-lg px-4 py-2 w-full mb-3"
          rows="2"
        />

        <input
          type="url"
          aria-label="Application link"
          value={editApplicationLink}
          onChange={(e) => setEditApplicationLink(e.target.value)}
          className="border border-slate-300 rounded-lg px-4 py-2 w-full mb-3"
        />

        <div className="flex gap-2">
          <button
            onClick={() => updateJob(job.id)}
            className="flex-1 bg-green-600 text-white py-2 rounded-lg"
          >
            Save
          </button>

          <button
            onClick={() => setEditingJobId(null)}
            className="flex-1 bg-slate-400 text-white py-2 rounded-lg"
          >
            Cancel
          </button>
        </div>
      </>
    ) : (
      <>
        <h3 className="font-bold text-slate-800">{job.company_name}</h3>

        <p className="text-slate-600 mt-2">{job.position}</p>

        <p className="text-xs text-slate-500 mt-2">
          Applied on {displayDate(job.date_applied)}
        </p>

        {job.notes && (
          <p className="text-slate-600 mt-3 break-words whitespace-pre-wrap">
            {job.notes}
          </p>
        )}

        {/^https?:\/\//i.test(job.application_link) && (
          <a
            href={job.application_link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 text-blue-600 text-sm hover:underline"
          >
            Open Application →
          </a>
        )}

        <div className="flex gap-2 mt-4">
          <button
            onClick={() => startEditing(job)}
            className="flex-1 bg-blue-50 text-blue-800 hover:bg-blue-100 py-2 rounded-lg"
          >
            Edit
          </button>

          <button
            onClick={() => deleteJob(job.id)}
            className="flex-1 text-red-700 hover:bg-red-50 border border-red-100 py-2 rounded-lg"
          >
            Delete
          </button>
        </div>
      </>
    );

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-slate-900 px-5 md:px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-white">Job Tracker Dashboard</h1>

        <button
          onClick={logout}
          className="bg-slate-700 hover:bg-slate-600 text-white px-5 py-2 rounded-lg font-medium"
        >
          Logout
        </button>
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-6 space-y-5">
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-3"
          aria-label="Stage shortcuts"
        >
          {chartData.map(({ name, value }, i) => (
            <button
              key={name}
              aria-pressed={filterStatus === name}
              onClick={() => setFilterStatus(filterStatus === name ? "" : name)}
              className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 hover:border-blue-500 aria-pressed:ring-2 aria-pressed:ring-blue-600"
            >
              <span
                className="size-2 rounded-full shrink-0"
                style={{ background: COLORS[i % COLORS.length] }}
              />
              <span className="text-sm font-medium text-slate-700 truncate">
                {name}
              </span>
              <strong className="ml-auto text-xl text-slate-900">
                {value}
              </strong>
            </button>
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h2 className="text-lg font-semibold text-slate-800 mb-3">
            Add New Job
          </h2>

          <div className="grid md:grid-cols-4 gap-4">
            <input
              type="text"
              aria-label="New company"
              placeholder="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <input
              type="text"
              aria-label="New position"
              placeholder="Position"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <select
              aria-label="Initial status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {statuses.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>

            <button
              onClick={createJob}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold py-2"
            >
              Create Job
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-4 items-end mt-4">
            <label className="text-sm font-medium text-slate-600">
              Applied on
              <input
                type="date"
                required
                value={dateApplied}
                onChange={(e) => setDateApplied(e.target.value)}
                className="w-full rounded-xl border px-4 py-2 mt-1 bg-white text-slate-900"
              />
            </label>
            <textarea
              aria-label="Application notes"
              placeholder="Notes about this application..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="border border-slate-300 rounded-xl px-4 py-2 w-full resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="1"
            />

            <input
              type="url"
              aria-label="New application link"
              placeholder="Application link (optional)"
              value={applicationLink}
              onChange={(e) => setApplicationLink(e.target.value)}
              className="border border-slate-300 rounded-xl px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <section aria-label="Applications" className="space-y-4">
          <div className="flex flex-wrap gap-3 items-center">
            <h2 className="text-xl font-semibold">Applications</h2>
            <span role="status" className="text-sm text-slate-600">
              {filteredJobs.length} of {jobs.length}
            </span>
            {(filterStatus || searchTerm) && (
              <button
                onClick={() => {
                  setFilterStatus("");
                  setSearchTerm("");
                }}
                className="text-blue-700 font-medium text-sm"
              >
                Clear filters
              </button>
            )}
            <div className="flex ml-auto bg-slate-200 p-1 rounded-xl">
              {["Board", "List"].map((mode) => (
                <button
                  key={mode}
                  aria-pressed={view === mode}
                  onClick={() => setView(mode)}
                  className="rounded-lg px-4 py-1.5 text-sm font-medium text-slate-600 aria-pressed:bg-white aria-pressed:text-blue-800 aria-pressed:shadow-sm"
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <div className="grid md:grid-cols-3 gap-4">
              <input
                type="text"
                aria-label="Search applications"
                placeholder="Search company or position..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <select
                aria-label="Filter by status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Statuses</option>
                {statuses.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>

              <select
                aria-label="Sort applications"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="az">Company A-Z</option>
                <option value="za">Company Z-A</option>
              </select>
            </div>
          </div>

          {!filteredJobs.length ? (
            <div className="rounded-2xl bg-white p-8 border border-dashed text-center text-slate-600">
              {jobs.length
                ? "No applications match these filters. Try a different company or clear filters."
                : "Add your first application above to start tracking its progress."}
            </div>
          ) : view === "List" ? (
            <ul className="divide-y rounded-2xl border border-slate-200 bg-white">
              {filteredJobs.map((job) => (
                <li key={job.id} className="p-4 overflow-hidden break-words">
                  <span className="inline-block text-blue-800 bg-blue-50 px-2 py-1 rounded-md text-xs mb-2">
                    {job.status}
                  </span>
                  <div
                    className={
                      editingJobId === job.id
                        ? "max-w-xl"
                        : "grid md:grid-cols-3 gap-2 items-baseline [&>div]:mt-0 [&>p]:mt-0 [&>a]:mt-0"
                    }
                  >
                    {jobContents(job)}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <div className="grid xl:grid-cols-4 md:grid-cols-2 gap-4 items-start">
                {statuses.map((status) => {
                  const jobsByStatus = filteredJobs.filter(
                    (job) => job.status === status,
                  );

                  return (
                    <Droppable droppableId={status} key={status}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className="bg-white rounded-2xl border border-slate-200 p-4 min-h-48 min-w-0"
                        >
                          <h2 className="text-xl font-bold text-slate-800 mb-5">
                            {status}{" "}
                            <span className="text-sm rounded-full bg-slate-100 text-slate-700 px-2 py-1">
                              {jobsByStatus.length}
                            </span>
                          </h2>
                          {!jobsByStatus.length && (
                            <p className="border border-dashed rounded-xl text-sm text-slate-500 p-4">
                              Drop a card here
                            </p>
                          )}

                          <div className="space-y-4">
                            {jobsByStatus.map((job, index) => (
                              <Draggable
                                key={job.id}
                                draggableId={job.id.toString()}
                                index={index}
                              >
                                {(provided) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className="bg-slate-50 border border-slate-200 break-words rounded-2xl p-4 shadow-sm hover:shadow-md transition cursor-grab active:cursor-grabbing"
                                  >
                                    {jobContents(job)}
                                  </div>
                                )}
                              </Draggable>
                            ))}

                            {provided.placeholder}
                          </div>
                        </div>
                      )}
                    </Droppable>
                  );
                })}
              </div>
            </DragDropContext>
          )}
        </section>
        {jobs.length > 0 && (
          <details className="bg-white rounded-2xl border border-slate-200">
            <summary className="cursor-pointer text-slate-800 font-semibold p-5">
              Application analytics · all stages
            </summary>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <h2 className="text-xl font-bold text-slate-800 mb-6">
                  Applications by Status
                </h2>

                <div className="h-72">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                    initialDimension={{ width: 320, height: 384 }}
                  >
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        outerRadius="55%"
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {chartData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <h2 className="text-xl font-bold text-slate-800 mb-6">
                  Job Status Overview
                </h2>

                <div className="h-72">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                    initialDimension={{ width: 320, height: 384 }}
                  >
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar
                        dataKey="value"
                        fill="#3b82f6"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </details>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
