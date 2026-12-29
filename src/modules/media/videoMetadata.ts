/** Reads duration from a local video file without starting playback. */
export function readVideoDurationMinutes(file: File): Promise<number> {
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
      resolve(Math.max(1, Math.round(seconds / 60)));
    };

    video.onerror = () => {
      cleanup();
      reject(new Error("Định dạng video không hỗ trợ đọc thời lượng tự động."));
    };

    video.src = objectUrl;
  });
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
