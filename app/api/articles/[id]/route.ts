import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Public route (GET isn't behind the admin middleware), so it must never
// return a draft. The admin edit page reads drafts via direct DB access
// in the server component instead of calling this route.
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const article = await db.article.findUnique({
    where: { id: params.id },
    include: { category: true },
  });
  if (!article || !article.published) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(article);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const data = await req.json();
  const existing = await db.article.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const wasPublished = existing.published;
  const willBePublished = data.published ?? existing.published;

  const article = await db.article.update({
    where: { id: params.id },
    data: {
      title: data.title,
      homepageHeadline: data.homepageHeadline || null,
      titleHi: data.titleHi || null,
      homepageHeadlineHi: data.homepageHeadlineHi || null,
      excerptHi: data.excerptHi || null,
      bodyHi: data.bodyHi || null,
      excerpt: data.excerpt || null,
      body: data.body,
      coverImageUrl: data.coverImageUrl || null,
      videoUrl: data.videoUrl || null,
      categoryId: data.categoryId,
      tags: data.tags ?? [],
      isBreaking: !!data.isBreaking,
      isFeatured: !!data.isFeatured,
      published: !!data.published,
      // Set publishedAt the first time an article goes live; keep the
      // original date on later edits so it doesn't jump to "just now".
      ...((!wasPublished && willBePublished) ? { publishedAt: new Date() } : {}),
    },
  });

  return NextResponse.json(article);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await db.article.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
