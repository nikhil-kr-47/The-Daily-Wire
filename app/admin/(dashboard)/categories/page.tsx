import CategoryManager from "@/components/admin/CategoryManager";
import { db } from "@/lib/db";

export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
  });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Categories</h1>
      <CategoryManager categories={categories} />
    </div>
  );
}
