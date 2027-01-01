export interface CommentAuthor {
  id: string;
  name: string;
  avatarUrl?: string;
}

export interface AdminCommentItem {
  id: string;
  content: string;
  movieId: string;
  movieTitle?: string | null;
  episodeId?: string;
  episodeTitle?: string | null;
  parentId?: string;
  author: CommentAuthor;
  isApproved: boolean;
  likeCount: number;
  createdAt: string;
  deletedAt?: string | null;
  deletedByUserId?: string | null;
  deletedByName?: string | null;
  deletionRootId?: string | null;
  moderationReason?: string | null;
}

export interface CommentFilterParams {
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  movieId?: string;
  deleted?: boolean;
  isApproved?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}
