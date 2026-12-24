import { createFileRoute } from "@tanstack/react-router";

import { portfolioDataQuery } from "../hooks/use-portfolio-data";
import { queryClient } from "../lib/query-client";

/** How long About waits in the browser for its data before showing the page */
const ABOUT_LOADER_TIMEOUT_MS = 1000;

export const Route = createFileRoute("/about")({
  // Fill the query cache before render, so the prerendered page has the
  // certifications instead of their spinner (useQuery does not suspend)
  loader: async () => {
    const data = queryClient.ensureQueryData(portfolioDataQuery).catch(() => undefined);
    if (typeof window === "undefined") {
      await data;
      return;
    }
    // In the browser a failing or stalled request must not hold the page back.
    // The query keeps going, and the certifications render when it settles.
    await Promise.race([data, new Promise(resolve => setTimeout(resolve, ABOUT_LOADER_TIMEOUT_MS))]);
  },
});
