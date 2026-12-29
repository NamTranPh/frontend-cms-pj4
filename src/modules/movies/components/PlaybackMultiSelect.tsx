import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface PlaybackOption<T extends string> {
  value: T;
  label: string;
}

interface PlaybackMultiSelectProps<T extends string> {
  label: string;
  placeholder: string;
  options: readonly PlaybackOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  disabled?: boolean;
}

export function PlaybackMultiSelect<T extends string>({
  label,
  placeholder,
  options,
  value,
  onChange,
  disabled = false,
}: PlaybackMultiSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedOptions = options.filter((option) =>
    value.includes(option.value),
  );
  const visibleOptions = selectedOptions.slice(0, 3);
  const remainingCount = selectedOptions.length - visibleOptions.length;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const toggleOption = (optionValue: T, checked: boolean) => {
    onChange(
      checked
        ? [...value, optionValue]
        : value.filter((item) => item !== optionValue),
    );
  };

  return (
    <div ref={rootRef} className="relative min-w-0">
      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <button
        type="button"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        className="mt-2 flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-lg border border-slate-300 bg-white p-2 text-left text-sm text-slate-800 transition-colors hover:border-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:border-slate-600 dark:focus:border-cyan-400"
      >
        {visibleOptions.length > 0 ? (
          <>
            {visibleOptions.map((option) => (
              <span
                key={option.value}
                className="max-w-[32%] truncate rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-xs font-medium text-sky-700 dark:text-sky-300"
              >
                {option.label}
              </span>
            ))}
            {remainingCount > 0 && (
              <span className="shrink-0 rounded-md px-1 text-xs text-slate-500 dark:text-slate-400">
                +{remainingCount}
              </span>
            )}
          </>
        ) : (
          <span className="truncate text-slate-500 dark:text-slate-400">
            {placeholder}
          </span>
        )}
        <ChevronDown
          size={16}
          className={`ml-auto shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="group"
          aria-label={label}
          className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 dark:border-slate-700 dark:bg-[#111b30] dark:shadow-black/30"
        >
          {options.map((option) => (
            <label
              key={option.value}
              className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/80"
            >
              <input
                type="checkbox"
                checked={value.includes(option.value)}
                onChange={(event) =>
                  toggleOption(option.value, event.target.checked)
                }
                className="h-4 w-4 rounded accent-sky-600"
              />
              <span className="flex-1">{option.label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
