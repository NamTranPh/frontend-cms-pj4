import React, { useRef, useState } from "react";
import { Camera, Trash2, Upload, X } from "lucide-react";
import { useToast } from "../../../components/feedback";
import { Avatar } from "../../../components/ui/Avatar";
import { ImageCropModal } from "../../../components/ui/ImageCropModal";

export interface AvatarEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarUrl?: string | null;
  onSaveAvatar: (file: File) => Promise<void>;
  onDeleteAvatar: () => Promise<void>;
}

export const AvatarEditModal: React.FC<AvatarEditModalProps> = ({
  isOpen,
  onClose,
  currentAvatarUrl,
  onSaveAvatar,
  onDeleteAvatar,
}) => {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const close = () => {
    if (busy) return;
    setSelectedFile(null);
    setConfirmDelete(false);
    onClose();
  };

  const chooseFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.warning("Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.warning("Ảnh đại diện tối đa 5 MB.");
      return;
    }
    setConfirmDelete(false);
    setSelectedFile(file);
  };

  const saveCroppedAvatar = async (file: File) => {
    setBusy(true);
    try {
      await onSaveAvatar(file);
      setSelectedFile(null);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const deleteAvatar = async () => {
    setBusy(true);
    try {
      await onDeleteAvatar();
      setConfirmDelete(false);
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể xóa ảnh đại diện.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {isOpen && !selectedFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Chỉnh ảnh đại diện"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#131c2e] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                <Camera size={20} /> Ảnh đại diện hiện tại
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label="Đóng"
                className="grid min-h-11 min-w-11 place-items-center rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center gap-4 text-center">
              <Avatar
                src={currentAvatarUrl}
                alt="Ảnh đại diện hiện tại"
                size="2xl"
                shape="circle"
                className="h-28 w-28 border-2 border-cyan-400 text-3xl"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={chooseFile}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-400"
              >
                <Upload size={17} /> Chọn ảnh mới
              </button>

              {currentAvatarUrl && !confirmDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 size={16} /> Gỡ ảnh đại diện
                </button>
              )}
              {confirmDelete && (
                <div className="w-full rounded-xl border border-rose-400/40 bg-rose-500/10 p-4">
                  <p className="text-sm text-slate-700 dark:text-slate-200">
                    Xóa ảnh đại diện hiện tại?
                  </p>
                  <div className="mt-3 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-11 rounded-xl px-4 text-sm text-slate-600 dark:text-slate-300"
                    >
                      Giữ ảnh
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteAvatar()}
                      disabled={busy}
                      className="min-h-11 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {busy ? "Đang xóa..." : "Xóa ảnh"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <ImageCropModal
        isOpen={isOpen && Boolean(selectedFile)}
        imageFile={selectedFile}
        onClose={() => setSelectedFile(null)}
        onCropComplete={saveCroppedAvatar}
        isSubmitting={busy}
        shape="circle"
        aspectRatio={1}
        aspectRatioLabel="1:1"
        outputWidth={512}
        outputHeight={512}
        title="Cắt và chỉnh ảnh đại diện"
        description="Di chuyển, thu phóng, xoay hoặc lật ảnh trước khi lưu."
      />
    </>
  );
};
