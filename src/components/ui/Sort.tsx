import { ListSortDescending, ChevronDown } from "lucide-react";

export type CreatedAtSortValue = "" | "desc" | "asc";

interface CreatedAtSortProps {
  value: CreatedAtSortValue;
  onChange: (value: CreatedAtSortValue) => void;
}

export function CreatedAtSort({ value, onChange }: CreatedAtSortProps) {
  return (
    <label className="relative flex h-11 w-full shrink-0 items-center rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus-within:ring-2 focus-within:ring-cyan-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:h-10 sm:w-auto">
      <ListSortDescending
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 text-slate-500 dark:text-slate-400"
      />
      <span className="sr-only">Sắp xếp theo ngày tạo</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as CreatedAtSortValue)}
        className="h-full w-full cursor-pointer appearance-none rounded-xl bg-transparent py-2 pl-9 pr-8 text-slate-800 outline-none [color-scheme:light] dark:text-slate-100 dark:[color-scheme:dark] sm:min-w-36"
      >
        <option value="" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Tất cả</option>
        <option value="desc" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Mới nhất</option>
        <option value="asc" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Cũ nhất</option>
      </select>
      <ChevronDown
        size={15}
        aria-hidden="true"
        className="pointer-events-none absolute right-3 text-slate-400"
      />
    </label>
  );
}
