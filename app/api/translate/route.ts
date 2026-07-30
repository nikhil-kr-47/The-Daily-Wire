import { NextRequest, NextResponse } from "next/server";
import { translateTextToHindi, translateHtmlToHindi } from "@/lib/translate";

export async function POST(req: NextRequest) {
  const { title, homepageHeadline, excerpt, body } = await req.json();

  const [titleHi, homepageHeadlineHi, excerptHi, bodyHi] = await Promise.all([
    title ? translateTextToHindi(title) : Promise.resolve(null),
    homepageHeadline ? translateTextToHindi(homepageHeadline) : Promise.resolve(null),
    excerpt ? translateTextToHindi(excerpt) : Promise.resolve(null),
    body ? translateHtmlToHindi(body) : Promise.resolve(null),
  ]);

  // Always 200, even on partial failure - each field is independently
  // null (meaning "couldn't translate this one, leave it to the admin")
  // or a string. The admin form fills in whatever came back and leaves
  // the rest for manual entry.
  return NextResponse.json({ titleHi, homepageHeadlineHi, excerptHi, bodyHi });
}
