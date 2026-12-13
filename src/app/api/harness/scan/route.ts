import { NextResponse } from "next/server";
import OpenAI from "openai";

export const maxDuration = 60;

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function POST(request: Request) {
  const { photo_url } = await request.json();
  if (!photo_url) {
    return NextResponse.json({ error: "photo_url required" }, { status: 400 });
  }

  const openai = getOpenAI();

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    max_tokens: 600,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: { url: photo_url, detail: "high" },
          },
          {
            type: "text",
            text: `You are an expert dog harness pattern maker. Analyze this image.

Determine:
1. If it shows a dog: estimate breed, approximate weight/size class, and body proportions
2. If it shows an existing harness: identify the harness style (step-in, vest, H-harness, Roman, etc.)
3. The appropriate harness size based on what you see

Return ONLY valid JSON (no markdown):
{
  "subject": "dog" | "harness" | "both" | "other",
  "dog_description": "brief description of dog if visible",
  "estimated_weight_kg": number or null,
  "size_class": "XS" | "S" | "M" | "L" | "XL",
  "harness_style": "vest" | "step-in" | "h-harness" | "roman" | "sport",
  "retail_price_cents": number,
  "diy_cost_cents": number,
  "difficulty": "beginner" | "intermediate" | "advanced",
  "build_time_minutes": number,
  "fabric_meters_needed": number,
  "can_diy": true
}`,
          },
        ],
      },
    ],
  });

  const raw = response.choices[0].message.content ?? "{}";
  const cleaned = raw.replace(/```json|```/g, "").trim();
  try {
    const scan = JSON.parse(cleaned);
    return NextResponse.json(scan);
  } catch {
    return NextResponse.json({ error: "Parse failed", raw }, { status: 500 });
  }
}
