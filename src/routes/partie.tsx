import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeading } from "@/components/page-heading";
import { PARTIES, POLLS } from "@/lib/politics/data";
import { formatPercent } from "@/lib/politics/seats";
import { sejmQuery } from "@/lib/sejm.functions";

const TITLE = "Partie polityczne w Polsce – Live Polska";
const DESCRIPTION =
  "Liderzy, mandaty i poparcie: przegląd jedenastu partii, od KO i PiS po Volt i Rozwój Plus.";

export const Route = createFileRoute("/partie")({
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
  component: Parties,
});

function Parties() {
  const { data: sejm } = useSuspenseQuery(sejmQuery);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <PageHeading kicker="Kto jest kim" title="Partie">
        <p>
          Jedenaście ugrupowań: liderzy, mandaty i poparcie w najnowszym sondażu, który ujmuje daną
          partię.
        </p>
      </PageHeading>

      <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {PARTIES.map((party) => {
          const seats =
            party.sejmFixed ?? sejm.clubs.find((c) => c.id === party.sejmClub)?.seats ?? 0;
          // Najnowszy sondaż, w którego wynikach partia w ogóle występuje.
          const source = POLLS.find((p) => p.results[party.id] !== undefined);
          const support = source?.results[party.id];
          return (
            <li key={party.id} className="flex flex-col border bg-card">
              <div className="h-2" style={{ background: party.color }} />
              <div className="flex flex-1 flex-col p-5">
                <h2 className="display text-2xl uppercase">{party.short}</h2>
                <p className="text-sm font-semibold">{party.name}</p>
                <p className="mt-3 text-sm text-muted-foreground">{party.about}</p>
                <p className="mt-3 text-sm">
                  <span className="text-muted-foreground">Lider: </span>
                  <span className="font-semibold">{party.leader}</span>
                </p>
                <div className="mt-auto pt-5">
                  <dl className="grid grid-cols-2 gap-x-4 border-t pt-4">
                    <div>
                      <dt className="text-xs text-muted-foreground">Posłowie</dt>
                      <dd className="display text-3xl tabular-nums">{seats}</dd>
                      <dd className="text-xs text-muted-foreground">{party.sejmNote}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Sondaż</dt>
                      <dd className="display text-3xl tabular-nums">
                        {support === undefined ? "–" : formatPercent(support)}
                      </dd>
                      <dd className="text-xs text-muted-foreground">
                        {source ? source.pollster : "brak w ostatnich sondażach"}
                      </dd>
                    </div>
                  </dl>
                </div>
                <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">
                  Senat: {party.senate}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
