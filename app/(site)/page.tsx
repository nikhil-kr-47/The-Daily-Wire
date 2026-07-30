import ArticleCard from "@/components/ArticleCard";
import CategorySection from "@/components/CategorySection";
import TrendingSidebar from "@/components/TrendingSidebar";
import AdSlot from "@/components/AdSlot";
import T from "@/components/T";
import { db } from "@/lib/db";

// Cache the rendered page for 30s so a burst of visitors doesn't mean a
// burst of DB round trips - meaningfully cuts perceived latency without
// needing Redis. New articles show up within 30s of publishing.
export const revalidate = 30;

export default async function HomePage() {
  const [featured, latest, categories, recentByCategory] = await Promise.all([
    db.article.findFirst({
      where: { published: true, isFeatured: true },
      include: { category: true },
      orderBy: { publishedAt: "desc" },
    }),
    db.article.findMany({
      where: { published: true },
      include: { category: true },
      orderBy: { publishedAt: "desc" },
      take: 5,
    }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    // One query for every category's homepage section, instead of each
    // section running its own separate query.
    db.article.findMany({
      where: { published: true },
      include: { category: true },
      orderBy: { publishedAt: "desc" },
      take: 200,
    }),
  ]);

  const heroArticle = featured ?? latest[0] ?? null;
  const sideList = latest.filter((a) => a.id !== heroArticle?.id).slice(0, 4);

  const byCategory = new Map<string, typeof recentByCategory>();
  for (const a of recentByCategory) {
    const arr = byCategory.get(a.categoryId) ?? [];
    if (arr.length < 4) arr.push(a);
    byCategory.set(a.categoryId, arr);
  }

  return (
    <div className="pb-12">
      <div className="pt-6">
        <AdSlot placement="HOMEPAGE_TOP" />
      </div>

      {heroArticle && (
        <section className="grid md:grid-cols-3 gap-8 py-4">
          <div className="md:col-span-2">
            <ArticleCard article={heroArticle} variant="hero" />
          </div>
          <div className="space-y-5 md:border-l md:border-border md:pl-8">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-ink-muted">
              <T k="latest" />
            </h2>
            {sideList.map((a) => (
              <ArticleCard key={a.id} article={a} variant="compact" />
            ))}
          </div>
        </section>
      )}

      {!heroArticle && (
        <div className="py-20 text-center text-ink-muted">
          <p className="font-display text-xl">
            <T k="no_articles" />
          </p>
          <p className="text-sm mt-2">
            <T k="no_articles_sub" />
          </p>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_300px] gap-10 mt-4">
        <div>
          {categories.map((c) => (
            <CategorySection key={c.id} slug={c.slug} name={c.name} nameHi={c.nameHi} articles={byCategory.get(c.id) ?? []} />
          ))}
        </div>
        <div className="space-y-6 lg:pt-8 lg:self-start lg:sticky lg:top-[112px]">
          <TrendingSidebar />
          <AdSlot placement="SIDEBAR" />
        </div>
      </div>
    </div>
  );
}
