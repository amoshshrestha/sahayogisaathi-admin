import api from "../base/api";

import type {
  PermissionCatalog,
  Role,
  RolePayload,
} from "./role.types";

const ROLE_API = "/api/roles";

export const getRoles =
  async (): Promise<Role[]> => {
    const response =
      await api.get<Role[]>(ROLE_API);

    return response.data;
  };

export const getPermissionCatalog =
  async (): Promise<PermissionCatalog> => {
    const response =
      await api.get<PermissionCatalog>(
        `${ROLE_API}/permissions`
      );

    return response.data;
  };

export const createRole = async (
  data: RolePayload
): Promise<Role> => {
  const response = await api.post<Role>(
    ROLE_API,
    data
  );

  return response.data;
};

export const updateRole = async (
  id: string,
  data: RolePayload
): Promise<Role> => {
  const response = await api.put<Role>(
    `${ROLE_API}/${id}`,
    data
  );

  return response.data;
};

export const deleteRole = async (
  id: string
): Promise<void> => {
  await api.delete(`${ROLE_API}/${id}`);
};
