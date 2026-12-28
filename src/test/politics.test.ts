import { describe, expect, it } from "vitest";

import { POLLS, SEJM_SNAPSHOT, SENATE } from "@/lib/politics/data";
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
