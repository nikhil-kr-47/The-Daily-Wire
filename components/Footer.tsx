"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export default function Footer({
  categories,
  siteName,
  footerNote,
}: {
  categories: { name: string; nameHi?: string | null; slug: string }[];
  siteName: string;
  footerNote: string;
}) {
  const { t, lang } = useLanguage();

  return (
    <footer className="bg-masthead text-white/70 mt-16">
      <div className="max-w-content mx-auto px-4 py-10 grid gap-8 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <div className="font-display text-xl font-bold text-white mb-2">{siteName}</div>
          {footerNote && <p className="text-sm leading-relaxed">{footerNote}</p>}
        </div>

        <div>
          <div className="text-white text-sm font-semibold mb-3">{t("sections")}</div>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="hover:text-white transition-colors">
                  {lang === "hi" && c.nameHi ? c.nameHi : c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="text-white text-sm font-semibold mb-3">{t("more")}</div>
          <ul className="space-y-2 text-sm">
            <li><Link href="/search" className="hover:text-white transition-colors">{t("search_link")}</Link></li>
            <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
            <li><Link href="/admin/login" className="hover:text-white transition-colors">{t("admin_link")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} {siteName}. All rights reserved.
      </div>
    </footer>
  );
}
