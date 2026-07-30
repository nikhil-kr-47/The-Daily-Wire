import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Public on purpose: any visitor clicking an ad triggers this, so it must
// not require an admin session. Middleware explicitly excludes this path.
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  try {
    await db.ad.update({
      where: { id: params.id },
      data: { clicks: { increment: 1 } },
    });
  } catch {
    // Non-critical - never block the visitor's navigation over a tracking failure.
  }
  return NextResponse.json({ ok: true });
}
