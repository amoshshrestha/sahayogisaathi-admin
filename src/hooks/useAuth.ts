import { useSyncExternalStore } from "react";

import {
  getAdminSession,
  subscribeAdminSession,
} from "../services/auth/authService";

import type {
  AdminSummary,
  PermissionAction,
} from "../services/auth/auth.types";

export function useAdminSession(): AdminSummary | null {
  return useSyncExternalStore(
    subscribeAdminSession,
    getAdminSession
  );
}

export function usePermissions(
  resource: string
): Record<PermissionAction, boolean> {
  const permissions =
    useAdminSession()?.permissions ?? [];

  const has = (action: PermissionAction) =>
    permissions.includes(
      `${resource}.${action}`
    );

  return {
    view: has("view"),
    create: has("create"),
    update: has("update"),
    delete: has("delete"),
  };
}
