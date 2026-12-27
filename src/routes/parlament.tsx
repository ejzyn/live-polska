import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { PageHeading } from "@/components/page-heading";
import { ParliamentChart } from "@/components/parliament-chart";
import { Button } from "@/components/ui/button";
import { SENATE } from "@/lib/politics/data";
import {
  SEJM_THRESHOLDS,
  SENATE_THRESHOLDS,
  clubColor,
  seatsOf,
  sortClubs,
} from "@/lib/politics/seats";
import { sejmQuery } from "@/lib/sejm.functions";
import { cn } from "@/lib/utils";

const TITLE = "Mandaty w Sejmie i Senacie – Live Polska";
const DESCRIPTION =
  "Układ 460 mandatów w Sejmie i 100 w Senacie oraz kalkulator koalicji z progami większości.";

export const Route = createFileRoute("/parlament")({
  validateSearch: z.object({
    izba: z.string().optional(),
    koalicja: z.string().optional(),
  }),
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
  const { izba, koalicja } = Route.useSearch();
  const navigate = Route.useNavigate();

  const isSenate = izba === "senat";
  const clubs = isSenate ? SENATE : sejm.clubs;
  const thresholds = isSenate ? SENATE_THRESHOLDS : SEJM_THRESHOLDS;
  const selected = (koalicja ?? "").split(",").filter((id) => clubs.some((c) => c.id === id));
  const seats = seatsOf(clubs, selected);

  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
    void navigate({
      to: ".",
      search: { ...(izba ? { izba } : {}), ...(next.length ? { koalicja: next.join(",") } : {}) },
      replace: true,
      resetScroll: false,
    });
  };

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

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <ParliamentChart
          key={isSenate ? "senat" : "sejm"}
          clubs={clubs}
          chamber={isSenate ? "Senat" : "Sejm"}
          selected={selected}
        />

        <section aria-labelledby="calc" className="border-t-4 border-primary pt-5">
          <h2 id="calc" className="display text-2xl uppercase">
            Kalkulator koalicji
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Zaznacz kluby i sprawdź, czy mają większość. Suma mandatów nie przesądza, jak posłowie
            zagłosują.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {sortClubs(clubs).map((c) => {
              const on = selected.includes(c.id);
              return (
                <Button
                  key={c.id}
                  variant="outline"
                  size="sm"
                  className={cn(
                    on &&
                      "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background",
                  )}
                  aria-pressed={on}
                  onClick={() => toggle(c.id)}
                >
                  <span className="size-2.5 rounded-full" style={{ background: clubColor(c.id) }} />
                  {c.label} {c.seats}
                </Button>
              );
            })}
          </div>

          <ul className="mt-6" aria-live="polite">
            {thresholds.map((t) => {
              const reached = seats >= t.seats;
              return (
                <li key={t.seats} className="border-t py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold">
                      {t.label} ({t.seats})
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-sm font-bold",
                        reached ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {reached ? "✓ jest" : `brakuje ${t.seats - seats}`}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 bg-muted">
                    <div
                      className="h-full bg-primary transition-[width] duration-300"
                      style={{ width: `${Math.min((seats / t.seats) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">{t.hint}</p>
                </li>
              );
            })}
          </ul>
          {selected.length > 0 ? (
            <Button
              variant="link"
              className="px-0"
              onClick={() =>
                void navigate({
                  to: ".",
                  search: izba ? { izba } : {},
                  replace: true,
                  resetScroll: false,
                })
              }
            >
              Wyczyść wybór
            </Button>
          ) : null}
        </section>
      </div>
    </div>
  );
}
