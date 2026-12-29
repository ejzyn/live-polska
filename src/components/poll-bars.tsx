import { PARTIES, type Poll } from "@/lib/politics/data";
import { formatPercent } from "@/lib/politics/seats";

const SCALE = 40;

export function PollBars({
  poll,
  showMissing = true,
}: {
  poll: Pick<Poll, "results">;
  showMissing?: boolean;
}) {
  const rows = PARTIES.map((party) => ({ party, value: poll.results[party.id] }))
    .filter((r) => showMissing || r.value !== undefined)
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));

  return (
    <ul>
      {rows.map(({ party, value }) => (
        <li
          key={party.id}
          className="grid grid-cols-[6.5rem_minmax(0,1fr)_3.75rem] items-center gap-3 border-t py-2.5 sm:grid-cols-[9rem_minmax(0,1fr)_5rem]"
        >
          <span className="truncate text-sm font-semibold">{party.short}</span>
          {value === undefined ? (
            <span className="col-span-2 text-xs text-muted-foreground">nie ujęto w wynikach</span>
          ) : (
            <>
              <span className="relative h-5 sm:h-6">
                <span
                  className="absolute inset-y-0 left-0 min-w-0.5"
                  style={{
                    width: `${Math.min((value / SCALE) * 100, 100)}%`,
                    background: party.color,
                  }}
                />
                <span
                  className="absolute -inset-y-1.5 border-l border-dashed border-foreground/50"
                  style={{ left: `${(5 / SCALE) * 100}%` }}
                />
              </span>
              <span className="display text-right text-sm tabular-nums sm:text-lg">
                {formatPercent(value)}
              </span>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
