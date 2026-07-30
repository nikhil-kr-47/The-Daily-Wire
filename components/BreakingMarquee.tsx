"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

type Item = { title: string; slug: string };

export default function BreakingMarquee({ items }: { items: Item[] }) {
  const { t } = useLanguage();

  // Render the headline strip twice back-to-back so the loop has no visible
  // seam - as the first copy scrolls fully offscreen, the second is right
  // behind it in the same position.
  const strip = (
    <span className="flex items-center gap-10 pr-10">
      {items.map((item) => (
        <Link key={item.slug} href={`/article/${item.slug}`} className="hover:underline">
          {item.title}
        </Link>
      ))}
    </span>
  );

  return (
    <div className="bg-danger text-white overflow-hidden">
      <div className="max-w-content mx-auto px-4 flex items-center h-10">
        <span className="shrink-0 text-xs font-bold uppercase tracking-wide bg-white/20 rounded px-2 py-1 mr-4">
          {t("breaking")}
        </span>
        <div className="flex-1 overflow-hidden">
          <div className="flex w-max whitespace-nowrap text-sm animate-marquee">
            {strip}
            {strip}
          </div>
        </div>
      </div>
    </div>
  );
}
