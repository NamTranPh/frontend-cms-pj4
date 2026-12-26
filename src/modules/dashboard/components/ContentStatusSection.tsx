import { Link } from 'react-router-dom';
import { ROUTES } from '../../../config/routes.config';
import { DashboardSection, PendingAnalytics } from './DashboardShared';

export function ContentStatusSection() {
  return <DashboardSection title="Trạng thái nội dung" detail="Tình trạng phim trong kho" action={<Link to={ROUTES.ADMIN.MOVIES} className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-300">Quản lý phim →</Link>}>
    <PendingAnalytics>API tổng quan chưa trả số lượng phim theo từng trạng thái. Xem trạng thái từng phim trong Quản lý phim.</PendingAnalytics>
  </DashboardSection>;
}
