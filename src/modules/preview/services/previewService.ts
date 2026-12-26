import { fetchClient } from '../../../api/fetchClient';
import { env } from '../../../config/env';
import type { AdminPreview, VideoPreviewTarget } from '../types/preview.types';

const resource = (target: VideoPreviewTarget) => target.contentType === 'movie'
  ? `/admin/movies/${target.contentId}`
  : `/admin/movies/${target.movieId}/episodes/${target.contentId}`;

export const previewService = {
  async get(target: VideoPreviewTarget, signal: AbortSignal) {
    const result = await fetchClient<AdminPreview>(resource(target) + '/preview', { signal });
    const url = new URL(result.url, new URL(env.apiUrl, window.location.origin).origin);
    if (result.token) url.searchParams.set('token', result.token);
    return { ...result, url: url.href };
  },
  publish: (target: VideoPreviewTarget) => fetchClient(resource(target) + '/publish', { method: 'POST' }),
};
