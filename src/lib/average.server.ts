import { averagePolls, parseWikiPolls, type PollAverage } from "./politics/average";
import { POLLS, type RawPoll } from "./politics/data";

export interface AverageData {
  results: PollAverage["results"];
  counts: PollAverage["counts"];
  pollCount: number;
  /** Czytelne daty granic okresu. */
  from: string;
  to: string;
  /** false = wynik zapasowy z ręcznie wpisanych sondaży. */
  live: boolean;
}

const WIKI_URL =
  "https://en.wikipedia.org/w/index.php?title=Opinion_polling_for_the_2027_Polish_parliamentary_election&action=raw";
const TTL_MS = 60 * 60 * 1000;

let cache: { at: number; data: AverageData } | null = null;

const formatDay = (isoDay: string) =>
  new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDay}T00:00:00Z`));

const toData = (average: PollAverage, live: boolean): AverageData => ({
  results: average.results,
  counts: average.counts,
  pollCount: average.polls.length,
  from: formatDay(average.from),
  to: formatDay(average.to),
  live,
});

/** Zapas: średnia z sondaży wpisanych w data.ts, licząc wstecz od najnowszego. */
export function fallbackAverage(): AverageData {
  const polls: RawPoll[] = POLLS.map((p) => ({
    pollster: p.pollster,
    url: p.sourceUrl,
    end: p.end,
    results: p.results,
    dontKnow: (p.undecided ?? 0) + (p.refused ?? 0),
  }));
  return toData(averagePolls(polls, polls[0]?.end ?? ""), false);
}

export async function loadAverage(): Promise<AverageData> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;
  try {
    const res = await fetch(WIKI_URL, {
      headers: { "user-agent": "LivePolska/1.0 (https://live-polska.lovable.app)" },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`Wikipedia ${res.status}`);
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Warsaw" }).format(
      new Date(),
    );
    const average = averagePolls(parseWikiPolls(await res.text()), today);
    if (average.polls.length === 0) throw new Error("No polls found in the last 30 days");
    cache = { at: Date.now(), data: toData(average, true) };
    return cache.data;
  } catch (error) {
    console.error("Poll average unavailable", error);
    return cache?.data ?? fallbackAverage();
  }
}
