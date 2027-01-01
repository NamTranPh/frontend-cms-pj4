const cardTones = [
  "from-cyan-500/12 via-blue-500/5 to-transparent dark:from-cyan-400/12",
  "from-blue-500/12 via-indigo-500/5 to-transparent dark:from-blue-400/12",
  "from-violet-500/12 via-purple-500/5 to-transparent dark:from-violet-400/12",
  "from-emerald-500/12 via-teal-500/5 to-transparent dark:from-emerald-400/12",
  "from-amber-500/12 via-orange-500/5 to-transparent dark:from-amber-400/12",
];

export function DashboardMetrics() {
  return (
    <section
      aria-label="Khung thẻ thống kê chưa có dữ liệu"
      className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-5"
    >
      {cardTones.map((tone, index) => (
        <article
          key={index}
          aria-hidden="true"
          className={`relative isolate flex min-h-36 min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--cms-border)] bg-gradient-to-br ${tone} bg-[var(--cms-surface)] p-5 shadow-sm before:pointer-events-none before:absolute before:-right-8 before:-top-12 before:-z-10 before:size-36 before:rounded-full before:bg-white/5 before:blur-2xl`}
        >
          <div className="flex items-center gap-2">
            <span className="size-10 shrink-0 rounded-lg bg-slate-200/70 dark:bg-slate-700/60" />
            <span className="h-3 w-24 rounded bg-slate-200/80 dark:bg-slate-700/70" />
          </div>
          <span className="mt-auto h-8 w-20 rounded bg-slate-200/80 dark:bg-slate-700/70" />
          <span className="mt-2 h-3 w-32 max-w-full rounded bg-slate-100 dark:bg-slate-800" />
        </article>
      ))}
    </section>
  );
}
