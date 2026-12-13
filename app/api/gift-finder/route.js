import { NextResponse } from "next/server";
import { generateGiftDebate } from "@/lib/gemini";
import { searchGiftImages } from "@/lib/unsplash";
import { giftFinderRequestSchema, giftFinderResponseSchema } from "@/lib/schema";

function parseNumericPrice(priceStr, fallback = 30) {
  const match = String(priceStr || "").match(/[\d,.]+/);
  if (!match) return fallback;
  const num = parseFloat(match[0].replace(/,/g, ""));
  return Number.isFinite(num) ? num : fallback;
}

function firstSentence(text) {
  const t = String(text || "").trim();
  const m = t.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : t).trim();
}

// Safety net: if the AI's debate is missing or malformed, build one from the ranked gifts
// so the elves always argue. Each elf champions the gift that scores highest on their trait.
function buildTemplateDebate(gifts) {
  const pool = [...gifts];
  const take = (metric) => {
    pool.sort((a, b) => (b.ratings?.[metric] || 0) - (a.ratings?.[metric] || 0));
    return pool.shift() || gifts[0];
  };
  const practicalGift = take("utility");
  const sentimentalGift = take("thoughtfulness");
  const chaoticGift = take("delight");

  return [
    {
      elf: "practical",
      line: `Let's be sensible. The ${practicalGift.name} is ${practicalGift.estimatedPrice} and it earns its keep. ${firstSentence(practicalGift.whyItFits)}`,
    },
    {
      elf: "sentimental",
      line: `Useful, sure, but they'll remember the ${sentimentalGift.name}. ${firstSentence(sentimentalGift.whyItFits)}`,
    },
    {
      elf: "chaotic",
      line: `You two are exhausting. The ${chaoticGift.name} is the one nobody sees coming. ${firstSentence(chaoticGift.whyItFits)}`,
    },
    {
      elf: "practical",
      line: `"Nobody sees it coming" is not a return policy. I'm sticking with the ${practicalGift.name}.`,
    },
    {
      elf: "sentimental",
      line: `Fine, but a gift should make them feel something. That's why the ${sentimentalGift.name} wins my vote.`,
    },
    {
      elf: "chaotic",
      line: `Boring, both of you! Put the ${chaoticGift.name} under the tree and watch the room light up.`,
    },
    {
      elf: "practical",
      line: "We could argue until the cocoa goes cold. Santa, you decide.",
    },
  ];
}

function normalizeRankedResult(result) {
  const normalizeStr = (s) =>
    (s || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .trim();

  const pickNorm = normalizeStr(result.santaPick?.giftName);

  const enriched = result.giftIdeas.map((gift, idx) => {
    const ratings = gift.ratings || {
      thoughtfulness: Number((8.9 - idx * 0.35).toFixed(1)),
      utility: Number((8.7 - idx * 0.3).toFixed(1)),
      delight: Number((9.0 - idx * 0.4).toFixed(1)),
    };
    const avgFromRatings = Number(
      ((ratings.thoughtfulness + ratings.utility + ratings.delight) / 3).toFixed(1)
    );
    const overallScore = Number(
      (gift.overallScore ?? avgFromRatings ?? 9.2 - idx * 0.4).toFixed(1)
    );

    return {
      ...gift,
      numericPrice: gift.numericPrice ?? parseNumericPrice(gift.estimatedPrice),
      ratings,
      overallScore,
      verdictTag:
        gift.verdictTag ||
        (idx === 0 ? "Santa's Top Pick" : `Contender #${idx + 1}`),
    };
  });

  const sorted = [...enriched].sort((a, b) => b.overallScore - a.overallScore);

  const matchedPick =
    sorted.find((g) => g.name === result.santaPick?.giftName) ||
    sorted.find((g) => normalizeStr(g.name) === pickNorm) ||
    sorted.find(
      (g) =>
        pickNorm &&
        (normalizeStr(g.name).includes(pickNorm) ||
          pickNorm.includes(normalizeStr(g.name)))
    ) ||
    sorted[0];

  const reordered = [
    matchedPick,
    ...sorted.filter((g) => g !== matchedPick),
  ].map((gift, i) => ({
    ...gift,
    rank: i + 1,
    overallScore:
      i === 0 && gift.overallScore < (sorted[0]?.overallScore || 0)
        ? sorted[0].overallScore
        : gift.overallScore,
  }));

  return {
    ...result,
    giftIdeas: reordered,
    debate: result.debate?.length ? result.debate : buildTemplateDebate(reordered),
    santaPick: {
      giftName: reordered[0].name,
      reason: result.santaPick.reason,
    },
  };
}

async function attachPhotos(result) {
  const giftIdeas = await Promise.all(
    result.giftIdeas.map(async (gift) => {
      const { imageUrl, imageCandidates } = await searchGiftImages(
        gift.name,
        gift.searchQuery
      );
      return {
        ...gift,
        imageUrl,
        imageCandidates,
      };
    })
  );
  return { ...result, giftIdeas };
}

const FALLBACK_RESPONSE = {
  giftIdeas: [
    {
      rank: 1,
      name: "Fellow Carter Move Insulated Travel Mug",
      estimatedPrice: "$35",
      numericPrice: 35,
      overallScore: 9.5,
      ratings: { thoughtfulness: 9.2, utility: 9.7, delight: 9.4 },
      verdictTag: "Santa's Top Pick",
      whyItFits:
        "Ceramic-lined interior preserves pure flavor while keeping drinks hot on every morning commute.",
      searchQuery: "Fellow Carter Move Mug",
      category: "cozy",
      championedBy: "practical",
    },
    {
      rank: 2,
      name: "Woolino Merino Wool Lounge Throw Blanket",
      estimatedPrice: "$44",
      numericPrice: 44,
      overallScore: 9.1,
      ratings: { thoughtfulness: 9.0, utility: 9.5, delight: 8.8 },
      verdictTag: "Best Everyday Value",
      whyItFits:
        "Warm, breathable comfort built to live on their favorite armchair all winter long.",
      searchQuery: "merino wool throw blanket",
      category: "home",
      championedBy: "practical",
    },
    {
      rank: 3,
      name: "Leather Bound Field Journal & Brass Pen",
      estimatedPrice: "$32",
      numericPrice: 32,
      overallScore: 8.7,
      ratings: { thoughtfulness: 9.5, utility: 8.4, delight: 8.3 },
      verdictTag: "Most Memorable",
      whyItFits:
        "Develops character with every page written and feels deeply personal right out of the box.",
      searchQuery: "leather journal brass pen",
      category: "books",
      championedBy: "sentimental",
    },
    {
      rank: 4,
      name: "Universal Yums International Snack Box",
      estimatedPrice: "$28",
      numericPrice: 28,
      overallScore: 8.3,
      ratings: { thoughtfulness: 7.9, utility: 7.5, delight: 9.6 },
      verdictTag: "Clever Wildcard",
      whyItFits:
        "Turns unwrapping into an immediate tasting adventure filled with unexpected snacks.",
      searchQuery: "Universal Yums snack box",
      category: "food",
      championedBy: "chaotic",
    },
    {
      rank: 5,
      name: "Brass Pocket Heritage Compass",
      estimatedPrice: "$24",
      numericPrice: 24,
      overallScore: 7.9,
      ratings: { thoughtfulness: 8.3, utility: 7.8, delight: 7.6 },
      verdictTag: "Timeless Keepsake",
      whyItFits:
        "Heirloom desk weight with classic engraving charm for anyone who appreciates tactile craft.",
      searchQuery: "vintage brass pocket compass",
      category: "outdoors",
      championedBy: "sentimental",
    },
  ],
  debate: [
    {
      elf: "practical",
      line: "Let's keep this sensible. The Fellow Carter Move mug is $35, keeps drinks hot for hours and gets used every single day. Price-per-use is basically zero.",
    },
    {
      elf: "sentimental",
      line: "Used every day, sure, but will anyone remember it? The leather field journal turns a gift into a place to keep their own stories.",
    },
    {
      elf: "chaotic",
      line: "You two are exhausting. A snack box from around the world turns unwrapping into a tasting party. Pure chaos, in the best way.",
    },
    {
      elf: "practical",
      line: "Snacks are gone by Sunday. The Woolino blanket lasts the whole winter and the next one too.",
    },
    {
      elf: "sentimental",
      line: "The blanket is lovely, I'll give you that. But a compass that says \"find your way home\" is a keepsake they'll hold onto for years.",
    },
    {
      elf: "chaotic",
      line: "A compass for someone who gets lost walking to the kitchen? Perfect. Wrap everything, let them pick, and enjoy the drama.",
    },
    {
      elf: "practical",
      line: "No. One gift, the best value, no drama. Santa, tell them.",
    },
  ],
  santaPick: {
    giftName: "Fellow Carter Move Insulated Travel Mug",
    reason:
      "It pairs everyday durability with thoughtful craftsmanship — a gift they will reach for every single morning.",
  },
};

async function callGeminiWithRetry(input) {
  try {
    const first = await generateGiftDebate(input);
    return normalizeRankedResult(giftFinderResponseSchema.parse(first));
  } catch {
    try {
      const second = await generateGiftDebate(input);
      return normalizeRankedResult(giftFinderResponseSchema.parse(second));
    } catch {
      return { ...FALLBACK_RESPONSE, usedFallback: true };
    }
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed request body." }, { status: 400 });
  }

  const parsedInput = giftFinderRequestSchema.safeParse(body);
  if (!parsedInput.success) {
    const firstIssue = parsedInput.error.issues?.[0]?.message;
    return NextResponse.json(
      { error: firstIssue || "Please check the recipient's interests and budget." },
      { status: 400 }
    );
  }

  const result = await callGeminiWithRetry(parsedInput.data);
  const withPhotos = await attachPhotos(result);
  return NextResponse.json(withPhotos);
}
