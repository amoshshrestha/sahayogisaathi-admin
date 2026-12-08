import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

import Sidebar, { type Badges } from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { visibleNavigation } from "../config/navigation";
import { useAdminSession } from "../hooks/useAuth";
import { usePendingCount } from "../hooks/usePendingCount";
import { logoutAdmin, refreshAdminSession } from "../services/auth/authService";
import { ENQUIRIES_CHANGED_EVENT, getPendingEnquiryCount } from "../services/enquiry/enquiryService";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const session = useAdminSession();

  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    refreshAdminSession().catch((error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        logoutAdmin();
        navigate("/login", { replace: true });
      }
    });
  }, [navigate]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const items = visibleNavigation(session?.permissions ?? []);

  const newEnquiries = usePendingCount(
    getPendingEnquiryCount,
    ENQUIRIES_CHANGED_EVENT,
    session?.permissions.includes("enquiries.view") ?? false
  );

  const badges: Badges = { "/enquiries": newEnquiries };

  const logout = () => {
    logoutAdmin();
    navigate("/login");
  };

  return (
    <main className="min-h-screen bg-soft text-ink md:bg-[linear-gradient(90deg,var(--navy)_240px,var(--soft)_240px)]">
      <div className="flex min-h-screen">
        <Sidebar items={items} badges={badges} open={drawerOpen} onClose={() => setDrawerOpen(false)} />

        <div
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
          className={`fixed inset-0 z-50 bg-[#16404D]/40 transition-opacity md:hidden ${
            drawerOpen ? "visible opacity-100" : "invisible opacity-0"
          }`}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar session={session} items={items} badges={badges} onLogout={logout} onOpenMenu={() => setDrawerOpen(true)} />

          <section className="min-w-0 flex-1 px-4 pt-5 pb-10 md:px-7 md:pt-6 md:pb-12">{children}</section>
        </div>
      </div>
    </main>
  );
}
