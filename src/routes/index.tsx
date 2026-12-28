import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { ParliamentChart } from "@/components/parliament-chart";
import { PollBars } from "@/components/poll-bars";
import { PARTIES, POLLS } from "@/lib/politics/data";
import { GOVERNMENT_CLUBS, seatsOf, totalSeats } from "@/lib/politics/seats";
import { sejmQuery } from "@/lib/sejm.functions";

const TITLE = "Live Polska – Sejm, Senat i sondaże partyjne";
const DESCRIPTION =
  "Aktualny układ mandatów w Sejmie i Senacie, najnowsze sondaże i przegląd partii politycznych w Polsce.";

const OFFICES = [
  { role: "Prezydent RP", name: "Karol Nawrocki" },
  { role: "Prezes Rady Ministrów", name: "Donald Tusk" },
  { role: "Marszałek Sejmu", name: "Włodzimierz Czarzasty" },
  { role: "Marszałek Senatu", name: "Małgorzata Kidawa-Błońska" },
];

export const Route = createFileRoute("/")({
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
  component: Home,
});

function Home() {
  const { data: sejm } = useSuspenseQuery(sejmQuery);
  const gov = seatsOf(sejm.clubs, GOVERNMENT_CLUBS);
  const rest = totalSeats(sejm.clubs) - gov;
  const poll = POLLS[0];
  const missing = PARTIES.filter((p) => poll && poll.results[p.id] === undefined).map(
    (p) => p.short,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="grid gap-10 border-b py-10 sm:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
        <div>
          <p className="kicker">Sejm X kadencji · {sejm.asOf}</p>
          <h1 className="display mt-3 text-[clamp(2.25rem,10.5vw,4.5rem)] uppercase leading-[0.95] lg:text-[3.25rem]">
            Kto ma
            <br />
            <span className="text-primary">większość?</span>
          </h1>
          <p className="mt-5 max-w-md text-muted-foreground sm:text-lg">
            Polska polityka w liczbach: mandaty, sondaże i partie w jednym miejscu.
          </p>
          <dl className="mt-8 grid grid-cols-2 border-y">
            <div className="py-4">
              <dt className="text-sm text-muted-foreground">Koalicja rządząca</dt>
              <dd className="display text-4xl tabular-nums">{gov}</dd>
            </div>
            <div className="border-l py-4 pl-4">
              <dt className="text-sm text-muted-foreground">Pozostali posłowie</dt>
              <dd className="display text-4xl tabular-nums">{rest}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-muted-foreground">
            Większość to 231 mandatów. Koalicja: KO, PSL, Lewica, Polska 2050 i Centrum.
          </p>
        </div>
        <div>
          <ParliamentChart clubs={sejm.clubs} chamber="Sejm" />
          <Link to="/parlament" className="cta mt-6">
            Zobacz też Senat <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {poll ? (
        <section className="grid gap-8 border-b py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <p className="kicker">Najnowszy sondaż</p>
            <h2 className="display mt-3 text-3xl uppercase sm:text-4xl">Na kogo głosują Polacy</h2>
            <p className="mt-4 text-sm text-muted-foreground">
              {poll.pollster}, {poll.dates}, próba {poll.sample} osób. Linia przerywana to próg
              wyborczy 5% (dla koalicji 8%).
            </p>
            <Link to="/sondaze" hash="compare" className="cta mt-6">
              Zobacz wcześniejsze sondaże <ArrowRight className="size-4" />
            </Link>
          </div>
          <div>
            <PollBars poll={poll} showMissing={false} />
            {missing.length > 0 ? (
              <p className="border-t pt-3 text-xs text-muted-foreground">
                Poza wynikami tego sondażu: {missing.join(", ")}.
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="py-12">
        <p className="kicker">Najważniejsze urzędy</p>
        <dl className="mt-5 grid gap-px border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {OFFICES.map((o) => (
            <div key={o.role} className="bg-card p-5">
              <dt className="text-sm text-muted-foreground">{o.role}</dt>
              <dd className="display mt-6 text-xl">{o.name}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-col gap-4 bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="display text-2xl uppercase sm:text-3xl">Wybory parlamentarne: 2027</p>
            <span className="border-2 border-primary-foreground px-2 py-1 text-xs font-bold uppercase tracking-widest">
              Następne wybory
            </span>
          </div>
          <p className="max-w-sm text-sm font-medium">
            Głosowanie do Sejmu i Senatu musi odbyć się najpóźniej 11 listopada 2027 roku.
          </p>
        </div>
      </section>
    </div>
  );
}
