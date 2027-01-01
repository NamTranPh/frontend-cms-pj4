import { MessageSquare } from 'lucide-react';
import { Drawer } from '../../../components/ui/Drawer';
import type { MovieItem } from '../../movies/types/movie.types';
import { CommentModerationList } from './CommentModerationList';

export interface MovieCommentsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  movie: MovieItem | null;
  onCommentCountChange?: () => void;
}

export function MovieCommentsDrawer({ isOpen, onClose, movie, onCommentCountChange }: MovieCommentsDrawerProps) {
  if (!movie) return null;
  return <Drawer isOpen={isOpen} onClose={onClose} width="xl" title={<span className="flex items-center gap-2"><MessageSquare size={18} className="text-cyan-400" /> Bình luận · {movie.title}</span>} description="Xem, lọc và xử lý bình luận của phim này.">
    <CommentModerationList movieId={movie.id} active={isOpen} onChanged={onCommentCountChange} />
  </Drawer>;
}
