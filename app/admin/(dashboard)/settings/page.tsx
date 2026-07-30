import SettingsForm from "@/components/admin/SettingsForm";
import AccountForm from "@/components/admin/AccountForm";
import { getSettings } from "@/lib/settings";
import { getSession } from "@/lib/auth";

export default async function AdminSettingsPage() {
  const [settings, session] = await Promise.all([getSettings(), getSession()]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-2xl font-bold mb-6">Site settings</h1>
        <SettingsForm
          initial={{
            siteName: settings.siteName,
            tagline: settings.tagline,
            aboutText: settings.aboutText,
            footerNote: settings.footerNote,
          }}
        />
      </div>

      <div>
        <h2 className="font-display text-xl font-bold mb-2">Admin account</h2>
        <p className="text-sm text-ink-muted mb-4">
          Change your login username and/or password. Your current password is required to confirm any change.
        </p>
        <AccountForm initialUsername={session?.username ?? ""} />
      </div>
    </div>
  );
}
