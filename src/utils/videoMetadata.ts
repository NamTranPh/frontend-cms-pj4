export type VideoMetadata = {
  durationSeconds: number;
};

/** Reads the exact whole-second duration used by the backend API. */
export function readVideoMetadata(file: File): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";

    const cleanup = () => {
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    video.onloadedmetadata = () => {
      const seconds = video.duration;
      cleanup();
      if (!Number.isFinite(seconds) || seconds <= 0) {
        reject(new Error("Không đọc được thời lượng từ tệp video này."));
        return;
      }
      const durationSeconds = Math.floor(seconds);
      resolve({ durationSeconds });
    };

    video.onerror = () => {
      cleanup();
      reject(new Error("Định dạng video không hỗ trợ đọc thời lượng tự động."));
    };

    video.src = objectUrl;
  });
}

export function formatVideoDuration(seconds?: number | null): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return "0:00";
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainder = totalSeconds % 60;
  const paddedMinutes = String(minutes).padStart(2, "0");
  const paddedSeconds = String(remainder).padStart(2, "0");
  return hours > 0 ? `${hours}:${paddedMinutes}:${paddedSeconds}` : `${minutes}:${paddedSeconds}`;
}

/** Prefer a browser-ready URL; never pass a relative object key to an img. */
export function getBrowserImageUrl(response: {
  previewUrl?: string | null;
  url?: string | null;
  objectKey?: string | null;
}): string | null {
  for (const candidate of [response.previewUrl, response.url, response.objectKey]) {
    if (!candidate) continue;
    try {
      const parsed = new URL(candidate);
      if (["http:", "https:", "blob:", "data:"].includes(parsed.protocol)) {
        return candidate;
      }
    } catch {
      if (candidate.startsWith("/")) return candidate;
    }
  }
  return null;
}
