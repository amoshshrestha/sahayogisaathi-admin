import {
  BarChart3,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  FileText,
  Globe,
  HandHeart,
  HeartHandshake,
  History,
  Images,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Mail,
  PiggyBank,
  Scale,
  Settings2,
  ShieldCheck,
  Sprout,
  Users,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

import type { NavIcon as NavIconName } from "../config/navigation";

const ICONS: Record<NavIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  inbox: Inbox,
  enquiries: Mail,
  tasks: ClipboardList,
  work: Sprout,
  programs: HeartHandshake,
  events: CalendarDays,
  impact: ChartNoAxesCombined,
  gallery: Images,
  volunteers: HandHeart,
  donations: PiggyBank,
  website: Globe,
  settings: Settings2,
  content: FileText,
  legal: Scale,
  admin: ShieldCheck,
  users: Users,
  roles: KeyRound,
  logs: History,
};

export default function NavIcon({ name, ...props }: { name?: NavIconName } & LucideProps) {
  const Icon = (name && ICONS[name]) || BarChart3;
  return <Icon strokeWidth={1.8} aria-hidden="true" {...props} />;
}
