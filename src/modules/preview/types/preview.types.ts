export interface VideoPreviewTarget {
  contentId: string;
  contentType: "movie" | "episode";
  title: string;
  episodeNumber?: number;
  movieId?: string;
  resumePositionSeconds?: number;
}

export interface VideoPreviewState {
  isOpen: boolean;
  target: VideoPreviewTarget | null;
  isPlaying: boolean;
}

export interface AdminPreview {
  type: 'RAW' | 'HLS';
  url: string;
  token: string | null;
  expiresInSeconds: number;
  status: string;
  publicationStatus: 'STAGED' | 'QUEUED' | 'RUNNING' | 'FAILED' | 'PUBLISHED';
}
