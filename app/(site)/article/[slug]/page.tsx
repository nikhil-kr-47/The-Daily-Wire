import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateTime, getVideoEmbedUrl, truncate } from "@/lib/utils";
import AdSlot from "@/components/AdSlot";
import ArticleCard from "@/components/ArticleCard";
import T from "@/components/T";
import Bilingual from "@/components/Bilingual";
import BilingualHtml from "@/components/BilingualHtml";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const article = await db.article.findUnique({ where: { slug: params.slug } });
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt ?? truncate(article.body, 150),
  };
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await db.article.findUnique({
    where: { slug: params.slug },
    include: { category: true },
  });

  if (!article || !article.published) notFound();

  // Best-effort view count. Not awaited-blocking the render on failure.
  db.article.update({ where: { id: article.id }, data: { views: { increment: 1 } } }).catch(() => {});

  const related = await db.article.findMany({
    where: { published: true, categoryId: article.categoryId, NOT: { id: article.id } },
    include: { category: true },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });

  const videoEmbed = article.videoUrl ? getVideoEmbedUrl(article.videoUrl) : null;

  return (
    <article className="py-8 max-w-3xl mx-auto">
      <Link
        href={`/category/${article.category.slug}`}
        className="inline-block text-xs font-semibold uppercase tracking-wide text-accent bg-accent-soft rounded px-2 py-1 mb-4"
      >
        <Bilingual en={article.category.name} hi={article.category.nameHi} />
      </Link>

      <h1 className="font-display text-3xl md:text-4xl font-bold leading-tight mb-3">
        <Bilingual en={article.title} hi={article.titleHi} />
      </h1>

      <div className="flex items-center gap-3 text-sm text-ink-muted mb-6">
        {article.publishedAt && <span>{formatDateTime(article.publishedAt)}</span>}
        <span>·</span>
        <span>{article.views.toLocaleString()} <T k="views" /></span>
      </div>

      {videoEmbed ? (
        <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-6 bg-black">
          <iframe
            src={videoEmbed}
            title={article.title}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : article.coverImageUrl ? (
        <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden mb-6 bg-border">
          <Image src={article.coverImageUrl} alt="" fill className="object-cover" priority sizes="768px" />
        </div>
      ) : null}

      <BilingualHtml en={article.body} hi={article.bodyHi} className="prose-article" />

      {article.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-border">
          {article.tags.map((tag) => (
            <span key={tag} className="text-xs bg-paper border border-border rounded-full px-3 py-1 text-ink-muted">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <AdSlot placement="IN_ARTICLE" />

      {related.length > 0 && (
        <section className="mt-10 pt-8 border-t border-border">
          <h2 className="font-display text-xl font-semibold mb-5">
            <T k="more_in" /> <Bilingual en={article.category.name} hi={article.category.nameHi} />
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {related.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
