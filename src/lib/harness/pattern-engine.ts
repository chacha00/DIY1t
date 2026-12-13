// Deterministic dog harness pattern engine — EzyDog chest-plate style
// ONE sewable fabric piece (chest plate) + nylon webbing straps only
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

export interface StrapZone {
  label: string;
  x: number;   // from left edge of FINISHED plate, inches
  y: number;   // from top edge of FINISHED plate, inches
  w: number;   // zone width, inches
  h: number;   // zone height, inches
}

export interface PatternPiece {
  id: string;
  name: string;
  quantity: number;
  fabric: string;
  cut_width: number;      // inches including SA
  cut_height: number;     // inches including SA
  finished_width: number;
  finished_height: number;
  corner_radius: number;  // inches (0 = square corners)
  notes: string;
  shape: 'rect' | 'rect_rounded' | 'trapezoid' | 'strap';
  trapezoid?: { top: number; bottom: number; height: number };
  strap_zones?: StrapZone[];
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

function round2(n: number) { return Math.round(n * 100) / 100; }

export function calculatePattern(m: DogMeasurements): HarnessPattern {
  const hw = hardwareWidth(m.dog_weight_lbs);
  const sa = SEAM_ALLOWANCE;

  // ── Chest Plate dimensions ───────────────────────────────────────────────
  // The plate sits on the dog's sternum between the front legs.
  // Width spans the chest between the front leg straps.
  //   plateFinW = neck_girth × 0.21 (the sternum width is ~21% of neck girth)
  //   minimum 3" for small dogs
  const plateFinW = round2(Math.max(3.0, m.neck_girth * 0.21));

  // Height covers the sternum from shoulder junction down to belly strap.
  //   plateFinH = chest_girth × 0.23
  //   minimum 5" for small dogs
  const plateFinH = round2(Math.max(5.0, m.chest_girth * 0.23));

  const plateCutW = round2(plateFinW + 2 * sa);
  const plateCutH = round2(plateFinH + 2 * sa);
  const cornerRadius = 0.5; // inch — matches EzyDog rounded corners

  // ── Strap attachment zones on the finished plate ─────────────────────────
  // These are marked areas where webbing is stitched to the fabric.
  // All positions relative to finished-piece top-left corner.
  const zoneW = round2(hw + 0.25);   // webbing width + 1/4" clearance
  const zoneH = round2(hw + 0.5);    // channel height for webbing to pass through

  // EzyDog chest plate strap layout (viewed from front, dog facing you):
  //   TOP-LEFT corner  → Left front leg loop strap (crosses over to right shoulder)
  //   TOP-RIGHT corner → Right front leg loop strap (crosses over to left shoulder)
  //   CENTER           → D-ring for leash (front face)
  //   BOTTOM CENTER    → Girth/belly strap (clips under belly)
  const strapZones: StrapZone[] = [
    {
      label: 'L-LOOP\n(Left Leg)',
      x: 0,
      y: 0,
      w: zoneW,
      h: zoneH,
    },
    {
      label: 'R-LOOP\n(Right Leg)',
      x: round2(plateFinW - zoneW),
      y: 0,
      w: zoneW,
      h: zoneH,
    },
    {
      label: 'D-RING\n(Leash)',
      x: round2((plateFinW - zoneW) / 2),
      y: round2(plateFinH * 0.38),
      w: zoneW,
      h: zoneH,
    },
    {
      label: 'GIRTH\n(Belly Strap)',
      x: round2((plateFinW - zoneW) / 2),
      y: round2(plateFinH - zoneH),
      w: zoneW,
      h: zoneH,
    },
  ];

  const pieces: PatternPiece[] = [
    {
      id: 'A',
      name: 'Chest Plate',
      quantity: 3,
      fabric: 'Main fabric (outer) × 1 | Lining fabric × 1 | Closed-cell foam × 1',
      cut_width: plateCutW,
      cut_height: plateCutH,
      finished_width: plateFinW,
      finished_height: plateFinH,
      corner_radius: cornerRadius,
      notes:
        `Finished: ${plateFinW.toFixed(2)}" W × ${plateFinH.toFixed(2)}" H | ` +
        `Cut outer and lining WITH 5/8" seam allowance (${plateCutW.toFixed(2)}" × ${plateCutH.toFixed(2)}"). ` +
        `Cut foam WITHOUT seam allowance (${plateFinW.toFixed(2)}" × ${plateFinH.toFixed(2)}"). ` +
        `Round all corners ${cornerRadius}" radius. ` +
        `Marked zones show where webbing straps are stitched. ` +
        `Stitch box-X (1/4" × stitch box) at each strap zone.`,
      shape: 'rect_rounded',
      strap_zones: strapZones,
    },
  ];

  // ── Strap Cuts (nylon webbing — no seam allowance) ───────────────────────
  // Front Leg Loops (×2): encircle each front leg, attach at L-LOOP and R-LOOP zones.
  //   loop circumference ≈ neck_girth × 0.55 (leg circumference is ~55% of neck girth)
  //   shoulder crossing ≈ shoulder_width × 0.9
  //   extra for adjustment + hardware fold-backs: +14"
  const frontLegLoopL = round2((m.neck_girth * 0.55) + (m.shoulder_width * 0.9) + 14);

  // Girth Strap (×1): wraps under belly, clicks under dog, attaches at GIRTH zone.
  //   full belly circumference + 12" for adjustment + hardware fold-backs
  const girthStrapL = round2(m.chest_girth + 12);

  const straps: StrapCuts[] = [
    {
      name: 'Front Leg Loop Strap',
      quantity: 2,
      width: hw,
      length: frontLegLoopL,
      note:
        `Cut 2 from ${hw}" nylon webbing. ` +
        `LEFT strap: thread through TOP-LEFT zone on chest plate, go UP and cross over to RIGHT shoulder, ` +
        `loop down and around right front leg, back up under armpit, thread through triglide adjuster. ` +
        `RIGHT strap: mirror image — through TOP-RIGHT zone, cross to LEFT shoulder, loop around left front leg. ` +
        `The two straps form an X cross at the top (key EzyDog design feature). ` +
        `Melt both ends with lighter to prevent fraying.`,
    },
    {
      name: 'Girth / Belly Strap',
      quantity: 1,
      width: hw,
      length: girthStrapL,
      note:
        `Cut 1 from ${hw}" nylon webbing. Passes through GIRTH zone on chest plate. ` +
        `Wraps under dog's belly and clips with side-release buckle. ` +
        `Thread one end through triglide for adjustment before clipping. ` +
        `Melt both ends with lighter to prevent fraying.`,
    },
  ];

  // ── Hardware ──────────────────────────────────────────────────────────────
  const hwStr = `${hw}"`;
  const hardware: HardwareList[] = [
    { name: 'Side-Release Buckle', size: hwStr, quantity: 1 },
    { name: 'Triglide / Slide Adjuster', size: hwStr, quantity: 3 },
    { name: 'D-Ring (welded, 2" opening)', size: hwStr, quantity: 1 },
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
