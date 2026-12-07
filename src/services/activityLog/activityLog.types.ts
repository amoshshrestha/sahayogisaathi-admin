
export type ActivityAction =
  | "create"
  | "update"
  | "delete"
  | "login"
  | "login_failed";

export type ActivityLog = {
  _id: string;

  actor: string | null;

  actorName: string;
  actorEmail: string;
  actorRole: string;

  action: ActivityAction;

  resource: string;

  targetId: string | null;

  targetLabel: string | null;

  method: string;
  path: string;
  statusCode: number;

  details: unknown;

  ip: string | null;
  userAgent: string | null;

  createdAt: string;
};

export type ActivityLogPage = {
  items: ActivityLog[];
  total: number;
  page: number;
  pages: number;
};

export type ActivityLogQuery = {
  page: number;
  limit: number;
  search: string;
  actor: string;
  resource: string;
  action: string;
  from: string;
  to: string;
};

export type ActivityLogFilters = {
  actors: {
    id: string;
    name: string;
    email: string;
  }[];

  resources: {
    key: string;
    label: string;
  }[];

  actions: ActivityAction[];
};
