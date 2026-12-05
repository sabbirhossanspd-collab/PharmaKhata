"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const SESSION_ID_KEY = "pharmakhata_visit_session_id";
const TRACKED_PATHS_KEY = "pharmakhata_tracked_paths";
const inFlightPaths = new Set<string>();

function getOrCreateSessionId(): string {
  const existing = window.sessionStorage.getItem(SESSION_ID_KEY);
  if (existing && existing.length >= 8) return existing;

  const created =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  window.sessionStorage.setItem(SESSION_ID_KEY, created);
  return created;
}

function getTrackedPaths(): string[] {
  try {
    const raw = window.sessionStorage.getItem(TRACKED_PATHS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function markPathTracked(path: string): void {
  const existing = getTrackedPaths();
  if (!existing.includes(path)) {
    window.sessionStorage.setItem(
      TRACKED_PATHS_KEY,
      JSON.stringify([...existing, path])
    );
  }
}

function detectDeviceType(): "mobile" | "desktop" {
  if (window.innerWidth < 768) return "mobile";
  if (/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    return "mobile";
  }
  return "desktop";
}

function extractReferrer(): string {
  const raw = document.referrer?.trim();
  if (!raw) return "direct";
  try {
    const refUrl = new URL(raw);
    if (refUrl.origin === window.location.origin) return "direct";
    return refUrl.hostname.replace(/^www\./, "");
  } catch {
    return raw.slice(0, 100);
  }
}

/**
 * Lightweight visitor tracker: logs each public page_path once per browser session
 * and automatically skips visits from logged-in super_admin accounts.
 */
export function VisitTracker() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    let active = true;

    const track = async () => {
      try {
        const tracked = getTrackedPaths();
        if (tracked.includes(pathname) || inFlightPaths.has(pathname)) {
          return;
        }
        inFlightPaths.add(pathname);

        const supabase = getSupabaseBrowserClient();

        // Skip tracking if the current visitor is an authenticated super_admin.
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          if (session.user.app_metadata?.role === "super_admin") {
            markPathTracked(pathname);
            return;
          }
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", session.user.id)
            .maybeSingle();

          if (profile?.role === "super_admin") {
            markPathTracked(pathname);
            return;
          }
        }

        if (!active) return;

        const sessionId = getOrCreateSessionId();
        const deviceType = detectDeviceType();
        const referrer = extractReferrer();

        const { error } = await supabase.from("site_visits").insert({
          session_id: sessionId,
          page_path: pathname,
          referrer,
          device_type: deviceType,
        });

        if (!error) {
          markPathTracked(pathname);
        }
      } catch {
        // Never break public page rendering if analytics insert fails.
      } finally {
        inFlightPaths.delete(pathname);
      }
    };

    void track();
    return () => {
      active = false;
    };
  }, [pathname]);

  return null;
}
