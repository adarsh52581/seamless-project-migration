import { queryOptions } from "@tanstack/react-query";
import { getDashboardBootstrap } from "@/lib/clearbreath.functions";

export const dashboardQueryOptions = queryOptions({
  queryKey: ["clearbreath", "dashboard", "delhi"],
  queryFn: () => getDashboardBootstrap(),
  staleTime: 5 * 60 * 1000,
});