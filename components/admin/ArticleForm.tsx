"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import RichTextEditor from "@/components/admin/RichTextEditor";
import ImageUploader from "@/components/admin/ImageUploader";
import { getVideoEmbedUrl } from "@/lib/utils";

type Category = { id: string; name: string };

type ArticleData = {
  id?: string;
  title: string;
  homepageHeadline: string;
  excerpt: string;
  body: string;
  titleHi: string;
  homepageHeadlineHi: string;
  excerptHi: string;
  bodyHi: string;
  coverImageUrl: string | null;
  videoUrl: string;
  categoryId: string;
  tags: string[];
  isBreaking: boolean;
  isFeatured: boolean;
  published: boolean;
};

const emptyArticle: ArticleData = {
  title: "",
  homepageHeadline: "",
  excerpt: "",
  body: "",
  titleHi: "",
  homepageHeadlineHi: "",
  excerptHi: "",
  bodyHi: "",
  coverImageUrl: null,
  videoUrl: "",
  categoryId: "",
  tags: [],
  isBreaking: false,
  isFeatured: false,
  published: false,
};

export default function ArticleForm({
  categories,
  initialData,
}: {
  categories: Category[];
  initialData?: ArticleData;
}) {
  const isEditing = !!initialData?.id;
  const [data, setData] = useState<ArticleData>(
    initialData ?? { ...emptyArticle, categoryId: categories[0]?.id ?? "" }
  );
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [translating, setTranslating] = useState(false);
  const [translateNote, setTranslateNote] = useState("");
  const router = useRouter();

  function update<K extends keyof ArticleData>(key: K, value: ArticleData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  function addTag() {
    const tag = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (tag && !data.tags.includes(tag)) {
      update("tags", [...data.tags, tag]);
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    update("tags", data.tags.filter((t) => t !== tag));
  }

  async function handleSubmit(e: React.FormEvent, publishOverride?: boolean) {
    e.preventDefault();
    setError("");

    if (!data.title.trim()) return setError("Title is required.");
    if (!data.categoryId) return setError("Choose a category.");
    if (!data.body || data.body === "<p></p>") return setError("Article body can't be empty.");

    const payload = {
      ...data,
      published: publishOverride ?? data.published,
    };

    setSaving(true);
    const res = await fetch(isEditing ? `/api/articles/${initialData!.id}` : "/api/articles", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);

    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Something went wrong saving the article.");
      return;
    }

    router.push("/admin/articles");
    router.refresh();
  }

  async function handleDelete() {
    if (!initialData?.id) return;
    if (!confirm("Delete this article? This can't be undone.")) return;
    setDeleting(true);
    await fetch(`/api/articles/${initialData.id}`, { method: "DELETE" });
    router.push("/admin/articles");
    router.refresh();
  }

  async function handleTranslate() {
    if (!data.title.trim() && !data.body.trim()) {
      setTranslateNote("Write the English title/body first, then translate.");
      return;
    }

    setTranslating(true);
    setTranslateNote("");

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title,
          homepageHeadline: data.homepageHeadline,
          excerpt: data.excerpt,
          body: data.body,
        }),
      });

      if (!res.ok) {
        setTranslateNote("Translation service didn't respond - try again in a moment, or write the Hindi text manually below.");
        return;
      }

      const result = await res.json();
      const missed: string[] = [];

      if (data.title && !result.titleHi) missed.push("title");
      if (data.excerpt && !result.excerptHi) missed.push("excerpt");
      if (data.body && !result.bodyHi) missed.push("body");

      setData((d) => ({
        ...d,
        titleHi: result.titleHi || d.titleHi,
        homepageHeadlineHi: result.homepageHeadlineHi || d.homepageHeadlineHi,
        excerptHi: result.excerptHi || d.excerptHi,
        bodyHi: result.bodyHi || d.bodyHi,
      }));

      setTranslateNote(
        missed.length > 0
          ? `Translated, but couldn't get the ${missed.join(" and ")} - fill those in manually below.`
          : "Translated. Review below before publishing - machine translation isn't always perfect."
      );
    } catch {
      setTranslateNote("Couldn't reach the translation service - check your connection, or write the Hindi text manually below.");
    } finally {
      setTranslating(false);
    }
  }

  const videoPreview = data.videoUrl ? getVideoEmbedUrl(data.videoUrl) : null;
  const hasHindiContent = !!(data.titleHi || data.excerptHi || data.bodyHi || data.homepageHeadlineHi);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      {error && (
        <div className="bg-danger/10 border border-danger/30 text-danger text-sm rounded-md px-3 py-2">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <input
          value={data.title}
          onChange={(e) => update("title", e.target.value)}
          required
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent text-lg font-medium"
          placeholder="Article title"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Homepage headline <span className="text-ink-muted font-normal">(optional — overrides how it reads on the homepage)</span>
        </label>
        <input
          value={data.homepageHeadline}
          onChange={(e) => update("homepageHeadline", e.target.value)}
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
          placeholder="Leave blank to use the title above"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            value={data.categoryId}
            onChange={(e) => update("categoryId", e.target.value)}
            required
            className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent bg-white"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Excerpt <span className="text-ink-muted font-normal">(optional)</span></label>
          <input
            value={data.excerpt}
            onChange={(e) => update("excerpt", e.target.value)}
            className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
            placeholder="Short summary for cards and SEO"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Cover image <span className="text-ink-muted font-normal">(optional)</span></label>
        <ImageUploader value={data.coverImageUrl} onChange={(url) => update("coverImageUrl", url)} />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Video URL <span className="text-ink-muted font-normal">(optional — YouTube or Vimeo link)</span></label>
        <input
          value={data.videoUrl}
          onChange={(e) => update("videoUrl", e.target.value)}
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
          placeholder="https://www.youtube.com/watch?v=…"
        />
        {data.videoUrl && !videoPreview && (
          <p className="text-sm text-danger mt-1">Couldn't recognize that as a YouTube or Vimeo link.</p>
        )}
        {videoPreview && (
          <div className="relative w-full aspect-video rounded-md overflow-hidden mt-2 bg-black">
            <iframe src={videoPreview} className="absolute inset-0 w-full h-full" allowFullScreen title="Video preview" />
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Body</label>
        <RichTextEditor value={data.body} onChange={(html) => update("body", html)} />
      </div>

      <details className="rounded-md border border-border" open={hasHindiContent}>
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium bg-paper rounded-md">
          Hindi version <span className="text-ink-muted font-normal">(optional — click "Translate to Hindi" below, or write it yourself. Leave blank to fall back to English.)</span>
        </summary>
        <div className="p-4 space-y-4 border-t border-border">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleTranslate}
              disabled={translating}
              className="px-3 py-2 rounded-md bg-masthead text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              {translating ? "Translating…" : "Translate to Hindi"}
            </button>
            {translateNote && <p className="text-sm text-ink-muted">{translateNote}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">शीर्षक (Title in Hindi)</label>
            <input
              value={data.titleHi}
              onChange={(e) => update("titleHi", e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">होमपेज हेडलाइन (Homepage headline in Hindi)</label>
            <input
              value={data.homepageHeadlineHi}
              onChange={(e) => update("homepageHeadlineHi", e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">सारांश (Excerpt in Hindi)</label>
            <input
              value={data.excerptHi}
              onChange={(e) => update("excerptHi", e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">पूरा लेख (Body in Hindi)</label>
            <RichTextEditor value={data.bodyHi} onChange={(html) => update("bodyHi", html)} />
          </div>
        </div>
      </details>

      <div>
        <label className="block text-sm font-medium mb-1">Tags</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {data.tags.map((tag) => (
            <span key={tag} className="flex items-center gap-1 text-xs bg-paper border border-border rounded-full px-3 py-1">
              #{tag}
              <button type="button" onClick={() => removeTag(tag)} className="text-ink-muted hover:text-danger">
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="Add a tag and press Enter"
            className="flex-1 rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
          />
          <button type="button" onClick={addTag} className="px-4 rounded-md border border-border text-sm font-medium hover:bg-paper">
            Add
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-6 bg-paper rounded-md p-4 border border-border">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={data.isBreaking} onChange={(e) => update("isBreaking", e.target.checked)} />
          Breaking news
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={data.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} />
          Featured (homepage hero)
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2 border-t border-border">
        <button
          type="button"
          disabled={saving}
          onClick={(e) => handleSubmit(e, false)}
          className="px-4 py-2.5 rounded-md border border-border text-sm font-medium hover:bg-paper disabled:opacity-50"
        >
          Save draft
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={(e) => handleSubmit(e, true)}
          className="px-4 py-2.5 rounded-md bg-accent text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : data.published ? "Update & keep published" : "Publish"}
        </button>
        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="ml-auto text-sm text-danger hover:underline disabled:opacity-50"
          >
            {deleting ? "Deleting…" : "Delete article"}
          </button>
        )}
      </div>
    </form>
  );
}
