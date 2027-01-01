import { useEffect, useId, useMemo, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown, Search } from "lucide-react";
import { COUNTRY_OPTIONS, COUNTRY_SEARCH_ALIASES } from "./countryOptions";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi");

interface CountryComboboxProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  allowEmpty?: boolean;
  disabled?: boolean;
  error?: string;
  extraValues?: string[];
  controlVariant?: "default" | "moviePlayback";
}

export function CountryCombobox({
  value,
  onChange,
  label,
  placeholder = "Chọn quốc gia",
  allowEmpty = false,
  disabled = false,
  error,
  extraValues = [],
  controlVariant = "default",
}: CountryComboboxProps) {
  const id = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const options = useMemo(() => {
    const knownValues = new Set(
      COUNTRY_OPTIONS.map((country) => country.value.toLocaleLowerCase("vi")),
    );
    const legacy = [value, ...extraValues]
      .map((item) => item.trim())
      .filter((item) => item && !knownValues.has(item.toLocaleLowerCase("vi")));
    const uniqueLegacy = [...new Set(legacy)];
    return [
      ...COUNTRY_OPTIONS,
      ...uniqueLegacy.map((item) => ({ value: item, code: "" })),
    ];
  }, [value, extraValues]);

  const visibleOptions = useMemo(() => {
    const query = normalize(search.trim());
    const matches = query
      ? options.filter((option) =>
          normalize(
            `${option.value} ${option.code} ${COUNTRY_SEARCH_ALIASES[option.code] ?? ""}`,
          ).includes(query),
        )
      : options;
    return allowEmpty && !query
      ? [{ value: "", code: "" }, ...matches]
      : matches;
  }, [allowEmpty, options, search]);

  useEffect(() => {
    if (open)
      listRef.current
        ?.querySelector(`[data-option-index="${activeIndex}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const select = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
    setSearch("");
    setActiveIndex(0);
  };

  return (
    <div className="w-full min-w-0 text-left">
      {label && (
        <label
          id={`${id}-label`}
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <Popover.Root
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setSearch("");
            setActiveIndex(0);
          }
        }}
      >
        <Popover.Trigger asChild>
          <button
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-listbox`}
            aria-labelledby={label ? `${id}-label` : undefined}
            aria-label={label ? undefined : placeholder}
            aria-invalid={Boolean(error)}
            disabled={disabled}
            className={
              controlVariant === "moviePlayback"
                ? `mt-2 flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border bg-white p-2 text-left text-sm text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-400 dark:focus:ring-cyan-400 ${error ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20 dark:focus:border-rose-400" : "border-slate-300 hover:border-slate-400 focus:border-cyan-500 dark:border-slate-700 dark:hover:border-slate-600"}`
                : `flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900/90 sm:h-10 ${error ? "border-rose-500 text-rose-600 dark:text-rose-300" : "border-slate-300 text-slate-800 hover:border-slate-400 dark:border-slate-700 dark:text-slate-100 dark:hover:border-slate-500"}`
            }
          >
            <span className={`truncate ${!value ? "text-slate-400" : ""}`}>
              {value || placeholder}
            </span>
            <ChevronDown
              size={16}
              className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={6}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              searchRef.current?.focus();
            }}
            onKeyDown={(event) => event.stopPropagation()}
            className="z-[70] w-[var(--radix-popover-trigger-width)] min-w-56 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xl outline-none dark:border-slate-700 dark:bg-[#131c2e]"
          >
            <div className="relative m-1">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                ref={searchRef}
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActiveIndex((index) =>
                      Math.min(
                        index + 1,
                        Math.max(0, visibleOptions.length - 1),
                      ),
                    );
                  }
                  if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActiveIndex((index) => Math.max(index - 1, 0));
                  }
                  if (event.key === "Enter") {
                    event.preventDefault();
                    if (visibleOptions[activeIndex])
                      select(visibleOptions[activeIndex].value);
                  }
                  if (event.key === "Escape") {
                    event.stopPropagation();
                    setOpen(false);
                  }
                }}
                aria-label="Tìm quốc gia"
                aria-controls={`${id}-listbox`}
                aria-activedescendant={
                  visibleOptions[activeIndex]
                    ? `${id}-option-${activeIndex}`
                    : undefined
                }
                placeholder="Tìm quốc gia..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <div
              ref={listRef}
              id={`${id}-listbox`}
              role="listbox"
              aria-label="Danh sách quốc gia"
              className="max-h-60 overflow-y-auto overscroll-contain p-1"
            >
              {visibleOptions.length === 0 && (
                <p className="px-3 py-3 text-sm text-slate-500 dark:text-slate-400">
                  Không tìm thấy quốc gia
                </p>
              )}
              {visibleOptions.map((option, index) => (
                <button
                  key={`${option.code}-${option.value}`}
                  id={`${id}-option-${index}`}
                  data-option-index={index}
                  type="button"
                  role="option"
                  aria-selected={value === option.value}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => select(option.value)}
                  className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 text-left text-sm transition-colors ${index === activeIndex ? "bg-cyan-50 text-sky-800 dark:bg-cyan-500/15 dark:text-cyan-200" : "text-slate-700 dark:text-slate-200"} focus-visible:outline-2 focus-visible:outline-cyan-500`}
                >
                  <span className="truncate">
                    {option.value || "Tất cả quốc tịch"}
                  </span>
                  {value === option.value && (
                    <Check size={15} aria-hidden="true" className="shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {error && (
        <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>
      )}
    </div>
  );
}
