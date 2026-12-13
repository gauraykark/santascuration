import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { GEMINI_MODEL } from "@/lib/gemini";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ suggestions: [] });
  }

  const query = String(body?.query || "").trim().slice(0, 120);
  const recipient = String(body?.recipient || "").trim().slice(0, 60);

  if (query.length < 2 || !process.env.GEMINI_API_KEY) {
    return NextResponse.json({ suggestions: [] });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `A shopper is buying a gift${
      recipient ? ` for "${recipient}"` : ""
    } and typed these interests: "${query}".
Suggest 5 short, specific related sub-interests or gift-friendly angles (each 2-3 lowercase words, e.g. "pour-over gear", "single-origin beans") they can click to add. Avoid repeating words already in "${query}".
Return ONLY a JSON array of 5 strings, no markdown.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const cleaned = response.text
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");
    const parsed = JSON.parse(cleaned);
    const suggestions = Array.isArray(parsed)
      ? parsed
          .filter((item) => typeof item === "string" && item.trim().length > 1)
          .map((item) => item.trim().toLowerCase())
          .slice(0, 5)
      : [];

    return NextResponse.json({ suggestions });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
