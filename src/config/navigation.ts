import type { Permission } from "../services/auth/auth.types";

export type NavIcon =
  | "dashboard"
  | "inbox"
  | "enquiries"
  | "tasks"
  | "work"
  | "programs"
  | "events"
  | "impact"
  | "gallery"
  | "volunteers"
  | "donations"
  | "website"
  | "settings"
  | "content"
  | "legal"
  | "admin"
  | "users"
  | "roles"
  | "logs";

export type NavLinkItem = {
  label: string;
  /** May carry a query, e.g. "/content?tab=general". */
  path: string;
  icon?: NavIcon;
  permission?: Permission;
  /** Extra check on the query string, for links that share a path. */
  isActive?: (params: URLSearchParams) => boolean;
};

export type NavGroup = {
  id: string;
  label: string;
  icon: NavIcon;
  links: NavLinkItem[];
};

/** A top-level entry: a single page, or a group that opens as a dropdown. */
export type NavItem = NavLinkItem | NavGroup;

export const isGroup = (item: NavItem): item is NavGroup => "links" in item;

/** Website content tabs that count as "Site settings" rather than page text. */
const SITE_SETTINGS_TABS = ["general", "navigation", "theme"];
const contentTab = (params: URLSearchParams) => params.get("tab") ?? "general";

export const navigation: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: "dashboard", permission: "dashboard.view" },
  {
    id: "inbox",
    label: "Inbox",
    icon: "inbox",
    links: [
      { label: "Contact messages", path: "/enquiries", icon: "enquiries", permission: "enquiries.view" },
      { label: "Volunteer applications", path: "/volunteers", icon: "volunteers", permission: "volunteers.view" },
      { label: "Donation pledges", path: "/donations", icon: "donations", permission: "donations.view" },
      { label: "Tasks & follow-ups", path: "/tasks", icon: "tasks", permission: "tasks.view" },
    ],
  },
  {
    id: "work",
    label: "Our work",
    icon: "work",
    links: [
      { label: "Programs & projects", path: "/programs", icon: "programs", permission: "programs.view" },
      { label: "Events", path: "/events", icon: "events", permission: "events.view" },
      { label: "Impact stories", path: "/impact", icon: "impact", permission: "impact.view" },
      { label: "Photo gallery", path: "/gallery", icon: "gallery", permission: "gallery.view" },
    ],
  },
  {
    id: "website",
    label: "Website",
    icon: "website",
    links: [
      {
        label: "Site settings",
        path: "/content?tab=general",
        icon: "settings",
        permission: "content.view",
        isActive: (params) => SITE_SETTINGS_TABS.includes(contentTab(params)),
      },
      {
        label: "Page content",
        path: "/content?tab=home",
        icon: "content",
        permission: "content.view",
        isActive: (params) => !SITE_SETTINGS_TABS.includes(contentTab(params)),
      },
      { label: "Legal pages", path: "/legal-pages", icon: "legal", permission: "legalPages.view" },
    ],
  },
  {
    id: "admin",
    label: "Administration",
    icon: "admin",
    links: [
      { label: "Users", path: "/users", icon: "users", permission: "adminUsers.view" },
      { label: "Roles & permissions", path: "/roles", icon: "roles", permission: "roles.view" },
      { label: "Activity logs", path: "/activity-logs", icon: "logs", permission: "activityLogs.view" },
    ],
  },
];

const allowedFor = (permissions: Permission[]) => (link: NavLinkItem) =>
  !link.permission || permissions.includes(link.permission);

/** The navigation trimmed to what this account may open; empty groups are dropped. */
export const visibleNavigation = (permissions: Permission[]): NavItem[] =>
  navigation
    .map((item) => (isGroup(item) ? { ...item, links: item.links.filter(allowedFor(permissions)) } : item))
    .filter((item) => (isGroup(item) ? item.links.length > 0 : allowedFor(permissions)(item)));

export const visibleGroup = (permissions: Permission[], id: string): NavGroup | undefined =>
  visibleNavigation(permissions).find((item): item is NavGroup => isGroup(item) && item.id === id);

const linksOf = (items: NavItem[]): NavLinkItem[] => items.flatMap((item) => (isGroup(item) ? item.links : [item]));

export function isLinkActive(link: NavLinkItem, pathname: string, search: string): boolean {
  const path = link.path.split("?")[0];
  if (pathname !== path && !pathname.startsWith(`${path}/`)) return false;
  return link.isActive ? link.isActive(new URLSearchParams(search)) : true;
}

/** The link for the current page, and the group it sits in. */
export function findActive(items: NavItem[], pathname: string, search: string) {
  for (const item of items) {
    if (isGroup(item)) {
      const link = item.links.find((entry) => isLinkActive(entry, pathname, search));
      if (link) return { group: item, link };
    } else if (isLinkActive(item, pathname, search)) {
      return { group: undefined, link: item };
    }
  }
  return { group: undefined, link: undefined };
}

export const homePath = (permissions: Permission[]): string =>
  linksOf(visibleNavigation(permissions))[0]?.path ?? "/dashboard";
