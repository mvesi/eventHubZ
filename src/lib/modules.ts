import type { LucideIcon } from "lucide-react";
import {
  CalendarClock,
  ListChecks,
  Package,
  Map as MapIcon,
  Phone,
  Grid3x3,
  Activity,
  Star,
  FileText,
  Search,
  HeartHandshake,
  MessageSquare,
} from "lucide-react";

/**
 * The module registry powers the bottom nav and the per-module page. Each module
 * (aside from the primary Dashboard) gets a typed slot so adding a new one is a
 * one-line change here + a view component in features/modules.
 */
export type ModuleId =
  | "dashboard"
  | "agenda"
  | "shipping"
  | "floor-plans"
  | "contacts"
  | "breakouts"
  | "activities"
  | "vips"
  | "beos"
  | "lost-found"
  | "gratuities"
  | "suggestions";

export interface ModuleDef {
  id: ModuleId;
  label: string;
  short: string;
  icon: LucideIcon;
  /** Higher = more important. The top 4-5 land in the bottom nav. */
  priority: number;
  /** True once the module is fully wired in v1. */
  ready: boolean;
  /** Short summary shown on the scaffolded placeholder view. */
  summary: string;
  /** The spec fields the module will expose once built out. */
  fields?: string[];
}

export const MODULES: Record<ModuleId, ModuleDef> = {
  dashboard: {
    id: "dashboard",
    label: "Show Flow",
    short: "Flow",
    icon: CalendarClock,
    priority: 100,
    ready: true,
    summary: "The primary real-time run of show.",
  },
  agenda: {
    id: "agenda",
    label: "Agenda",
    short: "Agenda",
    icon: ListChecks,
    priority: 90,
    ready: false,
    summary: "Client-facing program schedule with internal/client toggle.",
    fields: ["Date", "Time", "Location", "Description"],
  },
  shipping: {
    id: "shipping",
    label: "Shipping",
    short: "Ship",
    icon: Package,
    priority: 70,
    ready: false,
    summary: "Track vendor shipments with status indicators and tracking links.",
    fields: ["Vendor", "Description", "Boxes", "Tracking #", "Carrier", "ETA", "Delivery"],
  },
  "floor-plans": {
    id: "floor-plans",
    label: "Floor Plans",
    short: "Floors",
    icon: MapIcon,
    priority: 40,
    ready: false,
    summary: "Upload and view PDF floor plans with pinch/zoom.",
    fields: ["PDF upload", "Mobile viewer", "Annotations"],
  },
  contacts: {
    id: "contacts",
    label: "Contacts",
    short: "Contacts",
    icon: Phone,
    priority: 60,
    ready: false,
    summary: "Hotel staff directory with tap-to-call and favorites.",
    fields: ["Name", "Title", "Phone", "Email", "Photo"],
  },
  breakouts: {
    id: "breakouts",
    label: "Breakouts",
    short: "Breakouts",
    icon: Grid3x3,
    priority: 45,
    ready: false,
    summary: "Breakout sessions deep-linked to BEO details.",
    fields: ["Date", "Start", "End", "Location", "Topic", "BEO link"],
  },
  activities: {
    id: "activities",
    label: "Activities",
    short: "Activity",
    icon: Activity,
    priority: 35,
    ready: false,
    summary: "Operational and guest activities with ownership clarity.",
    fields: ["Name", "Start/End", "Meeting location", "Assignee", "External contact"],
  },
  vips: {
    id: "vips",
    label: "VIPs",
    short: "VIPs",
    icon: Star,
    priority: 50,
    ready: false,
    summary: "Client and high-priority guest profiles.",
    fields: ["Name", "Title", "Photo", "Notes"],
  },
  beos: {
    id: "beos",
    label: "BEOs",
    short: "BEOs",
    icon: FileText,
    priority: 55,
    ready: false,
    summary: "Upload BEOs and extract details with AI.",
    fields: ["Upload PDF", "AI extraction", "Search by date/time/location", "Link to schedule"],
  },
  "lost-found": {
    id: "lost-found",
    label: "Lost & Found",
    short: "Lost",
    icon: Search,
    priority: 25,
    ready: false,
    summary: "Visual-first lost item logging with claim status.",
    fields: ["Photo", "Description", "Where found", "Found by", "Storage location", "Status"],
  },
  gratuities: {
    id: "gratuities",
    label: "Gratuities",
    short: "Tips",
    icon: HeartHandshake,
    priority: 20,
    ready: false,
    summary: "Log helpful hotel staff for post-event tipping decisions.",
    fields: ["Staff name", "Role", "Contribution notes", "Suggested amount"],
  },
  suggestions: {
    id: "suggestions",
    label: "Feedback",
    short: "Feedback",
    icon: MessageSquare,
    priority: 15,
    ready: false,
    summary: "Capture on-the-ground improvement suggestions with photos.",
    fields: ["Suggestion", "Photos", "Category", "Timestamp", "Attribution"],
  },
};

export const NAV_PRIMARY: ModuleId[] = ["dashboard", "agenda", "shipping", "contacts", "beos"];

export const ALL_MODULE_IDS = Object.keys(MODULES) as ModuleId[];
