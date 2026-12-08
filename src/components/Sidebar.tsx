import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, X } from "lucide-react";

import { findActive, isGroup, isLinkActive, type NavGroup, type NavItem, type NavLinkItem } from "../config/navigation";
import NavIcon from "./NavIcon";

export type Badges = Record<string, number>;

const OPEN_GROUPS_KEY = "adminSidebarOpenGroups";

function readOpenGroups(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(OPEN_GROUPS_KEY) ?? "null");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function CountBadge({ count, tone = "light" }: { count: number; tone?: "light" | "dot" }) {
  if (count <= 0) return null;
  return (
    <span
      aria-label={`${count} new`}
      className={`min-w-5 rounded-full px-[7px] py-px text-center text-[10px] font-semibold ${
        tone === "light" ? "bg-[#A6CDC6] text-[#16404D]" : "bg-white/15 text-white"
      }`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function SidebarLink({ link, active, badge = 0, nested = false }: { link: NavLinkItem; active: boolean; badge?: number; nested?: boolean }) {
  return (
    <Link
      to={link.path}
      aria-current={active ? "page" : undefined}
      className={`relative flex items-center gap-3 rounded-lg text-sm transition ${nested ? "py-2 pr-3 pl-9" : "px-3 py-2.5"} ${
        active ? "bg-navy-2 font-medium text-white" : "text-[#d9e9e5] hover:bg-white/5 hover:text-white"
      }`}
    >
      {nested ? (
        <span
          aria-hidden="true"
          className={`absolute left-[21px] h-1.5 w-1.5 rounded-full transition ${active ? "bg-[#A6CDC6]" : "bg-white/25"}`}
        />
      ) : (
        <NavIcon name={link.icon} className="h-[17px] w-[17px] shrink-0" />
      )}
      <span className="flex-1 truncate">{link.label}</span>
      <CountBadge count={badge} />
    </Link>
  );
}

function SidebarGroup({
  group,
  open,
  onToggle,
  badges,
  pathname,
  search,
}: {
  group: NavGroup;
  open: boolean;
  onToggle: () => void;
  badges: Badges;
  pathname: string;
  search: string;
}) {
  const containsActive = group.links.some((link) => isLinkActive(link, pathname, search));
  const total = group.links.reduce((sum, link) => sum + (badges[link.path] ?? 0), 0);
  const panelId = `sidebar-group-${group.id}`;

  return (
    <div className="mb-0.5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-white/5 hover:text-white ${
          containsActive ? "text-white" : "text-[#d9e9e5]"
        }`}
      >
        <NavIcon name={group.icon} className="h-[17px] w-[17px] shrink-0" />
        <span className="flex-1 truncate">{group.label}</span>
        {!open && <CountBadge count={total} />}
        <ChevronDown className={`h-4 w-4 shrink-0 text-[#a9c4c0] transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        id={panelId}
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden" inert={!open}>
          <div className="relative mt-0.5 space-y-0.5 pb-1 before:absolute before:top-1 before:bottom-2 before:left-[23.5px] before:w-px before:bg-white/10">
            {group.links.map((link) => (
              <SidebarLink
                key={link.path}
                link={link}
                nested
                active={isLinkActive(link, pathname, search)}
                badge={badges[link.path]}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({
  items,
  badges,
  open,
  onClose,
}: {
  items: NavItem[];
  badges: Badges;
  open: boolean;
  onClose: () => void;
}) {
  const { pathname, search } = useLocation();
  const [openGroups, setOpenGroups] = useState<string[]>(readOpenGroups);

  // The group holding the current page always opens, e.g. after following a link from the top bar.
  const activeGroupId = findActive(items, pathname, search).group?.id;
  useEffect(() => {
    if (activeGroupId) setOpenGroups((current) => (current.includes(activeGroupId) ? current : [...current, activeGroupId]));
  }, [activeGroupId]);

  useEffect(() => {
    localStorage.setItem(OPEN_GROUPS_KEY, JSON.stringify(openGroups));
  }, [openGroups]);

  const toggle = (id: string) =>
    setOpenGroups((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-60 flex w-[260px] flex-col bg-navy text-[#d9e9e5] transition-transform duration-300 md:sticky md:top-0 md:z-auto md:h-screen md:w-60 md:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-white/10 px-[18px] font-display text-[15px] font-bold text-white">
        <span className="relative grid h-8 w-8 place-items-center rounded-[10px_10px_10px_4px] border border-[#A6CDC6] text-[13px]">S</span>
        <span className="flex-1">
          Sahayogi Sathi
          <small className="block text-[10px] font-medium tracking-[.14em] text-[#a9c4c0] uppercase">Staff portal</small>
        </span>
        <button type="button" onClick={onClose} aria-label="Close menu" className="rounded-md p-1.5 text-[#a9c4c0] hover:bg-white/10 hover:text-white md:hidden">
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-4" aria-label="Staff portal">
        {items.map((item) =>
          isGroup(item) ? (
            <SidebarGroup
              key={item.id}
              group={item}
              open={openGroups.includes(item.id)}
              onToggle={() => toggle(item.id)}
              badges={badges}
              pathname={pathname}
              search={search}
            />
          ) : (
            <SidebarLink key={item.path} link={item} active={isLinkActive(item, pathname, search)} badge={badges[item.path]} />
          )
        )}
      </nav>
    </aside>
  );
}
