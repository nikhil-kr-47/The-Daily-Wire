import { db } from "@/lib/db";
import AdBanner from "@/components/AdBanner";
import T from "@/components/T";
import type { AdPlacement } from "@prisma/client";

export default async function AdSlot({ placement }: { placement: AdPlacement }) {
  const now = new Date();

  const ads = await db.ad.findMany({
    where: {
      placement,
      isActive: true,
      OR: [{ startDate: null }, { startDate: { lte: now } }],
      AND: [{ OR: [{ endDate: null }, { endDate: { gte: now } }] }],
    },
    orderBy: { createdAt: "desc" },
  });

  if (ads.length === 0) return null;

  // Simple rotation: pick one at random per render rather than always the newest.
  const ad = ads[Math.floor(Math.random() * ads.length)];

  return (
    <div className="my-6">
      <p className="text-[11px] uppercase tracking-wide text-ink-muted mb-1.5 text-center">
        <T k="advertisement" />
      </p>
      <AdBanner ad={ad} />
    </div>
  );
}
