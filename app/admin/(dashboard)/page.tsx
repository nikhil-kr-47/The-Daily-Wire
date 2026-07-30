import Link from "next/link";
import StatCard from "@/components/admin/StatCard";
import BarChart from "@/components/admin/BarChart";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

export default async function AdminDashboard() {
  const [total, published, drafts, totalViews, activeAds, recent, categoryCounts, topArticles] =
    await Promise.all([
      db.article.count(),
      db.article.count({ where: { published: true } }),
      db.article.count({ where: { published: false } }),
      db.article.aggregate({ _sum: { views: true } }),
      db.ad.count({ where: { isActive: true } }),
      db.article.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { category: true } }),
      db.category.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { articles: true } } },
      }),
      db.article.findMany({
        where: { published: true },
        orderBy: { views: "desc" },
        take: 5,
        select: { title: true, views: true },
      }),
    ]);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Published" value={published} />
        <StatCard label="Drafts" value={drafts} />
        <StatCard label="Total views" value={(totalViews._sum.views ?? 0).toLocaleString()} />
        <StatCard label="Active ads" value={activeAds} />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-surface border border-border rounded-lg p-5">
          <h2 className="font-display text-base font-semibold mb-4">Articles per category</h2>
          <BarChart data={categoryCounts.map((c) => ({ label: c.name, value: c._count.articles }))} />
        </div>
        <div className="bg-surface border border-border rounded-lg p-5">
          <h2 className="font-display text-base font-semibold mb-4">Most-viewed articles</h2>
          <BarChart data={topArticles.map((a) => ({ label: a.title, value: a.views }))} />
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-semibold">Recent articles</h2>
        <Link href="/admin/articles/new" className="text-sm font-medium text-accent hover:underline">
          + New article
        </Link>
      </div>

      <div className="bg-surface border border-border rounded-lg divide-y divide-border">
        {recent.length === 0 && (
          <p className="p-5 text-sm text-ink-muted">No articles yet. Create your first one.</p>
        )}
        {recent.map((a) => (
          <Link
            key={a.id}
            href={`/admin/articles/${a.id}`}
            className="flex items-center justify-between p-4 hover:bg-paper transition-colors"
          >
            <div className="min-w-0">
              <p className="font-medium truncate">{a.title}</p>
              <p className="text-xs text-ink-muted mt-0.5">
                {a.category.name} · {formatDateTime(a.createdAt)}
              </p>
            </div>
            <span
              className={`text-xs font-medium rounded-full px-2.5 py-1 shrink-0 ml-3 ${
                a.published ? "bg-live/10 text-live" : "bg-border text-ink-muted"
              }`}
            >
              {a.published ? "Published" : "Draft"}
            </span>
          </Link>
        ))}
      </div>
      <p className="text-sm mt-3">
        Total articles: <span className="font-medium">{total}</span>
      </p>
    </div>
  );
}
