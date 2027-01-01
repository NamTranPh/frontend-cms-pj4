export type VideoStatus =
  | "READY"
  | "PROCESSING"
  | "DRAFT"
  | "FAILED"
  | "PUBLISHED"
  | "REJECTED"
  | "BANNED";

export interface Episode {
  id: string;
  movieId: string;
  episodeNumber: number;
  title: string;
  description?: string;
  duration?: number; // Giây
  status: VideoStatus;
  thumbnailUrl?: string;
  rawFileKey?: string;
  masterPlaylistKey?: string;
  airDate?: string;
  viewCount?: number;
  createdAt: string;
}

export interface EpisodeFilterParams {
  movieId: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateEpisodeRequest {
  episodeNumber: number;
  title?: string;
  description?: string;
  duration?: number; // Giây
  airDate?: string;
  thumbnailUrl?: string;
}

export interface UpdateEpisodeRequest {
  episodeNumber?: number;
  title?: string;
  description?: string;
  duration?: number; // Giây
  airDate?: string;
  thumbnailUrl?: string;
}
