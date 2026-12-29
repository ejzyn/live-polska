import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import { loadAverage } from "./average.server";

export const getAverage = createServerFn({ method: "GET" }).handler(async () => loadAverage());

export const averageQuery = queryOptions({
  queryKey: ["poll-average"],
  queryFn: () => getAverage(),
  staleTime: 60 * 60 * 1000,
});
