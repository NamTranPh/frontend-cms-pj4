import { useState, useCallback, useRef } from 'react';
import { uploadService } from '../services/uploadService';
import { getFriendlyErrorMessage } from '../../../api/errorMessages';
import type { UploadSessionResult } from '../types/upload.types';

const CHUNK_SIZE = 16 * 1024 * 1024; // 16MB per chunk theo UploadConstants

export interface ChunkedUploadProgress {
  progress: number;
  uploadedBytes: number;
  totalBytes: number;
  speed: string;
  eta: string;
  isUploading: boolean;
  isTranscoding: boolean;
  error: string | null;
  logs: string[];
  uploadSession: UploadSessionResult | null;
}

export const useChunkedUpload = () => {
  const [state, setState] = useState<ChunkedUploadProgress>({
    progress: 0,
    uploadedBytes: 0,
    totalBytes: 0,
    speed: '0 MB/s',
    eta: '--:--',
    isUploading: false,
    isTranscoding: false,
    error: null,
    logs: [],
    uploadSession: null,
  });

  const requestRef = useRef<AbortController | null>(null);
  const isCancelledRef = useRef(false);
  // Lưu ID phiên upload trong DB (session.id), KHÔNG phải uploadId của MinIO.
  // Backend tra cứu phiên bằng khóa chính id nên mọi path param phải dùng session.id.
  const activeSessionRef = useRef<{ movieId: string; episodeId?: string; sessionId: string } | null>(null);

  const addLog = useCallback((msg: string) => {
    setState((prev) => ({
      ...prev,
      logs: [...prev.logs.slice(-20), `[${new Date().toLocaleTimeString()}] ${msg}`],
    }));
  }, []);

  const formatETA = (seconds: number): string => {
    if (!isFinite(seconds) || seconds <= 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const uploadFileInternal = async (
    file: File,
    movieId: string,
    episodeId?: string,
  ): Promise<UploadSessionResult | null> => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    isCancelledRef.current = false;
    const totalBytes = file.size;
    const totalParts = Math.ceil(totalBytes / CHUNK_SIZE);

    setState({
      progress: 0,
      uploadedBytes: 0,
      totalBytes,
      speed: '0 MB/s',
      eta: 'Đang ước tính...',
      isUploading: true,
      isTranscoding: false,
      error: null,
      logs: [`Bắt đầu chuẩn bị upload file: ${file.name} (${(totalBytes / (1024 * 1024)).toFixed(1)} MB, ${totalParts} chunks)`],
      uploadSession: null,
    });

    try {
      // 1. Khởi tạo phiên Upload Multipart trên Backend
      let session: UploadSessionResult;
      if (episodeId) {
        session = await uploadService.startEpisodeUpload(movieId, episodeId, {
          fileName: file.name,
          fileSizeBytes: totalBytes,
        });
      } else {
        session = await uploadService.startMovieUpload(movieId, {
          fileName: file.name,
          fileSizeBytes: totalBytes,
        });
      }

      if (controller.signal.aborted) {
        if (episodeId) await uploadService.cancelEpisodeUpload(movieId, episodeId, session.id);
        else await uploadService.cancelMovieUpload(movieId, session.id);
        return null;
      }
      activeSessionRef.current = { movieId, episodeId, sessionId: session.id };
      setState((prev) => ({ ...prev, uploadSession: session }));
      addLog(`Đã khởi tạo phiên upload: ${session.id} (MinIO uploadId: ${session.uploadId})`);

      const startTime = Date.now();
      let uploadedBytes = 0;
      const sign = (parts: number[]) => episodeId
        ? uploadService.getEpisodePartUrls(movieId, episodeId, session.id, parts)
        : uploadService.getMoviePartUrls(movieId, session.id, parts);
      const size = session.partSizeBytes;
      const count = Math.ceil(totalBytes / size);
      const uploadPart = async (partNumber: number, putUrl: string) => {
          if (isCancelledRef.current) throw new Error('Đã hủy tải video');
          const startByte = (partNumber - 1) * size;
          const endByte = Math.min(startByte + size, totalBytes);
          const chunkBlob = file.slice(startByte, endByte);
          const send = (url: string) => fetch(url, { method: 'PUT', body: chunkBlob, signal: controller.signal });
          let res = await send(putUrl);
          if (res.status === 403) {
            const [fresh] = await sign([partNumber]);
            res = await send(fresh.uploadUrl);
          }
          if (!res.ok) {
            throw new Error(`Upload chunk ${partNumber} thất bại (HTTP ${res.status})`);
          }

          // Trích xuất ETag từ response headers
          const rawEtag = res.headers.get('ETag');
          if (!rawEtag) throw new Error('MinIO chưa trả ETag cho trình duyệt. Kiểm tra CORS trước khi thử lại.');
          const etag = rawEtag.replace(/^"|"$/g, '');

          // Ghi nhận part hoàn tất với Backend
          if (episodeId) {
            await uploadService.recordEpisodePart(movieId, episodeId, session.id, partNumber, {
              etag,
              sizeBytes: chunkBlob.size,
            });
          } else {
            await uploadService.recordMoviePart(movieId, session.id, partNumber, {
              etag,
              sizeBytes: chunkBlob.size,
            });
          }

          controller.signal.throwIfAborted();
          uploadedBytes += chunkBlob.size;
          const elapsedSecs = (Date.now() - startTime) / 1000;
          const currentSpeedMBps = (uploadedBytes / (1024 * 1024)) / Math.max(elapsedSecs, 0.1);
          const remainingBytes = totalBytes - uploadedBytes;
          const etaSecs = remainingBytes / Math.max(uploadedBytes / elapsedSecs, 1024);
          const currentProgress = Math.min(100, Math.round((uploadedBytes / totalBytes) * 100));

          setState((prev) => ({
            ...prev,
            progress: currentProgress,
            uploadedBytes,
            speed: `${currentSpeedMBps.toFixed(1)} MB/s`,
            eta: formatETA(etaSecs),
          }));

          addLog(`Part ${partNumber}/${totalParts} hoàn tất (${(chunkBlob.size / (1024 * 1024)).toFixed(1)}MB)`);
      };
      for (let first = 1; first <= count; first += 2) {
        controller.signal.throwIfAborted();
        const numbers = first === count ? [first] : [first, first + 1];
        const signed = await sign(numbers);
        await Promise.all(numbers.map(number => {
          const part = signed.find(p => p.partNumber === number);
          if (!part?.uploadUrl) throw new Error(`Thiếu URL cho phần ${number}`);
          return uploadPart(number, part.uploadUrl);
        }));
      }
      controller.signal.throwIfAborted();
      // 4. Báo Backend gộp file và kích hoạt FFmpeg Transcode
      addLog('Đã tải lên đủ 100% dung lượng. Đang yêu cầu máy chủ ghép file...');
      setState((prev) => ({
        ...prev,
        isUploading: false,
        isTranscoding: true,
        progress: 100,
        speed: '0 MB/s',
        eta: 'Đang xử lý...',
      }));

      let finalSession: UploadSessionResult;
      if (episodeId) {
        finalSession = await uploadService.completeEpisodeUpload(movieId, episodeId, session.id);
      } else {
        finalSession = await uploadService.completeMovieUpload(movieId, session.id);
      }

      controller.signal.throwIfAborted();
      addLog('Hoàn tất upload video! File đã sẵn sàng để xem trước.');
      setState((prev) => ({
        ...prev,
        isTranscoding: false,
        uploadSession: finalSession,
      }));

      activeSessionRef.current = null;
      return finalSession;
    } catch (err: unknown) {
      if (requestRef.current !== controller || controller.signal.aborted) return null;
      controller.abort();
      const failed = activeSessionRef.current;
      activeSessionRef.current = null;
      if (failed) {
        try {
          if (episodeId) await uploadService.cancelEpisodeUpload(movieId, episodeId, failed.sessionId);
          else await uploadService.cancelMovieUpload(movieId, failed.sessionId);
        } catch { /* Backend expires unfinished sessions. */ }
      }
      if (requestRef.current !== controller) return null;
      const msg = getFriendlyErrorMessage(err, 'Upload video thất bại');
      addLog(`Lỗi: ${msg}`);
      setState((prev) => ({
        ...prev,
        isUploading: false,
        isTranscoding: false,
        error: msg,
      }));
      return null;
    }
  };

  const startMovieUpload = useCallback((file: File, movieId: string) => {
    return uploadFileInternal(file, movieId);
  }, []);

  const startEpisodeUpload = useCallback((file: File, movieId: string, episodeId: string) => {
    return uploadFileInternal(file, movieId, episodeId);
  }, []);

  const cancelUpload = useCallback(async () => {
    requestRef.current?.abort();
    isCancelledRef.current = true;
    if (activeSessionRef.current) {
      const { movieId, episodeId, sessionId } = activeSessionRef.current;
      try {
        if (episodeId) {
          await uploadService.cancelEpisodeUpload(movieId, episodeId, sessionId);
        } else {
          await uploadService.cancelMovieUpload(movieId, sessionId);
        }
      } catch {
        // silent
      }
      activeSessionRef.current = null;
    }
    setState((prev) => ({
      ...prev,
      isUploading: false,
      isTranscoding: false,
      error: 'Đã hủy phiên upload',
    }));
  }, []);

  const resetUpload = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    isCancelledRef.current = false;
    activeSessionRef.current = null;
    setState({
      progress: 0,
      uploadedBytes: 0,
      totalBytes: 0,
      speed: '0 MB/s',
      eta: '--:--',
      isUploading: false,
      isTranscoding: false,
      error: null,
      logs: [],
      uploadSession: null,
    });
  }, []);

  return {
    ...state,
    startMovieUpload,
    startEpisodeUpload,
    cancelUpload,
    resetUpload,
  };
};
