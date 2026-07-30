import { cache } from "react";
import { db } from "@/lib/db";

// React's cache() memoizes this per request, so calling getSettings() from
// several components on the same page (header, footer, metadata) results
// in one DB query, not several.
export const getSettings = cache(async () => {
  const existing = await db.siteSettings.findFirst();
  if (existing) return existing;
  return db.siteSettings.create({ data: {} });
});
