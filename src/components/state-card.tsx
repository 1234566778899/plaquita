import type { ReactNode } from "react";
import { PlateBadge } from "./plate-badge";

export function StateCard({
  icon,
  title,
  text,
  plate,
  children,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  plate?: string;
  children?: ReactNode;
}) {
  return (
    <div className="rise mx-auto max-w-2xl rounded-3xl border border-line bg-card px-6 py-12 text-center shadow-[var(--shadow-card)] sm:px-12">
      {plate && (
        <div className="mb-6">
          <PlateBadge plate={plate} />
        </div>
      )}
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-paper-2">{icon}</span>
      <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-muted">{text}</p>
      {children}
    </div>
  );
}
