import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { PageHeading } from "@/components/page-heading";
import { ParliamentChart } from "@/components/parliament-chart";
import { SENATE } from "@/lib/politics/data";
import { sejmQuery } from "@/lib/sejm.functions";
import { cn } from "@/lib/utils";

const TITLE = "Mandaty w Sejmie i Senacie – Live Polska";
const DESCRIPTION = "Układ 460 mandatów w Sejmie i 100 w Senacie z podziałem na kluby i koła.";

export const Route = createFileRoute("/parlament")({
  validateSearch: z.object({ izba: z.string().optional() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(sejmQuery),
  component: Parliament,
});

function Parliament() {
  const { data: sejm } = useSuspenseQuery(sejmQuery);
  const { izba } = Route.useSearch();

  const isSenate = izba === "senat";
  const clubs = isSenate ? SENATE : sejm.clubs;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <PageHeading kicker="Układ sił" title="Parlament">
        <p>
          Sejm liczy 460 posłów, Senat 100 senatorów.{" "}
          {isSenate
            ? "Skład Senatu: stan z 17 grudnia 2026."
            : sejm.live
              ? `Dane z API Sejmu, pobrane ${sejm.asOf}.`
              : `API Sejmu chwilowo nie odpowiada, pokazujemy stan z ${sejm.asOf}.`}
        </p>
      </PageHeading>

      <nav aria-label="Wybór izby" className="mt-8 inline-flex border">
        {[
          { label: "Sejm", search: {}, active: !isSenate },
          { label: "Senat", search: { izba: "senat" }, active: isSenate },
        ].map((tab) => (
          <Link
            key={tab.label}
            from={Route.fullPath}
            to="."
            search={tab.search}
            replace
            resetScroll={false}
            aria-current={tab.active ? "true" : undefined}
            className={cn(
              "px-8 py-2.5 text-sm font-bold uppercase tracking-wide transition-colors",
              tab.active ? "bg-foreground text-background" : "hover:bg-accent",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <div className="mx-auto mt-8 max-w-4xl">
        <ParliamentChart
          key={isSenate ? "senat" : "sejm"}
          clubs={clubs}
          chamber={isSenate ? "Senat" : "Sejm"}
        />
      </div>
    </div>
  );
}
