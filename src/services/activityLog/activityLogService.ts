import api from "../base/api";

import type {
  ActivityLogFilters,
  ActivityLogPage,
  ActivityLogQuery,
} from "./activityLog.types";

const ACTIVITY_LOG_API = "/api/activity-logs";

export const getActivityLogs = async (
  query: ActivityLogQuery
): Promise<ActivityLogPage> => {
  const response =
    await api.get<ActivityLogPage>(
      ACTIVITY_LOG_API,
      { params: query }
    );

  return response.data;
};

export const getActivityLogFilters =
  async (): Promise<ActivityLogFilters> => {
    const response =
      await api.get<ActivityLogFilters>(
        `${ACTIVITY_LOG_API}/filters`
      );

    return response.data;
  };
