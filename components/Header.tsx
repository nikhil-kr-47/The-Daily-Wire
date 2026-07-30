"use client";

import Link from "next/link";
import { useState } from "react";
import SearchBar from "@/components/SearchBar";
import LanguageToggle from "@/components/LanguageToggle";
import { useLanguage } from "@/components/LanguageProvider";

type Category = { name: string; nameHi?: string | null; slug: string };

export default function Header({
  categories,
  siteName,
}: {
  categories: Category[];
  siteName: string;
}) {
  const [open, setOpen] = useState(false);
  const { lang } = useLanguage();

  return (
    <header className="bg-masthead text-white relative">
      <div className="max-w-content mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link href="/" className="font-display text-2xl font-bold tracking-tight truncate">
            {siteName}
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="text-white/85 hover:text-white transition-colors whitespace-nowrap"
              >
                {lang === "hi" && c.nameHi ? c.nameHi : c.name}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <div className="w-52">
              <SearchBar compact />
            </div>
            <LanguageToggle />
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <LanguageToggle />
            <button
              className="p-2 -mr-2"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="sr-only">Toggle menu</span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {open ? (
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                ) : (
                  <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden absolute inset-x-0 top-full bg-masthead border-t border-white/10 px-4 pb-4 shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="pt-3 pb-2">
            <SearchBar compact onNavigate={() => setOpen(false)} />
          </div>
          <nav className="flex flex-col">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="py-2.5 text-white/85 hover:text-white border-b border-white/10 last:border-0"
                onClick={() => setOpen(false)}
              >
                {lang === "hi" && c.nameHi ? c.nameHi : c.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
