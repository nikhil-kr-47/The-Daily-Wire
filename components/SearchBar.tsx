"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

export default function SearchBar({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const { t } = useLanguage();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
    onNavigate?.();
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t("search_placeholder")}
        className={`w-full rounded-md bg-white/10 placeholder-white/50 text-white border border-white/20 focus:bg-white focus:text-ink focus:placeholder-ink-muted outline-none transition-colors ${
          compact ? "px-3 py-1.5 text-sm" : "px-4 py-2"
        }`}
      />
    </form>
  );
}
