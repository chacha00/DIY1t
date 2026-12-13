// Accurate materials calculator — returns exact quantities with cutting layout notes

import { HarnessPattern, DogMeasurements } from './pattern-engine';

export interface MaterialItem {
  name: string;
  amount: string;
  notes: string;
  estimated_cost: string;
}

export function calculateMaterials(pattern: HarnessPattern): MaterialItem[] {
  const { pieces, straps, hardware, hardware_width: hw } = pattern;
  const m = pattern.measurements;

  // ── Fabric yardage ────────────────────────────────────────────────────────
  // Find the two largest pieces and estimate layout on 44/45" wide fabric
  const saddle = pieces.find(p => p.id === 'A')!;
  const chest = pieces.find(p => p.id === 'B')!;
  const tabs = pieces.filter(p => p.id === 'C' || p.id === 'D');

  // Main fabric: 2× saddle rows + chest + tabs, laid out on 44" wide fabric
  // We need saddle cut height × 2 (two panels side by side) + chest height + 2" ease
  const mainFabricInches =
    saddle.cut_height * 2  // main + lining of saddle
    + chest.cut_height     // chest plate
    + tabs.reduce((s, t) => s + t.cut_height * t.quantity, 0)
    + 4; // ease between cuts

  const mainFabricYards = Math.ceil((mainFabricInches / 36) * 4) / 4; // round to nearest 1/4 yd

  // Foam: same as main panels but no SA — slightly smaller, same yardage
  const foamYards = mainFabricYards;

  // Total strap webbing (all straps combined)
  const totalStrapInches = straps.reduce((s, st) => s + st.length * st.quantity, 0) + 6; // waste
  const totalStrapYards = Math.ceil((totalStrapInches / 36) * 4) / 4;

  const items: MaterialItem[] = [
    {
      name: `Main Fabric (canvas, ripstop, or outdoor upholstery — ${44}" wide)`,
      amount: `${mainFabricYards} yd`,
      notes: `Cuts needed: Piece A ×2 (${saddle.cut_width.toFixed(1)}"×${saddle.cut_height.toFixed(1)}"), Piece B ×2 (${chest.cut_width.toFixed(1)}"×${chest.cut_height.toFixed(1)}"), Tabs ×3. Layout on fold saves fabric.`,
      estimated_cost: `$${(mainFabricYards * 12).toFixed(0)}–$${(mainFabricYards * 20).toFixed(0)}`,
    },
    {
      name: `Lining Fabric (nylon or coordinating cotton — ${44}" wide)`,
      amount: `${mainFabricYards} yd`,
      notes: `Same cuts as main fabric. Can use contrasting color. Interior-facing; choose something smooth for dog comfort.`,
      estimated_cost: `$${(mainFabricYards * 8).toFixed(0)}–$${(mainFabricYards * 15).toFixed(0)}`,
    },
    {
      name: 'ByAnnie Soft and Stable (or similar structured foam)',
      amount: `${foamYards} yd`,
      notes: `Cut pieces WITHOUT seam allowance — trace finished-size lines only. Saddle: ${saddle.finished_width.toFixed(1)}"×${saddle.finished_height.toFixed(1)}". Chest: ${chest.finished_width.toFixed(1)}"×${chest.finished_height.toFixed(1)}".`,
      estimated_cost: `$${(foamYards * 14).toFixed(0)}–$${(foamYards * 18).toFixed(0)}`,
    },
    {
      name: `Nylon Webbing — ${hw}" width`,
      amount: `${totalStrapYards} yd (${(totalStrapYards * 36).toFixed(0)}" total)`,
      notes: straps.map(s => `${s.name}: cut ${s.quantity}× at ${s.length.toFixed(1)}" each`).join('; ') + '. Melt all cut ends with lighter.',
      estimated_cost: `$${(totalStrapYards * 2).toFixed(0)}–$${(totalStrapYards * 4).toFixed(0)}`,
    },
    {
      name: `Side-Release Buckle — ${hw}"`,
      amount: '2',
      notes: 'Plastic or metal side-release. Metal recommended for dogs 50 lb+.',
      estimated_cost: '$4–$10',
    },
    {
      name: `Triglide Slide Adjuster — ${hw}"`,
      amount: '4',
      notes: '2 for shoulder straps, 2 for belly straps. Allows adjustment after fitting.',
      estimated_cost: '$4–$8',
    },
    {
      name: `Welded D-Ring — ${hw}"`,
      amount: '1',
      notes: 'Must be welded (not cast) for load-bearing leash attachment. Position on back saddle center.',
      estimated_cost: '$2–$5',
    },
    {
      name: 'Thread — heavy-duty (upholstery or Tex 70)',
      amount: '1 spool',
      notes: 'Match or contrast main fabric. Use for all construction seams. Stitch length 2.5–3mm.',
      estimated_cost: '$3–$6',
    },
    {
      name: 'Sew-On Velcro (optional belly closure reinforcement)',
      amount: '6"',
      notes: 'Optional backup closure behind buckle for added security. Soft side against dog.',
      estimated_cost: '$2–$4',
    },
  ];

  return items;
}
