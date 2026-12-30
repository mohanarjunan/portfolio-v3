import { createHash, timingSafeEqual } from "node:crypto";
import { getRequestHeader, useSession } from "@tanstack/react-start/server";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

type AdminSession = { passcodeHash?: string };

export const MIN_PASSCODE_LENGTH = 12;

// Built per call: env is injected per request. The preview runs in an iframe, which
// drops Lax cookies, and Safari drops None cookies unless they are partitioned.
function sessionConfig() {
  const password = process.env["SESSION_SECRET"];
  if (!password) throw new Error("SESSION_SECRET is not set.");
  return {
    password,
    name: "portfolio-admin",
    maxAge: 60 * 60 * 12,
    cookie: {
      httpOnly: true,
      secure: true,
      sameSite: "none" as const,
      partitioned: true,
      path: "/",
    },
  };
}

function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Null keeps the dashboard locked: the passcode is missing or too short to resist guessing. */
function expectedPasscodeHash() {
  const passcode = process.env["ADMIN_PASSCODE"];
  return passcode && passcode.length >= MIN_PASSCODE_LENGTH ? sha256(passcode) : null;
}

export function isPasscodeConfigured() {
  return expectedPasscodeHash() !== null;
}

/** True only while the session holds the hash of the current passcode. */
export async function isAdminUnlocked(): Promise<boolean> {
  const expected = expectedPasscodeHash();
  if (!expected) return false;
  const session = await useSession<AdminSession>(sessionConfig());
  return session.data.passcodeHash === expected.toString("hex");
}

async function takeAttempt(key: string, limit: number, window: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin.rpc("take_sign_in_attempt", {
    _key: key,
    _limit: limit,
    _window: window,
  });
  return !error && data === true;
}

export type UnlockResult = { ok: true } | { ok: false; message: string };

export async function unlockWithPasscode(passcode: string): Promise<UnlockResult> {
  const expected = expectedPasscodeHash();
  if (!expected) {
    return {
      ok: false,
      message: `The admin passcode isn't set yet, or is shorter than ${MIN_PASSCODE_LENGTH} characters.`,
    };
  }

  const address = getRequestHeader("cf-connecting-ip") ?? "none";
  const addressKey = `shared:admin:${address}`;
  const globalKey = "shared:admin";
  const tooMany = { ok: false as const, message: "Too many attempts. Try again in a little while." };
  if (!(await takeAttempt(addressKey, 30, "15 minutes"))) return tooMany;
  if (!(await takeAttempt(globalKey, 3000, "1 hour"))) return tooMany;

  // Compares hashes: timingSafeEqual throws on a length mismatch, and raw length leaks via timing.
  if (!timingSafeEqual(sha256(passcode), expected)) {
    return { ok: false, message: "Incorrect passcode." };
  }

  // Only wrong passcodes may use up the limit.
  await supabaseAdmin.from("sign_in_attempts").delete().eq("key", addressKey);
  await supabaseAdmin.rpc("return_sign_in_attempt", { _key: globalKey });

  const session = await useSession<AdminSession>(sessionConfig());
  await session.update({ passcodeHash: expected.toString("hex") });
  return { ok: true };
}

export async function lockAdminSession() {
  const session = await useSession<AdminSession>(sessionConfig());
  await session.clear();
}
