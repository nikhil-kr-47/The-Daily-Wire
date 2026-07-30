import Link from "next/link";
import Image from "next/image";
import { formatDateTime, truncate } from "@/lib/utils";
import Bilingual from "@/components/Bilingual";

type CardArticle = {
  slug: string;
  title: string;
  titleHi?: string | null;
  homepageHeadline?: string | null;
  homepageHeadlineHi?: string | null;
  excerpt?: string | null;
  excerptHi?: string | null;
  body?: string | null;
  bodyHi?: string | null;
  coverImageUrl?: string | null;
  publishedAt?: Date | string | null;
  category: { name: string; nameHi?: string | null; slug: string };
};

export default function ArticleCard({
  article,
  variant = "default",
}: {
  article: CardArticle;
  variant?: "hero" | "default" | "compact";
}) {
  const headlineEn = article.homepageHeadline || article.title;
  const headlineHi = article.homepageHeadlineHi || article.titleHi;

  // Fall back to a snippet of the full body when no excerpt was written for
  // this article, so the card still shows a preview instead of nothing.
  // truncate() already strips the body's HTML tags before cutting it down.
  const previewEn = article.excerpt || article.body || "";
  const previewHi = article.excerptHi || article.bodyHi || null;

  if (variant === "compact") {
    return (
      <Link href={`/article/${article.slug}`} className="flex gap-3 group">
        {article.coverImageUrl && (
          <div className="relative w-20 h-16 shrink-0 rounded overflow-hidden bg-border">
            <Image src={article.coverImageUrl} alt="" fill className="object-cover" sizes="80px" />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug group-hover:text-accent transition-colors line-clamp-2">
            <Bilingual en={headlineEn} hi={headlineHi} />
          </p>
          {article.publishedAt && (
            <p className="text-xs text-ink-muted mt-1">{formatDateTime(article.publishedAt)}</p>
          )}
        </div>
      </Link>
    );
  }

  if (variant === "hero") {
    return (
      <Link href={`/article/${article.slug}`} className="group block">
        <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden bg-border mb-4">
          {article.coverImageUrl ? (
            <Image
              src={article.coverImageUrl}
              alt=""
              fill
              className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
              sizes="(min-width: 768px) 700px, 100vw"
              priority
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-masthead text-white/40 font-display text-sm">
              The Daily Wire
            </div>
          )}
        </div>
        <span className="inline-block text-xs font-semibold uppercase tracking-wide text-accent bg-accent-soft rounded px-2 py-1 mb-2">
          <Bilingual en={article.category.name} hi={article.category.nameHi} />
        </span>
        <h2 className="font-display text-3xl md:text-4xl font-semibold leading-tight group-hover:text-accent transition-colors">
          <Bilingual en={headlineEn} hi={headlineHi} />
        </h2>
        {previewEn && (
          <p className="text-ink-muted mt-3 text-base leading-relaxed max-w-2xl">
            <Bilingual en={truncate(previewEn, 160)} hi={previewHi ? truncate(previewHi, 160) : null} />
          </p>
        )}
      </Link>
    );
  }

  return (
    <Link href={`/article/${article.slug}`} className="group block">
      <div className="relative w-full aspect-[16/10] rounded-md overflow-hidden bg-border mb-3">
        {article.coverImageUrl ? (
          <Image
            src={article.coverImageUrl}
            alt=""
            fill
            className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-masthead text-white/40 font-display text-xs">
            The Daily Wire
          </div>
        )}
      </div>
      <span className="text-xs font-semibold uppercase tracking-wide text-accent">
        <Bilingual en={article.category.name} hi={article.category.nameHi} />
      </span>
      <h3 className="font-display text-lg font-semibold leading-snug mt-1 group-hover:text-accent transition-colors line-clamp-3">
        <Bilingual en={headlineEn} hi={headlineHi} />
      </h3>
      {previewEn && (
        <p className="text-sm text-ink-muted mt-1.5 line-clamp-2">
          <Bilingual en={truncate(previewEn, 110)} hi={previewHi ? truncate(previewHi, 110) : null} />
        </p>
      )}
      {article.publishedAt && (
        <p className="text-xs text-ink-muted mt-2">{formatDateTime(article.publishedAt)}</p>
      )}
    </Link>
  );
}
