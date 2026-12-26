import React, { useState, useEffect } from 'react';
import { Video, Image as ImageIcon, Loader2, UploadCloud, Film, X } from 'lucide-react';
import { Drawer } from '../../../components/ui/Drawer/Drawer';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { ImageCropModal } from '../../../components/ui/ImageCropModal';
import { useToast } from '../../../components/feedback';
import { adminEpisodeService } from '../services/adminEpisodeService';
import { UploadProgressBar } from '../../upload/components/UploadProgressBar';
import type { ChunkedUploadProgress } from '../../upload/hooks/useChunkedUpload';
import type { Episode, CreateEpisodeRequest, UpdateEpisodeRequest } from '../types/episode.types';

export interface EpisodeFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    data: CreateEpisodeRequest | UpdateEpisodeRequest,
    videoFile?: File | null
  ) => Promise<void>;
  movieId: string;
  initialData?: Episode | null;
  suggestedEpisodeNumber?: number;
  isLoading?: boolean;
  uploadState?: ChunkedUploadProgress | null;
  onCancelUpload?: () => void;
}

export const EpisodeFormDrawer: React.FC<EpisodeFormDrawerProps> = ({
  isOpen,
  onClose,
  onSubmit,
  movieId,
  initialData,
  suggestedEpisodeNumber = 1,
  isLoading = false,
  uploadState,
  onCancelUpload,
}) => {
  const isEdit = Boolean(initialData);
  const toast = useToast();

  const [episodeNumber, setEpisodeNumber] = useState<number | string>(suggestedEpisodeNumber);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState<number | string>(45);
  const [airDate, setAirDate] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [isUploadingThumb, setIsUploadingThumb] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [isCropOpen, setIsCropOpen] = useState(false);

  const [errors, setErrors] = useState<{
    episodeNumber?: string;
    title?: string;
    duration?: string;
  }>({});

  useEffect(() => {
    if (initialData) {
      setEpisodeNumber(initialData.episodeNumber);
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setDuration(initialData.duration || 45);
      setAirDate(initialData.airDate ? initialData.airDate.slice(0, 10) : '');
      setThumbnailUrl(initialData.thumbnailUrl || '');
    } else {
      setEpisodeNumber(suggestedEpisodeNumber);
      setTitle(`Tập ${suggestedEpisodeNumber}`);
      setDescription('');
      setDuration(45);
      setAirDate(new Date().toISOString().slice(0, 10));
      setThumbnailUrl('');
    }
    setSelectedVideoFile(null);
    setErrors({});
  }, [initialData, suggestedEpisodeNumber, isOpen]);

  // Chọn ảnh Thumbnail tập phim (Tỷ lệ 16:9) để mở Modal cắt ảnh
  const handleThumbnailSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.warning('Vui lòng chọn tệp hình ảnh (.jpg, .png, .webp...)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.warning('Kích thước ảnh tối đa là 10MB');
      return;
    }

    setCropFile(file);
    setIsCropOpen(true);
    e.target.value = '';
  };

  // Upload Thumbnail tập phim sau khi đã cắt chuẩn 16:9
  const handleCropComplete = async (croppedFile: File) => {
    if (!movieId) return;
    setIsUploadingThumb(true);
    try {
      const res = await adminEpisodeService.uploadThumbnail(movieId, croppedFile);
      const url = res.previewUrl || res.objectKey || res.url;
      if (url) {
        setThumbnailUrl(url);
        toast.success('Tải lên ảnh thu nhỏ (Thumbnail) chuẩn 16:9 thành công');
      } else {
        toast.error('Không nhận được URL ảnh từ máy chủ');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Tải lên Thumbnail thất bại';
      toast.error(msg);
    } finally {
      setIsUploadingThumb(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: typeof errors = {};
    const num = Number(episodeNumber);
    if (isNaN(num) || num <= 0) {
      newErrors.episodeNumber = 'Số tập phải là số nguyên dương lớn hơn 0.';
    }
    if (!title.trim()) {
      newErrors.title = 'Tiêu đề tập phim không được để trống.';
    }
    const dur = Number(duration);
    if (isNaN(dur) || dur <= 0) {
      newErrors.duration = 'Thời lượng tập phim phải lớn hơn 0 phút.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    const payload: CreateEpisodeRequest | UpdateEpisodeRequest = {
      episodeNumber: num,
      title: title.trim(),
      description: description.trim() || undefined,
      duration: dur,
      airDate: airDate || undefined,
      thumbnailUrl: thumbnailUrl.trim() || undefined,
    };

    await onSubmit(payload, selectedVideoFile);
  };

  const isUploadBusy = Boolean(
    uploadState && (uploadState.isUploading || uploadState.isTranscoding)
  );
  const showUploadPanel = Boolean(
    uploadState &&
      (uploadState.isUploading ||
        uploadState.isTranscoding ||
        uploadState.error ||
        uploadState.progress > 0)
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Chỉnh Sửa Tập ${initialData?.episodeNumber}` : 'Thêm Tập Phim Mới'}
      description="Điền thông tin số tập, tiêu đề, thời lượng, thumbnail và tệp video của tập phim."
      width="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Số tập & Thời lượng */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Số thứ tự tập (Episode Number) *"
            type="number"
            min={1}
            value={episodeNumber}
            onChange={(e) => setEpisodeNumber(e.target.value)}
            error={errors.episodeNumber}
            disabled={isLoading || isUploadBusy}
            required
          />

          <Input
            label="Thời lượng (Phút) *"
            type="number"
            min={1}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            error={errors.duration}
            disabled={isLoading || isUploadBusy}
            required
          />
        </div>

        {/* Tiêu đề tập & Ngày chiếu */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Tiêu đề tập phim *"
            placeholder="Ví dụ: Tập 1: Khởi đầu mới..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            disabled={isLoading || isUploadBusy}
            required
          />

          <Input
            label="Ngày phát sóng (Air Date)"
            type="date"
            value={airDate}
            onChange={(e) => setAirDate(e.target.value)}
            disabled={isLoading || isUploadBusy}
          />
        </div>

        {/* Tóm tắt nội dung tập */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tóm tắt tập phim
          </label>
          <textarea
            rows={3}
            placeholder="Nội dung chính diễn biến trong tập này..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isLoading || isUploadBusy}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131c2e] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
          />
        </div>

        {/* Upload Thumbnail tập phim 16:9 */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Ảnh đại diện tập phim (Thumbnail 16:9)
          </label>

          <div className="flex items-center gap-4">
            <div className="w-36 h-20 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center">
              {thumbnailUrl ? (
                <img src={thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover" />
              ) : (
                <Video size={24} className="text-slate-400" />
              )}
            </div>

            <label className="flex-1 flex flex-col items-center justify-center p-3 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl hover:border-cyan-500/60 cursor-pointer bg-slate-50/50 dark:bg-slate-900/30 text-center transition-all">
              {isUploadingThumb ? (
                <Loader2 size={18} className="animate-spin text-cyan-500" />
              ) : (
                <ImageIcon size={18} className="text-slate-400" />
              )}
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-1">
                {isUploadingThumb ? 'Đang tải lên...' : 'Chọn file ảnh Thumbnail'}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5">Tỷ lệ 16:9 (JPG, PNG, WebP)</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailSelect}
                disabled={isUploadingThumb || isLoading || isUploadBusy}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Chọn tệp video tập phim */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <UploadCloud size={15} className="text-cyan-500" />
              <span>Tệp Video Tập Phim (Tải lên MinIO S3)</span>
            </label>
            {selectedVideoFile && !isUploadBusy && (
              <button
                type="button"
                onClick={() => setSelectedVideoFile(null)}
                className="text-[11px] text-rose-500 hover:underline flex items-center gap-1"
              >
                <X size={12} /> Bỏ chọn
              </button>
            )}
          </div>

          {selectedVideoFile ? (
            <div className="flex items-center justify-between p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs">
              <div className="flex items-center gap-2 truncate pr-2">
                <Film size={16} className="text-cyan-500 shrink-0" />
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {selectedVideoFile.name}
                </span>
                <span className="text-slate-400 font-mono text-[11px] shrink-0">
                  ({(selectedVideoFile.size / (1024 * 1024)).toFixed(1)} MB)
                </span>
              </div>
              <span className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 shrink-0">
                {isUploadBusy ? 'Đang tải lên...' : 'Sẵn sàng tải lên'}
              </span>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center p-4 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg hover:border-cyan-500/60 cursor-pointer bg-white/50 dark:bg-slate-900/20 transition-all text-center">
              <UploadCloud size={22} className="text-slate-400 mb-1" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {isEdit && initialData?.status === 'READY'
                  ? 'Bấm vào đây nếu muốn tải tệp video mới để thay thế'
                  : 'Bấm để chọn tệp Video (.mp4, .mkv, .webm)'}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5">
                Tệp video sẽ tự động được tải lên MinIO S3 ngay sau khi lưu tập phim.
              </span>
              <input
                type="file"
                accept="video/mp4,video/mkv,video/webm,video/quicktime"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setSelectedVideoFile(file);
                }}
                disabled={isLoading || isUploadBusy}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Tiến trình upload video */}
        {showUploadPanel && uploadState && (
          <UploadProgressBar
            uploadState={uploadState}
            onCancel={onCancelUpload}
            showLogs
          />
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isLoading || isUploadingThumb || isUploadBusy}
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading || isUploadBusy}
            disabled={isLoading || isUploadingThumb || isUploadBusy}
          >
            {isEdit ? 'Lưu thay đổi' : 'Thêm tập phim'}
          </Button>
        </div>
      </form>

      <ImageCropModal
        isOpen={isCropOpen}
        onClose={() => {
          setIsCropOpen(false);
          setCropFile(null);
        }}
        imageFile={cropFile}
        shape="rect"
        aspectRatio={16 / 9}
        aspectRatioLabel="16:9 (Video 16:9)"
        title="Căn Chỉnh & Cắt Ảnh Thumbnail Tập Phim"
        description="Cắt ảnh theo chuẩn 16:9 để khung hình hiển thị đẹp mắt trên danh sách tập phim."
        outputWidth={1280}
        outputHeight={720}
        onCropComplete={handleCropComplete}
        isSubmitting={isUploadingThumb}
      />
    </Drawer>
  );
};
