"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Settings = {
  siteName: string;
  tagline: string;
  aboutText: string;
  footerNote: string;
};

export default function SettingsForm({ initial }: { initial: Settings }) {
  const [data, setData] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setData((d) => ({ ...d, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-xl bg-surface border border-border rounded-lg p-5">
      <div>
        <label className="block text-sm font-medium mb-1">Site name</label>
        <input
          value={data.siteName}
          onChange={(e) => update("siteName", e.target.value)}
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Tagline</label>
        <input
          value={data.tagline}
          onChange={(e) => update("tagline", e.target.value)}
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
          placeholder="Shown under the site name in a few places"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">About page text</label>
        <textarea
          value={data.aboutText}
          onChange={(e) => update("aboutText", e.target.value)}
          rows={6}
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
          placeholder="This shows on the public /about page"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Footer note</label>
        <input
          value={data.footerNote}
          onChange={(e) => update("footerNote", e.target.value)}
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
          placeholder="Optional extra line in the footer, e.g. a contact email"
        />
      </div>

      <div className="flex items-center gap-3 pt-2 border-t border-border">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2.5 rounded-md bg-accent text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
        {saved && <span className="text-sm text-live">Saved.</span>}
      </div>
    </form>
  );
}
