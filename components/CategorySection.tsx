import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import Bilingual from "@/components/Bilingual";
import T from "@/components/T";

type Article = Parameters<typeof ArticleCard>[0]["article"];

export default function CategorySection({
  slug,
  name,
  nameHi,
  articles,
}: {
  slug: string;
  name: string;
  nameHi?: string | null;
  articles: Article[];
}) {
  if (articles.length === 0) return null;

  return (
    <section className="py-8 border-t border-border">
      <div className="flex items-baseline justify-between mb-5">
        <h2 className="font-display text-2xl font-semibold">
          <Bilingual en={name} hi={nameHi} />
        </h2>
        <Link href={`/category/${slug}`} className="text-sm font-medium text-accent hover:underline">
          <T k="see_all" /> →
        </Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {articles.map((a) => (
          <ArticleCard key={a.slug} article={a} />
        ))}
      </div>
    </section>
  );
}
