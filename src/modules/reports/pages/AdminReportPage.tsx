import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { SearchInput } from "../../../components/ui/SearchInput";
import { Select } from "../../../components/ui/Select";
import {
  CreatedAtSort,
  type CreatedAtSortValue,
} from "../../../components/ui/Sort";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import { Button } from "../../../components/ui/Button";
import { RefreshButton } from "../../../components/ui/RefreshButton";
import { Pagination } from "../../../components/ui/Pagination";
import { useToast } from "../../../components/feedback";
import { getFriendlyErrorMessage } from "../../../api/errorMessages";
import { adminReportService } from "../services/adminReportService";
import { ReportTable } from "../components/ReportTable";
import { ReportDetailDrawer } from "../components/ReportDetailDrawer";
import type {
  AdminReport,
  ReportStatus,
  ReportTargetType,
} from "../types/report.types";

const statuses: ReportStatus[] = [
  "PENDING",
  "REVIEWING",
  "RESOLVED",
  "REJECTED",
];
const targets: ReportTargetType[] = ["MOVIE", "COMMENT", "USER"];

export function AdminReportPage() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = [10, 20, 50].includes(Number(params.get("limit")))
    ? Number(params.get("limit"))
    : 10;
  const status = statuses.find((item) => item === params.get("status"));
  const targetType = targets.find((item) => item === params.get("targetType"));
  const search = params.get("search") || "";
  const sort = (params.get("sortDir") || "") as CreatedAtSortValue;
  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebouncedValue(searchInput);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<AdminReport | null>(null);
  const [detailError, setDetailError] = useState("");
  const detailId = params.get("reportId");
  useEffect(() => {
    if (!detailId) return;
    let cancelled = false;
    setDetailError("");
    void adminReportService
      .getReport(detailId)
      .then((report) => {
        if (!cancelled) setSelected(report);
      })
      .catch((cause) => {
        if (!cancelled)
          setDetailError(
            getFriendlyErrorMessage(cause, "Không thể mở báo cáo."),
          );
      });
    return () => {
      cancelled = true;
    };
  }, [detailId, toast]);
  const [busy, setBusy] = useState(false);
  const sequence = useRef(0);
  const invalidate = useCallback(() => {
    sequence.current++;
  }, []);

  const load = useCallback(async () => {
    const current = ++sequence.current;
    setLoading(true);
    setError("");
    try {
      const result = await adminReportService.list({
        page,
        limit,
        status,
        targetType,
        search: search || undefined,
        sortBy: sort ? "createdAt" : undefined,
        sortDir: sort || undefined,
      });
      if (current !== sequence.current) return;
      setReports(result.items || []);
      setTotalItems(result.totalItems || 0);
      setTotalPages(Math.max(1, result.totalPages || 1));
      if (page > 1 && !(result.items || []).length) {
        setParams((previous) => {
          const next = new URLSearchParams(previous);
          next.set("page", String(page - 1));
          return next;
        });
      }
    } catch (cause) {
      if (current !== sequence.current) return;
      setReports([]);
      setError(getFriendlyErrorMessage(cause, "Không thể tải báo cáo."));
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, [page, limit, status, targetType, search, sort, setParams]);

  useEffect(() => {
    if (debouncedSearch !== searchInput || debouncedSearch === search) return;
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (debouncedSearch.trim()) next.set("search", debouncedSearch.trim());
        else next.delete("search");
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  }, [debouncedSearch, searchInput, search, setParams]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) void load();
    });
    return () => {
      cancelled = true;
      invalidate();
    };
  }, [load, invalidate]);

  const setFilter = (key: "status" | "targetType", value: string) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete("page");
      return next;
    });
  const setPage = (value: number) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value <= 1) next.delete("page");
      else next.set("page", String(value));
      return next;
    });
  const setLimit = (value: number) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("limit", String(value));
      next.delete("page");
      return next;
    });
  const resolve = async (
    report: AdminReport,
    nextStatus: "REVIEWING" | "RESOLVED" | "REJECTED",
    note: string,
  ) => {
    setBusy(true);
    try {
      await adminReportService.resolve(report.id, nextStatus, note);
      toast.success("Đã cập nhật trạng thái báo cáo.");
      setSelected(null);
      if (detailId)
        setParams((previous) => {
          const next = new URLSearchParams(previous);
          next.delete("reportId");
          return next;
        });
      await load();
    } catch (cause) {
      toast.error(getFriendlyErrorMessage(cause, "Xử lý báo cáo thất bại."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-slate-900 dark:text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Quản Lý Báo Cáo Vi Phạm
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Xem xét báo cáo về phim, bình luận và người dùng.
          </p>
        </div>
        <RefreshButton loading={loading} onClick={() => void load()} />
      </header>
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--cms-border)] bg-[var(--cms-surface)] p-4">
        <div className="min-w-0 flex-1">
          <SearchInput
            value={searchInput}
            onChange={setSearchInput}
            aria-label="Tìm báo cáo vi phạm"
            placeholder="Tìm nội dung báo cáo..."
          />
        </div>
        <CreatedAtSort
          value={sort}
          onChange={(value) =>
            setParams((previous) => {
              const next = new URLSearchParams(previous);
              if (value) next.set("sortDir", value);
              else next.delete("sortDir");
              next.delete("page");
              return next;
            })
          }
        />
        <div className="w-full sm:w-48">
          <Select
            aria-label="Lọc trạng thái báo cáo"
            value={status || ""}
            onChange={(event) => setFilter("status", event.target.value)}
            options={[
              { value: "", label: "Tất cả trạng thái" },
              { value: "PENDING", label: "Đang chờ" },
              { value: "REVIEWING", label: "Đang xem xét" },
              { value: "RESOLVED", label: "Đã giải quyết" },
              { value: "REJECTED", label: "Đã từ chối" },
            ]}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            aria-label="Lọc loại đối tượng báo cáo"
            value={targetType || ""}
            onChange={(event) => setFilter("targetType", event.target.value)}
            options={[
              { value: "", label: "Tất cả đối tượng" },
              { value: "MOVIE", label: "Phim" },
              { value: "COMMENT", label: "Bình luận" },
              { value: "USER", label: "Người dùng" },
            ]}
          />
        </div>
        {(searchInput || status || targetType || sort) && (
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={() => {
              setSearchInput("");
              setParams(new URLSearchParams());
            }}
          >
            <RotateCcw size={15} /> Đặt lại
          </Button>
        )}
      </div>
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-pink-500/35 bg-pink-500/10 p-3 text-sm text-pink-700 dark:text-pink-300"
        >
          <span>{error}</span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void load()}
          >
            Thử lại
          </Button>
        </div>
      )}
      {!error && (
        <>
          <ReportTable
            reports={reports}
            loading={loading}
            onOpen={(report) => {
              setSelected(report);
              setParams((previous) => {
                const next = new URLSearchParams(previous);
                next.set("reportId", report.id);
                return next;
              });
            }}
          />
          {!loading && totalItems > 0 && (
            <Pagination
              page={page}
              limit={limit}
              totalItems={totalItems}
              totalPages={totalPages}
              onPageChange={setPage}
              onLimitChange={setLimit}
              className="text-slate-600 dark:text-slate-300 [&_strong]:text-slate-900 dark:[&_strong]:text-white"
            />
          )}
        </>
      )}
      {detailError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300"
        >
          {detailError}{" "}
          <button
            type="button"
            className="ml-2 underline"
            onClick={() =>
              setParams((previous) => {
                const next = new URLSearchParams(previous);
                next.delete("reportId");
                return next;
              })
            }
          >
            Về danh sách
          </button>
        </div>
      )}
      <ReportDetailDrawer
        report={selected}
        onClose={() => {
          if (!busy) {
            setSelected(null);
            if (detailId)
              setParams((previous) => {
                const next = new URLSearchParams(previous);
                next.delete("reportId");
                return next;
              });
          }
        }}
        onResolve={resolve}
        busy={busy}
      />
    </div>
  );
}
