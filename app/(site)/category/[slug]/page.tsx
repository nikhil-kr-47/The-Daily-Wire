import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ArticleCard from "@/components/ArticleCard";
import TrendingSidebar from "@/components/TrendingSidebar";
import AdSlot from "@/components/AdSlot";
import Bilingual from "@/components/Bilingual";
import { db } from "@/lib/db";

export const revalidate = 30;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const category = await db.category.findUnique({ where: { slug: params.slug } });
  return { title: category?.name ?? "Category" };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = await db.category.findUnique({ where: { slug: params.slug } });
  if (!category) notFound();

  const articles = await db.article.findMany({
    where: { published: true, categoryId: category.id },
    include: { category: true },
    orderBy: { publishedAt: "desc" },
    take: 24,
  });

  return (
    <div className="py-8 grid lg:grid-cols-[1fr_300px] gap-10">
      <div>
        <h1 className="font-display text-3xl font-bold mb-6 pb-4 border-b border-border">
          <Bilingual en={category.name} hi={category.nameHi} />
        </h1>

        {articles.length === 0 ? (
          <p className="text-ink-muted">No articles published in this section yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        )}
      </div>
      <div className="space-y-6 lg:pt-16 lg:self-start lg:sticky lg:top-[112px]">
        <TrendingSidebar />
        <AdSlot placement="SIDEBAR" />
      </div>
    </div>
  );
}
