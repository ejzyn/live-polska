import { describe, expect, it } from "vitest";

import { fallbackAverage } from "@/lib/average.server";
import { averagePolls } from "@/lib/politics/average";
import { PARTIES, POLLS, SEJM_SNAPSHOT, SENATE, type Club } from "@/lib/politics/data";
import {
  GOVERNMENT_CLUBS,
  blocSupport,
  hemicycle,
  normalizeClubs,
  partiesBySeats,
  pollRest,
  seatsOf,
  totalSeats,
} from "@/lib/politics/seats";

describe("parlament", () => {
  it("ma 460 mandatów w Sejmie i 100 w Senacie", () => {
    expect(totalSeats(SEJM_SNAPSHOT)).toBe(460);
    expect(totalSeats(SENATE)).toBe(100);
  });

  it("rysuje dokładnie tyle miejsc, ile jest mandatów", () => {
    expect(hemicycle(460, 11).points).toHaveLength(460);
    expect(hemicycle(100, 5).points).toHaveLength(100);
  });

  it("liczy mandaty koalicji rządzącej", () => {
    expect(seatsOf(SEJM_SNAPSHOT, GOVERNMENT_CLUBS)).toBe(237);
  });

  it("odrzuca niepełne dane z API i przyjmuje nowe kluby", () => {
    expect(normalizeClubs([{ id: "KO", name: "KO", membersCount: 154 }])).toBeNull();
    const clubs = normalizeClubs([
      { id: "KO", name: "Klub KO", membersCount: 260 },
      { id: "Nowy", name: "Nowy Klub", membersCount: 200 },
    ]);
    expect(clubs?.map((c) => c.label)).toEqual(["KO", "Nowy Klub"]);
  });
});

describe("sondaże", () => {
  it("wlicza Razem i Volt do opozycji", () => {
    const ipc = POLLS.find((p) => p.id === "ipc");
    // PiS 22,5 + Konfederacja 10,6 + KKP 7,8 + Rozwój Plus 6,7 + Razem 4,1 + Volt 0,2
    expect(ipc && blocSupport(ipc, "opp")).toBe(51.9);
  });

  it("zbiera w Reszcie inne partie, niezdecydowanych i odmowy, gdy sondaż je ma", () => {
    const rest = (id: string) => {
      const poll = POLLS.find((p) => p.id === id);
      return poll && pollRest(poll);
    };
    expect(rest("cbos")?.total).toBe(18.4);
    expect(rest("pollster")).toBeNull();
  });
});

describe("partie", () => {
  it("ustawia od największej do najmniejszej liczby posłów i senatorów", () => {
    const totals = partiesBySeats(SEJM_SNAPSHOT).map((p) => p.total);
    expect(totals).toEqual([...totals].sort((a, b) => b - a));
    expect(partiesBySeats(SEJM_SNAPSHOT)[0]?.party.id).toBe("ko");
    expect(partiesBySeats(SEJM_SNAPSHOT).at(-1)?.party.id).toBe("volt");
  });
});

describe("średnia sondaży", () => {
  const poll = (end: string, ko: number) => ({
    pollster: "X",
    url: "",
    end,
    results: { ko },
    dontKnow: 0,
  });

  it("liczy tylko sondaże z ostatnich 30 dni", () => {
    const polls = [poll("2026-12-20", 30), poll("2026-11-29", 34), poll("2026-11-28", 90)];
    expect(averagePolls(polls, "2026-12-29").results.ko).toBe(32);
  });

  it("ma zapasowy wynik, gdy nie da się pobrać danych", () => {
    const average = fallbackAverage();
    expect(average.live).toBe(false);
    expect(average.pollCount).toBe(POLLS.length);
    expect(average.results.ko).toBeGreaterThan(0);
  });
});

describe("liczby w zakładce Partie", () => {
  const seatsIn = (clubs: Club[], id: string) => clubs.find((c) => c.id === id)?.seats ?? 0;
  const shown = partiesBySeats(SEJM_SNAPSHOT);

  it("posłowie zgadzają się z klubami i sumują się z resztą do 460", () => {
    for (const { party, seats } of shown) {
      if (party.sejmClub) expect(seats, party.short).toBe(seatsIn(SEJM_SNAPSHOT, party.sejmClub));
      expect(seats, party.short).toBeGreaterThan(0);
    }
    // Poza 11 partiami: reszta klubu Centrum, reszta niezrzeszonych i Demokracja Bezpośrednia.
    const rest =
      seatsIn(SEJM_SNAPSHOT, "Centrum") -
      seatsOfParty("uc") +
      (seatsIn(SEJM_SNAPSHOT, "niez.") - seatsOfParty("volt")) +
      seatsIn(SEJM_SNAPSHOT, "Demokracja");
    expect(shown.reduce((sum, p) => sum + p.seats, 0) + rest).toBe(460);
  });

  it("senatorowie zgadzają się z klubami i sumują się z resztą do 100", () => {
    const own = { ko: "KO", pis: "PiS", lewica: "Lewica", rplus: "RozwojPlus" } as const;
    for (const party of PARTIES) {
      const club = own[party.id as keyof typeof own];
      if (club) expect(party.senators, party.short).toBe(seatsIn(SENATE, club));
      // Karta partii pokazuje tekst, więc liczba w nim musi być ta sama.
      if (party.senators) expect(party.senate).toContain(String(party.senators));
    }
    const uc = PARTIES.find((p) => p.id === "uc")?.senators ?? 0;
    expect(uc).toBeLessThanOrEqual(seatsIn(SENATE, "Centrum"));
    expect(PARTIES.find((p) => p.id === "psl")?.senate).toContain(String(seatsIn(SENATE, "TD")));

    const assigned = PARTIES.reduce((sum, p) => sum + (p.senators ?? 0), 0);
    const rest =
      seatsIn(SENATE, "TD") + (seatsIn(SENATE, "Centrum") - uc) + seatsIn(SENATE, "niez.");
    expect(assigned + rest).toBe(100);
  });

  function seatsOfParty(id: string) {
    return shown.find((p) => p.party.id === id)?.seats ?? 0;
  }
});
