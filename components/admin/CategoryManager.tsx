"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Category = { id: string; name: string; nameHi: string | null; slug: string; _count: { articles: number } };

export default function CategoryManager({ categories }: { categories: Category[] }) {
  const [name, setName] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editValueHi, setEditValueHi] = useState("");
  const [rowError, setRowError] = useState<{ id: string; message: string } | null>(null);
  const router = useRouter();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return;

    setSaving(true);
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, nameHi }),
    });
    setSaving(false);

    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Couldn't create category.");
      return;
    }

    setName("");
    setNameHi("");
    router.refresh();
  }

  function startEdit(c: Category) {
    setEditingId(c.id);
    setEditValue(c.name);
    setEditValueHi(c.nameHi ?? "");
    setRowError(null);
  }

  async function saveEdit(id: string) {
    if (!editValue.trim()) return;
    const res = await fetch(`/api/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editValue, nameHi: editValueHi }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setRowError({ id, message: d.error || "Couldn't rename category." });
      return;
    }
    setEditingId(null);
    router.refresh();
  }

  async function handleDelete(c: Category) {
    if (!confirm(`Delete "${c.name}"?`)) return;
    const res = await fetch(`/api/categories/${c.id}`, { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setRowError({ id: c.id, message: d.error || "Couldn't delete category." });
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid sm:grid-cols-[1fr_280px] gap-8">
      <div className="bg-surface border border-border rounded-lg divide-y divide-border">
        {categories.length === 0 ? (
          <p className="p-5 text-sm text-ink-muted">No categories yet.</p>
        ) : (
          categories.map((c) => (
            <div key={c.id} className="px-4 py-3">
              {editingId === c.id ? (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    placeholder="English name"
                    className="flex-1 rounded-md border border-border px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-accent"
                  />
                  <input
                    value={editValueHi}
                    onChange={(e) => setEditValueHi(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit(c.id)}
                    placeholder="Hindi name (optional)"
                    className="flex-1 rounded-md border border-border px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-accent"
                  />
                  <div className="flex items-center gap-3 text-xs font-medium shrink-0">
                    <button onClick={() => saveEdit(c.id)} className="text-accent hover:underline">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-ink-muted hover:underline">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="font-medium">{c.name}</span>
                    {c.nameHi && <span className="text-sm text-ink-muted ml-2">({c.nameHi})</span>}
                    <span className="text-xs text-ink-muted ml-2">
                      /{c.slug} · {c._count.articles} article{c._count.articles === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-xs font-medium">
                    <button onClick={() => startEdit(c)} className="text-ink-muted hover:text-accent">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(c)} className="text-ink-muted hover:text-danger">
                      Delete
                    </button>
                  </div>
                </div>
              )}
              {rowError?.id === c.id && <p className="text-xs text-danger mt-1.5">{rowError.message}</p>}
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleCreate} className="bg-surface border border-border rounded-lg p-5 h-fit space-y-3">
        <h2 className="font-display text-base font-semibold">New category</h2>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Politics"
          className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
        />
        <input
          value={nameHi}
          onChange={(e) => setNameHi(e.target.value)}
          placeholder="Hindi name (optional)"
          className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
        />
        {error && <p className="text-sm text-danger">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="w-full bg-accent text-white text-sm font-medium rounded-md py-2 hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Adding…" : "Add category"}
        </button>
      </form>
    </div>
  );
}
