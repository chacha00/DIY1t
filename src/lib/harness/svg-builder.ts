// True 1:1 scale SVG pattern piece builder — EzyDog chest-plate harness
// 96px = 1 inch. Letter page usable area: 8" × 10.5"

import { PatternPiece, HarnessPattern, StrapZone, PX_PER_INCH, SEAM_ALLOWANCE, PAGE_W, PAGE_H } from './pattern-engine';

const SA = SEAM_ALLOWANCE;
const PPI = PX_PER_INCH;

function inch(n: number) { return n * PPI; }

/** Renders a calibration square (1"×1") for printing verification */
function calibrationSquare(x = 10, y = 10): string {
  return `
    <rect x="${x}" y="${y}" width="${PPI}" height="${PPI}" fill="none" stroke="#e00" stroke-width="1.5"/>
    <text x="${x + PPI / 2}" y="${y - 4}" font-family="Arial" font-size="9" text-anchor="middle" fill="#e00">▲ CALIBRATION: This square = 1" × 1" ▲</text>
    <text x="${x + PPI / 2}" y="${y + PPI + 12}" font-family="Arial" font-size="8" text-anchor="middle" fill="#e00">Print at 100% — NO "Fit to Page"</text>
  `;
}

/** Grain line arrow (vertical, centered) */
function grainLine(cx: number, cy: number, len: number): string {
  const half = len / 2;
  return `
    <line x1="${cx}" y1="${cy - half}" x2="${cx}" y2="${cy + half}" stroke="#000" stroke-width="1" stroke-dasharray="6,3"/>
    <polygon points="${cx - 5},${cy - half + 12} ${cx + 5},${cy - half + 12} ${cx},${cy - half}" fill="#000"/>
    <polygon points="${cx - 5},${cy + half - 12} ${cx + 5},${cy + half - 12} ${cx},${cy + half}" fill="#000"/>
    <text x="${cx + 8}" y="${cy + 4}" font-family="Arial" font-size="9" fill="#000">GRAIN</text>
  `;
}

/** Notch mark on edge */
function notch(x: number, y: number, angle = 0): string {
  return `<rect x="${x - 3}" y="${y - 8}" width="6" height="8" fill="#000" transform="rotate(${angle},${x},${y})"/>`;
}

/** Dimension annotation */
function dim(x1: number, y1: number, x2: number, y2: number, label: string): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const isVertical = Math.abs(x2 - x1) < 1;
  return `
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#555" stroke-width="0.75" stroke-dasharray="3,2"/>
    <line x1="${x1 - 5}" y1="${y1}" x2="${x1 + 5}" y2="${y1}" stroke="#555" stroke-width="0.75"/>
    <line x1="${x2 - 5}" y1="${y2}" x2="${x2 + 5}" y2="${y2}" stroke="#555" stroke-width="0.75"/>
    <text x="${isVertical ? mx - 6 : mx}" y="${isVertical ? my : my - 5}" font-family="Arial" font-size="8"
      text-anchor="${isVertical ? 'end' : 'middle'}" fill="#555"
      transform="${isVertical ? `rotate(-90,${mx - 6},${my})` : ''}">${label}</text>
  `;
}

/**
 * Rounded-rect path helper.
 * ox,oy = top-left corner in px; w,h in px; r = corner radius in px.
 */
function roundedRectPath(ox: number, oy: number, w: number, h: number, r: number): string {
  return `M ${ox + r},${oy}
    L ${ox + w - r},${oy}
    Q ${ox + w},${oy} ${ox + w},${oy + r}
    L ${ox + w},${oy + h - r}
    Q ${ox + w},${oy + h} ${ox + w - r},${oy + h}
    L ${ox + r},${oy + h}
    Q ${ox},${oy + h} ${ox},${oy + h - r}
    L ${ox},${oy + r}
    Q ${ox},${oy} ${ox + r},${oy}
    Z`;
}

/** Render one strap attachment zone */
function strapZone(zone: StrapZone, plateOxPx: number, plateOyPx: number, saPx: number): string {
  const zx = plateOxPx + saPx + inch(zone.x);
  const zy = plateOyPx + saPx + inch(zone.y);
  const zw = inch(zone.w);
  const zh = inch(zone.h);
  const lines = zone.label.split('\n');
  return `
    <rect x="${zx}" y="${zy}" width="${zw}" height="${zh}"
      fill="#ddeeff" stroke="#336699" stroke-width="1" stroke-dasharray="4,2"/>
    <text x="${zx + zw / 2}" y="${zy + zh / 2 - (lines.length > 1 ? 5 : 0)}"
      font-family="Arial" font-size="7" font-weight="bold" text-anchor="middle" fill="#336699">${lines[0]}</text>
    ${lines[1] ? `<text x="${zx + zw / 2}" y="${zy + zh / 2 + 7}" font-family="Arial" font-size="7" text-anchor="middle" fill="#336699">${lines[1]}</text>` : ''}
  `;
}

/**
 * Crossing-strap diagram shown above the chest plate pattern.
 * Illustrates how the two front-leg-loop straps cross at the top (EzyDog X pattern).
 */
function crossingStrapDiagram(cx: number, cy: number, plateW: number): string {
  const hw = 30; // half-width of diagram
  const ht = 40; // height of crossing area
  return `
    <g opacity="0.7">
      <!-- Left strap (goes from top-left of chest plate, crosses right, loops around right shoulder) -->
      <line x1="${cx - plateW / 2}" y1="${cy}" x2="${cx + hw}" y2="${cy - ht}"
        stroke="#336699" stroke-width="5" stroke-linecap="round"/>
      <!-- Right strap (goes from top-right of chest plate, crosses left, loops around left shoulder) -->
      <line x1="${cx + plateW / 2}" y1="${cy}" x2="${cx - hw}" y2="${cy - ht}"
        stroke="#336699" stroke-width="5" stroke-linecap="round"/>
      <!-- X cross label -->
      <text x="${cx}" y="${cy - ht - 6}" font-family="Arial" font-size="8" font-weight="bold"
        text-anchor="middle" fill="#336699">Straps cross (X pattern) over shoulders</text>
    </g>
  `;
}

/** Build Chest Plate SVG page — the single sewable fabric piece */
export function buildChestPlate(p: PatternPiece, hw: number): string {
  const cw = inch(p.cut_width);
  const ch = inch(p.cut_height);
  const fw = inch(p.finished_width);
  const fh = inch(p.finished_height);
  const saPx = inch(SA);
  const r = inch(p.corner_radius);

  const pageW = inch(PAGE_W);
  const pageH = inch(PAGE_H);
  // Position chest plate in lower-center of page; leave room at top for crossing diagram
  const ox = (pageW - cw) / 2;
  const oy = (pageH - ch) / 2 + 30;

  // Outer cutting line path (rounded corners)
  const outerPath = roundedRectPath(ox, oy, cw, ch, r);
  // Inner seam allowance path (rounded corners, inset by SA)
  const innerPath = roundedRectPath(ox + saPx, oy + saPx, fw, fh, Math.max(0, r - saPx));

  // Strap zones
  const zones = (p.strap_zones ?? []).map(z => strapZone(z, ox, oy, saPx)).join('');

  // Crossing strap diagram above plate
  const diagCx = ox + cw / 2;
  const diagCy = oy - 10;

  return buildPage(
    `Piece A — Chest Plate (EzyDog Front-Connect Style)`,
    `Cut 1 outer fabric + 1 lining WITH 5/8" SA  |  Cut 1 foam WITHOUT SA  |  Round all corners ${p.corner_radius}"`,
    `
    <!-- ── Crossing-strap assembly diagram ── -->
    ${crossingStrapDiagram(diagCx, diagCy, cw * 0.7)}

    <!-- Outer cutting line (solid, thick) -->
    <path d="${outerPath}" fill="none" stroke="#000" stroke-width="2.5"/>

    <!-- Seam allowance inner dashed line -->
    <path d="${innerPath}" fill="none" stroke="#444" stroke-width="1" stroke-dasharray="8,4"/>

    <!-- SA label -->
    <text x="${ox + saPx + 4}" y="${oy + saPx - 4}" font-family="Arial" font-size="8" fill="#444">⅝" SA</text>

    <!-- Strap attachment zones -->
    ${zones}

    <!-- Grain line (vertical center, avoid overlap with D-ring zone) -->
    ${grainLine(ox + cw / 2, oy + ch * 0.75, fh * 0.3)}

    <!-- Center top notch -->
    ${notch(ox + cw / 2, oy)}
    <!-- Center bottom notch -->
    ${notch(ox + cw / 2, oy + ch, 180)}

    <!-- Dimension lines -->
    ${dim(ox, oy + ch + 28, ox + cw, oy + ch + 28,
      `CUT ${p.cut_width.toFixed(2)}"  (fin. ${p.finished_width.toFixed(2)}")`)}
    ${dim(ox + cw + 28, oy, ox + cw + 28, oy + ch,
      `CUT ${p.cut_height.toFixed(2)}"  (fin. ${p.finished_height.toFixed(2)}")`)}

    <!-- Webbing width note -->
    <text x="${ox + cw / 2}" y="${oy + ch * 0.68}" font-family="Arial" font-size="8" text-anchor="middle" fill="#888">Webbing: ${hw}" wide</text>

    ${calibrationSquare(10, 10)}
  `, pageW, pageH);
}

function buildPage(title: string, subtitle: string, body: string, pageW: number, pageH: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pageW}" height="${pageH}" viewBox="0 0 ${pageW} ${pageH}" style="background:#fff;font-family:Arial,sans-serif">
  <!-- Page border -->
  <rect x="1" y="1" width="${pageW - 2}" height="${pageH - 2}" fill="none" stroke="#ccc" stroke-width="1"/>

  <!-- Header -->
  <text x="${pageW / 2}" y="22" font-family="Arial" font-size="13" font-weight="bold" text-anchor="middle" fill="#000">${title}</text>
  <text x="${pageW / 2}" y="36" font-family="Arial" font-size="9" text-anchor="middle" fill="#555">${subtitle}</text>
  <line x1="10" y1="42" x2="${pageW - 10}" y2="42" stroke="#ccc" stroke-width="0.5"/>

  ${body}

  <!-- Footer -->
  <line x1="10" y1="${pageH - 18}" x2="${pageW - 10}" y2="${pageH - 18}" stroke="#ccc" stroke-width="0.5"/>
  <text x="10" y="${pageH - 7}" font-family="Arial" font-size="7" fill="#aaa">DIY1T.com • Print at 100% scale • Do NOT scale to fit page</text>
  <text x="${pageW - 10}" y="${pageH - 7}" font-family="Arial" font-size="7" text-anchor="end" fill="#aaa">© DIY1T Pattern</text>
</svg>`;
}

/** Generate all SVG pattern pages for a harness pattern */
export function buildAllPatternPages(pattern: HarnessPattern): { id: string; label: string; svg: string }[] {
  const pages: { id: string; label: string; svg: string }[] = [];
  const hw = pattern.hardware_width;

  for (const piece of pattern.pieces) {
    if (piece.shape === 'rect_rounded') {
      pages.push({ id: piece.id, label: `Piece ${piece.id} — ${piece.name}`, svg: buildChestPlate(piece, hw) });
    }
  }
  return pages;
}
