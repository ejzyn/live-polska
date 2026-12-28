import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { PageHeading } from "@/components/page-heading";
import { PollBars } from "@/components/poll-bars";
import { PARTIES, POLLS } from "@/lib/politics/data";
import { blocSupport, formatPercent, pollRest } from "@/lib/politics/seats";
import { cn } from "@/lib/utils";

const TITLE = "Sondaże partyjne – Live Polska";
const DESCRIPTION =
  "Najnowsze sondaże poparcia dla partii w Polsce: KO, PiS, Konfederacja, KKP, Lewica, Razem, PSL i inne.";

export const Route = createFileRoute("/sondaze")({
  validateSearch: z.object({ sondaz: z.string().optional() }),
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
  component: Polls,
});

function Polls() {
  const { sondaz } = Route.useSearch();
  const poll = POLLS.find((p) => p.id === sondaz) ?? POLLS[0];
  if (!poll) return null;

  const blocs = [
    { label: "Koalicja rządząca", value: blocSupport(poll, "gov") },
    { label: "Opozycja", value: blocSupport(poll, "opp") },
  ];
  const rest = pollRest(poll);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <PageHeading kicker="Poparcie dla partii" title="Sondaże">
        <p>
          Gdyby wybory do Sejmu odbyły się w najbliższą niedzielę. Sondaż to chwila, nie wynik
          wyborów: błąd statystyczny wynosi około 3 punktów.
        </p>
      </PageHeading>

      <nav
        aria-label="Wybór sondażu"
        className="mt-8 grid grid-cols-2 gap-px border bg-border lg:grid-cols-4"
      >
        {POLLS.map((p, i) => (
          <Link
            key={p.id}
            from={Route.fullPath}
            to="."
            search={i === 0 ? {} : { sondaz: p.id }}
            replace
            resetScroll={false}
            aria-current={p.id === poll.id ? "true" : undefined}
            className={cn(
              "p-3 transition-colors sm:p-4",
              p.id === poll.id ? "bg-foreground text-background" : "bg-card hover:bg-accent",
            )}
          >
            <span className="block text-sm font-bold">{p.pollster}</span>
            <span className="mt-1 block text-xs opacity-75">{p.dates}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <section aria-label={`Wyniki: ${poll.pollster}`}>
          <PollBars poll={poll} />
          <p className="mt-3 text-xs text-muted-foreground">
            Linia przerywana to próg 5%. Komitety koalicyjne muszą przekroczyć 8%.
          </p>
        </section>

        <aside className="space-y-8">
          <div className="border-t-4 border-primary pt-4">
            <h2 className="display text-xl uppercase">O sondażu</h2>
            <dl className="mt-3 text-sm">
              {[
                ["Pracownia", poll.pollster],
                ["Zleceniodawca", poll.client],
                ["Termin", poll.dates],
                ["Próba", `${poll.sample} osób`],
              ].map(([label, value]) =>
                value ? (
                  <div key={label} className="flex justify-between gap-4 border-t py-2">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right font-semibold">{value}</dd>
                  </div>
                ) : null,
              )}
            </dl>
            {poll.note ? <p className="mt-2 text-xs text-muted-foreground">{poll.note}</p> : null}
            <a
              className="link mt-3 inline-block text-sm font-semibold"
              href={poll.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              Źródło: {poll.sourceLabel}
            </a>
            {rest ? (
              <dl className="mt-5 text-sm">
                <div className="flex justify-between gap-4 border-t py-2 font-bold">
                  <dt>Reszta</dt>
                  <dd>{formatPercent(rest.total)}</dd>
                </div>
                {rest.items.map((item) => (
                  <div key={item.label} className="flex justify-between gap-4 border-t py-2 pl-4">
                    <dt className="text-muted-foreground">{item.label}</dt>
                    <dd className="font-semibold">{formatPercent(item.value)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>

          <div className="border-t-4 border-foreground pt-4">
            <h2 className="display text-xl uppercase">Bloki</h2>
            <dl className="mt-3">
              {blocs.map((b) => (
                <div
                  key={b.label}
                  className="flex items-baseline justify-between gap-4 border-t py-3"
                >
                  <dt className="text-sm text-muted-foreground">{b.label}</dt>
                  <dd className="display shrink-0 text-2xl tabular-nums">
                    {formatPercent(b.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>

      <section className="mt-16 scroll-mt-28" aria-labelledby="compare-title" id="compare">
        <h2 id="compare-title" className="display text-2xl uppercase sm:text-3xl">
          Zestawienie
        </h2>
        <div className="mt-4 overflow-x-auto border-y">
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="text-left">
                <th scope="col" className="sticky left-0 bg-background py-3 pr-4">
                  Partia
                </th>
                {POLLS.map((p) => (
                  <th key={p.id} scope="col" className="px-3 py-3 text-right">
                    {p.pollster === "Instytut Badawczy IPC" ? "IPC" : p.pollster}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PARTIES.map((party) => (
                <tr key={party.id} className="border-t">
                  <th scope="row" className="sticky left-0 bg-background py-2.5 pr-4 text-left">
                    <span
                      className="mr-2 inline-block size-2.5 rounded-full"
                      style={{ background: party.color }}
                    />
                    {party.short}
                  </th>
                  {POLLS.map((p) => {
                    const v = p.results[party.id];
                    return (
                      <td key={p.id} className="px-3 py-2.5 text-right tabular-nums">
                        {v === undefined ? (
                          <span className="text-muted-foreground">–</span>
                        ) : (
                          formatPercent(v)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Kreska oznacza, że partii nie było w opublikowanych wynikach. Pracownie różnie liczą
          niezdecydowanych, więc liczby nie są w pełni porównywalne.
        </p>
      </section>
    </div>
  );
}
