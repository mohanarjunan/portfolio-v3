import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { toAccent, type Achievement, type PortfolioContent, type Position } from "./portfolio-content";
import { resolveSiteContent } from "./site-content";

type Db = SupabaseClient<Database>;
type PositionRow = Database["public"]["Tables"]["positions"]["Row"];
type AchievementRow = Database["public"]["Tables"]["achievements"]["Row"];

/** Read-only client for the public pages; it sees only what the public may read. */
export function createPublicClient(): Db {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("The backend is not configured.");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export function toPosition(row: PositionRow): Position {
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    location: row.location,
    description: row.description,
    startDate: row.start_date,
    endDate: row.end_date,
    accent: toAccent(row.accent),
  };
}

export function toAchievement(row: AchievementRow): Achievement {
  return {
    id: row.id,
    featured: row.featured,
    eyebrow: row.eyebrow,
    title: row.title,
    titleHighlight: row.title_highlight,
    description: row.description,
    awardedOn: row.awarded_on,
    accent: toAccent(row.accent),
    sortOrder: row.sort_order,
  };
}

export async function fetchPortfolioContent(db: Db): Promise<PortfolioContent> {
  const [positions, achievements, sections] = await Promise.all([
    db
      .from("positions")
      .select("*")
      .order("start_date", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id"),
    db.from("achievements").select("*").order("sort_order").order("created_at").order("id"),
    db.from("site_sections").select("key, content"),
  ]);
  if (positions.error) throw new Error(positions.error.message);
  if (achievements.error) throw new Error(achievements.error.message);
  if (sections.error) throw new Error(sections.error.message);
  return {
    positions: positions.data.map(toPosition),
    achievements: achievements.data.map(toAchievement),
    site: resolveSiteContent(sections.data),
  };
}
