export type TabId = "home" | "medicines" | "patients" | "accounts";

export interface NavTabItem {
  id: TabId;
  label: string;
  subtitle: string;
}

export const NAV_TABS: NavTabItem[] = [
  {
    id: "home",
    label: "হোম",
    subtitle: "দৈনিক সারসংক্ষেপ ও দ্রুত কার্যক্রম",
  },
  {
    id: "medicines",
    label: "ওষুধ",
    subtitle: "ওষুধের তালিকা ও স্টক ব্যবস্থাপনা",
  },
  {
    id: "patients",
    label: "রোগী",
    subtitle: "রোগীর তথ্য ও প্রেসক্রিপশন তালিকা",
  },
  {
    id: "accounts",
    label: "হিসাব",
    subtitle: "বিক্রয়, বাকি ও দৈনিক লেনদেনের খাতা",
  },
];
