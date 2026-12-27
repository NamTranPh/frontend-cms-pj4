import type { ChangeEvent, InputHTMLAttributes } from "react";
import { Search, X } from "lucide-react";

export interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange"
> {
  value: string;
  onChange: (value: string) => void;
  containerClassName?: string;
}

export function SearchInput({
  value,
  onChange,
  containerClassName = "",
  className = "",
  disabled,
  ...props
}: SearchInputProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    onChange(event.target.value);

  return (
    <div className={`relative min-w-0 w-full ${containerClassName}`}>
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        {...props}
        type="search"
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className={`h-11 sm:h-10 w-full appearance-none rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-10 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#002b80] focus:ring-2 focus:ring-[#002b80]/15 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#314264] dark:bg-[#0a1223] dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20 [&::-webkit-search-cancel-button]:hidden ${className}`}
      />
      {value && !disabled && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Xóa tìm kiếm"
          title="Xóa tìm kiếm"
          className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-cyan-500 dark:hover:bg-slate-700 dark:hover:text-white"
        >
          <X size={15} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
