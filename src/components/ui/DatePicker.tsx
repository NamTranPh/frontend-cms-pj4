import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";
import { vi } from "date-fns/locale";
import { CalendarDays, ChevronDown } from "lucide-react";
import "react-day-picker/style.css";
import "./date-range-picker.css";
import { formatDateDdMmYyyy, parseIsoDate, toIsoDate } from "../../utils/dateFormat";

type DatePickerProps = {
  name?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  error?: string;
};

export function DatePicker({
  name,
  value,
  onChange,
  disabled = false,
  placeholder = "dd/mm/yyyy",
  ariaLabel = "Chọn ngày",
  error,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parseIsoDate(value);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          name={name}
          aria-label={ariaLabel}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={disabled}
          className={`mt-1 inline-flex h-10 w-full items-center gap-2 rounded-lg border bg-white px-3 text-left text-sm text-slate-800 transition-colors hover:border-cyan-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#111b30] dark:text-slate-100 ${error ? "border-rose-500 dark:border-rose-500" : "border-slate-300 dark:border-[#314264]"}`}
        >
          <CalendarDays size={15} className="shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span className={`flex-1 tabular-nums ${value ? "" : "text-slate-400"}`}>
            {value ? formatDateDdMmYyyy(value) : placeholder}
          </span>
          <ChevronDown size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="dashboard-date-popover z-[100] rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <DayPicker
            mode="single"
            selected={selected}
            onSelect={(date) => {
              onChange(toIsoDate(date));
              if (date) setOpen(false);
            }}
            captionLayout="dropdown"
            startMonth={new Date(1900, 0)}
            endMonth={new Date(2100, 11)}
            locale={vi}
            weekStartsOn={1}
            showOutsideDays
          />
        </Popover.Content>
      </Popover.Portal>
      {error && <p className="mt-1 text-xs text-rose-500" role="alert">{error}</p>}
    </Popover.Root>
  );
}
