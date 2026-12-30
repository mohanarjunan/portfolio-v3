import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  isAdminUnlocked,
  isPasscodeConfigured,
  lockAdminSession,
  unlockWithPasscode,
} from "./admin.server";
import {
  achievementInputSchema,
  positionInputSchema,
  type PortfolioContent,
} from "./portfolio-content";
import { fetchPortfolioContent } from "./portfolio.server";
import { SECTION_KEYS, SECTION_SCHEMAS } from "./site-content";
import type { Json } from "@/integrations/supabase/types";

export type AdminState =
  | { unlocked: false; configured: boolean }
  | { unlocked: true; content: PortfolioContent };

export type WriteResult = { ok: true } | { ok: false; locked: boolean; message: string };

const LOCKED: WriteResult = {
  ok: false,
  locked: true,
  message: "The dashboard is locked. Enter the passcode again.",
};

function failed(message: string): WriteResult {
  console.error(message);
  return { ok: false, locked: false, message: "That didn't save. Please try again." };
}

const idSchema = z.object({ id: z.string().uuid() });

export const getAdminState = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminState> => {
    if (!(await isAdminUnlocked())) {
      return { unlocked: false, configured: isPasscodeConfigured() };
    }
    return { unlocked: true, content: await fetchPortfolioContent(supabaseAdmin) };
  },
);

export const unlockAdmin = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ passcode: z.string().max(200) }).parse(data))
  .handler(async ({ data }) => unlockWithPasscode(data.passcode));

export const lockAdmin = createServerFn({ method: "POST" }).handler(async () => {
  await lockAdminSession();
  return { ok: true as const };
});

export const savePosition = createServerFn({ method: "POST" })
  .inputValidator((data) => positionInputSchema.parse(data))
  .handler(async ({ data }): Promise<WriteResult> => {
    if (!(await isAdminUnlocked())) return LOCKED;
    const row = {
      title: data.title,
      company: data.company,
      location: data.location,
      description: data.description,
      start_date: `${data.startMonth}-01`,
      end_date: data.endMonth ? `${data.endMonth}-01` : null,
      accent: data.accent,
    };
    const { error } = data.id
      ? await supabaseAdmin.from("positions").update(row).eq("id", data.id)
      : await supabaseAdmin.from("positions").insert(row);
    return error ? failed(error.message) : { ok: true };
  });

export const deletePosition = createServerFn({ method: "POST" })
  .inputValidator((data) => idSchema.parse(data))
  .handler(async ({ data }): Promise<WriteResult> => {
    if (!(await isAdminUnlocked())) return LOCKED;
    const { error } = await supabaseAdmin.from("positions").delete().eq("id", data.id);
    return error ? failed(error.message) : { ok: true };
  });

export const saveAchievement = createServerFn({ method: "POST" })
  .inputValidator((data) => achievementInputSchema.parse(data))
  .handler(async ({ data }): Promise<WriteResult> => {
    if (!(await isAdminUnlocked())) return LOCKED;
    const row = {
      featured: data.featured,
      eyebrow: data.eyebrow,
      title: data.title,
      title_highlight: data.titleHighlight,
      description: data.description,
      awarded_on: data.awardedOn,
      accent: data.accent,
    };
    if (data.id) {
      const { error } = await supabaseAdmin.from("achievements").update(row).eq("id", data.id);
      return error ? failed(error.message) : { ok: true };
    }
    const last = await supabaseAdmin
      .from("achievements")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1);
    if (last.error) return failed(last.error.message);
    const sortOrder = (last.data[0]?.sort_order ?? -1) + 1;
    const { error } = await supabaseAdmin
      .from("achievements")
      .insert({ ...row, sort_order: sortOrder });
    return error ? failed(error.message) : { ok: true };
  });

export const deleteAchievement = createServerFn({ method: "POST" })
  .inputValidator((data) => idSchema.parse(data))
  .handler(async ({ data }): Promise<WriteResult> => {
    if (!(await isAdminUnlocked())) return LOCKED;
    const { error } = await supabaseAdmin.from("achievements").delete().eq("id", data.id);
    return error ? failed(error.message) : { ok: true };
  });

export const moveAchievement = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ id: z.string().uuid(), direction: z.enum(["up", "down"]) }).parse(data),
  )
  .handler(async ({ data }): Promise<WriteResult> => {
    if (!(await isAdminUnlocked())) return LOCKED;
    const list = await supabaseAdmin
      .from("achievements")
      .select("id, sort_order")
      .order("sort_order")
      .order("created_at")
      .order("id");
    if (list.error) return failed(list.error.message);
    const ids = list.data.map((row) => row.id);
    const from = ids.indexOf(data.id);
    const to = data.direction === "up" ? from - 1 : from + 1;
    if (from < 0 || to < 0 || to >= ids.length) return { ok: true };
    ids.splice(to, 0, ...ids.splice(from, 1));
    for (const [index, id] of ids.entries()) {
      if (list.data.find((row) => row.id === id)?.sort_order === index) continue;
      const { error } = await supabaseAdmin
        .from("achievements")
        .update({ sort_order: index })
        .eq("id", id);
      if (error) return failed(error.message);
    }
    return { ok: true };
  });

export const saveSiteSection = createServerFn({ method: "POST" })
  .inputValidator((data) => {
    const { key, content } = z.object({ key: z.enum(SECTION_KEYS), content: z.unknown() }).parse(data);
    return { key, content: SECTION_SCHEMAS[key].parse(content) as NonNullable<Json> };
  })
  .handler(async ({ data }): Promise<WriteResult> => {
    if (!(await isAdminUnlocked())) return LOCKED;
    const { error } = await supabaseAdmin
      .from("site_sections")
      .upsert({ key: data.key, content: data.content, updated_at: new Date().toISOString() });
    return error ? failed(error.message) : { ok: true };
  });

export type UploadResult = { ok: true; url: string } | { ok: false; message: string };

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export const uploadResume = createServerFn({ method: "POST" })
  .inputValidator((data) => {
    if (!(data instanceof FormData)) throw new Error("Expected a file upload.");
    const file = data.get("file");
    if (!(file instanceof File)) throw new Error("Expected a file upload.");
    return { file };
  })
  .handler(async ({ data }): Promise<UploadResult> => {
    if (!(await isAdminUnlocked())) return { ok: false, message: LOCKED.message };
    const { file } = data;
    if (file.size === 0 || file.size > MAX_RESUME_BYTES) {
      return { ok: false, message: "The résumé must be a PDF of 5 MB or less." };
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const isPdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
    if (!isPdf) return { ok: false, message: "That file isn't a PDF." };
    const path = `resume-${Date.now()}.pdf`;
    const { error } = await supabaseAdmin.storage
      .from("resume")
      .upload(path, bytes, { contentType: "application/pdf", upsert: false });
    if (error) {
      console.error(error.message);
      return { ok: false, message: "The upload didn't go through. Please try again." };
    }
    return { ok: true, url: `/api/public/resume/${path}` };
  });
