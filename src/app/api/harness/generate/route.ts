import { NextResponse } from "next/server";
import OpenAI from "openai";

export const maxDuration = 120;

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function POST(request: Request) {
  const { photo_url, scan } = await request.json();
  if (!scan) {
    return NextResponse.json({ error: "scan data required" }, { status: 400 });
  }

  const openai = getOpenAI();

  const sizeClass = scan.size_class ?? "M";
  const harnessStyle = scan.harness_style ?? "vest";
  const weightKg = scan.estimated_weight_kg ?? 10;
  const difficulty = scan.difficulty ?? "intermediate";

  const sizeGuide: Record<string, { chest: string; neck: string; back: string }> = {
    XS: { chest: "28-35 cm", neck: "20-26 cm", back: "20-25 cm" },
    S:  { chest: "36-45 cm", neck: "27-32 cm", back: "26-32 cm" },
    M:  { chest: "46-57 cm", neck: "33-40 cm", back: "33-42 cm" },
    L:  { chest: "58-70 cm", neck: "41-50 cm", back: "43-52 cm" },
    XL: { chest: "71-86 cm", neck: "51-60 cm", back: "53-65 cm" },
  };
  const dims = sizeGuide[sizeClass] ?? sizeGuide["M"];

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];
  if (photo_url) {
    messages.push({
      role: "user",
      content: [
        { type: "image_url", image_url: { url: photo_url, detail: "high" } },
        { type: "text", text: "Reference image for the harness pattern." },
      ],
    });
    messages.push({ role: "assistant", content: "I can see the reference image. I'll use it to design the pattern." });
  }

  messages.push({
    role: "user",
    content: `You are a professional dog harness pattern designer. Design a complete, sewable ${harnessStyle} dog harness pattern.

Dog details:
- Size class: ${sizeClass} (${weightKg} kg)
- Chest girth: ${dims.chest}
- Neck circumference: ${dims.neck}
- Back length: ${dims.back}
- Style: ${harnessStyle} harness

Create a COMPLETE sewing pattern. Return ONLY valid JSON (no markdown, no explanation):
{
  "title": "Dog Harness Pattern (Size ${sizeClass} - ${harnessStyle})",
  "difficulty": "${difficulty}",
  "estimated_cost_cents": ${Math.round((scan.diy_cost_cents ?? 2500))},
  "retail_price_cents": ${Math.round((scan.retail_price_cents ?? 4500))},
  "money_saved_cents": ${Math.round(((scan.retail_price_cents ?? 4500) - (scan.diy_cost_cents ?? 2500)))},
  "estimated_time_minutes": ${scan.build_time_minutes ?? 180},
  "assembly_overview": "2-3 sentence description of how the harness goes together",
  "construction_notes": "2-3 sentences about fabric choices and key construction details",
  "beginner_tips": ["tip 1", "tip 2", "tip 3"],
  "safety_warnings": ["safety note about hardware strength", "safety note about fit checking"],
  "measurements": [
    {"label": "Chest Girth", "value": "${dims.chest.split("-")[0]}", "unit": "cm", "notes": "Measure widest part of ribcage"},
    {"label": "Neck Circumference", "value": "${dims.neck.split("-")[0]}", "unit": "cm", "notes": "Measure loosely"},
    {"label": "Back Length", "value": "${dims.back.split("-")[0]}", "unit": "cm", "notes": "Base of neck to base of tail"},
    {"label": "Seam Allowance", "value": "1", "unit": "cm", "notes": "Included in all pattern pieces"}
  ],
  "materials": [
    {"name": "1000D Cordura or Canvas fabric", "quantity": "${scan.fabric_meters_needed ?? 0.5}", "unit": "meters", "cost_cents": 1200, "reason": "Main body — durable, weather resistant"},
    {"name": "1.5\" nylon webbing", "quantity": "2", "unit": "meters", "cost_cents": 400, "reason": "Straps and chest band"},
    {"name": "1.5\" side-release buckles", "quantity": "2", "unit": "pieces", "cost_cents": 300, "reason": "Quick-release chest and belly closures"},
    {"name": "1.5\" D-ring or O-ring", "quantity": "1", "unit": "piece", "cost_cents": 150, "reason": "Leash attachment point — must be rated for dog weight"},
    {"name": "1.5\" tri-glide slide buckles", "quantity": "2", "unit": "pieces", "cost_cents": 200, "reason": "Strap length adjustment"},
    {"name": "Heavy-duty thread (nylon or polyester)", "quantity": "1", "unit": "spool", "cost_cents": 350, "reason": "Strength — standard thread will break under load"},
    {"name": "1\" foam padding (optional)", "quantity": "0.25", "unit": "meters", "cost_cents": 400, "reason": "Chest pad comfort layer"}
  ],
  "tools": [
    {"name": "Sewing machine", "required": true},
    {"name": "Heavy-duty needle (size 16-18)", "required": true},
    {"name": "Scissors or rotary cutter", "required": true},
    {"name": "Measuring tape", "required": true},
    {"name": "Pattern paper or cardboard", "required": true},
    {"name": "Seam ripper", "required": true},
    {"name": "Pins or wonder clips", "required": false},
    {"name": "Iron and pressing cloth", "required": false}
  ],
  "steps": [
    {"order": 1, "title": "Print and cut pattern pieces", "description": "Transfer the pattern pieces to paper at 100% scale (no scaling). Cut out each piece and label them. Mark all notches and grain lines.", "pro_tip": "Use cardboard for pieces you'll reuse — especially if making multiple sizes.", "time_minutes": 20},
    {"order": 2, "title": "Cut fabric pieces", "description": "Lay fabric flat on a cutting surface. Pin or weight each pattern piece and cut carefully. Cut two of any pieces marked 'cut x2'. Mark the wrong side of each piece.", "pro_tip": "Cut webbing pieces slightly long — you can trim after assembly.", "time_minutes": 25},
    {"order": 3, "title": "Prepare the chest panel", "description": "If using foam padding, cut a foam piece slightly smaller than the chest panel (no seam allowance). Layer: outer fabric, foam, lining. Pin and sew around the perimeter leaving a turning gap.", "pro_tip": "Clip corners and curves before turning right-side out for a crisp edge.", "time_minutes": 30},
    {"order": 4, "title": "Attach D-ring to back panel", "description": "Thread D-ring onto a 10cm webbing loop. Fold loop in half and place at the center back marked point on the back panel. Sew a box-X stitch through all layers for maximum strength.", "pro_tip": "Sew the box-X twice for a D-ring that will hold a pulling dog.", "time_minutes": 15},
    {"order": 5, "title": "Assemble body panels", "description": "Sew the chest panel to the back panel via the belly straps. All strap junctions should be sewn with box-X stitches. Test each junction by hand-pulling firmly before continuing.", "pro_tip": "Topstitch 3mm from all edges for a professional finish and added strength.", "time_minutes": 30},
    {"order": 6, "title": "Thread webbing and hardware", "description": "Thread the belly strap through side-release buckles. Thread shoulder straps through tri-glide buckles for adjustment. All webbing ends should be bar-tacked or heat-sealed to prevent fraying.", "pro_tip": "Burn webbing ends briefly with a lighter — this melts synthetic fibers and stops fraying.", "time_minutes": 25},
    {"order": 7, "title": "Final fitting and adjustment", "description": "Put the harness on your dog (use treats!). You should be able to fit two fingers under any strap. The D-ring should sit at the center of the back, not sliding to one side. Adjust tri-glides until fit is correct.", "pro_tip": "Walk your dog 5 minutes in the harness before tightening permanently — dogs shift their posture once relaxed.", "time_minutes": 20},
    {"order": 8, "title": "Finish and secure all ends", "description": "Trim all excess webbing to 2cm past the last stitch. Heat-seal all webbing ends. Do a final check of every stitched junction. The harness is complete!", "time_minutes": 15}
  ],
  "pattern_pieces": [
    {"name": "Chest Panel", "count": 2, "notes": "Cut 1 outer + 1 lining; add foam between if using"},
    {"name": "Back Saddle Panel", "count": 2, "notes": "Cut 1 outer + 1 lining"},
    {"name": "Belly Strap", "count": 2, "notes": "Cut from webbing — ${harnessStyle === "vest" ? "2 pieces at 30cm each" : "2 pieces at 25cm each"}"},
    {"name": "Neck Loop", "count": 1, "notes": "Cut from webbing — length = neck + 20cm for overlap"},
    {"name": "Shoulder Strap", "count": 2, "notes": "Cut from webbing — length = back + 30cm for buckle threading"},
    {"name": "D-Ring Tab", "count": 1, "notes": "10cm webbing folded double for D-ring attachment"}
  ]
}`,
  });

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    max_tokens: 2500,
    messages,
  });

  const raw = response.choices[0].message.content ?? "{}";
  const cleaned = raw.replace(/```json|```/g, "").trim();
  try {
    const result = JSON.parse(cleaned);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Parse failed", raw }, { status: 500 });
  }
}
