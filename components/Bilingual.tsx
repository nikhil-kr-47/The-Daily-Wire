"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function Bilingual({ en, hi }: { en: string; hi?: string | null }) {
  const { lang } = useLanguage();
  return <>{lang === "hi" && hi ? hi : en}</>;
}
