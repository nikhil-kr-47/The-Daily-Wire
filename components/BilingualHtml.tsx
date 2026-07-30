"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function BilingualHtml({
  en,
  hi,
  className,
}: {
  en: string;
  hi?: string | null;
  className?: string;
}) {
  const { lang } = useLanguage();
  const html = lang === "hi" && hi ? hi : en;
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
