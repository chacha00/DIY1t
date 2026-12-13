// Deterministic dog harness pattern engine
// All measurements in inches. SVG uses 96px = 1 inch.

export const PX_PER_INCH = 96;
export const SEAM_ALLOWANCE = 0.625; // 5/8"
export const PAGE_W = 8.0;   // usable letter page width (8.5" - 0.5" margins)
export const PAGE_H = 10.5;  // usable letter page height (11" - 0.5" margins)

export interface DogMeasurements {
  chest_girth: number;      // inches, around widest part of chest
  neck_girth: number;       // inches, around base of neck
  back_length: number;      // inches, base of neck to base of tail
  shoulder_width: number;   // inches, across back between front legs
  dog_weight_lbs: number;
}

export interface PatternPiece {
  id: string;
  name: string;
  quantity: number;
  fabric: string;
  cut_width: number;   // inches including SA
  cut_height: number;  // inches including SA
  finished_width: number;
  finished_height: number;
  notes: string;
  shape: 'rect' | 'trapezoid' | 'strap';
  trapezoid?: { top: number; bottom: number; height: number };
}

export interface HarnessPattern {
  measurements: DogMeasurements;
  size_label: string;
  hardware_width: number;  // 1.0, 1.5, or 1.75 inches
  pieces: PatternPiece[];
  straps: StrapCuts[];
  hardware: HardwareList[];
}

export interface StrapCuts {
  name: string;
  quantity: number;
  width: number;   // inches
  length: number;  // inches
  note: string;
}

export interface HardwareList {
  name: string;
  size: string;
  quantity: number;
}

function sizeLabel(weight: number): string {
  if (weight <= 10) return 'XS';
  if (weight <= 25) return 'S';
  if (weight <= 50) return 'M';
  if (weight <= 80) return 'L';
  return 'XL';
}

function hardwareWidth(weight: number): number {
  if (weight < 15) return 1.0;
  if (weight < 50) return 1.5;
  return 1.75;
}

export function calculatePattern(m: DogMeasurements): HarnessPattern {
  const hw = hardwareWidth(m.dog_weight_lbs);

  // ── Piece A: Back Saddle Panel ───────────────────────────────────────────
  // Finished size: shoulder_width + 1" ease × back_length × 0.55
  const saddleFinW = m.shoulder_width + 1.0;
  const saddleFinH = m.back_length * 0.55;
  const saddleCutW = saddleFinW + 2 * SEAM_ALLOWANCE;
  const saddleCutH = saddleFinH + 2 * SEAM_ALLOWANCE;

  // ── Piece B: Chest Plate ─────────────────────────────────────────────────
  // Trapezoid: top width = saddle × 0.70, bottom = top × 1.25, height = max(3", neck × 0.22)
  const cpTop = saddleFinW * 0.70;
  const cpBottom = cpTop * 1.25;
  const cpHeight = Math.max(3.0, m.neck_girth * 0.22);
  const cpCutTop = cpTop + 2 * SEAM_ALLOWANCE;
  const cpCutBottom = cpBottom + 2 * SEAM_ALLOWANCE;
  const cpCutH = cpHeight + 2 * SEAM_ALLOWANCE;

  // ── Piece C: Belly Strap Connector Tab (×2) ──────────────────────────────
  const tabFinW = hw + 0.5;
  const tabFinH = 4.0;
  const tabCutW = tabFinW + 2 * SEAM_ALLOWANCE;
  const tabCutH = tabFinH + 2 * SEAM_ALLOWANCE;

  // ── Piece D: D-Ring Leash Tab (×1) ───────────────────────────────────────
  const dFinW = hw + 0.5;
  const dFinH = 3.0;
  const dCutW = dFinW + 2 * SEAM_ALLOWANCE;
  const dCutH = dFinH + 2 * SEAM_ALLOWANCE;

  const pieces: PatternPiece[] = [
    {
      id: 'A',
      name: 'Back Saddle Panel',
      quantity: 2,
      fabric: 'Main fabric + lining (cut 1 each)',
      cut_width: saddleCutW,
      cut_height: saddleCutH,
      finished_width: saddleFinW,
      finished_height: saddleFinH,
      notes: `Cut 1 main fabric, 1 lining, 1 foam (no SA on foam). Mark leg-slot positions: ${(hw + 0.25).toFixed(2)}" from side edges, ${(1.5).toFixed(2)}" from bottom edge. Slot size: ${hw.toFixed(2)}" × 2.5"`,
      shape: 'rect',
    },
    {
      id: 'B',
      name: 'Chest Plate',
      quantity: 2,
      fabric: 'Main fabric + lining (cut 1 each)',
      cut_width: cpCutBottom,
      cut_height: cpCutH,
      finished_width: cpBottom,
      finished_height: cpHeight,
      notes: `Trapezoid: top ${cpTop.toFixed(2)}", bottom ${cpBottom.toFixed(2)}", height ${cpHeight.toFixed(2)}". Cut 1 main, 1 lining, 1 foam (no SA on foam).`,
      shape: 'trapezoid',
      trapezoid: { top: cpTop, bottom: cpBottom, height: cpHeight },
    },
    {
      id: 'C',
      name: 'Belly Strap Connector Tab',
      quantity: 2,
      fabric: 'Main fabric',
      cut_width: tabCutW,
      cut_height: tabCutH,
      finished_width: tabFinW,
      finished_height: tabFinH,
      notes: `Fold in half lengthwise around ${hw}" triglide or D-ring. Stitch box-X to secure.`,
      shape: 'rect',
    },
    {
      id: 'D',
      name: 'D-Ring Leash Tab',
      quantity: 1,
      fabric: 'Main fabric (double layer)',
      cut_width: dCutW,
      cut_height: dCutH,
      finished_width: dFinW,
      finished_height: dFinH,
      notes: `Double-layer reinforcement tab for D-ring attachment. Stitch box-X through all layers.`,
      shape: 'rect',
    },
  ];

  // ── Strap Cuts (webbing — no seam allowance) ──────────────────────────────
  // Neck straps (×2): go from chest plate, over shoulders, to saddle sides
  const neckStrapL = (m.neck_girth / 2) + m.shoulder_width * 0.4 + 10; // extra for buckle/adjustment
  // Belly straps (×2): around belly to close the harness
  const bellyStrapL = (m.chest_girth / 2) + 12;

  const straps: StrapCuts[] = [
    {
      name: 'Shoulder/Neck Strap',
      quantity: 2,
      width: hw,
      length: parseFloat(neckStrapL.toFixed(1)),
      note: 'Cut from nylon webbing. Melt ends to prevent fraying.',
    },
    {
      name: 'Belly/Chest Strap',
      quantity: 2,
      width: hw,
      length: parseFloat(bellyStrapL.toFixed(1)),
      note: 'Cut from nylon webbing. Melt ends. Threaded through triglide for adjustment.',
    },
  ];

  // ── Hardware ──────────────────────────────────────────────────────────────
  const hwStr = `${hw}"`;
  const hardware: HardwareList[] = [
    { name: 'Side-Release Buckle', size: hwStr, quantity: 2 },
    { name: 'Triglide / Slide Adjuster', size: hwStr, quantity: 4 },
    { name: 'D-Ring (welded)', size: hwStr, quantity: 1 },
    { name: 'Swivel Snap Hook (optional leash attachment upgrade)', size: hwStr, quantity: 1 },
  ];

  return {
    measurements: m,
    size_label: sizeLabel(m.dog_weight_lbs),
    hardware_width: hw,
    pieces,
    straps,
    hardware,
  };
}
