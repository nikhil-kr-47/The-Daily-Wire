import { notFound } from "next/navigation";
import AdForm from "@/components/admin/AdForm";
import { db } from "@/lib/db";

function toDateInput(d: Date | null) {
  if (!d) return "";
  return d.toISOString().slice(0, 10);
}

export default async function EditAdPage({ params }: { params: { id: string } }) {
  const ad = await db.ad.findUnique({ where: { id: params.id } });
  if (!ad) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Edit ad</h1>
      <AdForm
        initialData={{
          id: ad.id,
          title: ad.title,
          imageUrl: ad.imageUrl,
          linkUrl: ad.linkUrl,
          placement: ad.placement,
          isActive: ad.isActive,
          startDate: toDateInput(ad.startDate),
          endDate: toDateInput(ad.endDate),
        }}
      />
    </div>
  );
}
