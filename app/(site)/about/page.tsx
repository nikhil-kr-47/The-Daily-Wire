import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <div className="py-10 max-w-2xl mx-auto">
      <h1 className="font-display text-3xl font-bold mb-2">About {settings.siteName}</h1>
      <p className="text-ink-muted mb-8">{settings.tagline}</p>

      {settings.aboutText ? (
        <div className="prose-article whitespace-pre-line">{settings.aboutText}</div>
      ) : (
        <p className="text-ink-muted">
          This page hasn't been filled in yet — add your About text from{" "}
          <span className="font-medium">Admin → Settings</span>.
        </p>
      )}
    </div>
  );
}
