import ArticleCard from "@/components/ArticleCard";
import T from "@/components/T";
import { db } from "@/lib/db";

export default async function TrendingSidebar() {
  const articles = await db.article.findMany({
    where: { published: true },
    include: { category: true },
    orderBy: { views: "desc" },
    take: 5,
  });

  if (articles.length === 0) return null;

  return (
    <aside className="bg-surface border border-border rounded-lg p-5">
      <h2 className="font-display text-lg font-semibold mb-4 pb-3 border-b border-border">
        <T k="trending_now" />
      </h2>
      <div className="space-y-4">
        {articles.map((a, i) => (
          <div key={a.id} className="flex gap-3">
            <span className="font-display text-2xl font-bold text-border shrink-0">
              {String(i + 1).padStart(2, "0")}
            </span>
            <ArticleCard article={a} variant="compact" />
          </div>
        ))}
      </div>
    </aside>
  );
}
