import { z } from "zod";

import { DATA_DATE, SEJM_SNAPSHOT, type Club } from "./politics/data";
import { normalizeClubs } from "./politics/seats";

export interface SejmData {
  clubs: Club[];
  live: boolean;
  /** Czytelna data stanu danych. */
  asOf: string;
}

const API_URL = "https://api.sejm.gov.pl/sejm/term10/clubs";
const TTL_MS = 30 * 60 * 1000;

const apiSchema = z.array(z.object({ id: z.string(), name: z.string(), membersCount: z.number() }));

let cache: { at: number; data: SejmData } | null = null;

export async function loadSejm(): Promise<SejmData> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;
  try {
    const res = await fetch(API_URL, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`Sejm API ${res.status}`);
    const clubs = normalizeClubs(apiSchema.parse(await res.json()));
    if (!clubs) throw new Error("Sejm API returned incomplete data");
    const asOf = new Intl.DateTimeFormat("pl-PL", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/Warsaw",
    }).format(new Date());
    cache = { at: Date.now(), data: { clubs, live: true, asOf } };
    return cache.data;
  } catch (error) {
    console.error("Sejm API unavailable", error);
    return cache?.data ?? { clubs: SEJM_SNAPSHOT, live: false, asOf: DATA_DATE };
  }
}
