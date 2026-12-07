import type { AdminRole } from "../auth/auth.types";

export type AdminUser = {
  _id: string;

  name: string;

  email: string;

  role: AdminRole;

  createdAt?: string;

  updatedAt?: string;
};

export type AdminUserPayload = {
  name: string;

  email: string;

  role: AdminRole;

  password: string;
};

export type AdminUserUpdatePayload = Omit<
  AdminUserPayload,
  "password"
>;
