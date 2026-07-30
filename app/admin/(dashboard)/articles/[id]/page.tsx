import { notFound } from "next/navigation";
import ArticleForm from "@/components/admin/ArticleForm";
import { db } from "@/lib/db";

export default async function EditArticlePage({ params }: { params: { id: string } }) {
  const [article, categories] = await Promise.all([
    db.article.findUnique({ where: { id: params.id } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!article) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Edit article</h1>
      <ArticleForm
        categories={categories}
        initialData={{
          id: article.id,
          title: article.title,
          homepageHeadline: article.homepageHeadline ?? "",
          excerpt: article.excerpt ?? "",
          body: article.body,
          titleHi: article.titleHi ?? "",
          homepageHeadlineHi: article.homepageHeadlineHi ?? "",
          excerptHi: article.excerptHi ?? "",
          bodyHi: article.bodyHi ?? "",
          coverImageUrl: article.coverImageUrl,
          videoUrl: article.videoUrl ?? "",
          categoryId: article.categoryId,
          tags: article.tags,
          isBreaking: article.isBreaking,
          isFeatured: article.isFeatured,
          published: article.published,
        }}
      />
    </div>
  );
}
