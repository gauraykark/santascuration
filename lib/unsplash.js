// Finds photos of the EXACT gift that was picked.
//
// Strict on purpose: a missing photo (we show the category icon instead) is better than a
// photo of the wrong thing. So there are no generic stock-photo or "smart thumbnail"
// fallbacks. Every candidate must (1) have a title that matches the product name and
// (2) actually load as an image.

const STOPWORDS = new Set([
  "the", "and", "for", "with", "of", "a", "an", "by", "in", "on", "to", "set", "gift", "pack",
]);

function tokens(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

// 0..1: how much of the product name shows up in the image's title/description.
export function matchScore(productName, imageText) {
  const need = tokens(productName);
  if (!need.length) return 0;
  const have = new Set(tokens(imageText));
  const hits = need.filter((t) => have.has(t)).length;
  return hits / need.length;
}

function isUsableImageUrl(url) {
  if (!url || !url.startsWith("https://")) return false;
  const lower = url.toLowerCase();
  if (lower.includes("bing.com") || lower.includes("microsoft.com")) return false;
  if (lower.split("?")[0].endsWith(".svg")) return false;
  return true;
}

async function isReachableImage(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1800);
  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    const ct = res.headers.get("content-type") || "";
    return res.ok && ct.startsWith("image/");
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

// Pull { url, text } pairs out of Bing's image-results HTML.
export function parseBingResults(html) {
  const out = [];
  for (const m of html.matchAll(/\sm="(\{[^"]*?\})"/g)) {
    try {
      const data = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
      if (data?.murl) {
        out.push({ url: data.murl, text: `${data.t || ""} ${data.desc || ""}` });
      }
    } catch {
      // skip malformed entry
    }
  }
  return out;
}

async function fetchBingCandidates(query) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3800);
  try {
    const res = await fetch(
      `https://www.bing.com/images/search?q=${encodeURIComponent(query)}&form=HDRSC2&first=1`,
      {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
      }
    );
    if (!res.ok) return [];
    return parseBingResults(await res.text());
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

const MIN_MATCH = 0.6;

export async function searchGiftImages(productName, fallbackQuery) {
  const name = productName || fallbackQuery;
  if (!name) return { imageUrl: null, imageCandidates: [] };

  // Exact product name first; the AI's short search phrase only as a second attempt.
  const queries = [`"${name}"`, name, fallbackQuery].filter(Boolean);
  const seen = new Set();

  for (const q of queries) {
    const results = await fetchBingCandidates(q);
    const matched = results
      .filter((r) => isUsableImageUrl(r.url) && !seen.has(r.url))
      .map((r) => ({ ...r, score: matchScore(name, r.text) }))
      .filter((r) => r.score >= MIN_MATCH)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    matched.forEach((r) => seen.add(r.url));

    const checks = await Promise.all(
      matched.map(async (r) => ((await isReachableImage(r.url)) ? r.url : null))
    );
    const verified = checks.filter(Boolean).slice(0, 4);
    if (verified.length) {
      return { imageUrl: verified[0], imageCandidates: verified };
    }
  }

  // Nothing we can vouch for: the UI shows the category art instead of a wrong photo.
  return { imageUrl: null, imageCandidates: [] };
}

export async function searchGiftImage(query) {
  const { imageUrl } = await searchGiftImages(query);
  return imageUrl;
}
