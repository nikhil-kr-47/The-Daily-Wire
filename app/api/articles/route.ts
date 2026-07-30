import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const breaking = searchParams.get("breaking");
  const featured = searchParams.get("featured");
  const limit = Number(searchParams.get("limit") ?? 20);

  // This route is intentionally public (no session check) so the public
  // site could call it client-side if needed later. It must therefore
  // never expose unpublished articles - published: true is not optional here.
  const articles = await db.article.findMany({
    where: {
      published: true,
      ...(category ? { category: { slug: category } } : {}),
      ...(breaking === "true" ? { isBreaking: true } : {}),
      ...(featured === "true" ? { isFeatured: true } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { excerpt: { contains: search, mode: "insensitive" } },
              { body: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { category: true },
    orderBy: { publishedAt: "desc" },
    take: limit,
  });

  return NextResponse.json(articles);
}

export async function POST(req: NextRequest) {
  const data = await req.json();

  if (!data.title || !data.body || !data.categoryId) {
    return NextResponse.json({ error: "Title, body, and category are required." }, { status: 400 });
  }

  const baseSlug = slugify(data.title);
  let slug = baseSlug;
  let n = 1;
  while (await db.article.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${++n}`;
  }

  const article = await db.article.create({
    data: {
      title: data.title,
      homepageHeadline: data.homepageHeadline || null,
      titleHi: data.titleHi || null,
      homepageHeadlineHi: data.homepageHeadlineHi || null,
      excerptHi: data.excerptHi || null,
      bodyHi: data.bodyHi || null,
      slug,
      excerpt: data.excerpt || null,
      body: data.body,
      coverImageUrl: data.coverImageUrl || null,
      videoUrl: data.videoUrl || null,
      categoryId: data.categoryId,
      tags: data.tags ?? [],
      isBreaking: !!data.isBreaking,
      isFeatured: !!data.isFeatured,
      published: !!data.published,
      publishedAt: data.published ? new Date() : null,
    },
  });

  return NextResponse.json(article, { status: 201 });
}
