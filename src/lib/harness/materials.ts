// Accurate materials calculator — returns exact quantities with cutting layout notes

import { HarnessPattern, DogMeasurements } from './pattern-engine';

export interface MaterialItem {
  name: string;
  amount: string;
  notes: string;
  estimated_cost: string;
}

export function calculateMaterials(pattern: HarnessPattern): MaterialItem[] {
  const { pieces, straps, hardware_width: hw } = pattern;

  // EzyDog chest-plate: ONE sewable piece (Piece A — Chest Plate), webbing straps only
  const plate = pieces.find(p => p.id === 'A')!;

  // Fabric: outer + lining each need 1× plate cut, with 2" ease between
  // Laid on 44" wide fabric — plate cut_width fits easily on 44"
  const fabricInches = plate.cut_height * 2 + 4; // outer + lining + ease
  const fabricYards = Math.ceil((fabricInches / 36) * 4) / 4;

  // Foam: cut to FINISHED size (no SA), same footprint
  const foamInches = plate.finished_height + 2;
  const foamYards = Math.ceil((foamInches / 36) * 4) / 4;

  // Nylon webbing — sum all strap lengths + 6" waste
  const totalStrapInches = straps.reduce((s, st) => s + st.length * st.quantity, 0) + 6;
  const totalStrapYards = Math.ceil((totalStrapInches / 36) * 4) / 4;

  const items: MaterialItem[] = [
    {
      name: `Main Fabric (canvas, ripstop, or outdoor upholstery — 44" wide)`,
      amount: `${fabricYards} yd`,
      notes: `Cut Piece A ×1 (${plate.cut_width.toFixed(1)}"×${plate.cut_height.toFixed(1)}") for outer. Clip corners to ${plate.corner_radius}" radius. Best results with Cordura nylon or waxed canvas.`,
      estimated_cost: `$${(fabricYards * 12).toFixed(0)}–$${(fabricYards * 20).toFixed(0)}`,
    },
    {
      name: `Lining Fabric (nylon or coordinating cotton — 44" wide)`,
      amount: `${fabricYards} yd`,
      notes: `Cut Piece A ×1 (${plate.cut_width.toFixed(1)}"×${plate.cut_height.toFixed(1)}") for lining. Choose smooth fabric for dog comfort — no scratchy textures.`,
      estimated_cost: `$${(fabricYards * 8).toFixed(0)}–$${(fabricYards * 15).toFixed(0)}`,
    },
    {
      name: 'Closed-Cell Foam (ByAnnie Soft and Stable or EVA foam, 3–5mm thick)',
      amount: `${foamYards} yd (or ${(foamYards * 36).toFixed(0)}" cut)`,
      notes: `Cut to FINISHED size without SA: ${plate.finished_width.toFixed(1)}"×${plate.finished_height.toFixed(1)}". Round corners ${plate.corner_radius}". Do not add seam allowance to foam.`,
      estimated_cost: `$${(foamYards * 14).toFixed(0)}–$${(foamYards * 18).toFixed(0)}`,
    },
    {
      name: `Nylon Webbing — ${hw}" width`,
      amount: `${totalStrapYards} yd (${totalStrapInches.toFixed(0)}" total)`,
      notes: straps.map(s => `${s.name}: ${s.quantity}× at ${s.length.toFixed(1)}" each`).join('; ') + '. Seal all cut ends with lighter flame immediately after cutting.',
      estimated_cost: `$${(totalStrapYards * 2).toFixed(0)}–$${(totalStrapYards * 4).toFixed(0)}`,
    },
    {
      name: `Side-Release Buckle — ${hw}"`,
      amount: '1',
      notes: 'For girth/belly strap. Metal recommended for dogs 50 lb+. Plastic for smaller dogs.',
      estimated_cost: '$3–$8',
    },
    {
      name: `Triglide Slide Adjuster — ${hw}"`,
      amount: '3',
      notes: '1 on each front leg loop (×2) + 1 on girth strap. Allows length adjustment after fitting.',
      estimated_cost: '$3–$6',
    },
    {
      name: `Welded D-Ring — ${hw}"`,
      amount: '1',
      notes: 'Must be welded (not cast) for leash load bearing. Attach at D-RING zone on chest plate.',
      estimated_cost: '$2–$5',
    },
    {
      name: 'Thread — heavy-duty upholstery (Tex 70 or V-69)',
      amount: '1 spool',
      notes: 'For all construction seams and bar-tack stitching. 2.5–3mm stitch length. Nylon or polyester.',
      estimated_cost: '$3–$6',
    },
  ];

  return items;
}
