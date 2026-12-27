import { stageKey } from "../jobs";
import JobCard from "./JobCard";

function JobList({ jobs, movingIds, ...actions }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl bg-white shadow-sm">
      {jobs.map((job) => (
        <li key={job.id} data-stage={stageKey(job.status)} className="border-l-4 border-l-(--stage-solid) p-4 md:px-6">
          <JobCard job={job} moving={movingIds.includes(job.id)} wide {...actions} />
        </li>
      ))}
    </ul>
  );
}

export default JobList;
