import { Button } from "../../../components/ui/Button";
import type { MovieType } from "../types/movie.types";

export type MovieSaveIntent = "draft" | "publish";

export function MovieWorkspaceActions({
  isEdit,
  movieType,
  busy,
  onCancel,
}: {
  isEdit: boolean;
  movieType: MovieType;
  busy: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
      <Button
        type="button"
        variant="secondary"
        onClick={onCancel}
        disabled={busy}
      >
        Hủy bỏ
      </Button>
      <Button
        type="submit"
        variant="secondary"
        disabled={busy}
        data-intent="draft"
      >
        {isEdit ? "Lưu thay đổi" : "Lưu nháp"}
      </Button>
      <Button
        type="submit"
        variant="primary"
        disabled={busy}
        data-intent="publish"
      >
        {movieType === "SERIES"
          ? isEdit
            ? "Lưu và quản lý tập"
            : "Tạo phim và thêm tập"
          : "Lưu, tải video và phát hành"}
      </Button>
    </div>
  );
}
