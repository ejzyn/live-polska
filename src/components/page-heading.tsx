import type { ReactNode } from "react";

export function PageHeading({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-b pb-8 pt-10 sm:pt-16">
      <p className="kicker">{kicker}</p>
      <h1 className="display mt-3 text-4xl uppercase leading-[0.95] sm:text-6xl">{title}</h1>
      {children ? (
        <div className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">{children}</div>
      ) : null}
    </div>
  );
}
