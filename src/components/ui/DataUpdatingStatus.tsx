import { Loader2 } from "lucide-react";

interface DataUpdatingStatusProps {
  label: string;
}

export function DataUpdatingStatus({ label }: DataUpdatingStatusProps) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute -top-5 right-0 inline-flex items-center gap-1.5 rounded-full bg-[var(--cms-surface)] px-2 text-xs font-medium text-slate-500 shadow-sm dark:text-slate-400"
    >
      <Loader2
        size={13}
        aria-hidden="true"
        className="animate-spin text-cyan-500"
      />
      <span>{label}</span>
    </div>
  );
}
