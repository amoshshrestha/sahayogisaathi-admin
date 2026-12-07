
export type LoginPayload = {
  email: string;
  password: string;
};

export type Permission = string;

export type PermissionAction =
  | "view"
  | "create"
  | "update"
  | "delete";

export type AdminRole = string;

export const SUPER_ADMIN_ROLE = "super_admin";

export type AdminSummary = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  roleName?: string;
  permissions: Permission[];
};

export type AdminLoginResponse = {
  message: string;
  token: string;
  admin: AdminSummary;
};
