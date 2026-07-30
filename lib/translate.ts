const ENDPOINT = "https://api.mymemory.translated.net/get";

// MyMemory's free tier is 5,000 chars/day per IP, or 50,000/day if a
// contact email is supplied - see TRANSLATE_CONTACT_EMAIL in .env.example.
// Every call here is wrapped so a failure NEVER throws - callers always get
// back either a string or null, and the caller decides what null means
// (usually: "leave the Hindi field blank, fall back to English").
async function translateChunk(text: string): Promise<string | null> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  try {
    const params = new URLSearchParams({ q: trimmed, langpair: "en|hi" });
    const email = process.env.TRANSLATE_CONTACT_EMAIL;
    if (email) params.set("de", email);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(`${ENDPOINT}?${params.toString()}`, {
      signal: controller.signal,
      // MyMemory sometimes returns stale cached results - fine for our use.
    });
    clearTimeout(timeoutId);

    if (!res.ok) return null;

    const data = await res.json();
    const translated = data?.responseData?.translatedText;

    // MyMemory returns an error string inside translatedText (still HTTP
    // 200) when it can't translate, rather than a proper HTTP error code.
    if (typeof translated !== "string" || !translated || translated.includes("MYMEMORY WARNING")) {
      return null;
    }

    return translated;
  } catch {
    return null;
  }
}

export async function translateTextToHindi(text: string): Promise<string | null> {
  if (!text || !text.trim()) return null;
  return translateChunk(text);
}

// Translates HTML by pulling out the text inside each top-level block tag
// (p, h2, h3, blockquote, li) and translating just that text, then putting
// it back inside the same tag. This deliberately avoids feeding raw HTML
// to the translator, which could otherwise mangle or strip the markup -
// the tradeoff is that inline formatting (bold/links inside a paragraph)
// doesn't carry over to the Hindi version, only the plain text does.
export async function translateHtmlToHindi(html: string): Promise<string | null> {
  const blockRegex = /<(p|h2|h3|blockquote|li)([^>]*)>([\s\S]*?)<\/\1>/g;
  const matches = [...html.matchAll(blockRegex)];

  if (matches.length === 0) {
    const plain = html.replace(/<[^>]+>/g, "").trim();
    if (!plain) return null;
    const translated = await translateChunk(plain);
    return translated ? `<p>${translated}</p>` : null;
  }

  let result = html;
  let anySucceeded = false;

  for (const match of matches) {
    const [fullMatch, tag, attrs, inner] = match;
    const innerText = inner.replace(/<[^>]+>/g, "").trim();
    if (!innerText) continue;

    const translated = await translateChunk(innerText);
    if (translated) {
      result = result.replace(fullMatch, `<${tag}${attrs}>${translated}</${tag}>`);
      anySucceeded = true;
    }
  }

  return anySucceeded ? result : null;
}
