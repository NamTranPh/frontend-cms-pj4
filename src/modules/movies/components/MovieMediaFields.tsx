import { useRef } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { Tooltip } from "../../../components/ui/Tooltip";

type MediaField = {
  label: string;
  hint: string;
  url: string;
  onSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  uploading: boolean;
  disabled: boolean;
  aspect: "poster" | "backdrop";
};

function MediaFieldCard({
  label,
  hint,
  url,
  onSelect,
  onRemove,
  uploading,
  disabled,
  aspect,
}: MediaField) {
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label} {url.startsWith("blob:") && <span className="ml-2 font-medium text-cyan-700 dark:text-cyan-300">Chưa lưu</span>}
      </p>
      <div
        className={`relative mx-auto flex w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 text-center transition-colors hover:border-cyan-500 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-cyan-400 ${aspect === "poster" ? "max-w-48 aspect-[2/3]" : "aspect-video"}`}
      >
        {url ? (
          <>
            <img src={url} alt={label} className="h-full w-full object-cover" />
            <div className="absolute right-2 top-2 flex gap-2">
              {/* <Tooltip content={`Đổi ${label}`}> */}
              <Tooltip content="Đổi ảnh">
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={disabled || uploading}
                  aria-label={`Đổi ${label}`}
                  className="rounded-lg bg-slate-950/75 p-2.5 text-white hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Upload size={16} />
                </button>
              </Tooltip>
              <Tooltip content="Xóa ảnh">
                <button
                  type="button"
                  onClick={onRemove}
                  disabled={disabled || uploading}
                  aria-label={`Xóa ${label}`}
                  className="rounded-lg bg-slate-950/75 p-2.5 text-white hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X size={16} />
                </button>
              </Tooltip>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={disabled || uploading}
            className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-slate-600 dark:text-slate-300"
          >
            {uploading ? (
              <Loader2 size={24} className="animate-spin text-cyan-500" />
            ) : (
              <Upload size={24} className="text-cyan-500" />
            )}
            <span className="text-xs font-semibold">
              {uploading ? "Đang tải ảnh..." : "Chọn ảnh"}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {hint}
            </span>
          </button>
        )}
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          onChange={onSelect}
          disabled={disabled || uploading}
          className="hidden"
        />
      </div>
    </div>
  );
}

export function MovieMediaFields({
  poster,
  backdrop,
}: {
  poster: MediaField;
  backdrop: MediaField;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-[minmax(190px,1fr)_minmax(0,2fr)] sm:items-start">
      <MediaFieldCard {...poster} />
      <MediaFieldCard {...backdrop} />
    </div>
  );
}
