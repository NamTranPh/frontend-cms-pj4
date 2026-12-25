import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus, RefreshCw, X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Pagination } from '../../../components/ui/Pagination';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useToast } from '../../../components/feedback';
import { adminEpisodeService } from '../services/adminEpisodeService';
import { EpisodeTable } from './EpisodeTable';
import type { Episode, CreateEpisodeRequest } from '../types/episode.types';
import { useChunkedUpload } from '../../upload/hooks/useChunkedUpload';
import { UploadProgressBar } from '../../upload/components/UploadProgressBar';
import { ChunkUploadModal } from '../../upload/components/ChunkUploadModal';
import { VideoPreviewModal } from '../../preview/components/VideoPreviewModal';
import type { VideoPreviewTarget } from '../../preview/types/preview.types';
import { getErrorPresentation } from '../../../api/errorMessages';

type Props = { movieId: string; movieTitle: string; expectedEpisodes?: number };

export function EpisodeWorkspace({ movieId, movieTitle, expectedEpisodes }: Props) {
  const toast = useToast();
  const upload = useChunkedUpload();
  const savedEpisode = useRef<Episode | null>(null);
  const pendingFile = useRef<File | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const limit = 15;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Episode | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [episodeNumber, setEpisodeNumber] = useState(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(45);
  const [airDate, setAirDate] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [thumbnailUploading, setThumbnailUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [retryAvailable, setRetryAvailable] = useState(false);
  const [uploadTarget, setUploadTarget] = useState<Episode | null>(null);
  const [previewTarget, setPreviewTarget] = useState<VideoPreviewTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Episode | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminEpisodeService.getEpisodesByMovie(movieId, page, limit);
      setEpisodes(result.items);
      setTotalItems(result.totalItems);
      setTotalPages(result.totalPages);
      if (page > 1 && result.items.length === 0 && result.totalItems > 0) setPage(page - 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không tải được danh sách tập.');
      setEpisodes([]);
    } finally {
      setLoading(false);
    }
  }, [movieId, page]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setPage(1); }, [movieId]);
  useEffect(() => {
    if (!upload.isUploading && !upload.isTranscoding) return;
    const block = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', block);
    return () => window.removeEventListener('beforeunload', block);
  }, [upload.isUploading, upload.isTranscoding]);

  const open = (episode?: Episode) => {
    savedEpisode.current = null;
    pendingFile.current = null;
    setRetryAvailable(false);
    upload.resetUpload();
    setEditing(episode || null);
    setFormErrors({});
    setEpisodeNumber(episode?.episodeNumber ?? totalItems + 1);
    setTitle(episode?.title || '');
    setDescription(episode?.description || '');
    setDuration(episode?.duration || 45);
    setAirDate(episode?.airDate?.slice(0, 10) || '');
    setThumbnailUrl(episode?.thumbnailUrl || '');
    setFile(null);
    setFormOpen(true);
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || episodeNumber < 1 || duration < 1) return;
    setSaving(true);
    setFormErrors({});
    const payload: CreateEpisodeRequest = {
      episodeNumber, title: title.trim(), description: description.trim() || undefined,
      duration, airDate: airDate || undefined, thumbnailUrl: thumbnailUrl || undefined,
    };
    try {
      const target = editing || savedEpisode.current;
      const result = target
        ? await adminEpisodeService.updateEpisode(movieId, target.id, payload)
        : await adminEpisodeService.createEpisode(movieId, payload);
      savedEpisode.current = result;
      await load();
      const video = file || pendingFile.current;
      if (video) {
        pendingFile.current = video;
        const uploaded = await upload.startEpisodeUpload(video, movieId, result.id);
        if (!uploaded) {
          setRetryAvailable(true);
          toast.error('Đã lưu tập. Tải video thất bại; bấm Thử tải lại để tiếp tục trên tập này.');
          return;
        }
      }
      toast.success(`Đã lưu tập ${episodeNumber}`);
      savedEpisode.current = null;
      pendingFile.current = null;
      setRetryAvailable(false);
      setFile(null);
      setFormOpen(false);
      await load();
    } catch (cause) {
      const presentation = getErrorPresentation(cause);
      setFormErrors(presentation.fields);
      if (presentation.message) toast.error(presentation.message);
      else document.querySelector<HTMLElement>(`#episodes [name="${Object.keys(presentation.fields)[0]}"]`)?.focus();
    } finally {
      setSaving(false);
    }
  };

  const retry = async () => {
    if (!savedEpisode.current || !pendingFile.current) return;
    setSaving(true);
    const result = await upload.startEpisodeUpload(pendingFile.current, movieId, savedEpisode.current.id);
    setSaving(false);
    if (result) {
      toast.success('Đã tải video tập phim.');
      pendingFile.current = null;
      setRetryAvailable(false);
      savedEpisode.current = null;
      setFormOpen(false);
      void load();
    }
  };

  const uploadThumbnail = async (image: File) => {
    if (!image.type.startsWith('image/')) { toast.error('Vui lòng chọn tệp ảnh.'); return; }
    setThumbnailUploading(true);
    try {
      const result = await adminEpisodeService.uploadThumbnail(movieId, image);
      setThumbnailUrl(result.objectKey || result.previewUrl || result.url || '');
      toast.success('Đã tải ảnh tập phim.');
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : 'Tải ảnh tập thất bại.'); }
    finally { setThumbnailUploading(false); }
  };

  const publish = async (episode: Episode) => {
    try {
      await adminEpisodeService.publishEpisode(movieId, episode.id);
      toast.success(`Đã gửi yêu cầu xuất bản tập ${episode.episodeNumber}`);
      await load();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : 'Xuất bản tập thất bại.'); }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try {
      await adminEpisodeService.deleteEpisode(movieId, deleteTarget.id);
      setDeleteTarget(null);
      toast.success('Đã xóa tập phim.');
      await load();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : 'Xóa tập thất bại.'); }
  };

  return <section id="episodes" className="space-y-4 rounded-2xl border border-violet-500/25 bg-white dark:bg-[#111b30] p-5 text-slate-900 dark:text-slate-100">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Tập phim và video</h2><p className="text-xs text-slate-500 dark:text-slate-400">Đã tạo {totalItems}{expectedEpisodes ? ` / ${expectedEpisodes}` : ''} tập. Lưu phim trước, sau đó thêm tập và tải video tại đây.</p></div><div className="flex gap-2"><Button type="button" variant="secondary" size="sm" onClick={() => void load()}><RefreshCw size={14} /> Làm mới</Button><Button type="button" variant="primary" size="sm" onClick={() => open()}><Plus size={14} /> Thêm tập</Button></div></div>
    {error && <div role="alert" className="rounded-lg border border-pink-500/30 bg-pink-500/10 p-3 text-sm text-pink-700 dark:text-pink-300">{error} <button type="button" onClick={() => void load()} className="underline">Thử lại</button></div>}
    {formOpen && <form onSubmit={save} className="space-y-3 rounded-xl border border-violet-500/30 bg-slate-50 p-4 dark:bg-[#0a1223]">
      <div className="flex justify-between"><h3 className="font-semibold text-violet-700 dark:text-violet-300">{editing ? `Sửa tập ${editing.episodeNumber}` : 'Tập mới'}</h3><button type="button" aria-label="Đóng form tập" disabled={upload.isUploading || upload.isTranscoding} onClick={() => setFormOpen(false)}><X size={17} /></button></div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-xs">Số tập<input name="episodeNumber" type="number" min="1" required value={episodeNumber} onChange={(e) => setEpisodeNumber(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-[#314264] dark:bg-[#111b30]" />{formErrors.episodeNumber && <span className="mt-1 block text-rose-500">{formErrors.episodeNumber}</span>}</label>
        <label className="text-xs sm:col-span-2">Tên tập<input name="title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-[#314264] dark:bg-[#111b30]" />{formErrors.title && <span className="mt-1 block text-rose-500">{formErrors.title}</span>}</label>
        <label className="text-xs">Thời lượng (phút)<input name="duration" type="number" min="1" required value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-[#314264] dark:bg-[#111b30]" />{formErrors.duration && <span className="mt-1 block text-rose-500">{formErrors.duration}</span>}</label>
        <label className="text-xs">Ngày phát hành<input name="airDate" type="date" value={airDate} onChange={(e) => setAirDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-[#314264] dark:bg-[#111b30] dark:[color-scheme:dark]" />{formErrors.airDate && <span className="mt-1 block text-rose-500">{formErrors.airDate}</span>}</label>
        <label className="text-xs">Thumbnail URL<input name="thumbnailUrl" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-[#314264] dark:bg-[#111b30]" />{formErrors.thumbnailUrl && <span className="mt-1 block text-rose-500">{formErrors.thumbnailUrl}</span>}</label>
      </div>
      <label className="block text-xs">Ảnh thumbnail<input type="file" accept="image/*" disabled={thumbnailUploading} onChange={(e) => { const image = e.target.files?.[0]; if (image) void uploadThumbnail(image); }} className="mt-1 block w-full text-xs" />{thumbnailUploading && <span className="text-sky-700 dark:text-cyan-300">Đang tải ảnh...</span>}</label>
      <label className="block text-xs">Mô tả<textarea name="description" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-[#314264] dark:bg-[#111b30]" />{formErrors.description && <span className="mt-1 block text-rose-500">{formErrors.description}</span>}</label>
      <label className="block text-xs">Video tập (có thể chọn sau)<input type="file" accept="video/mp4,video/webm,video/quicktime,.mkv" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-xs" /></label>
      {(upload.isUploading || upload.isTranscoding || upload.error) && <UploadProgressBar uploadState={upload} onCancel={upload.cancelUpload} showLogs />}
      {upload.error && retryAvailable && <Button type="button" variant="secondary" onClick={() => void retry()} disabled={saving}>Thử tải lại</Button>}
      <div className="flex justify-end"><Button type="submit" variant="primary" disabled={saving || thumbnailUploading || upload.isUploading || upload.isTranscoding}>{saving ? 'Đang lưu...' : 'Lưu tập và tải video'}</Button></div>
    </form>}
    {!error && <EpisodeTable episodes={episodes} isLoading={loading} onEdit={open} onDelete={setDeleteTarget} onPublish={(episode) => void publish(episode)} onUploadVideo={setUploadTarget} onPreview={(episode) => setPreviewTarget({ contentId: episode.id, contentType: 'episode', title: movieTitle, episodeNumber: episode.episodeNumber, movieId })} />}
    {totalPages > 1 && <Pagination page={page} totalPages={totalPages} totalItems={totalItems} limit={limit} onPageChange={setPage} />}
    {uploadTarget && <ChunkUploadModal isOpen={Boolean(uploadTarget)} onClose={() => setUploadTarget(null)} movieId={movieId} movieTitle={movieTitle} episodeId={uploadTarget.id} episodeNumber={uploadTarget.episodeNumber} onSuccess={() => void load()} onPreview={() => setPreviewTarget({ contentId: uploadTarget.id, contentType: 'episode', title: movieTitle, episodeNumber: uploadTarget.episodeNumber, movieId })} />}
    <VideoPreviewModal isOpen={Boolean(previewTarget)} onClose={() => setPreviewTarget(null)} target={previewTarget} onPublished={() => void load()} />
    <ConfirmDialog isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={() => void remove()} title="Xóa tập phim" description={`Xóa tập ${deleteTarget?.episodeNumber || ''}? Video của tập cũng sẽ bị gỡ.`} confirmText="Xóa tập" cancelText="Hủy" variant="danger" />
  </section>;
}
