import api from "../base/api";
import type { Enquiry } from "../enquiry/enquiryService";
import type { Task } from "../task/taskService";

export type Dashboard = {
  stats: {
    newEnquiries: number;
    enquiryChange: number | null;
    openTasks: number;
    dueToday: number;
    overdue: number;
    awaitingReview: number;
    newVolunteers: number;
    newDonations: number;
  };
  volume: { date: string; count: number }[];
  recentEnquiries: Enquiry[];
  myTasks: Task[];
};

export async function getDashboard() {
  const response = await api.get<Dashboard>("/api/dashboard");
  return response.data;
}
