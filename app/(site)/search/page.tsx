import ArticleCard from "@/components/ArticleCard";
import T from "@/components/T";
import { searchArticles } from "@/lib/search";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q?.trim() ?? "";
  const articles = q ? await searchArticles(q) : [];

  return (
    <div className="py-8">
      <h1 className="font-display text-2xl font-bold mb-2">
        {q ? `Search results for "${q}"` : "Search"}
      </h1>
      {q && (
        <p className="text-ink-muted mb-6">
          {articles.length} <T k={articles.length === 1 ? "result" : "results"} />
        </p>
      )}

      {q && articles.length === 0 && (
        <p className="text-ink-muted">
          <T k="no_results" />
        </p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((a) => (
          <ArticleCard key={a.id} article={a} />
        ))}
      </div>
    </div>
  );
}
