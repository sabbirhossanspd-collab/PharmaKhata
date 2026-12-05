"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { VisitTracker } from "@/components/analytics/VisitTracker";
import { PharmaLogo } from "@/components/landing/PharmaLogo";
import {
  formatSupabaseAuthError,
  getSupabaseBrowserClient,
} from "@/lib/supabase/client";

async function resolvePostLoginPath(user: User): Promise<"/admin" | "/app"> {
  if (user.app_metadata?.role === "super_admin") {
    return "/admin";
  }

  try {
    const supabase = getSupabaseBrowserClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role === "super_admin") {
      return "/admin";
    }
  } catch {
    // Fall back to /app if profile lookup fails.
  }

  return "/app";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data } = await supabase.auth.getSession();
        if (active && data.session?.user) {
          const target = await resolvePostLoginPath(data.session.user);
          if (active) router.replace(target);
        }
      } catch {
        // Ignore if env vars are missing during preview.
      }
    };
    void checkSession();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(
          formatSupabaseAuthError(
            error,
            "ইমেইল বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।"
          )
        );
        return;
      }

      if (data.user) {
        const target = await resolvePostLoginPath(data.user);
        router.replace(target);
        return;
      }

      router.replace("/app");
    } catch (err) {
      setErrorMsg(
        formatSupabaseAuthError(err, "লগইন করা যায়নি। আবার চেষ্টা করুন।")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <VisitTracker />
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <PharmaLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>হোমপেজে ফিরুন</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.08)]">
          <h1 className="text-xl font-bold text-slate-900">
            আপনার ফার্মেসিতে লগইন করুন
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            আপনার নিবন্ধিত ইমেইল ও পাসওয়ার্ড দিয়ে ড্যাশবোর্ডে প্রবেশ করুন।
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                ইমেইল *
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pharmacy@example.com"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                পাসওয়ার্ড *
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
            >
              <span>{loading ? "লগইন হচ্ছে..." : "লগইন করুন"}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-5 border-t border-[#E2E8F0] pt-4 text-center text-xs text-slate-500">
            নতুন ফার্মেসি?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#059669] hover:underline"
            >
              ফ্রি শুরু করুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
