import type {
  Permission,
  PermissionAction,
} from "../auth/auth.types";

export type Role = {
  _id: string;

  key: string;

  name: string;

  description: string;

  permissions: Permission[];

  isSystem: boolean;

  locked: boolean;

  userCount: number;

  createdAt?: string;

  updatedAt?: string;
};

export type RolePayload = {
  name: string;

  description: string;

  permissions: Permission[];
};

export type PermissionResource = {
  key: string;

  label: string;

  group: string;

  actions: PermissionAction[];
};

export type PermissionCatalog = {
  actions: PermissionAction[];

  resources: PermissionResource[];
};
