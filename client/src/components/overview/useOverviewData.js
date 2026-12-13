import { useEffect, useState } from "react";

import { getJSON } from "@/lib/api";
import { splitApplications } from "@/lib/match";

/**
 * Everything the Overview needs: all jobs, plus the applications of jobs that
 * have resumes (one request per such job), summarised per job.
 */
export default function useOverviewData() {
  const [state, setState] = useState({ jobs: null, error: null });

  useEffect(() => {
    const ctrl = new AbortController();
    const { signal } = ctrl;

    (async () => {
      try {
        const { jobs = [] } = await getJSON("/api/jobs?page=1&limit=100", {
          signal,
        });
        const withResumes = jobs.filter((j) => j.applications?.length);
        const appLists = await Promise.all(
          withResumes.map((j) =>
            getJSON(`/api/apps/job/${j._id}`, { signal })
              .then((d) => d.applications || [])
              .catch(() => []),
          ),
        );
        const appsByJob = new Map(
          withResumes.map((j, i) => [j._id, splitApplications(appLists[i])]),
        );

        const summarised = jobs.map((job) => {
          const { ranked = [], review = [] } = appsByJob.get(job._id) || {};
          return {
            ...job,
            resumeCount: job.applications?.length || 0,
            ranked,
            review,
            topScore: ranked[0]?.score ?? null,
            strong: ranked.filter((a) => a.score >= 75).length,
          };
        });
        setState({ jobs: summarised, error: null });
      } catch (err) {
        if (err.name !== "AbortError") {
          setState({ jobs: null, error: err.message });
        }
      }
    })();

    return () => ctrl.abort();
  }, []);

  return state;
}
