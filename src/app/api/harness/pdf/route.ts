import { NextResponse } from "next/server";

export const maxDuration = 30;

export async function POST(request: Request) {
  const result = await request.json();

  const {
    title = "Step-In Dog Harness Pattern",
    size_label = "M",
    dog_measurements,
    materials = [],
    steps = [],
    svg_pattern_pages = [],
    strap_cuts = [],
    hardware_list = [],
    tools = [],
    beginner_tips = [],
    assembly_overview = "",
    construction_notes = "",
  } = result;

  const dm = dog_measurements ?? {};

  const materialsRows = materials.map((m: { name: string; amount: string; notes: string; estimated_cost: string }) => `
    <tr>
      <td><strong>${m.name}</strong><br/><small>${m.notes ?? ""}</small></td>
      <td>${m.amount}</td>
      <td>${m.estimated_cost}</td>
    </tr>`).join("");

  const stepsHtml = steps.map((s: { order: number; title: string; description: string; pro_tip?: string; time_minutes?: number }) => `
    <div class="step">
      <div class="step-num">${s.order}</div>
      <div class="step-body">
        <h3>${s.title} <span class="time">${s.time_minutes ?? ""}min</span></h3>
        <p>${s.description}</p>
        ${s.pro_tip ? `<p class="tip">💡 <em>${s.pro_tip}</em></p>` : ""}
      </div>
    </div>`).join("");

  const patternPages = svg_pattern_pages.map((page: { id: string; label: string; svg: string }) => `
    <div class="pattern-page">
      <h2 class="piece-title">${page.label}</h2>
      ${page.svg}
    </div>`).join("");

  const strapRows = strap_cuts.map((s: { name: string; quantity: number; width: number; length: number }) => `
    <tr><td>${s.name}</td><td>${s.quantity}</td><td>${s.width}"</td><td>${s.length}"</td></tr>`).join("");

  const hardwareRows = hardware_list.map((h: { name: string; quantity: number; size: string }) => `
    <tr><td>${h.name}</td><td>${h.quantity}</td><td>${h.size}</td></tr>`).join("");

  const toolList = tools.map((t: { name: string; required: boolean }) =>
    `<li>${t.required ? "✅" : "○"} ${t.name}</li>`).join("");

  const tipsHtml = beginner_tips.map((tip: string) => `<li>${tip}</li>`).join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>${title}</title>
<style>
  @page { size: letter; margin: 0.5in; }
  * { box-sizing: border-box; }
  body { font-family: Georgia, serif; font-size: 11pt; color: #111; margin: 0; }
  h1 { font-size: 20pt; margin: 0 0 4px; }
  h2 { font-size: 14pt; margin: 24px 0 8px; border-bottom: 1.5px solid #333; padding-bottom: 4px; }
  h3 { font-size: 11pt; margin: 0 0 4px; }
  .cover { text-align: center; padding: 48px 0 32px; page-break-after: always; }
  .cover .sub { font-size: 12pt; color: #555; margin-top: 8px; }
  .cover .badges { margin-top: 24px; display: flex; gap: 24px; justify-content: center; font-size: 10pt; }
  .badge { background: #f0f9f4; border: 1px solid #34d399; border-radius: 6px; padding: 6px 14px; }
  .meas-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 16px 0; }
  .meas-box { border: 1px solid #ddd; border-radius: 6px; padding: 10px 14px; }
  .meas-box .label { font-size: 9pt; color: #666; text-transform: uppercase; letter-spacing: .04em; }
  .meas-box .val { font-size: 16pt; font-weight: bold; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 10pt; }
  th { background: #f4f4f4; text-align: left; padding: 6px 10px; border: 1px solid #ccc; }
  td { padding: 6px 10px; border: 1px solid #ddd; vertical-align: top; }
  tr:nth-child(even) td { background: #fafafa; }
  .step { display: flex; gap: 14px; margin: 14px 0; }
  .step-num { flex-shrink: 0; width: 28px; height: 28px; background: #1d4ed8; color: #fff;
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 10pt; font-weight: bold; }
  .step-body { flex: 1; }
  .time { font-size: 9pt; color: #666; font-weight: normal; margin-left: 8px; }
  .tip { font-size: 10pt; background: #fffbeb; border-left: 3px solid #f59e0b;
    padding: 4px 10px; margin-top: 4px; border-radius: 0 4px 4px 0; }
  .pattern-page { page-break-before: always; }
  .piece-title { font-size: 13pt; margin-bottom: 8px; }
  .pattern-page svg { max-width: 100%; display: block; }
  .print-note { background: #fff7ed; border: 1.5px solid #f97316; border-radius: 6px;
    padding: 10px 16px; margin: 16px 0; font-size: 10pt; }
  ul.tips li { margin: 4px 0; }
  ul.tools li { margin: 4px 0; font-size: 10pt; }
  @media print {
    .no-print { display: none; }
    a { text-decoration: none; color: inherit; }
  }
</style>
</head>
<body>

<!-- ══ COVER PAGE ══════════════════════════════════════════════════════ -->
<div class="cover">
  <div class="no-print" style="margin-bottom:16px;">
    <button onclick="window.print()" style="background:#1d4ed8;color:#fff;border:none;padding:12px 32px;font-size:12pt;border-radius:8px;cursor:pointer;">
      🖨 Print / Save as PDF
    </button>
  </div>
  <h1>${title}</h1>
  <p class="sub">Step-in vest-style harness · Size ${size_label} · 4 pattern pieces</p>
  <div class="badges">
    <span class="badge">🐾 Custom-fitted to your dog</span>
    <span class="badge">📐 True 1:1 scale — print at 100%</span>
    <span class="badge">✂️ Beginner-friendly</span>
  </div>

  <div class="meas-grid" style="margin-top:32px;">
    <div class="meas-box"><div class="label">Chest Girth</div><div class="val">${dm.chest_girth}"</div></div>
    <div class="meas-box"><div class="label">Neck Girth</div><div class="val">${dm.neck_girth}"</div></div>
    <div class="meas-box"><div class="label">Back Length</div><div class="val">${dm.back_length}"</div></div>
    <div class="meas-box"><div class="label">Dog Weight</div><div class="val">${dm.dog_weight_lbs} lb</div></div>
  </div>
</div>

<!-- ══ PAGE 2 — OVERVIEW + TOOLS ══════════════════════════════════════ -->
<h2>How It Goes Together</h2>
<p>${assembly_overview}</p>
<p><strong>Construction note:</strong> ${construction_notes}</p>

<h2>Tools Needed</h2>
<ul class="tools">${toolList}</ul>

<h2>Maker Tips</h2>
<ul class="tips">${tipsHtml}</ul>

<!-- ══ PAGE 3 — MATERIALS ══════════════════════════════════════════════ -->
<h2>Materials List</h2>
<table>
  <thead><tr><th>Material</th><th>Amount</th><th>Est. Cost</th></tr></thead>
  <tbody>${materialsRows}</tbody>
</table>

${strapRows ? `
<h2>Webbing Cuts (no seam allowance)</h2>
<table>
  <thead><tr><th>Piece</th><th>Qty</th><th>Width</th><th>Length</th></tr></thead>
  <tbody>${strapRows}</tbody>
</table>` : ""}

${hardwareRows ? `
<h2>Hardware</h2>
<table>
  <thead><tr><th>Item</th><th>Qty</th><th>Size</th></tr></thead>
  <tbody>${hardwareRows}</tbody>
</table>` : ""}

<!-- ══ PAGE 4+ — STEPS ════════════════════════════════════════════════ -->
<h2 style="page-break-before:always;">Step-by-Step Instructions</h2>
${stepsHtml}

<!-- ══ PATTERN PAGES (each piece on its own page) ════════════════════ -->
<div class="print-note" style="page-break-before:always;">
  <strong>⚠ PRINT INSTRUCTIONS:</strong> Print pattern pages at <strong>100% scale — do NOT "fit to page"</strong>.
  After printing, verify the 1" × 1" calibration square measures exactly 1" before cutting any fabric.
</div>

${patternPages}

</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
