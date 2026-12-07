import api from "../base/api";

import type {
  AdminUser,
  AdminUserPayload,
  AdminUserUpdatePayload,
} from "./adminUser.types";

const ADMIN_USER_API = "/api/admin-users";

export const getAdminUsers =
  async (): Promise<AdminUser[]> => {
    const response =
      await api.get<AdminUser[]>(
        ADMIN_USER_API
      );

    return response.data;
  };

export const createAdminUser = async (
  data: AdminUserPayload
): Promise<AdminUser> => {
  const response =
    await api.post<AdminUser>(
      ADMIN_USER_API,
      data
    );

  return response.data;
};

export const updateAdminUser = async (
  id: string,
  data: AdminUserUpdatePayload
): Promise<AdminUser> => {
  const response =
    await api.put<AdminUser>(
      `${ADMIN_USER_API}/${id}`,
      data
    );

  return response.data;
};

export const changeAdminUserPassword =
  async (
    id: string,
    password: string
  ): Promise<void> => {
    await api.patch(
      `${ADMIN_USER_API}/${id}/password`,
      { password }
    );
  };

export const deleteAdminUser = async (
  id: string
): Promise<void> => {
  await api.delete(
    `${ADMIN_USER_API}/${id}`
  );
};
