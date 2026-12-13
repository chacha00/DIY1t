// True 1:1 scale SVG pattern piece builder
// 96px = 1 inch. Letter page usable area: 8" × 10.5"

import { PatternPiece, HarnessPattern, PX_PER_INCH, SEAM_ALLOWANCE, PAGE_W, PAGE_H } from './pattern-engine';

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
function dim(x1: number, y1: number, x2: number, y2: number, label: string, offset = 20): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return `
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#555" stroke-width="0.75" stroke-dasharray="3,2"/>
    <line x1="${x1}" y1="${y1 - 5}" x2="${x1}" y2="${y1 + 5}" stroke="#555" stroke-width="0.75"/>
    <line x1="${x2}" y1="${y2 - 5}" x2="${x2}" y2="${y2 + 5}" stroke="#555" stroke-width="0.75"/>
    <text x="${mx}" y="${my - 5}" font-family="Arial" font-size="8" text-anchor="middle" fill="#555">${label}</text>
  `;
}

/** Build Piece A (Back Saddle) SVG page */
export function buildPieceA(p: PatternPiece, hw: number): string {
  const cw = inch(p.cut_width);
  const ch = inch(p.cut_height);
  const fw = inch(p.finished_width);
  const fh = inch(p.finished_height);
  const sa = inch(SA);

  // Page layout: piece centered with margins
  const pageW = inch(PAGE_W);
  const pageH = inch(PAGE_H);
  const ox = (pageW - cw) / 2;
  const oy = (pageH - ch) / 2;

  // Leg slots
  const slotW = inch(hw);
  const slotH = inch(2.5);
  const slotInset = inch(hw + 0.25) + sa;
  const slotY = oy + ch - sa - inch(1.5) - slotH;

  return buildPage(`Piece A – Back Saddle Panel`, `Cut 2 (1 main fabric + 1 lining) | Cut 1 foam (NO seam allowance)`, `
    <!-- Cutting line (outer solid) -->
    <rect x="${ox}" y="${oy}" width="${cw}" height="${ch}" fill="none" stroke="#000" stroke-width="2"/>

    <!-- Seam allowance dashed inner line -->
    <rect x="${ox + sa}" y="${oy + sa}" width="${fw}" height="${fh}" fill="none" stroke="#444" stroke-width="1" stroke-dasharray="8,4"/>

    <!-- Leg slot openings -->
    <rect x="${ox + slotInset}" y="${slotY}" width="${slotW}" height="${slotH}" fill="#eee" stroke="#000" stroke-width="1.5"/>
    <text x="${ox + slotInset + slotW / 2}" y="${slotY + slotH / 2 + 4}" font-family="Arial" font-size="8" text-anchor="middle">LEG SLOT L</text>

    <rect x="${ox + cw - slotInset - slotW}" y="${slotY}" width="${slotW}" height="${slotH}" fill="#eee" stroke="#000" stroke-width="1.5"/>
    <text x="${ox + cw - slotInset - slotW / 2}" y="${slotY + slotH / 2 + 4}" font-family="Arial" font-size="8" text-anchor="middle">LEG SLOT R</text>

    <!-- Grain line -->
    ${grainLine(ox + cw / 2, oy + ch / 2, fh * 0.6)}

    <!-- Notches at center top/bottom -->
    ${notch(ox + cw / 2, oy)}
    ${notch(ox + cw / 2, oy + ch)}

    <!-- Dimensions -->
    ${dim(ox, oy + ch + 25, ox + cw, oy + ch + 25, `CUT ${p.cut_width.toFixed(2)}"  (fin. ${p.finished_width.toFixed(2)}")`)}
    ${dim(ox + cw + 25, oy, ox + cw + 25, oy + ch, `CUT ${p.cut_height.toFixed(2)}"  (fin. ${p.finished_height.toFixed(2)}")`)}

    <!-- SA label -->
    <text x="${ox + sa + 4}" y="${oy + sa - 4}" font-family="Arial" font-size="8" fill="#444">⅝" SA</text>

    ${calibrationSquare(10, 10)}
  `, pageW, pageH);
}

/** Build Piece B (Chest Plate trapezoid) SVG page */
export function buildPieceB(p: PatternPiece, _hw: number): string {
  const { top, bottom, height } = p.trapezoid!;
  const sa = SA;

  const cutTop = inch(top + 2 * sa);
  const cutBottom = inch(bottom + 2 * sa);
  const cutH = inch(height + 2 * sa);

  const pageW = inch(PAGE_W);
  const pageH = inch(PAGE_H);
  const ox = (pageW - cutBottom) / 2;
  const oy = (pageH - cutH) / 2;

  // Trapezoid points (outer cutting line)
  const sideOffset = (cutBottom - cutTop) / 2;
  const pts = [
    [ox + sideOffset, oy],
    [ox + sideOffset + cutTop, oy],
    [ox + cutBottom, oy + cutH],
    [ox, oy + cutH],
  ].map(([x, y]) => `${x},${y}`).join(' ');

  // Inner SA line
  const saI = inch(sa);
  const iPts = [
    [ox + sideOffset + saI, oy + saI],
    [ox + sideOffset + cutTop - saI, oy + saI],
    [ox + cutBottom - saI, oy + cutH - saI],
    [ox + saI, oy + cutH - saI],
  ].map(([x, y]) => `${x},${y}`).join(' ');

  return buildPage(`Piece B – Chest Plate`, `Cut 2 (1 main fabric + 1 lining) | Cut 1 foam (NO seam allowance)`, `
    <!-- Cutting line -->
    <polygon points="${pts}" fill="none" stroke="#000" stroke-width="2"/>

    <!-- SA inner dashed -->
    <polygon points="${iPts}" fill="none" stroke="#444" stroke-width="1" stroke-dasharray="8,4"/>

    <!-- Grain line -->
    ${grainLine(ox + cutBottom / 2, oy + cutH / 2, inch(height) * 0.5)}

    <!-- Center top notch -->
    ${notch(ox + sideOffset + cutTop / 2, oy)}

    <!-- Dimensions -->
    ${dim(ox + sideOffset, oy - 20, ox + sideOffset + cutTop, oy - 20, `Top: ${top.toFixed(2)}"`)}
    ${dim(ox, oy + cutH + 20, ox + cutBottom, oy + cutH + 20, `Bottom: ${bottom.toFixed(2)}"`)}

    <text x="${ox + cutBottom / 2}" y="${oy + cutH / 2 - 15}" font-family="Arial" font-size="8" text-anchor="middle" fill="#444">⅝" SA all edges</text>

    ${calibrationSquare(10, 10)}
  `, pageW, pageH);
}

/** Build a simple rect piece (C, D) */
export function buildRectPiece(p: PatternPiece): string {
  const cw = inch(p.cut_width);
  const ch = inch(p.cut_height);
  const sa = inch(SA);
  const pageW = inch(PAGE_W);
  const pageH = inch(PAGE_H);
  const ox = (pageW - cw) / 2;
  const oy = (pageH - ch) / 2;

  return buildPage(`Piece ${p.id} – ${p.name}`, `Cut ${p.quantity} from ${p.fabric}`, `
    <rect x="${ox}" y="${oy}" width="${cw}" height="${ch}" fill="none" stroke="#000" stroke-width="2"/>
    <rect x="${ox + sa}" y="${oy + sa}" width="${inch(p.finished_width)}" height="${inch(p.finished_height)}" fill="none" stroke="#444" stroke-width="1" stroke-dasharray="8,4"/>
    ${grainLine(ox + cw / 2, oy + ch / 2, ch * 0.4)}
    ${dim(ox, oy + ch + 25, ox + cw, oy + ch + 25, `CUT ${p.cut_width.toFixed(2)}"`)}
    ${dim(ox + cw + 25, oy, ox + cw + 25, oy + ch, `CUT ${p.cut_height.toFixed(2)}"`)}
    <text x="${ox + sa + 4}" y="${oy + sa - 4}" font-family="Arial" font-size="8" fill="#444">⅝" SA</text>
    ${calibrationSquare(10, 10)}
    <text x="${ox + cw / 2}" y="${oy + ch / 2}" font-family="Arial" font-size="10" text-anchor="middle" fill="#888">${p.notes}</text>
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
    if (piece.id === 'A') {
      pages.push({ id: 'A', label: 'Piece A – Back Saddle', svg: buildPieceA(piece, hw) });
    } else if (piece.id === 'B') {
      pages.push({ id: 'B', label: 'Piece B – Chest Plate', svg: buildPieceB(piece, hw) });
    } else {
      pages.push({ id: piece.id, label: `Piece ${piece.id} – ${piece.name}`, svg: buildRectPiece(piece) });
    }
  }
  return pages;
}
