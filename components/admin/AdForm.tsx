"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "@/components/admin/ImageUploader";

const PLACEMENTS = [
  { value: "HEADER", label: "Header banner" },
  { value: "HOMEPAGE_TOP", label: "Homepage top" },
  { value: "SIDEBAR", label: "Sidebar" },
  { value: "IN_ARTICLE", label: "Inside article" },
  { value: "FOOTER", label: "Footer" },
];

type AdData = {
  id?: string;
  title: string;
  imageUrl: string | null;
  linkUrl: string;
  placement: string;
  isActive: boolean;
  startDate: string; // yyyy-mm-dd or ""
  endDate: string;
};

const empty: AdData = {
  title: "",
  imageUrl: null,
  linkUrl: "",
  placement: "SIDEBAR",
  isActive: true,
  startDate: "",
  endDate: "",
};

export default function AdForm({ initialData }: { initialData?: AdData }) {
  const isEditing = !!initialData?.id;
  const [data, setData] = useState<AdData>(initialData ?? empty);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  function update<K extends keyof AdData>(key: K, value: AdData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!data.title.trim()) return setError("Give this ad an internal label.");
    if (!data.imageUrl) return setError("Upload a banner image.");
    if (!data.linkUrl.trim()) return setError("Add the link the ad should point to.");

    setSaving(true);
    const res = await fetch(isEditing ? `/api/ads/${initialData!.id}` : "/api/ads", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setSaving(false);

    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Something went wrong saving the ad.");
      return;
    }

    if (!isEditing) setData(empty);
    router.push("/admin/ads");
    router.refresh();
  }

  async function handleDelete() {
    if (!initialData?.id) return;
    if (!confirm("Delete this ad? This can't be undone.")) return;
    setDeleting(true);
    await fetch(`/api/ads/${initialData.id}`, { method: "DELETE" });
    router.push("/admin/ads");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-xl bg-surface border border-border rounded-lg p-5">
      {error && (
        <div className="bg-danger/10 border border-danger/30 text-danger text-sm rounded-md px-3 py-2">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">
          Internal label <span className="text-ink-muted font-normal">(not shown to visitors)</span>
        </label>
        <input
          value={data.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="e.g. Diwali sale banner — Acme Co."
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Banner image</label>
        <ImageUploader value={data.imageUrl} onChange={(url) => update("imageUrl", url)} />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Destination link</label>
        <input
          value={data.linkUrl}
          onChange={(e) => update("linkUrl", e.target.value)}
          placeholder="https://advertiser-site.com"
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Placement</label>
        <select
          value={data.placement}
          onChange={(e) => update("placement", e.target.value)}
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent bg-white"
        >
          {PLACEMENTS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Start date <span className="text-ink-muted font-normal">(optional)</span></label>
          <input
            type="date"
            value={data.startDate}
            onChange={(e) => update("startDate", e.target.value)}
            className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">End date <span className="text-ink-muted font-normal">(optional)</span></label>
          <input
            type="date"
            value={data.endDate}
            onChange={(e) => update("endDate", e.target.value)}
            className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={data.isActive} onChange={(e) => update("isActive", e.target.checked)} />
        Active
      </label>

      <div className="flex items-center gap-3 pt-2 border-t border-border">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2.5 rounded-md bg-accent text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : isEditing ? "Save changes" : "Create ad"}
        </button>
        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="ml-auto text-sm text-danger hover:underline disabled:opacity-50"
          >
            {deleting ? "Deleting…" : "Delete ad"}
          </button>
        )}
      </div>
    </form>
  );
}
