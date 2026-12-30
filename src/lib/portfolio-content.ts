import { z } from "zod";

import type { SiteContent } from "./site-content";

export const ACCENTS = ["accent", "sky", "amber"] as const;
export type Accent = (typeof ACCENTS)[number];

export const ACCENT_LABELS: Record<Accent, string> = {
  accent: "Green",
  sky: "Blue",
  amber: "Amber",
};

// Full class names so Tailwind keeps them in the stylesheet.
export const ACCENT_TEXT: Record<Accent, string> = {
  accent: "text-accent",
  sky: "text-sky",
  amber: "text-amber",
};

export const ACCENT_BG: Record<Accent, string> = {
  accent: "bg-accent",
  sky: "bg-sky",
  amber: "bg-amber",
};

export function toAccent(value: string): Accent {
  return (ACCENTS as readonly string[]).includes(value) ? (value as Accent) : "accent";
}

export type Position = {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD, or null while the position is current */
  endDate: string | null;
  accent: Accent;
};

export type Achievement = {
  id: string;
  featured: boolean;
  eyebrow: string;
  title: string;
  titleHighlight: string;
  description: string;
  /** YYYY-MM-DD */
  awardedOn: string | null;
  accent: Accent;
  sortOrder: number;
};

export type PortfolioContent = {
  positions: Position[];
  achievements: Achievement[];
  site: SiteContent;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseParts(value: string): { year: string; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(value);
  if (!match) return null;
  const year = match[1] ?? "";
  const month = Number(match[2]);
  const day = Number(match[3] ?? "1");
  if (month < 1 || month > 12) return null;
  return { year, month, day };
}

function monthYear(value: string): string {
  const parts = parseParts(value);
  if (!parts) return value;
  return `${(MONTHS[parts.month - 1] ?? "").toUpperCase()} ${parts.year}`;
}

/** "DEC 2024 — PRESENT" */
export function formatPeriod(startDate: string, endDate: string | null): string {
  return `${monthYear(startDate)} — ${endDate ? monthYear(endDate) : "PRESENT"}`;
}

/** "FinSurge Pvt. Ltd. · Nagercoil" */
export function formatCompanyLine(company: string, location: string): string {
  return location.trim() ? `${company} · ${location.trim()}` : company;
}

/** { day: "19 Dec", year: "2026" } */
export function formatAwardDate(awardedOn: string | null): { day: string; year: string } | null {
  if (!awardedOn) return null;
  const parts = parseParts(awardedOn);
  if (!parts) return null;
  return { day: `${parts.day} ${MONTHS[parts.month - 1] ?? ""}`, year: parts.year };
}

/** "2024-12-01" -> "2024-12" for a month field */
export function toMonthValue(date: string | null): string {
  return date ? date.slice(0, 7) : "";
}

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Pick a month");
const accentSchema = z.enum(ACCENTS);

export const positionInputSchema = z
  .object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(1, "Add a job title").max(120, "Keep it under 120 characters"),
    company: z.string().trim().min(1, "Add the company").max(120, "Keep it under 120 characters"),
    location: z.string().trim().max(120, "Keep it under 120 characters"),
    description: z.string().trim().max(1200, "Keep it under 1200 characters"),
    startMonth: monthSchema,
    endMonth: monthSchema.nullable(),
    accent: accentSchema,
  })
  .refine((value) => value.endMonth === null || value.endMonth >= value.startMonth, {
    message: "The end month can't be before the start month",
    path: ["endMonth"],
  });
export type PositionInput = z.infer<typeof positionInputSchema>;

export const achievementInputSchema = z.object({
  id: z.string().uuid().optional(),
  featured: z.boolean(),
  eyebrow: z.string().trim().max(120, "Keep it under 120 characters"),
  title: z.string().trim().min(1, "Add a title").max(120, "Keep it under 120 characters"),
  titleHighlight: z.string().trim().max(40, "Keep it under 40 characters"),
  description: z.string().trim().max(600, "Keep it under 600 characters"),
  awardedOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date")
    .nullable(),
  accent: accentSchema,
});
export type AchievementInput = z.infer<typeof achievementInputSchema>;

/** First message per field, for showing under the inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
