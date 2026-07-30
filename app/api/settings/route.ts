import { NextRequest, NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";
import { db } from "@/lib/db";

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json(settings);
}

export async function PATCH(req: NextRequest) {
  const data = await req.json();
  const current = await getSettings();

  const updated = await db.siteSettings.update({
    where: { id: current.id },
    data: {
      siteName: data.siteName || current.siteName,
      tagline: data.tagline ?? current.tagline,
      aboutText: data.aboutText ?? current.aboutText,
      footerNote: data.footerNote ?? current.footerNote,
    },
  });

  return NextResponse.json(updated);
}
