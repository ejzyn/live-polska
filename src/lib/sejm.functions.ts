import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import { loadSejm } from "./sejm.server";

export const getSejm = createServerFn({ method: "GET" }).handler(async () => loadSejm());

export const sejmQuery = queryOptions({
  queryKey: ["sejm"],
  queryFn: () => getSejm(),
  staleTime: 30 * 60 * 1000,
});
