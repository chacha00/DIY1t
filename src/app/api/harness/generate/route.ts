import { NextResponse } from "next/server";
import OpenAI from "openai";
import { calculatePattern, DogMeasurements } from "@/lib/harness/pattern-engine";
import { calculateMaterials } from "@/lib/harness/materials";
import { buildAllPatternPages } from "@/lib/harness/svg-builder";

export const maxDuration = 120;

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// Convert size-class + weight to approximate inch measurements
function defaultMeasurements(sizeClass: string, weightLbs: number): DogMeasurements {
  const table: Record<string, Omit<DogMeasurements, 'dog_weight_lbs'>> = {
    XS: { chest_girth: 11, neck_girth: 8,  back_length: 8,  shoulder_width: 5 },
    S:  { chest_girth: 15, neck_girth: 11, back_length: 11, shoulder_width: 7 },
    M:  { chest_girth: 20, neck_girth: 14, back_length: 15, shoulder_width: 9 },
    L:  { chest_girth: 25, neck_girth: 18, back_length: 19, shoulder_width: 11 },
    XL: { chest_girth: 30, neck_girth: 22, back_length: 23, shoulder_width: 13 },
  };
  return { ...(table[sizeClass] ?? table['M']), dog_weight_lbs: weightLbs };
}

export async function POST(request: Request) {
  const body = await request.json();
  const { photo_url, scan, measurements: rawMeasurements } = body;

  if (!scan) {
    return NextResponse.json({ error: "scan data required" }, { status: 400 });
  }

  // ── 1. Resolve measurements ───────────────────────────────────────────────
  // Prefer explicit measurements; fall back to scan size-class defaults
  const measurements: DogMeasurements = rawMeasurements ?? defaultMeasurements(
    scan.size_class ?? 'M',
    Math.round((scan.estimated_weight_kg ?? 10) * 2.205)
  );

  // ── 2. Calculate pattern deterministically ────────────────────────────────
  const pattern = calculatePattern(measurements);
  const materials = calculateMaterials(pattern);
  const svgPages = buildAllPatternPages(pattern);

  // ── 3. Use AI for instructions only (not geometry) ────────────────────────
  const openai = getOpenAI();

  const pieceDescriptions = pattern.pieces
    .map(p => `Piece ${p.id} (${p.name}): cut ${p.cut_width.toFixed(2)}" × ${p.cut_height.toFixed(2)}", qty ${p.quantity}, ${p.notes}`)
    .join('\n');

  const strapDescriptions = pattern.straps
    .map(s => `${s.name}: ${s.quantity}× at ${s.width}" wide × ${s.length}" long`)
    .join('\n');

  const instructionsPrompt = `You are an expert sewing instructor specializing in dog harness construction.
Write step-by-step sewing instructions for a step-in vest-style dog harness using THESE EXACT pattern pieces:

PATTERN PIECES:
${pieceDescriptions}

STRAPS (cut from ${pattern.hardware_width}" nylon webbing — no SA):
${strapDescriptions}

HARDWARE: ${pattern.hardware_width}" side-release buckles ×2, triglide adjusters ×4, D-ring ×1

DOG: ${measurements.dog_weight_lbs} lb ${pattern.size_label}-size dog
CHEST: ${measurements.chest_girth}", NECK: ${measurements.neck_girth}", BACK: ${measurements.back_length}"

Write exactly 10 steps. Each step must reference the ACTUAL piece letters (A, B, C, D) and actual measurements above.
Include: sewing order, stitch type, stitch length, any topstitching, foam insertion timing, hardware threading, fit check.

Return ONLY valid JSON array (no markdown):
[
  {"order": 1, "title": "...", "description": "...", "pro_tip": "...", "time_minutes": N},
  ...10 items
]`;

  const aiResponse = await openai.chat.completions.create({
    model: "gpt-4o",
    max_tokens: 2000,
    messages: [{ role: "user", content: instructionsPrompt }],
  });

  const rawSteps = aiResponse.choices[0].message.content ?? "[]";
  const cleanedSteps = rawSteps.replace(/```json|```/g, "").trim();
  let steps: unknown[] = [];
  try {
    steps = JSON.parse(cleanedSteps);
  } catch {
    steps = [];
  }

  // ── 4. Assemble response ──────────────────────────────────────────────────
  const diy_cost_cents = materials.reduce((sum, m) => {
    const avg = m.estimated_cost.match(/\$(\d+)/)?.[1];
    return sum + (avg ? parseInt(avg) * 100 : 0);
  }, 0) || 2800;

  const result = {
    title: `Step-In Dog Harness Pattern — Size ${pattern.size_label}`,
    difficulty: measurements.dog_weight_lbs > 50 ? "intermediate" : "beginner",
    estimated_cost_cents: diy_cost_cents,
    retail_price_cents: 5500,
    money_saved_cents: 5500 - diy_cost_cents,
    estimated_time_minutes: 180,

    // Pattern data
    size_label: pattern.size_label,
    hardware_width: pattern.hardware_width,
    dog_measurements: measurements,

    // Deterministic pattern pieces with exact geometry
    pattern_pieces: pattern.pieces.map(p => ({
      id: p.id,
      name: p.name,
      quantity: p.quantity,
      fabric: p.fabric,
      cut_width_inches: p.cut_width,
      cut_height_inches: p.cut_height,
      finished_width_inches: p.finished_width,
      finished_height_inches: p.finished_height,
      notes: p.notes,
      shape: p.shape,
      trapezoid: p.trapezoid,
    })),

    strap_cuts: pattern.straps,
    hardware_list: pattern.hardware,

    // Materials with yardage
    materials: materials.map(m => ({
      name: m.name,
      amount: m.amount,
      notes: m.notes,
      estimated_cost: m.estimated_cost,
    })),

    // SVG pattern pages (true 1:1 scale, 96px = 1 inch)
    svg_pattern_pages: svgPages,

    // AI-generated steps
    steps,

    // Legacy fields for UI compatibility
    tools: [
      { name: "Sewing machine (walking foot recommended)", required: true },
      { name: `Heavy-duty needle size 16–18`, required: true },
      { name: "Rotary cutter & cutting mat", required: true },
      { name: "Measuring tape & clear ruler", required: true },
      { name: "Wonder clips or pins", required: true },
      { name: "Lighter (for sealing webbing ends)", required: true },
      { name: "Iron & pressing cloth", required: false },
    ],

    beginner_tips: [
      "Always print pattern at 100% — verify the 1\" calibration square before cutting fabric",
      "Cut foam WITHOUT seam allowance; trim just inside the dashed SA line on each foam piece",
      "Sew box-X stitches on all hardware attachments; go over each one twice",
      `2-finger rule: you must be able to slide 2 fingers under any strap when the harness is on`,
    ],

    safety_warnings: [
      "Use welded D-rings only — cast rings can open under load and release your dog",
      `${pattern.hardware_width < 1.5 ? 'Hardware upgrade available: switch to 1.5" hardware if dog grows over 50 lb' : 'Hardware width is correct for this dog size'}`,
    ],

    measurements: [
      { label: "Chest Girth", value: measurements.chest_girth.toString(), unit: "in", notes: "Measured; +2\" ease applied in pattern" },
      { label: "Neck Girth", value: measurements.neck_girth.toString(), unit: "in", notes: "Measured; +1\" ease applied" },
      { label: "Back Length", value: measurements.back_length.toString(), unit: "in", notes: "Neck base to tail base" },
      { label: "Shoulder Width", value: measurements.shoulder_width.toString(), unit: "in", notes: "Across back between front legs" },
      { label: "Seam Allowance", value: "0.625", unit: "in", notes: "5/8\" included in all cut dimensions" },
    ],

    assembly_overview: `This step-in vest harness uses 4 fabric pieces plus nylon webbing. The Back Saddle (Piece A) is the main body panel; the dog steps their front legs through the two slots. The Chest Plate (Piece B) covers the chest and connects to the saddle via shoulder straps. All pieces are layered: outer fabric + ByAnnie foam + lining, sewn and turned before assembly.`,

    construction_notes: `Use a walking foot for even feeding through foam layers. All hardware connections require a box-X stitch sewn twice. The D-ring tab on the back saddle is the highest-stress point — use heavy-duty thread and backstitch generously.`,
  };

  return NextResponse.json(result);
}
