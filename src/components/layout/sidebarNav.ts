import React from "react";
import {
  LayoutDashboard,
  Film,
  ShieldCheck,
  Tags,
  Users,
  Crown,
  CreditCard,
  UserCheck,
} from "lucide-react";
import { ROUTES } from "../../config/routes.config";

export interface NavSubItem {
  title: string;
  path: string;
}

export interface NavGroup {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string; size?: number | string }>;
  path?: string; // Nếu là direct link
  children?: NavSubItem[]; // Nếu là collapsible group
}

export const SIDEBAR_NAV_GROUPS: NavGroup[] = [
  {
    id: "dashboard",
    title: "TỔNG QUAN",
    path: ROUTES.ADMIN.DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    id: "users",
    title: "NGƯỜI DÙNG",
    path: ROUTES.ADMIN.USERS,
    icon: Users,
  },
  {
    id: "movies",
    title: "QUẢN LÝ PHIM",
    icon: Film,
    path: ROUTES.ADMIN.MOVIES,
  },
  {
    id: "moderation",
    title: "KIỂM DUYỆT",
    icon: ShieldCheck,
    children: [
      { title: "Báo Cáo Vi Phạm", path: ROUTES.ADMIN.REPORTS },
      { title: "Bình Luận", path: ROUTES.ADMIN.COMMENTS },
    ],
  },
  {
    id: "genres",
    title: "THỂ LOẠI",
    path: ROUTES.ADMIN.GENRES,
    icon: Tags,
  },
  {
    id: "actors",
    title: "DIỄN VIÊN",
    path: ROUTES.ADMIN.ACTORS,
    icon: UserCheck,
  },
  {
    id: "membership",
    title: "GÓI VIP",
    path: ROUTES.ADMIN.MEMBERSHIP,
    icon: Crown,
  },
  {
    id: "finance-group",
    title: "GIAO DỊCH",
    icon: CreditCard,
    children: [
      {
        title: "Lịch Sử Giao Dịch",
        path: ROUTES.ADMIN.PAYMENTS,
      },
      {
        title: "Lịch Sử Hoàn Tiền",
        path: ROUTES.ADMIN.REFUNDS,
      },
    ],
  },
];
