"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center text-xs font-semibold border border-white/25 rounded-full overflow-hidden shrink-0">
      <button
        onClick={() => setLang("en")}
        className={`px-2.5 py-1 transition-colors ${lang === "en" ? "bg-white text-masthead" : "text-white/70 hover:text-white"}`}
      >
        EN
      </button>
      <button
        onClick={() => setLang("hi")}
        className={`px-2.5 py-1 transition-colors ${lang === "hi" ? "bg-white text-masthead" : "text-white/70 hover:text-white"}`}
      >
        हिं
      </button>
    </div>
  );
}
