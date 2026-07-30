import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

export default async function ArticlesListPage() {
  const articles = await db.article.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold">Articles</h1>
        <Link
          href="/admin/articles/new"
          className="bg-accent text-white text-sm font-medium rounded-md px-4 py-2 hover:opacity-90"
        >
          + New article
        </Link>
      </div>

      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        {articles.length === 0 ? (
          <p className="p-6 text-sm text-ink-muted">No articles yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-paper text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Category</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Views</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/articles/${a.id}`} className="font-medium hover:text-accent">
                      {a.title}
                    </Link>
                    <div className="flex gap-1.5 mt-1">
                      {a.isBreaking && (
                        <span className="text-[10px] uppercase font-semibold bg-danger/10 text-danger px-1.5 py-0.5 rounded">
                          Breaking
                        </span>
                      )}
                      {a.isFeatured && (
                        <span className="text-[10px] uppercase font-semibold bg-accent-soft text-accent px-1.5 py-0.5 rounded">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-ink-muted">{a.category.name}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-ink-muted">{a.views.toLocaleString()}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-ink-muted">{formatDateTime(a.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium rounded-full px-2.5 py-1 ${
                        a.published ? "bg-live/10 text-live" : "bg-border text-ink-muted"
                      }`}
                    >
                      {a.published ? "Published" : "Draft"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
