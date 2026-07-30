import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Public route (GET isn't behind the admin middleware). To avoid leaking
// internal click analytics or inactive/paused ads to anyone probing the
// API, this only ever returns active ads for a specific placement, and
// strips the internal-only fields (clicks) from the response.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const placement = searchParams.get("placement");

  if (!placement) {
    return NextResponse.json({ error: "placement is required" }, { status: 400 });
  }

  const now = new Date();

  const ads = await db.ad.findMany({
    where: {
      placement: placement as any,
      isActive: true,
      OR: [{ startDate: null }, { startDate: { lte: now } }],
      AND: [{ OR: [{ endDate: null }, { endDate: { gte: now } }] }],
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, imageUrl: true, linkUrl: true, title: true, placement: true },
  });

  return NextResponse.json(ads);
}

export async function POST(req: NextRequest) {
  const data = await req.json();

  if (!data.title || !data.imageUrl || !data.linkUrl || !data.placement) {
    return NextResponse.json(
      { error: "Title, image, link, and placement are required." },
      { status: 400 }
    );
  }

  const ad = await db.ad.create({
    data: {
      title: data.title,
      imageUrl: data.imageUrl,
      linkUrl: data.linkUrl,
      placement: data.placement,
      isActive: data.isActive ?? true,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
    },
  });

  return NextResponse.json(ad, { status: 201 });
}
