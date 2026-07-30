import ArticleForm from "@/components/admin/ArticleForm";
import { db } from "@/lib/db";

export default async function NewArticlePage() {
  const categories = await db.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">New article</h1>
      {categories.length === 0 ? (
        <p className="text-ink-muted">
          Create a category first before writing an article.
        </p>
      ) : (
        <ArticleForm categories={categories} />
      )}
    </div>
  );
}
