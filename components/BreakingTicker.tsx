import { db } from "@/lib/db";
import BreakingMarquee from "@/components/BreakingMarquee";

export default async function BreakingTicker() {
  const items = await db.article.findMany({
    where: { published: true, isBreaking: true },
    orderBy: { publishedAt: "desc" },
    take: 6,
    select: { title: true, slug: true },
  });

  if (items.length === 0) return null;

  return <BreakingMarquee items={items} />;
}
