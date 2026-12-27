/**
 * Średnia sondaży: odczyt tabeli z Wikipedii i liczenie średniej z 30 dni.
 * Czyste funkcje, bez sieci.
 */
import type { PartyId, RawPoll } from "./data";

export const AVERAGE_DAYS = 30;

/** Nazwy artykułów w nagłówkach tabeli i przypisach. */
const PARTY_LINKS: [string, PartyId][] = [
  ["Law and Justice", "pis"],
  ["Civic Coalition", "ko"],
  ["Poland 2050", "pl2050"],
  ["Polish People's Party", "psl"],
  ["The Left", "lewica"],
  ["Left Together", "razem"],
  ["Razem", "razem"],
  ["Confederation Liberty and Independence", "konf"],
  ["Confederation of the Polish Crown", "kkp"],
  ["Development Plus", "rplus"],
  ["Volt", "volt"],
  ["Centre Union", "uc"],
];

const partyFromHeader = (cell: string): PartyId | undefined =>
  PARTY_LINKS.find(([name]) => cell.includes(`[[${name}`))?.[1];

function stripMarkup(text: string): string {
  let out = text.replace(/<!--[\s\S]*?-->/g, "").replace(/<ref[^>]*?(\/>|>[\s\S]*?<\/ref>)/g, "");
  let previous = "";
  while (previous !== out) {
    previous = out;
    out = out.replace(/\{\{[^{}]*\}\}/g, "");
  }
  return out.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1");
}

/** Komórki wiersza bez atrybutów stylu. */
function cellsOf(row: string): string[] {
  return row
    .split("\n")
    .filter((line) => line.startsWith("|") && !line.startsWith("|}"))
    .flatMap((line) => line.slice(1).split("||"))
    .map((cell) => {
      // Link zewnętrzny nie zawiera "|", więc pierwszy "|" kończy atrybuty.
      const bar = cell.indexOf("|");
      return (bar === -1 ? cell : cell.slice(bar + 1)).replace(/'''/g, "").trim();
    });
}

function toNumber(cell: string | undefined): number | undefined {
  const match = cell?.match(/^\d+(\.\d+)?/);
  return match ? Number(match[0]) : undefined;
}

function footnote(row: string, name: string): number | undefined {
  const match = row.match(new RegExp(`\\[\\[${name}[^\\]]*\\]\\]\\s*[–-]\\s*(\\d+(?:\\.\\d+)?)`));
  return match ? Number(match[1]) : undefined;
}

/**
 * Czyta główne tabele z sekcji "Poll results" (bez scenariuszy alternatywnych
 * i sondaży lokalnych). Wiersze o nieoczekiwanym układzie są pomijane.
 */
export function parseWikiPolls(wikitext: string): RawPoll[] {
  const start = wikitext.search(/^==\s*Poll results\s*==/m);
  if (start === -1) return [];
  const rest = wikitext.slice(start + 3);
  const end = rest.search(/^(===\s*Alternative scenarios|==[^=])/m);
  const section = end === -1 ? rest : rest.slice(0, end);

  const polls: RawPoll[] = [];
  for (const table of section.split(/^\{\|/m).slice(1)) {
    const rows = (table.split(/^\|\}/m)[0] ?? "").split(/^\|-.*$/m);
    const header = rows.find((r) => r.includes("[[") && /^!/m.test(r));
    if (!header) continue;
    // Kolumny: pracownia, termin, próba, partie..., inni, nie wiem, przewaga.
    const columns = header.split("\n").filter((line) => line.startsWith("!"));
    const parties = columns.slice(3, -3).map(partyFromHeader);
    if (!parties.includes("ko") || !parties.includes("pis")) continue;

    for (const row of rows) {
      const date = row.match(/data-sort-value="(\d{4}-\d{2}-\d{2})"/)?.[1];
      if (!date) continue;
      const cells = cellsOf(stripMarkup(row));
      if (cells.length !== parties.length + 6) continue;

      const link = (cells[0] ?? "").match(/^\[(https?:\/\/\S+)\s+([^\]]+)\]/);
      const results: RawPoll["results"] = {};
      parties.forEach((party, i) => {
        const value = toNumber(cells[i + 3]);
        if (party && value !== undefined) results[party] = value;
      });
      const volt = footnote(row, "Volt");
      const uc = footnote(row, "Centre Union");
      const sum = Object.values(results).reduce((a, b) => a + b, 0);
      if (results.ko === undefined || results.pis === undefined || sum < 50 || sum > 105) continue;

      polls.push({
        pollster: (link?.[2] ?? cells[0] ?? "").replace(/"/g, "").trim(),
        url: link?.[1] ?? "",
        end: date,
        results: {
          ...results,
          ...(volt !== undefined ? { volt } : {}),
          ...(uc !== undefined ? { uc } : {}),
        },
        dontKnow: toNumber(cells[parties.length + 4]) ?? 0,
      });
    }
  }
  return polls.sort((a, b) => b.end.localeCompare(a.end));
}

export function daysBefore(isoDay: string, days: number): string {
  return new Date(Date.parse(`${isoDay}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);
}

export interface PollAverage {
  results: Partial<Record<PartyId, number>>;
  /** Liczba sondaży, w których partia wystąpiła. */
  counts: Partial<Record<PartyId, number>>;
  polls: RawPoll[];
  from: string;
  to: string;
}

/**
 * Średnia arytmetyczna sondaży zakończonych w ostatnich 30 dniach. Każdy sondaż
 * jest najpierw przeliczany na zdecydowanych wyborców (bez "nie wiem").
 */
export function averagePolls(all: RawPoll[], today: string): PollAverage {
  const from = daysBefore(today, AVERAGE_DAYS);
  const polls = all.filter((p) => p.end >= from && p.end <= today);
  const sums: Partial<Record<PartyId, number>> = {};
  const counts: Partial<Record<PartyId, number>> = {};

  for (const poll of polls) {
    const factor = 100 / (100 - poll.dontKnow);
    for (const [id, value] of Object.entries(poll.results) as [PartyId, number][]) {
      sums[id] = (sums[id] ?? 0) + value * factor;
      counts[id] = (counts[id] ?? 0) + 1;
    }
  }

  const results: PollAverage["results"] = {};
  for (const [id, sum] of Object.entries(sums) as [PartyId, number][]) {
    results[id] = Math.round((sum / (counts[id] ?? 1)) * 10) / 10;
  }
  return { results, counts, polls, from, to: today };
}
