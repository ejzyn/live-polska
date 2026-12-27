import { useMemo, useState } from "react";

import type { Club } from "@/lib/politics/data";
import { clubColor, hemicycle, sortClubs, totalSeats } from "@/lib/politics/seats";
import { cn } from "@/lib/utils";

/**
 * Półkole z mandatami. `selected` wyróżnia wybrane kluby (kalkulator);
 * bez niego wyróżnienie działa po najechaniu lub dotknięciu legendy.
 */
export function ParliamentChart({
  clubs,
  chamber,
  selected,
}: {
  clubs: Club[];
  chamber: "Sejm" | "Senat";
  selected?: string[];
}) {
  const [focus, setFocus] = useState<string | null>(null);
  const sorted = useMemo(() => sortClubs(clubs), [clubs]);
  const total = totalSeats(sorted);
  const layout = useMemo(() => hemicycle(total, total > 200 ? 11 : 5), [total]);
  // Promień dobrany tak, żeby skrajne kropki nie wychodziły poza rysunek.
  const radius = 490 / (1 + layout.dot);
  const owners = sorted.flatMap((c) => Array.from({ length: c.seats }, () => c.id));

  const picked = selected && selected.length > 0 ? selected : focus ? [focus] : null;
  const pickedSeats = picked ? totalSeats(sorted.filter((c) => picked.includes(c.id))) : total;
  const focusedLabel = !selected && focus ? sorted.find((c) => c.id === focus)?.label : null;
  const caption = selected?.length
    ? "wybrane mandaty"
    : (focusedLabel ?? (chamber === "Sejm" ? "posłów" : "senatorów"));

  return (
    <figure>
      <svg
        viewBox="0 0 1000 530"
        role="img"
        aria-label={`${chamber}: ${sorted.map((c) => `${c.label} ${c.seats}`).join(", ")}`}
        className="h-auto w-full"
      >
        {layout.points.map((p, i) => {
          const id = owners[i] ?? "";
          return (
            <circle
              key={i}
              cx={(500 + p.x * radius).toFixed(1)}
              cy={(500 - p.y * radius).toFixed(1)}
              r={(layout.dot * radius).toFixed(1)}
              style={{ fill: clubColor(id) }}
              className={cn(
                "transition-opacity duration-200",
                picked && !picked.includes(id) && "opacity-15",
              )}
            />
          );
        })}
        <text x="500" y="468" textAnchor="middle" className="display fill-foreground text-[88px]">
          {pickedSeats}
        </text>
        <text
          x="500"
          y="510"
          textAnchor="middle"
          className="fill-muted-foreground text-[34px] font-semibold"
        >
          {caption}
        </text>
      </svg>

      <ul className="mt-6 grid grid-cols-2 gap-x-4 sm:grid-cols-3 lg:grid-cols-4">
        {[...sorted]
          .sort((a, b) => b.seats - a.seats)
          .map((c) => (
            <li key={c.id} className="border-t">
              <button
                type="button"
                className={cn(
                  "flex w-full items-center gap-2 py-2 text-left text-sm transition-opacity",
                  picked && !picked.includes(c.id) && "opacity-45",
                )}
                onPointerEnter={(e) => e.pointerType === "mouse" && setFocus(c.id)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setFocus(null)}
                onClick={() => setFocus((f) => (f === c.id ? null : c.id))}
              >
                <span
                  className="size-3 shrink-0 rounded-full"
                  style={{ background: clubColor(c.id) }}
                />
                <span className="min-w-0 flex-1 truncate">{c.label}</span>
                <span className="font-bold tabular-nums">{c.seats}</span>
              </button>
            </li>
          ))}
      </ul>
    </figure>
  );
}
