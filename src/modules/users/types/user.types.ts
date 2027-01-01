export type UserRole = "USER" | "ADMIN";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  profileUrl?: string;
  role: UserRole;
  accountStatus: string;
  isBanned: boolean;
  emailVerified: boolean;
  isVip?: boolean;
  currentPlanName?: string | null;
  membershipEndDate?: string | null;
  createdAt: string;
}

export interface AdminUserStatistics {
  totalUsers: number;
  activeUsers: number;
  vipMembers: number;
  bannedUsers: number;
}

export interface ToggleBanRequest {
  banned: boolean;
}

export interface UserFilterParams {
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}
