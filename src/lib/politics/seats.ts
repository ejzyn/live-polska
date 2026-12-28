import { PARTIES, type Bloc, type Club, type Party, type Poll } from "./data";

/** Kolejność klubów na sali, od lewej do prawej. */
const SEATING = [
  "Razem",
  "Lewica",
  "KO",
  "Centrum",
  "Polska2050",
  "PSL-TD",
  "TD",
  "niez.",
  "Demokracja",
  "RozwojPlus",
  "PiS",
  "Konfederacja",
  "Konfederacja_KP",
];

const CLUB_STYLE: Record<string, { label: string; color: string }> = {
  Razem: { label: "Razem", color: "var(--party-razem)" },
  Lewica: { label: "Lewica", color: "var(--party-lewica)" },
  KO: { label: "KO", color: "var(--party-ko)" },
  Centrum: { label: "Centrum", color: "var(--party-uc)" },
  Polska2050: { label: "Polska 2050", color: "var(--party-pl2050)" },
  "PSL-TD": { label: "PSL", color: "var(--party-psl)" },
  TD: { label: "Trzecia Droga", color: "var(--party-psl)" },
  "niez.": { label: "Niezrzeszeni", color: "var(--party-other)" },
  Demokracja: { label: "Demokracja Bezpośrednia", color: "var(--party-dem)" },
  RozwojPlus: { label: "Rozwój Plus", color: "var(--party-rplus)" },
  PiS: { label: "PiS", color: "var(--party-pis)" },
  Konfederacja: { label: "Konfederacja", color: "var(--party-konf)" },
  Konfederacja_KP: { label: "KKP", color: "var(--party-kkp)" },
};

/** Kluby tworzące lub popierające rząd. */
export const GOVERNMENT_CLUBS = ["KO", "PSL-TD", "Lewica", "Polska2050", "Centrum", "TD"];

export const clubColor = (id: string) => CLUB_STYLE[id]?.color ?? "var(--party-dem)";

export function sortClubs(clubs: Club[]): Club[] {
  const rank = (id: string) => {
    const i = SEATING.indexOf(id);
    return i === -1 ? SEATING.indexOf("niez.") : i;
  };
  return [...clubs].sort((a, b) => rank(a.id) - rank(b.id));
}

export interface ApiClub {
  id: string;
  name: string;
  membersCount: number;
}

/**
 * Zamienia odpowiedź API Sejmu na listę klubów. Zwraca null, gdy dane są
 * wyraźnie niepełne albo niemożliwe (Sejm ma 460 miejsc).
 */
export function normalizeClubs(raw: ApiClub[]): Club[] | null {
  const clubs = raw
    .filter((c) => c.membersCount > 0)
    .map((c) => ({
      id: c.id,
      label: CLUB_STYLE[c.id]?.label ?? c.name,
      seats: c.membersCount,
    }));
  const total = totalSeats(clubs);
  return total >= 440 && total <= 460 ? clubs : null;
}

export const totalSeats = (clubs: Club[]) => clubs.reduce((sum, c) => sum + c.seats, 0);

export const seatsOf = (clubs: Club[], ids: string[]) =>
  totalSeats(clubs.filter((c) => ids.includes(c.id)));

export interface SeatPoint {
  x: number;
  y: number;
}

/** Układ półkola: punkty posortowane od lewej do prawej, y rośnie w górę. */
export function hemicycle(total: number, rows: number): { points: SeatPoint[]; dot: number } {
  const inner = 0.42;
  const step = (1 - inner) / Math.max(rows - 1, 1);
  const radii = Array.from({ length: rows }, (_, i) => inner + step * i);
  const radiusSum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.floor((total * r) / radiusSum));
  let left = total - counts.reduce((a, b) => a + b, 0);
  for (let i = rows - 1; left > 0; i = (i - 1 + rows) % rows) {
    counts[i] = (counts[i] ?? 0) + 1;
    left -= 1;
  }

  const seats = radii.flatMap((r, row) => {
    const n = counts[row] ?? 0;
    return Array.from({ length: n }, (_, j) => {
      const angle = n === 1 ? Math.PI / 2 : Math.PI * (1 - j / (n - 1));
      return { angle, r, x: r * Math.cos(angle), y: r * Math.sin(angle) };
    });
  });
  seats.sort((a, b) => b.angle - a.angle || a.r - b.r);

  const outer = counts[rows - 1] ?? 1;
  const innerCount = counts[0] ?? 1;
  const spacing = Math.min(step, Math.PI / (outer - 1), (Math.PI * inner) / (innerCount - 1));
  return {
    points: seats.map(({ x, y }) => ({ x, y })),
    dot: spacing * 0.42,
  };
}

/** Suma poparcia bloku w sondażu, zaokrąglona do 0,1 pkt. */
export function blocSupport(poll: Poll, bloc: Bloc): number {
  const sum = PARTIES.filter((p) => p.bloc === bloc).reduce(
    (acc, p) => acc + (poll.results[p.id] ?? 0),
    0,
  );
  return Math.round(sum * 10) / 10;
}

const partySejmSeats = (party: Party, clubs: Club[]) =>
  party.sejmFixed ?? clubs.find((c) => c.id === party.sejmClub)?.seats ?? 0;

/** Od największej łącznej liczby posłów i senatorów; przy remisie decydują posłowie. */
export function partiesBySeats(clubs: Club[]) {
  return PARTIES.map((party) => {
    const seats = partySejmSeats(party, clubs);
    return { party, seats, total: seats + (party.senators ?? 0) };
  }).sort((a, b) => b.total - a.total || b.seats - a.seats);
}

/** Wszystko w sondażu, co nie jest partią; null, gdy sondaż nie podaje takich pozycji. */
export function pollRest(poll: Poll) {
  const items = [
    { label: "Inne partie", value: poll.others },
    { label: "Niezdecydowani", value: poll.undecided },
    { label: "Odmowy odpowiedzi", value: poll.refused },
  ].flatMap(({ label, value }) => (value ? [{ label, value }] : []));
  if (items.length === 0) return null;
  const total = Math.round(items.reduce((sum, item) => sum + item.value, 0) * 10) / 10;
  return { total, items };
}

export const formatPercent = (v: number) => `${v.toFixed(1).replace(".", ",")}%`;
