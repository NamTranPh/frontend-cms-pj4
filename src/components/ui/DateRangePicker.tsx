import { useEffect, useState } from 'react';
import { addMonths, format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { CalendarDays, ChevronDown } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import { DayPicker, type DateRange as CalendarRange } from 'react-day-picker';
import 'react-day-picker/style.css';
import './date-range-picker.css';

const toDate = (value?: string) => value ? new Date(`${value}T12:00:00`) : undefined;
const toIsoDate = (value?: Date) => value ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}` : undefined;
type DashboardDateRange = { fromDate?: string; toDate?: string };

export type DateRangePickerProps = {
  value: DashboardDateRange;
  onChange: (range: DashboardDateRange) => void;
  onClear?: () => void;
  hint?: string;
  confirmLabel?: string;
  clearLabel?: string;
  triggerLabel?: string;
  disabled?: (date: Date) => boolean;
};

export function DateRangePicker({
  value,
  onChange,
  onClear,
  hint = 'Chọn ngày bắt đầu và ngày kết thúc.',
  confirmLabel = 'Xác nhận',
  clearLabel = 'Xóa',
  triggerLabel = 'Chọn khoảng ngày',
  disabled,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<CalendarRange | undefined>({ from: toDate(value.fromDate), to: toDate(value.toDate) });
  const [draft, setDraft] = useState<CalendarRange | undefined>({ from: toDate(value.fromDate), to: toDate(value.toDate) });
  const [startMonth, setStartMonth] = useState<Date>(toDate(value.fromDate) || new Date());
  const [endMonth, setEndMonth] = useState<Date>(toDate(value.toDate) || addMonths(toDate(value.fromDate) || new Date(), 1));

  useEffect(() => {
    const next = { from: toDate(value.fromDate), to: toDate(value.toDate) };
    setRange(next);
    if (!open) setDraft(next);
  }, [value.fromDate, value.toDate]);

  const selectRange = (next?: CalendarRange) => {
    setDraft(next);
    if (next?.from && !next.to) setStartMonth(next.from);
    if (next?.to) setEndMonth(next.to);
  };

  const confirm = () => {
    if (!draft?.from || !draft.to) return;
    const next = { fromDate: toIsoDate(draft.from), toDate: toIsoDate(draft.to) };
    setRange(draft);
    onChange(next);
    setOpen(false);
  };

  const clear = () => {
    setRange(undefined);
    setDraft(undefined);
    onChange({});
    onClear?.();
    setOpen(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraft(range);
      const first = range?.from || new Date();
      setStartMonth(first);
      setEndMonth(range?.to || addMonths(first, 1));
    }
    setOpen(nextOpen);
  };

  const label = range?.from
    ? range.to
      ? `${format(range.from, 'dd/MM/yyyy')} - ${format(range.to, 'dd/MM/yyyy')}`
      : `${format(range.from, 'dd/MM/yyyy')} - Chọn ngày kết thúc`
    : triggerLabel;

  return <Popover.Root open={open} onOpenChange={handleOpenChange}>
    <Popover.Trigger asChild>
      <button type="button" aria-label="Chọn khoảng ngày" aria-expanded={open} className="group inline-flex h-10 min-w-60 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:border-blue-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-600 dark:hover:bg-slate-800">
        <CalendarDays size={15} className="shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
        <span className="flex-1 whitespace-nowrap text-left tabular-nums">{label}</span>
        <ChevronDown size={14} className="shrink-0 text-slate-400 transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
      </button>
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content align="end" sideOffset={8} collisionPadding={12} onOpenAutoFocus={(event) => event.preventDefault()} className="dashboard-date-popover z-[100] max-w-[calc(100vw-1.5rem)] rounded-xl border border-slate-200 bg-white p-3 shadow-[0_12px_36px_rgba(15,23,42,0.16)] dark:border-slate-700 dark:bg-slate-900 dark:shadow-[0_12px_36px_rgba(0,0,0,0.38)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <DayPicker mode="range" selected={draft} onSelect={selectRange} month={startMonth} onMonthChange={setStartMonth} captionLayout="dropdown" hideNavigation startMonth={new Date(2000, 0)} endMonth={new Date(2100, 11)} locale={vi} weekStartsOn={1} showOutsideDays disabled={disabled} />
          <DayPicker mode="range" selected={draft} onSelect={selectRange} month={endMonth} onMonthChange={setEndMonth} captionLayout="dropdown" hideNavigation startMonth={new Date(2000, 0)} endMonth={new Date(2100, 11)} locale={vi} weekStartsOn={1} showOutsideDays disabled={disabled} />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
          <p className="min-w-0 flex-1 text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={clear} className="rounded-md px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">{clearLabel}</button>
            <button type="button" onClick={confirm} disabled={!draft?.from || !draft.to || disabled?.(draft.to)} className="rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-blue-500 dark:hover:bg-blue-400">{confirmLabel}</button>
          </div>
        </div>
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>;
}

export const DashboardDateRangePicker = DateRangePicker;
