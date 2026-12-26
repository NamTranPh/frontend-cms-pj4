import { Link } from 'react-router-dom';
import { ROUTES } from '../../../config/routes.config';
import { DashboardSection, PendingAnalytics } from './DashboardShared';

export function TopMoviesSection() {
  return <DashboardSection title="Top 10 phim theo lượt xem" detail="Xếp hạng trong khoảng ngày đã chọn" action={<Link to={ROUTES.ADMIN.MOVIES} className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-300">Quản lý phim →</Link>}>
    <PendingAnalytics>Backend chưa có API xếp hạng phim theo khoảng ngày. Danh sách sẽ xuất hiện khi có nguồn dữ liệu xác thực.</PendingAnalytics>
  </DashboardSection>;
}
