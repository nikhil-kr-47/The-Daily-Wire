import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const data = await req.json();

  const ad = await db.ad.update({
    where: { id: params.id },
    data: {
      title: data.title,
      imageUrl: data.imageUrl,
      linkUrl: data.linkUrl,
      placement: data.placement,
      isActive: data.isActive,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
    },
  });

  return NextResponse.json(ad);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await db.ad.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
