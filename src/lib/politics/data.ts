/**
 * Ręcznie aktualizowane dane polityczne. Mandaty w Sejmie pobierane są na żywo
 * z API Sejmu; SEJM_SNAPSHOT to zapas na wypadek, gdy API nie odpowiada.
 */

export const DATA_DATE = "27 grudnia 2026";

export type PartyId =
  "ko" | "pis" | "konf" | "kkp" | "lewica" | "razem" | "psl" | "pl2050" | "volt" | "uc" | "rplus";

export type Bloc = "gov" | "opp";

export interface Party {
  id: PartyId;
  short: string;
  name: string;
  leader: string;
  color: string;
  bloc: Bloc;
  /** Identyfikator klubu lub koła w API Sejmu, jeśli partia ma własny. */
  sejmClub?: string;
  /** Liczba posłów, gdy partia nie ma własnego klubu o tej samej nazwie. */
  sejmFixed?: number;
  sejmNote: string;
  /**
   * Senatorowie przypisani do samej partii. PSL i Polska 2050 nie mają tej liczby:
   * siedzą we wspólnym klubie Trzecia Droga, a podziału nie mamy w źródle.
   */
  senators?: number;
  senate: string;
  about: string;
}

export const PARTIES: Party[] = [
  {
    id: "ko",
    short: "KO",
    name: "Koalicja Obywatelska",
    leader: "Donald Tusk",
    color: "var(--party-ko)",
    bloc: "gov",
    sejmClub: "KO",
    sejmNote: "klub KO",
    senators: 42,
    senate: "42 senatorów",
    about: "Centrowe i proeuropejskie ugrupowanie premiera, główna siła rządu.",
  },
  {
    id: "pis",
    short: "PiS",
    name: "Prawo i Sprawiedliwość",
    leader: "Jarosław Kaczyński",
    color: "var(--party-pis)",
    bloc: "opp",
    sejmClub: "PiS",
    sejmNote: "klub PiS",
    senators: 31,
    senate: "31 senatorów",
    about:
      "Konserwatywna prawica, największa partia opozycyjna. Kandydatem na premiera jest Przemysław Czarnek.",
  },
  {
    id: "konf",
    short: "Konfederacja",
    name: "Konfederacja Wolność i Niepodległość",
    leader: "Sławomir Mentzen i Krzysztof Bosak",
    color: "var(--party-konf)",
    bloc: "opp",
    sejmClub: "Konfederacja",
    sejmNote: "klub Konfederacji",
    senate: "brak własnego klubu",
    about: "Prawica wolnorynkowa i narodowa: niższe podatki, ostrzejsza polityka migracyjna.",
  },
  {
    id: "kkp",
    short: "KKP",
    name: "Konfederacja Korony Polskiej",
    leader: "Grzegorz Braun",
    color: "var(--party-kkp)",
    bloc: "opp",
    sejmClub: "Konfederacja_KP",
    sejmNote: "koło KKP",
    senate: "brak własnego klubu",
    about: "Skrajnie prawicowe, eurosceptyczne ugrupowanie skupione wokół Grzegorza Brauna.",
  },
  {
    id: "lewica",
    short: "Lewica",
    name: "Nowa Lewica",
    leader: "Włodzimierz Czarzasty",
    color: "var(--party-lewica)",
    bloc: "gov",
    sejmClub: "Lewica",
    sejmNote: "klub Lewicy (z PPS i Unią Pracy)",
    senators: 8,
    senate: "8 senatorów w klubie Lewicy",
    about: "Socjaldemokracja współtworząca rząd: prawa socjalne, świeckie państwo.",
  },
  {
    id: "razem",
    short: "Razem",
    name: "Partia Razem",
    leader: "Aleksandra Owca i Adrian Zandberg",
    color: "var(--party-razem)",
    bloc: "opp",
    sejmClub: "Razem",
    sejmNote: "koło Razem",
    senate: "brak własnego klubu",
    about: "Lewica pozostająca w opozycji: usługi publiczne, mieszkania, prawa pracownicze.",
  },
  {
    id: "psl",
    short: "PSL",
    name: "Polskie Stronnictwo Ludowe",
    leader: "Władysław Kosiniak-Kamysz",
    color: "var(--party-psl)",
    bloc: "gov",
    sejmClub: "PSL-TD",
    sejmNote: "klub PSL – Trzecia Droga",
    senate: "w klubie Trzecia Droga (8 senatorów)",
    about: "Ludowcy o profilu centroprawicowym, silni na wsi i w samorządach.",
  },
  {
    id: "pl2050",
    short: "PL2050",
    name: "Polska 2050",
    leader: "Paweł Śliz",
    color: "var(--party-pl2050)",
    bloc: "gov",
    sejmClub: "Polska2050",
    sejmNote: "klub Polski 2050",
    senate: "w klubie Trzecia Droga",
    about: "Centrowe ugrupowanie założone przez Szymona Hołownię.",
  },
  {
    id: "volt",
    short: "Volt",
    name: "Volt Polska",
    leader: "Joanna Mucha",
    color: "var(--party-volt)",
    bloc: "opp",
    sejmFixed: 1,
    sejmNote: "posłanka niezrzeszona",
    senate: "brak własnego klubu",
    about:
      "Polska część paneuropejskiego ruchu Volt, ogłoszona jako partia w grudniu 2026. Chce euro i głębszej integracji UE.",
  },
  {
    id: "uc",
    short: "Unia Centrum",
    name: "Unia Centrum",
    leader: "Paulina Hennig-Kloska",
    color: "var(--party-uc)",
    bloc: "gov",
    sejmFixed: 11,
    sejmNote: "posłowie partii w klubie Centrum",
    senators: 4,
    senate: "4 senatorów w klubie Nowa Polska – Centrum",
    about: "Centrowo-liberalna partia powstała w lipcu 2026, należy do koalicji rządzącej.",
  },
  {
    id: "rplus",
    short: "Rozwój Plus",
    name: "Rozwój Plus",
    leader: "Mateusz Morawiecki",
    color: "var(--party-rplus)",
    bloc: "opp",
    sejmClub: "RozwojPlus",
    sejmNote: "klub Rozwój Plus",
    senators: 2,
    senate: "2 senatorów",
    about: "Środowisko byłego premiera Morawieckiego, które w 2026 roku odłączyło się od PiS.",
  },
];

export interface Club {
  id: string;
  label: string;
  seats: number;
}

export const SEJM_SNAPSHOT: Club[] = [
  { id: "KO", label: "KO", seats: 154 },
  { id: "PiS", label: "PiS", seats: 147 },
  { id: "RozwojPlus", label: "Rozwój Plus", seats: 41 },
  { id: "PSL-TD", label: "PSL", seats: 32 },
  { id: "Lewica", label: "Lewica", seats: 21 },
  { id: "Konfederacja", label: "Konfederacja", seats: 16 },
  { id: "Centrum", label: "Centrum", seats: 15 },
  { id: "Polska2050", label: "Polska 2050", seats: 15 },
  { id: "niez.", label: "Niezrzeszeni", seats: 9 },
  { id: "Razem", label: "Razem", seats: 4 },
  { id: "Demokracja", label: "Demokracja Bezpośrednia", seats: 3 },
  { id: "Konfederacja_KP", label: "KKP", seats: 3 },
];

/** Kluby i koła w Senacie, stan z głosowań z 17 grudnia 2026. */
export const SENATE: Club[] = [
  { id: "Lewica", label: "Lewica", seats: 8 },
  { id: "KO", label: "KO", seats: 42 },
  { id: "Centrum", label: "Nowa Polska – Centrum", seats: 7 },
  { id: "TD", label: "Trzecia Droga", seats: 8 },
  { id: "niez.", label: "Niezrzeszeni", seats: 2 },
  { id: "RozwojPlus", label: "Rozwój Plus", seats: 2 },
  { id: "PiS", label: "PiS", seats: 31 },
];

/** Jeden sondaż w postaci używanej do liczenia średniej. */
export interface RawPoll {
  pollster: string;
  url: string;
  /** Ostatni dzień badania, RRRR-MM-DD. */
  end: string;
  results: Partial<Record<PartyId, number>>;
  dontKnow: number;
}

export interface Poll {
  id: string;
  pollster: string;
  client?: string;
  dates: string;
  /** Ostatni dzień badania, RRRR-MM-DD. */
  end: string;
  sample: number;
  sourceLabel: string;
  sourceUrl: string;
  /** Brak klucza = partia nie pojawiła się w opublikowanych wynikach. */
  results: Partial<Record<PartyId, number>>;
  others?: number;
  undecided?: number;
  /** Odmowy odpowiedzi. */
  refused?: number;
  note?: string;
}

/** Od najnowszego. */
export const POLLS: Poll[] = [
  {
    id: "ipc",
    pollster: "Instytut Badawczy IPC",
    dates: "18–21 grudnia 2026",
    end: "2026-12-21",
    sample: 960,
    sourceLabel: "zestawienie sondaży (Wikipedia)",
    sourceUrl:
      "https://en.wikipedia.org/wiki/Opinion_polling_for_the_2027_Polish_parliamentary_election",
    results: {
      ko: 32.8,
      pis: 22.5,
      konf: 10.6,
      kkp: 7.8,
      rplus: 6.7,
      lewica: 6.4,
      razem: 4.1,
      pl2050: 3.6,
      psl: 3.2,
      volt: 0.2,
    },
    others: 0.7,
  },
  {
    id: "united",
    pollster: "United Surveys by IBRiS",
    client: "Wirtualna Polska",
    dates: "18–19 grudnia 2026",
    end: "2026-12-19",
    sample: 1000,
    sourceLabel: "Wirtualna Polska",
    sourceUrl:
      "https://wiadomosci.wp.pl/koalicja-rzadzaca-z-wiekszoscia-konfederacja-ze-spadkiem-nagly-zwrot-w-nowym-sondazu-7364068182362528a",
    results: {
      ko: 31.6,
      pis: 18.6,
      konf: 11.6,
      kkp: 8.9,
      lewica: 7.0,
      rplus: 6.5,
      psl: 5.4,
      razem: 4.7,
      pl2050: 0.2,
    },
    undecided: 5.5,
  },
  {
    id: "pollster",
    pollster: "Pollster",
    client: "Super Express",
    dates: "9–10 grudnia 2026",
    end: "2026-12-10",
    sample: 1044,
    sourceLabel: "Super Express",
    sourceUrl:
      "https://polityka.se.pl/wiadomosci/nowy-sondaz-wyborczy-tusk-moze-stracic-wladze-prawica-przejmuje-sejm-aa-k3Bz-MwFi-WMp4.html",
    results: {
      ko: 31.4,
      pis: 24.8,
      konf: 13.2,
      kkp: 7.8,
      lewica: 6.6,
      psl: 5.1,
      razem: 5.0,
      rplus: 4.6,
      pl2050: 1.3,
      uc: 0.1,
    },
  },
  {
    id: "cbos",
    pollster: "CBOS",
    dates: "30 listopada – 3 grudnia 2026",
    end: "2026-12-03",
    sample: 1000,
    sourceLabel: "komunikat CBOS",
    sourceUrl: "https://cbos.pl/PL/publikacje/flashe/pliki/2026/fl_044_2026.pdf",
    results: {
      ko: 26.9,
      pis: 18.1,
      konf: 14.2,
      kkp: 7.3,
      razem: 5.4,
      lewica: 3.3,
      psl: 3.0,
      rplus: 2.7,
      pl2050: 0.7,
      uc: 0.0,
    },
    others: 0.5,
    undecided: 15.6,
    refused: 2.3,
  },
];
