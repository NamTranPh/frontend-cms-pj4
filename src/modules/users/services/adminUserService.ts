import { fetchClient } from "../../../api/fetchClient";
import type {
  AdminUser,
  ToggleBanRequest,
  UserFilterParams,
} from "../types/user.types";
import type { PageResult } from "../../../types/common.types";

export const adminUserService = {
  getUsers: (params?: UserFilterParams) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));
    if (params?.search) query.append("search", params.search);
    if (params?.sortBy) query.append("sortBy", params.sortBy);
    if (params?.sortDir) query.append("sortDir", params.sortDir);
    const queryString = query.toString();
    return fetchClient<PageResult<AdminUser>>(
      `/admin/users${queryString ? `?${queryString}` : ""}`,
    );
  },

  getUserById: (id: string) => fetchClient<AdminUser>(`/admin/users/${id}`),

  toggleBan: (id: string, data: ToggleBanRequest) =>
    fetchClient<void>(`/admin/users/${id}/ban`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};
