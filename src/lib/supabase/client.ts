import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

let browserClient: SupabaseClient<Database> | null = null;

/**
 * Returns a singleton browser Supabase client configured via public env vars.
 */
export function getSupabaseBrowserClient(): SupabaseClient<Database> {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase কনফিগারেশন পাওয়া যায়নি। NEXT_PUBLIC_SUPABASE_URL এবং NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY সেট করুন।"
    );
  }

  browserClient = createClient<Database>(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return browserClient;
}

/**
 * Maps raw Supabase / browser network errors into clear Bangla messages.
 */
export function formatSupabaseAuthError(err: unknown, fallback: string): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === "object" && err !== null && "message" in err
        ? String((err as { message?: unknown }).message ?? "")
        : "";

  const lower = raw.toLowerCase();
  if (lower.includes("failed to fetch") || lower.includes("networkerror")) {
    return "সার্ভারের সাথে সংযোগ পাওয়া যাচ্ছে না। মোবাইল ডেটা বা Wi-Fi চেক করে পেজটি রিফ্রেশ দিয়ে আবার চেষ্টা করুন।";
  }
  if (lower.includes("email not confirmed")) {
    return "আপনার ইমেইল এখনো ভেরিফাই করা হয়নি। ইনবক্স চেক করে ভেরিফাই করুন।";
  }
  if (lower.includes("already registered")) {
    return "এই ইমেইল দিয়ে ইতিমধ্যেই অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।";
  }
  return raw || fallback;
}
