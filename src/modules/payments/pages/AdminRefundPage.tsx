import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, RotateCcw, UserRound, XCircle } from "lucide-react";
import { adminPaymentService } from "../services/adminPaymentService";
import type {
  PaymentRefund,
  AdminRefundStatistics,
  ProcessRefundRequest,
  RefundStatus,
} from "../types/payment.types";
import { RefundTable, ProcessRefundModal } from "../components";
import { Button } from "../../../components/ui/Button";
import { RefreshButton } from "../../../components/ui/RefreshButton";
import { SearchInput } from "../../../components/ui/SearchInput";
import { DateRangePicker } from "../../../components/ui/DateRangePicker";
import {
  CreatedAtSort,
  type CreatedAtSortValue,
} from "../../../components/ui/Sort";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import { Select } from "../../../components/ui/Select";
import { Pagination } from "../../../components/ui/Pagination";
import { ConfirmDialog } from "../../../components/feedback/ConfirmDialog";
import { useToast } from "../../../components/feedback/useToast";
import { getFriendlyErrorMessage } from "../../../api/errorMessages";
import { Drawer } from "../../../components/ui/Drawer";
import { formatCurrency, formatDate } from "../../../utils/formatters";
import { RefundStatisticsCards } from "../components/RefundStatisticsCards";

type PageResult = {
  items: PaymentRefund[];
  totalItems: number;
  totalPages: number;
};
export const AdminRefundPage = () => {
  const toast = useToast();
  const [urlParams, setUrlParams] = useSearchParams();
  const detailId = urlParams.get("refundId");
  const [refunds, setRefunds] = useState<PaymentRefund[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [statistics, setStatistics] = useState<AdminRefundStatistics | null>(
    null,
  );
  const [isStatisticsLoading, setIsStatisticsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [sort, setSort] = useState<CreatedAtSortValue>("");
  const [status, setStatus] = useState<RefundStatus | "ALL">("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const requestId = useRef(0);
  const statisticsRequestId = useRef(0);
  const [selected, setSelected] = useState<PaymentRefund | null>(null);
  const [detailError, setDetailError] = useState("");
  useEffect(() => {
    if (!detailId) return;
    let cancelled = false;
    setDetailError("");
    void adminPaymentService.getRefund(detailId).then(refund => {
      if (!cancelled) setSelected(refund);
    }).catch(cause => {
      if (!cancelled) setDetailError(getFriendlyErrorMessage(cause, "Không thể mở yêu cầu hoàn tiền."));
    });
    return () => { cancelled = true; };
  }, [detailId, toast]);
  const [refundToProcess, setRefundToProcess] = useState<PaymentRefund | null>(
    null,
  );
  const [refundToReject, setRefundToReject] = useState<PaymentRefund | null>(
    null,
  );
  const [rejectTemplate, setRejectTemplate] = useState("");
  const [rejectDetail, setRejectDetail] = useState("");
  const rejectNote = [rejectTemplate, rejectDetail.trim()].filter(Boolean).join("\n\nThông tin bổ sung: ");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const loadRefunds = useCallback(async () => {
    const current = ++requestId.current;
    setIsLoading(true);
    try {
      const result: PageResult = await adminPaymentService.getRefunds({
        page,
        limit,
        search: debouncedSearch.trim() || undefined,
        sortBy: sort ? "createdAt" : undefined,
        sortDir: sort || undefined,
        status,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
      });
      if (current !== requestId.current) return;
      setRefunds(result.items ?? []);
      setTotalItems(result.totalItems ?? 0);
      setTotalPages(result.totalPages || 1);
    } catch (error) {
      if (current === requestId.current)
        toast.error(
          getFriendlyErrorMessage(error, "Không thể tải yêu cầu hoàn tiền."),
        );
    } finally {
      if (current === requestId.current) setIsLoading(false);
    }
  }, [page, limit, debouncedSearch, status, fromDate, toDate, sort, toast]);
  const loadStatistics = useCallback(async () => {
    const current = ++statisticsRequestId.current;
    setIsStatisticsLoading(true);
    try {
      const result = await adminPaymentService.getRefundStatistics(
        fromDate || undefined,
        toDate || undefined,
      );
      if (current === statisticsRequestId.current) setStatistics(result);
    } catch (error) {
      if (current === statisticsRequestId.current) {
        setStatistics(null);
        toast.error(
          getFriendlyErrorMessage(error, "Không thể tải thống kê hoàn tiền."),
        );
      }
    } finally {
      if (current === statisticsRequestId.current)
        setIsStatisticsLoading(false);
    }
  }, [fromDate, toDate, toast]);
  useEffect(() => {
    void loadRefunds();
    return () => {
      requestId.current++;
    };
  }, [loadRefunds]);
  useEffect(() => {
    void loadStatistics();
  }, [loadStatistics]);

  const refresh = async () => {
    await Promise.all([loadRefunds(), loadStatistics()]);
  };
  const process = async (id: string, body: ProcessRefundRequest) => {
    setIsProcessing(true);
    try {
      await adminPaymentService.processRefund(id, body);
      toast.success("Đã ghi nhận chuyển khoản hoàn tiền.");
      setRefundToProcess(null);
      await Promise.all([loadRefunds(), loadStatistics()]);
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(error, "Không thể xử lý hoàn tiền."),
      );
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };
  const reject = async () => {
    if (!refundToReject || !rejectTemplate) return;
    setIsRejecting(true);
    try {
      await adminPaymentService.rejectRefund(
        refundToReject.id,
        rejectNote.trim(),
      );
      toast.success("Đã từ chối yêu cầu hoàn tiền.");
      setRefundToReject(null);
      setRejectTemplate("");
      setRejectDetail("");
      await Promise.all([loadRefunds(), loadStatistics()]);
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(error, "Không thể từ chối yêu cầu."),
      );
    } finally {
      setIsRejecting(false);
    }
  };
  const reset = () => {
    setSearch("");
    setSort("");
    setStatus("ALL");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
            Yêu Cầu Hoàn Tiền
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Theo dõi yêu cầu do khách hàng gửi, xác nhận đã chuyển tiền hoặc từ
            chối.
          </p>
        </div>
        <RefreshButton
          onClick={() => void refresh()}
          aria-label="Làm mới yêu cầu hoàn tiền"
        />
      </header>
      <RefundStatisticsCards
        statistics={statistics}
        loading={isStatisticsLoading}
      />
      <div className="flex flex-col gap-3 rounded-xl border border-[var(--cms-border)] bg-[var(--cms-surface)] p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="min-w-0 flex-1">
          <SearchInput
            placeholder="Tìm mã phiếu, mã đơn hoặc tên khách hàng"
            aria-label="Tìm yêu cầu hoàn tiền"
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
          />
        </div>
        <CreatedAtSort
          value={sort}
          onChange={(value) => {
            setSort(value);
            setPage(1);
          }}
        />
        <div className="w-full sm:w-48">
          <Select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as RefundStatus | "ALL");
              setPage(1);
            }}
            options={[
              { value: "ALL", label: "Tất cả trạng thái" },
              { value: "REQUESTED", label: "Chờ xử lý" },
              { value: "COMPLETED", label: "Đã hoàn tất" },
              { value: "REJECTED", label: "Đã từ chối" },
            ]}
          />
        </div>
        <DateRangePicker
          value={{ fromDate, toDate }}
          onChange={(range) => {
            setFromDate(range.fromDate || "");
            setToDate(range.toDate || "");
            setPage(1);
          }}
        />
        {(search || status !== "ALL" || fromDate || toDate || sort) && (
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcw size={15} />
            Đặt lại
          </Button>
        )}
      </div>
      <div className="space-y-4">
        <RefundTable
          refunds={refunds}
          loading={isLoading}
          onView={refund => { setSelected(refund); setUrlParams(previous => { const next = new URLSearchParams(previous); next.set("refundId", refund.id); return next; }); }}
          onProcess={setRefundToProcess}
          onReject={(refund) => {
            setRefundToReject(refund);
            setRejectTemplate("");
            setRejectDetail("");
          }}
        />
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
        />
      </div>
      <ProcessRefundModal
        isOpen={Boolean(refundToProcess)}
        onClose={() => setRefundToProcess(null)}
        refund={refundToProcess}
        onSubmit={process}
        isLoading={isProcessing}
      />
      <ConfirmDialog
        isOpen={Boolean(refundToReject)}
        onClose={() => setRefundToReject(null)}
        onConfirm={reject}
        title="Từ chối yêu cầu hoàn tiền"
        confirmText="Từ chối yêu cầu"
        cancelText="Quay lại"
        variant="danger"
        isLoading={isRejecting}
        description={
          <div className="space-y-3">
            <p>
              Yêu cầu <strong>#{refundToReject?.id.slice(0, 8)}</strong> sẽ
              chuyển sang trạng thái bị từ chối.
            </p>
            <label className="block text-sm font-medium">Lý do từ chối
              <select value={rejectTemplate} onChange={(event) => setRejectTemplate(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                <option value="">Chọn lý do</option>
                {[
                  "Yêu cầu không đáp ứng điều kiện hoàn tiền.",
                  "Thông tin tài khoản ngân hàng chưa hợp lệ hoặc chưa thể xác minh.",
                  "Giao dịch thanh toán chưa đủ điều kiện để hoàn tiền.",
                ].map(value => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">Thông tin bổ sung (không bắt buộc)
              <textarea rows={3} maxLength={1600} value={rejectDetail} onChange={(event) => setRejectDetail(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            </label>
            {rejectNote && <p className="whitespace-pre-wrap rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-900">{rejectNote}</p>}
          </div>
        }
      />
      {detailError && <div role="alert" className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">{detailError} <button type="button" className="ml-2 underline" onClick={() => setUrlParams(previous => { const next = new URLSearchParams(previous); next.delete("refundId"); return next; })}>Về danh sách</button></div>}
      <RefundDetailDrawer
        refund={selected}
        onClose={() => { setSelected(null); if (detailId) setUrlParams(previous => { const next = new URLSearchParams(previous); next.delete("refundId"); return next; }); }}
        onProcess={(refund) => {
          setSelected(null);
          if (detailId) setUrlParams(previous => { const next = new URLSearchParams(previous); next.delete("refundId"); return next; });
          setRefundToProcess(refund);
        }}
        onReject={(refund) => {
          setSelected(null);
          if (detailId) setUrlParams(previous => { const next = new URLSearchParams(previous); next.delete("refundId"); return next; });
          setRefundToReject(refund);
          setRejectTemplate("");
          setRejectDetail("");
        }}
      />
    </div>
  );
};

function RefundDetailDrawer({
  refund,
  onClose,
  onProcess,
  onReject,
}: {
  refund: PaymentRefund | null;
  onClose: () => void;
  onProcess: (refund: PaymentRefund) => void;
  onReject: (refund: PaymentRefund) => void;
}) {
  const active = refund?.status === "REQUESTED";
  return (
    <Drawer
      isOpen={Boolean(refund)}
      onClose={onClose}
      title="Chi tiết yêu cầu hoàn tiền"
      description={refund ? `Phiếu #${refund.id}` : undefined}
      width="lg"
      footer={
        refund && active ? (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => onReject(refund)}>
              <XCircle size={15} />
              Từ chối
            </Button>
            <Button variant="primary" onClick={() => onProcess(refund)}>
              <CheckCircle2 size={15} />
              Đã chuyển tiền
            </Button>
          </div>
        ) : undefined
      }
    >
      {refund && (
        <div className="space-y-5">
          <div className="rounded-xl border border-rose-300/50 bg-rose-50/70 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
            <p className="text-xs font-medium text-rose-800 dark:text-rose-200">
              Số tiền hoàn toàn phần
            </p>
            <strong className="mt-1 block text-2xl font-bold tabular-nums text-rose-700 dark:text-rose-300">
              {formatCurrency(refund.amount)}
            </strong>
            <p className="mt-1 break-all text-xs text-slate-600 dark:text-slate-300">
              Gói: {refund.planName || "—"} · Đơn: {refund.paymentOrderId}
            </p>
          </div>
          <section className="rounded-xl border border-cyan-300/50 bg-cyan-50/50 p-4 dark:border-cyan-900/50 dark:bg-cyan-950/15">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Tài khoản nhận tiền
            </h2>
            <Detail label="Ngân hàng" value={refund.bankName} />
            <Detail label="Tên chủ tài khoản" value={refund.accountName} />
            <Detail label="Số tài khoản" value={refund.accountNumber} mono />
          </section>
          <div className="space-y-2 text-sm">
            <Detail label="Trạng thái" value={refund.status} />
            <div className="flex items-center gap-3 border-b border-[var(--cms-border)] py-2">
              <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200">
                <UserRound className="absolute" size={18} />
                {refund.userAvatarUrl && (
                  <img
                    src={refund.userAvatarUrl}
                    alt=""
                    className="relative z-10 size-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                )}
              </span>
              <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {refund.userName || "Người dùng"}
              </span>
            </div>
            <Detail
              label="Yêu cầu lúc"
              value={
                refund.requestedAt
                  ? formatDate(refund.requestedAt)
                  : formatDate(refund.createdAt)
              }
            />
            <div className="border-t border-[var(--cms-border)] pt-3">
              <p className="text-xs text-slate-500">Lý do người dùng</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-slate-800 dark:text-slate-200">
                {refund.reason || "—"}
              </p>
            </div>
            {refund.adminNote && (
              <div>
                <p className="text-xs text-slate-500">Ghi chú xử lý</p>
                <p className="mt-1 whitespace-pre-wrap break-words">
                  {refund.adminNote}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
function Detail({
  label,
  value,
  mono = false,
}: {
  label: string;
  value?: string;
  mono?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 border-b border-[var(--cms-border)] py-2 last:border-b-0 sm:flex-row sm:justify-between">
      <span className="shrink-0 text-xs text-slate-500">{label}</span>
      <span
        className={`break-all text-sm text-slate-900 dark:text-slate-100 ${mono ? "font-mono" : ""}`}
      >
        {value || "Chưa có thông tin"}
      </span>
    </div>
  );
}
