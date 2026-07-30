"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AccountForm({ initialUsername }: { initialUsername: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newUsername, setNewUsername] = useState(initialUsername);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);

    if (newPassword && newPassword !== confirmPassword) {
      setError("New password and confirmation don't match.");
      return;
    }
    if (newPassword && newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    setSaving(true);
    const res = await fetch("/api/auth/credentials", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword,
        newUsername,
        newPassword: newPassword || undefined,
        confirmPassword: confirmPassword || undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);

    if (!res.ok) {
      setError(data.error || "Something went wrong.");
      return;
    }

    // Don't leave passwords sitting in state after a successful save.
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSaved(true);
    router.refresh(); // picks up the new username shown in the sidebar
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 max-w-xl bg-surface border border-border rounded-lg p-5"
    >
      <div>
        <label className="block text-sm font-medium mb-1">Username</label>
        <input
          value={newUsername}
          onChange={(e) => {
            setNewUsername(e.target.value);
            setSaved(false);
          }}
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">New password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            setSaved(false);
          }}
          placeholder="Leave blank to keep your current password"
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Confirm new password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setSaved(false);
          }}
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div className="pt-2 border-t border-border">
        <label className="block text-sm font-medium mb-1">Current password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value);
            setSaved(false);
          }}
          required
          placeholder="Required to confirm any change above"
          className="w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2.5 rounded-md bg-accent text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Update account"}
        </button>
        {saved && <span className="text-sm text-live">Saved.</span>}
      </div>
    </form>
  );
}
