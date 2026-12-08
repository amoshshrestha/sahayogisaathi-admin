import { useCallback, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Bell, ChevronDown, ChevronRight, LogOut, Menu, Moon, Sun } from "lucide-react";

import { appConfig } from "../config/appConfig";
import { findActive, type NavItem } from "../config/navigation";
import { useDismiss } from "../hooks/useDismiss";
import type { AdminSummary } from "../services/auth/auth.types";
import { toggleTheme, useTheme } from "../utils/theme";
import type { Badges } from "./Sidebar";

/**
 * The top bar holds what the sidebar does not: where you are, new-message
 * alerts, the website link, theme and your account. Page links live only in the sidebar.
 */
type TopbarProps = {
  session: AdminSummary | null;
  items: NavItem[];
  badges: Badges;
  onLogout: () => void;
  onOpenMenu?: () => void;
};

const iconButton =
  "relative flex h-10 w-10 items-center justify-center rounded-full text-muted transition hover:bg-blush hover:text-[#225e68]";

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

function ThemeToggle() {
  const isDark = useTheme() === "dark";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light theme" : "Dark theme"}
      className={iconButton}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

/** "Inbox › Contact messages" */
function Breadcrumb({ items }: { items: NavItem[] }) {
  const { pathname, search } = useLocation();
  const { group, link } = findActive(items, pathname, search);
  if (!link) return null;
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-sm">
      {group && (
        <>
          <span className="truncate text-muted">{group.label}</span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-faint" />
        </>
      )}
      <span className="truncate font-medium text-ink">{link.label}</span>
    </div>
  );
}

function ProfileMenu({ session, onLogout }: Pick<TopbarProps, "session" | "onLogout">) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-3 rounded-full py-1 pr-1 pl-1 transition hover:bg-blush md:pr-3"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#16404D] text-sm font-medium text-white">
          {initialsOf(session?.name ?? "")}
        </span>
        <span className="hidden text-left md:block">
          <span className="block max-w-[140px] truncate text-sm font-medium text-ink">{session?.name ?? "Account"}</span>
          {session && <span className="block text-[11px] tracking-[1px] text-[#16404D] uppercase dark:text-muted">{session.roleName ?? session.role}</span>}
        </span>
        <ChevronDown className={`hidden h-3.5 w-3.5 text-muted transition-transform md:block ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-[#16404D]/10 bg-surface py-2 shadow-xl">
          {session && (
            <div className="border-b border-[#16404D]/10 px-4 pt-1 pb-3">
              <p className="truncate text-sm font-medium text-ink">{session.name}</p>
              <p className="truncate text-xs text-muted">{session.email}</p>
              <span className="mt-2 inline-block rounded-full bg-blush px-3 py-0.5 text-[11px] tracking-[1px] text-[#16404D] uppercase dark:text-ink">
                {session.roleName ?? session.role}
              </span>
            </div>
          )}
          <div className="pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#DC2626] transition hover:bg-soft"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Topbar({ session, items, badges, onLogout, onOpenMenu }: TopbarProps) {
  const newMessages = badges["/enquiries"] ?? 0;
  const canSeeMessages = session?.permissions.includes("enquiries.view") ?? false;

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-[#16404D]/10 bg-surface/90 px-4 backdrop-blur md:px-7">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onOpenMenu} aria-label="Open menu" className={`${iconButton} md:hidden`}>
          <Menu className="h-5 w-5" />
        </button>
        <Breadcrumb items={items} />
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <a
          href={appConfig.siteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mr-1 hidden items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-sm text-[#16404D] transition hover:border-[#16404D] hover:bg-blush sm:inline-flex dark:text-ink"
        >
          View website <ArrowUpRight className="h-3.5 w-3.5" />
        </a>

        {canSeeMessages && newMessages > 0 && (
          <Link to="/enquiries" className={iconButton} aria-label={`${newMessages} new contact messages`} title="New contact messages">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#DC2626] px-1 text-[9px] font-bold text-white">
              {newMessages > 9 ? "9+" : newMessages}
            </span>
          </Link>
        )}

        <ThemeToggle />

        <ProfileMenu session={session} onLogout={onLogout} />
      </div>
    </header>
  );
}
