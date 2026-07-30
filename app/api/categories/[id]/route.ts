import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { name, nameHi } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }

  const slug = slugify(name);
  const clashing = await db.category.findFirst({
    where: { slug, NOT: { id: params.id } },
  });
  if (clashing) {
    return NextResponse.json({ error: "Another category already uses that name." }, { status: 409 });
  }

  const category = await db.category.update({
    where: { id: params.id },
    data: { name: name.trim(), nameHi: nameHi?.trim() || null, slug },
  });
  return NextResponse.json(category);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const articleCount = await db.article.count({ where: { categoryId: params.id } });
  if (articleCount > 0) {
    return NextResponse.json(
      { error: `Can't delete - ${articleCount} article(s) still use this category. Move or delete them first.` },
      { status: 409 }
    );
  }

  await db.category.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
