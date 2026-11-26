import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { dashboardQueryOptions } from "@/lib/clearbreath.query";
import App from "../web/App";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQueryOptions),
  head: () => ({
    meta: [
      { title: "ClearBreath — Air Quality for Indian Families" },
      {
        name: "description",
        content:
          "Check local air quality, plan lower-exposure routines, and estimate indoor air changes for your household.",
      },
      { property: "og:title", content: "ClearBreath — Air Quality for Indian Families" },
      {
        property: "og:description",
        content:
          "Live particulate readings, family routines, and indoor-air estimates for Indian cities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(dashboardQueryOptions);
  return <App initialAir={data.air} initialCities={data.cities} />;
}
