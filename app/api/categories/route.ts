import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function GET() {
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
  });
  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  const { name, nameHi } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Category name is required." }, { status: 400 });
  }

  const slug = slugify(name);
  const existing = await db.category.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json({ error: "A category with that name already exists." }, { status: 409 });
  }

  const category = await db.category.create({
    data: { name: name.trim(), nameHi: nameHi?.trim() || null, slug },
  });
  return NextResponse.json(category, { status: 201 });
}
