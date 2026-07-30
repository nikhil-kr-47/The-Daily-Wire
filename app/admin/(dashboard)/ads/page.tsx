import Link from "next/link";
import AdForm from "@/components/admin/AdForm";
import { db } from "@/lib/db";

const PLACEMENT_LABELS: Record<string, string> = {
  HEADER: "Header banner",
  HOMEPAGE_TOP: "Homepage top",
  SIDEBAR: "Sidebar",
  IN_ARTICLE: "Inside article",
  FOOTER: "Footer",
};

export default async function AdsPage() {
  const ads = await db.ad.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Ads</h1>

      <div className="grid lg:grid-cols-[1fr_420px] gap-8">
        <div className="bg-surface border border-border rounded-lg overflow-hidden order-2 lg:order-1">
          {ads.length === 0 ? (
            <p className="p-6 text-sm text-ink-muted">No ads yet. Create one on the right.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-paper text-ink-muted text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Ad</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Placement</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Clicks</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ads.map((ad) => (
                  <tr key={ad.id} className="hover:bg-paper/60">
                    <td className="px-4 py-3">
                      <Link href={`/admin/ads/${ad.id}`} className="font-medium hover:text-accent">
                        {ad.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-ink-muted">
                      {PLACEMENT_LABELS[ad.placement] ?? ad.placement}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-ink-muted">{ad.clicks}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium rounded-full px-2.5 py-1 ${
                          ad.isActive ? "bg-live/10 text-live" : "bg-border text-ink-muted"
                        }`}
                      >
                        {ad.isActive ? "Active" : "Paused"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="order-1 lg:order-2">
          <h2 className="font-display text-lg font-semibold mb-3">New ad</h2>
          <AdForm />
        </div>
      </div>
    </div>
  );
}
