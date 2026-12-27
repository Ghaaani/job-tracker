import { useCallback, useEffect, useState } from "react";
import API from "../api";
import { normalizeJob } from "../jobs";

async function fetchJobs(signal) {
  const { data } = await API.get("/jobs", { signal });
  // A frontend fallback page can answer 200 with HTML when /api is routed wrongly.
  if (!Array.isArray(data)) throw new Error("The API did not return a list");
  return data.map(normalizeJob);
}

/**
 * The signed-in user's applications and every way to change them. A change is shown from
 * the server's answer. Only moving a card is shown first and put back if saving fails.
 */
export function useJobs() {
  const [jobs, setJobs] = useState([]);
  const [state, setState] = useState("loading"); // "loading" | "ready" | "failed"
  const [movingIds, setMovingIds] = useState([]);

  const load = useCallback(
    (signal) =>
      fetchJobs(signal)
        .then((list) => {
          setJobs(list);
          setState("ready");
        })
        .catch(() => {
          if (!signal?.aborted) setState("failed");
        }),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const retry = () => {
    setState("loading");
    return load();
  };

  const replace = (id, job) => setJobs((list) => list.map((item) => (item.id === id ? job : item)));

  const create = async (values) => {
    const { data } = await API.post("/jobs", values);
    setJobs((list) => [normalizeJob(data), ...list]);
  };

  const update = async (id, values) => {
    const { data } = await API.put(`/jobs/${id}`, values);
    replace(id, normalizeJob(data));
  };

  const move = async (job, status) => {
    setMovingIds((ids) => [...ids, job.id]);
    replace(job.id, { ...job, status });
    try {
      // Only the stage is sent, so newer notes from another device are kept.
      const { data } = await API.patch(`/jobs/${job.id}`, { status });
      replace(job.id, normalizeJob(data));
    } catch (error) {
      replace(job.id, job);
      throw error;
    } finally {
      setMovingIds((ids) => ids.filter((id) => id !== job.id));
    }
  };

  const remove = async (id) => {
    try {
      await API.delete(`/jobs/${id}`);
    } catch (error) {
      // Already deleted on another device: the result is the one the user asked for.
      if (error.response?.status !== 404) throw error;
    }
    setJobs((list) => list.filter((job) => job.id !== id));
  };

  return { jobs, state, movingIds, retry, create, update, move, remove };
}
