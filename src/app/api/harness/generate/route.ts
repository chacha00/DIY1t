import { NextResponse } from "next/server";
import { calculatePattern, DogMeasurements } from "@/lib/harness/pattern-engine";
import { calculateMaterials } from "@/lib/harness/materials";
import { buildAllPatternPages } from "@/lib/harness/svg-builder";

export const maxDuration = 60;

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

  // ── 3. Build sewing instructions ─────────────────────────────────────────
  const pieceDescriptions = pattern.pieces
    .map(p => `Piece ${p.id} (${p.name}): cut ${p.cut_width.toFixed(2)}" × ${p.cut_height.toFixed(2)}", qty ${p.quantity}, ${p.notes}`)
    .join('\n');

  const strapDescriptions = pattern.straps
    .map(s => `${s.name}: ${s.quantity}× at ${s.width}" wide × ${s.length}" long`)
    .join('\n');

  const instructionsPrompt = `You are an expert sewing instructor specializing in dog harness construction.
Write step-by-step sewing instructions for an EzyDog-style chest-plate harness using THESE EXACT pattern pieces:

HARNESS STYLE: EzyDog chest-plate / sternum-panel style.
ONE sewable fabric piece (chest plate). Nylon webbing straps only — NO additional fabric pattern pieces.

PATTERN PIECES:
${pieceDescriptions}

STRAPS (cut from ${pattern.hardware_width}" nylon webbing — no SA):
${strapDescriptions}

HARDWARE: ${pattern.hardware_width}" side-release buckle ×1, triglide adjusters ×3, D-ring ×1

DOG: ${measurements.dog_weight_lbs} lb ${pattern.size_label}-size dog
CHEST: ${measurements.chest_girth}", NECK: ${measurements.neck_girth}", BACK: ${measurements.back_length}"

Write exactly 10 steps. Steps must reflect chest-plate style construction:
1. Cut outer fabric, lining, foam to pattern dimensions
2. Baste foam to wrong side of outer fabric
3. Mark and bar-tack webbing channel zones (L-LOOP, R-LOOP, D-RING, GIRTH)
4. Layer outer + lining right-sides-together, stitch around perimeter leaving gap
5. Trim corners/curves, turn right side out, press, edgestitch closed
6. Thread front leg loop straps through L-LOOP and R-LOOP channels, bar-tack
7. Thread girth strap through GIRTH channel, bar-tack
8. Attach D-ring at D-RING zone with bar-tack box-X
9. Add triglide adjusters to each front leg loop and girth strap
10. Fit check on dog — 2-finger clearance, adjust triglides

Each step must reference actual measurements and actual piece name (Piece A – Chest Plate).
Include: stitch type, stitch length, bar-tack width, foam handling, fit check.

Return ONLY valid JSON array (no markdown):
[
  {"order": 1, "title": "...", "description": "...", "pro_tip": "...", "time_minutes": N},
  ...10 items
]`;

  // Static deterministic steps — no OpenAI dependency
  void pieceDescriptions; void strapDescriptions; void instructionsPrompt;
  const hw = pattern.hardware_width;
  const steps = [
    { order: 1, title: "Print & Verify Pattern", description: `Print the Chest Plate pattern at 100% scale (no scaling). Confirm the 1" calibration square measures exactly 1" with a ruler. Cut out the paper pattern piece.`, pro_tip: "If your printer scales to fit, disable 'fit to page' and set custom scale to 100%.", time_minutes: 10 },
    { order: 2, title: "Cut Fabric Pieces", description: `Using the Chest Plate pattern (${pattern.pieces[0]?.cut_width.toFixed(1) ?? '?'}" × ${pattern.pieces[0]?.cut_height.toFixed(1) ?? '?'}"), cut: 1× outer fabric, 1× lining, 1× closed-cell foam. Cut outer and lining along the SOLID outer cutting line. Cut foam along the DASHED inner seam-allowance line (no SA on foam).`, pro_tip: "Use a rotary cutter and cutting mat for clean edges. Stack outer + lining together for efficiency.", time_minutes: 20 },
    { order: 3, title: "Baste Foam to Outer Fabric", description: "Place foam on the WRONG SIDE of outer fabric, centered. Using a basting stitch (4mm length), sew around the perimeter 3/8\" from the foam edge to hold it in place. Trim any foam that extends past the outer fabric edge.", pro_tip: "Use a walking foot to prevent foam from shifting under the presser foot.", time_minutes: 15 },
    { order: 4, title: "Mark Strap Attachment Zones", description: `On the RIGHT SIDE of the lining, transfer the 4 strap zones from the pattern: L-LOOP (left shoulder), R-LOOP (right shoulder), D-RING (center upper), GIRTH (center lower). Use tailor's chalk or water-soluble pen.`, pro_tip: "Transfer marks from pattern notches for precision. Double-check L/R orientation before marking.", time_minutes: 10 },
    { order: 5, title: "Attach D-Ring Hardware", description: `Cut a 3" piece of ${hw}" nylon webbing. Fold it in half through the D-ring. Pin to the D-RING zone on the OUTER fabric (foam side down). Sew a box-X bar-tack: 1" wide, zigzag 3mm, 4 passes. This is the highest-stress attachment point.`, pro_tip: "Go over the box-X 4 times minimum. The D-ring takes the full leash pull force.", time_minutes: 20 },
    { order: 6, title: "Sew Perimeter & Turn", description: "Place outer fabric (foam side up) and lining RIGHT SIDES TOGETHER. Pin around perimeter matching edges. Stitch all around with 5/8\" seam allowance, leaving a 3\" gap at bottom center for turning. Clip curves and trim corners at 45°. Turn right side out through gap.", pro_tip: "Use a blunt chopstick or point-turner to fully push out rounded corners.", time_minutes: 25 },
    { order: 7, title: "Press & Edgestitch", description: "Press the chest plate flat, pushing seam allowances outward. Edgestitch 1/8\" from edge all around, closing the turning gap as you go. This secures the lining and gives a professional finish.", pro_tip: "Match thread to outer fabric for a nearly invisible edgestitch.", time_minutes: 15 },
    { order: 8, title: "Thread & Bar-Tack Front Leg Loops", description: `Cut 2 front leg loop straps at ${pattern.straps[0]?.length ?? 30}" from ${hw}" nylon webbing. Seal ends with a lighter flame. Thread each through the L-LOOP and R-LOOP channels (fold webbing to pass under edgestitch or use a seam ripper to open a channel). Bar-tack with box-X at both entry and exit points.`, pro_tip: "Seal webbing ends immediately after cutting — frayed ends are impossible to thread.", time_minutes: 20 },
    { order: 9, title: "Thread Girth Strap & Add Adjusters", description: `Cut girth strap at ${pattern.straps[1]?.length ?? 38}" from ${hw}" webbing. Thread through GIRTH channel, bar-tack both ends. Slide a triglide adjuster onto each front leg loop (2 total) and one on the girth strap. Add the side-release buckle to the girth strap — male end sewn to one side, female end on the other.`, pro_tip: "Thread webbing through triglides BEFORE bar-tacking the ends — it's nearly impossible afterward.", time_minutes: 25 },
    { order: 10, title: "Fit Check on Dog", description: `Place chest plate on dog's sternum. Front leg loops go over shoulders, under front legs, back up to triglides. Fasten belly buckle. Adjust all triglides until you can slide exactly 2 fingers under every strap — snug but not tight. D-ring should sit at center chest without pulling to either side.`, pro_tip: "Have the dog stand for fitting. A sitting dog's torso is compressed and gives a false tight reading.", time_minutes: 10 },
  ];

  // ── 4. Assemble response ──────────────────────────────────────────────────
  const diy_cost_cents = materials.reduce((sum, m) => {
    const avg = m.estimated_cost.match(/\$(\d+)/)?.[1];
    return sum + (avg ? parseInt(avg) * 100 : 0);
  }, 0) || 2800;

  const result = {
    title: `EzyDog-Style Chest Plate Harness Pattern — Size ${pattern.size_label}`,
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

    assembly_overview: `This EzyDog-style chest-plate harness uses ONE sewable fabric piece plus nylon webbing straps. The Chest Plate (Piece A) is a padded rounded-rectangle panel that sits on the dog's sternum. Two front leg loop straps pass through channels on each side of the plate, loop around the front legs, and adjust with triglides. One girth strap passes through a channel at the bottom of the plate, wraps under the belly, and closes with a side-release buckle. A D-ring on the plate's upper center provides the leash attachment point. Construction: outer fabric + closed-cell foam + lining, sewn and turned right-side-out before strap attachment.`,

    construction_notes: `Use a walking foot for even feeding through foam layers. All strap channels require a box-X (bar-tack) stitch at both entry and exit points — go over each one twice with heavy-duty thread. The D-ring zone is the highest-stress point; reinforce with 3 rows of bar-tacking. Round all corners of foam to avoid bunching at seams.`,
  };

  return NextResponse.json(result);
}
