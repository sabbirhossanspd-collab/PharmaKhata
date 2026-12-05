import { CalendarClock, MessageCircle, Wallet } from "lucide-react";

const FEATURES = [
  {
    number: "০১",
    title: "৩০ দিন আগের এক্সপায়ারি অ্যালার্ট",
    description:
      "কোন ওষুধের মেয়াদ ৩০ বা ১৫ দিনের মধ্যে শেষ হচ্ছে তা রঙিন অ্যালার্ট ব্যাজে আগেই দেখুন। মেয়াদোত্তীর্ণ হওয়ার আগেই কোম্পানিতে ফেরত দিয়ে লস বন্ধ করুন।",
    badge: "লস সুরক্ষা",
    badgeTone: "border-amber-200 bg-amber-50 text-amber-700",
    iconBg: "bg-red-50 text-red-600 border-red-100",
    Icon: CalendarClock,
  },
  {
    number: "০২",
    title: "১-ক্লিক WhatsApp রিফিল রিমাইন্ডার",
    description:
      "ডায়াবেটিস, প্রেশার বা গ্যাস্ট্রিকের নিয়মিত রোগীদের ওষুধ শেষ হওয়ার আগেই ১ ক্লিকে ভদ্র বাংলা মেসেজ পাঠান—রেগুলার কাস্টমার আর অন্য দোকানে যাবে না।",
    badge: "বেশি বিক্রি",
    badgeTone: "border-emerald-200 bg-emerald-50 text-[#059669]",
    iconBg: "bg-emerald-50 text-[#059669] border-emerald-100",
    Icon: MessageCircle,
  },
  {
    number: "০৩",
    title: "সহজ দৈনিক ক্যাশবুক",
    description:
      "খাতা-কলমের ঝামেলা ছাড়াই প্রতিদিনের মোট বিক্রি, দোকান খরচ, বাকি এবং হাতে থাকা নিট ক্যাশ (৳) হিসাব রাখুন মাত্র ৩০ সেকেন্ডে।",
    badge: "স্বচ্ছ হিসাব",
    badgeTone: "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600",
    iconBg: "bg-emerald-50 text-[#059669] border-emerald-100",
    Icon: Wallet,
  },
];

/**
 * 3 Core Features grid highlighting expiry control, WhatsApp refills, and cashbook.
 */
export function FeaturesSection() {
  return (
    <section id="features" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
            মূল সুবিধাসমূহ
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            ফার্মেসি পরিচালনার ৩টি সবচেয়ে জরুরি কাজ, এক অ্যাপেই
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            কোনো ভারী কম্পিউটার সফটওয়্যার বা জটিল ট্রেনিং ছাড়াই আপনার হাতের ফোনেই সম্পূর্ণ ফার্মেসি নিয়ন্ত্রণ করুন।
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.Icon;
            return (
              <article
                key={feature.number}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/50 p-6 transition hover:border-slate-300 hover:bg-white hover:shadow-[0_4px_20px_-10px_rgba(15,23,42,0.08)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${feature.iconBg}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${feature.badgeTone}`}
                    >
                      {feature.badge}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold leading-snug text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#E2E8F0] pt-3 text-xs font-medium text-slate-400 tabular-nums">
                  ফিচার {feature.number}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
