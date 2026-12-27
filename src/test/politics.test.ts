import { describe, expect, it } from "vitest";

import { POLLS, SEJM_SNAPSHOT, SENATE } from "@/lib/politics/data";
import {
  GOVERNMENT_CLUBS,
  blocSupport,
  hemicycle,
  normalizeClubs,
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
  it("sumuje poparcie bloku", () => {
    const ipc = POLLS.find((p) => p.id === "ipc");
    expect(ipc && blocSupport(ipc, "right")).toBe(47.6);
  });
});
