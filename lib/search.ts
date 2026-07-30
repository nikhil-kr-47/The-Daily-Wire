import { db } from "@/lib/db";

export type SearchResult = {
  id: string;
  title: string;
  titleHi: string | null;
  homepageHeadline: string | null;
  homepageHeadlineHi: string | null;
  slug: string;
  excerpt: string | null;
  excerptHi: string | null;
  body: string | null;
  bodyHi: string | null;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  category: { name: string; nameHi: string | null; slug: string };
};

type Row = {
  id: string;
  title: string;
  titleHi: string | null;
  homepageHeadline: string | null;
  homepageHeadlineHi: string | null;
  slug: string;
  excerpt: string | null;
  excerptHi: string | null;
  body: string | null;
  bodyHi: string | null;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  categoryName: string;
  categoryNameHi: string | null;
  categorySlug: string;
};

// plainto_tsquery treats the input as plain text (not query syntax), so
// arbitrary user search terms can't throw a parse error here - safe to
// pass straight through as a parameterized value. Matches against both
// the English and Hindi fields so search works regardless of which
// language the visitor is currently viewing the site in.
export async function searchArticles(query: string): Promise<SearchResult[]> {
  const q = query.trim();
  if (!q) return [];

  const rows = await db.$queryRaw<Row[]>`
    SELECT
      a."id", a."title", a."titleHi", a."homepageHeadline", a."homepageHeadlineHi",
      a."slug", a."excerpt", a."excerptHi", a."body", a."bodyHi",
      a."coverImageUrl", a."publishedAt",
      c."name" as "categoryName", c."nameHi" as "categoryNameHi", c."slug" as "categorySlug"
    FROM "Article" a
    JOIN "Category" c ON c."id" = a."categoryId"
    WHERE a."published" = true
      AND to_tsvector('english',
            a."title" || ' ' || coalesce(a."excerpt", '') || ' ' || a."body" || ' ' ||
            coalesce(a."titleHi", '') || ' ' || coalesce(a."excerptHi", '') || ' ' || coalesce(a."bodyHi", '')
          ) @@ plainto_tsquery('english', ${q})
    ORDER BY ts_rank(
      to_tsvector('english',
        a."title" || ' ' || coalesce(a."excerpt", '') || ' ' || a."body" || ' ' ||
        coalesce(a."titleHi", '') || ' ' || coalesce(a."excerptHi", '') || ' ' || coalesce(a."bodyHi", '')
      ),
      plainto_tsquery('english', ${q})
    ) DESC
    LIMIT 30
  `;

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    titleHi: r.titleHi,
    homepageHeadline: r.homepageHeadline,
    homepageHeadlineHi: r.homepageHeadlineHi,
    slug: r.slug,
    excerpt: r.excerpt,
    excerptHi: r.excerptHi,
    body: r.body,
    bodyHi: r.bodyHi,
    coverImageUrl: r.coverImageUrl,
    publishedAt: r.publishedAt,
    category: { name: r.categoryName, nameHi: r.categoryNameHi, slug: r.categorySlug },
  }));
}
