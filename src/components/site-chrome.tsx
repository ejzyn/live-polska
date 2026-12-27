import { Link } from "@tanstack/react-router";

import { ThemeToggle } from "@/components/theme-toggle";
import { DATA_DATE } from "@/lib/politics/data";

const NAV = [
  { to: "/", label: "Start" },
  { to: "/parlament", label: "Parlament" },
  { to: "/sondaze", label: "Sondaże" },
  { to: "/partie", label: "Partie" },
] as const;

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
      <rect width="32" height="32" className="fill-primary" />
      <path d="M5 23a11 11 0 0 1 22 0h-6a5 5 0 0 0-10 0z" className="fill-primary-foreground" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 py-3">
          <Mark />
          <span className="display text-base uppercase tracking-tight">Live Polska</span>
        </Link>
        <div className="ml-auto sm:order-last">
          <ThemeToggle />
        </div>
        <nav
          aria-label="Główne menu"
          className="order-last -mx-1 flex w-full justify-between sm:order-none sm:mx-0 sm:w-auto sm:justify-start sm:gap-6"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: true, includeSearch: false }}
              className="border-b-2 border-transparent px-1 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:py-4"
              activeProps={{ className: "border-primary! text-foreground!" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-muted-foreground sm:grid-cols-2 sm:px-6">
        <div>
          <p className="display text-base uppercase text-foreground">Live Polska</p>
          <p className="mt-2 max-w-sm">
            Niezależny serwis informacyjny o polskiej polityce. Nie jest związany z żadną partią ani
            instytucją państwową.
          </p>
        </div>
        <div className="sm:justify-self-end">
          <p className="font-semibold text-foreground">Źródła i aktualność</p>
          <ul className="mt-2 space-y-1">
            <li>
              Sejm:{" "}
              <a className="link" href="https://api.sejm.gov.pl" target="_blank" rel="noreferrer">
                API Sejmu RP
              </a>
            </li>
            <li>
              Senat:{" "}
              <a
                className="link"
                href="https://www.senat.gov.pl/sklad/kluby-i-kola/"
                target="_blank"
                rel="noreferrer"
              >
                senat.gov.pl
              </a>
            </li>
            <li>Partie, Senat i sondaże: stan na {DATA_DATE}</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
