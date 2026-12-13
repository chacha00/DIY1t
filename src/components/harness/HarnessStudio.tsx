"use client";

import { useState, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Upload, Scissors, FileText, Package, Wrench, ChevronRight,
  CheckCircle2, Loader2, AlertCircle, Download, ArrowRight,
  Ruler, Star, ShieldCheck, Heart, Dog,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Stage = "idle" | "uploading" | "analyzing" | "generating" | "done" | "error";
type Tab = "overview" | "materials" | "steps" | "pattern";

interface DogMeasurements {
  chest_girth: number;
  neck_girth: number;
  back_length: number;
  shoulder_width: number;
  dog_weight_lbs: number;
}

interface HarnessResult {
  title: string;
  difficulty: string;
  estimated_cost_cents: number;
  retail_price_cents: number;
  money_saved_cents: number;
  estimated_time_minutes: number;
  assembly_overview: string;
  construction_notes: string;
  beginner_tips: string[];
  safety_warnings: string[];
  // New format from pattern engine
  materials: { name: string; amount?: string; notes?: string; estimated_cost?: string; quantity?: string; unit?: string; cost_cents?: number; reason?: string }[];
  tools: { name: string; required: boolean }[];
  steps: { order: number; title: string; description: string; pro_tip?: string; time_minutes?: number }[];
  measurements: { label: string; value: string; unit: string; notes?: string }[];
  pattern_pieces: { id?: string; name: string; count?: number; quantity?: number; notes?: string; cut_width_inches?: number; cut_height_inches?: number; shape?: string }[];
  svg_pattern_pages?: { id: string; label: string; svg: string }[];
  size_label?: string;
  hardware_width?: number;
  dog_measurements?: DogMeasurements;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(cents: number) {
  return `$${(cents / 100).toFixed(0)}`;
}
function fmtTime(min: number) {
  if (!min) return "—";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

const SCAN_STEPS = [
  { icon: "🐕", text: "Identifying dog size and body proportions" },
  { icon: "📐", text: "Mapping measurement points" },
  { icon: "✂️", text: "Designing pattern pieces to scale" },
  { icon: "🧵", text: "Selecting optimal fabrics and hardware" },
  { icon: "📋", text: "Writing step-by-step instructions" },
  { icon: "✨", text: "Finalizing your complete harness plan" },
];

const DIFF_COLOR: Record<string, string> = {
  beginner: "text-emerald-700 bg-emerald-50 border-emerald-200",
  easy: "text-emerald-700 bg-emerald-50 border-emerald-200",
  medium: "text-amber-700 bg-amber-50 border-amber-200",
  intermediate: "text-amber-700 bg-amber-50 border-amber-200",
  advanced: "text-orange-700 bg-orange-50 border-orange-200",
  expert: "text-red-700 bg-red-50 border-red-200",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function ScanScreen({ preview, step }: { preview: string; step: number }) {
  const pct = Math.min(98, Math.round(((step + 0.6) / SCAN_STEPS.length) * 100));
  return (
    <div className="mx-auto max-w-lg text-center">
      <div className="relative mx-auto mb-8 aspect-square w-56 overflow-hidden rounded-3xl shadow-2xl ring-4 ring-brand-blue-200/60">
        <Image src={preview} alt="Analyzing" fill className="object-cover" unoptimized />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-blue-900/50 via-transparent to-brand-blue-900/60" />
        <div
          className="absolute left-0 right-0 h-0.5 bg-brand-blue-400 shadow-[0_0_16px_4px_rgba(59,130,246,0.7)]"
          style={{ top: `${((step % 3) / 2) * 80 + 8}%`, transition: "top 1.4s ease-in-out" }}
        />
        <div className="absolute top-3 left-3 rounded-xl border border-white/25 bg-white/15 px-3 py-1.5 backdrop-blur">
          <span className="text-[11px] font-bold text-white">DIY Vision™ Active</span>
        </div>
        <div className="absolute bottom-3 right-3 rounded-xl bg-black/60 px-3 py-1.5 backdrop-blur">
          <span className="text-sm font-bold text-white">{pct}%</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {SCAN_STEPS.map((s, i) => {
          const done = i < step;
          const active = i === step;
          return (
            <div
              key={i}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-500 ${
                done ? "border-emerald-200 bg-emerald-50"
                : active ? "border-brand-blue-200 bg-brand-blue-50"
                : "border-slate-100 bg-white opacity-40"
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-500" />
              ) : active ? (
                <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin text-brand-blue-500" />
              ) : (
                <div className="h-4.5 w-4.5 shrink-0 rounded-full border-2 border-slate-200" />
              )}
              <span className={`text-sm font-medium ${done ? "text-emerald-700" : active ? "text-brand-blue-800" : "text-slate-400"}`}>
                {s.text}
              </span>
              {done && <span className="ml-auto text-[11px] font-bold text-emerald-600">✓</span>}
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-slate-400">Usually takes 20–40 seconds</p>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white px-5 py-4 text-center shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-black text-slate-900">{value}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

function OverviewTab({ r }: { r: HarnessResult }) {
  return (
    <div className="space-y-5">
      {r.assembly_overview && (
        <div className="rounded-2xl border border-brand-blue-100 bg-brand-blue-50 px-5 py-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-blue-400">How It Goes Together</p>
          <p className="text-sm leading-relaxed text-brand-blue-900">{r.assembly_overview}</p>
        </div>
      )}
      {r.construction_notes && (
        <div className="rounded-2xl border border-slate-100 bg-slate-50 px-5 py-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">Construction Notes</p>
          <p className="text-sm leading-relaxed text-slate-700">{r.construction_notes}</p>
        </div>
      )}
      {r.beginner_tips?.length > 0 && (
        <div className="rounded-2xl border border-amber-100 bg-amber-50 px-5 py-4">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-600">
            <Star className="h-3.5 w-3.5" /> Maker Tips
          </p>
          <ul className="space-y-2">
            {r.beginner_tips.map((t, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                <span className="mt-0.5 text-amber-400">→</span> {t}
              </li>
            ))}
          </ul>
        </div>
      )}
      {r.safety_warnings?.length > 0 && (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-4">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-red-500">
            <ShieldCheck className="h-3.5 w-3.5" /> Safety Notes
          </p>
          <ul className="space-y-1.5">
            {r.safety_warnings.map((w, i) => (
              <li key={i} className="text-sm text-red-700">• {w}</li>
            ))}
          </ul>
        </div>
      )}
      {r.measurements?.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white px-5 py-4">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-400">
            <Ruler className="h-3.5 w-3.5" /> Measurements
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {r.measurements.map((m, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
                <span className="text-sm text-slate-600">{m.label}</span>
                <span className="text-sm font-bold text-slate-900">{m.value} {m.unit}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MaterialsTab({ r }: { r: HarnessResult }) {
  const required = r.tools?.filter(t => t.required) ?? [];
  const optional = r.tools?.filter(t => !t.required) ?? [];
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-100 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
            <Package className="h-3.5 w-3.5" /> Materials List
          </p>

        </div>
        <div className="divide-y divide-slate-50">
          {r.materials?.map((m, i) => (
            <div key={i} className="flex items-start justify-between gap-4 px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                {(m.notes || m.reason) && <p className="mt-0.5 text-xs text-slate-400">{m.notes ?? m.reason}</p>}
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-slate-900">{m.estimated_cost ?? (m.cost_cents ? fmt(m.cost_cents) : "")}</p>
                <p className="text-xs text-slate-400">{m.amount ?? (m.quantity ? `${m.quantity}${m.unit ? ` ${m.unit}` : ""}` : "")}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-3.5">
          <div className="flex justify-between">
            <span className="text-sm font-bold text-slate-700">Total Materials</span>
            <span className="text-sm font-black text-slate-900">{fmt(r.estimated_cost_cents)}</span>
          </div>
          <p className="mt-1 text-xs text-emerald-600 font-semibold">
            vs. ~{fmt(r.retail_price_cents)} retail — save {fmt(r.money_saved_cents)}
          </p>
        </div>
      </div>

      {r.tools?.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
              <Wrench className="h-3.5 w-3.5" /> Tools Needed
            </p>
          </div>
          {required.length > 0 && (
            <div className="px-5 py-3">
              <p className="mb-2 text-xs font-semibold text-slate-500">Required</p>
              <div className="flex flex-wrap gap-2">
                {required.map((t, i) => (
                  <span key={i} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                    {t.name}
                  </span>
                ))}
              </div>
            </div>
          )}
          {optional.length > 0 && (
            <div className="px-5 py-3">
              <p className="mb-2 text-xs font-semibold text-slate-400">Nice to Have</p>
              <div className="flex flex-wrap gap-2">
                {optional.map((t, i) => (
                  <span key={i} className="rounded-full border border-slate-100 bg-white px-3 py-1 text-xs text-slate-400">
                    {t.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StepsTab({ r }: { r: HarnessResult }) {
  return (
    <div className="space-y-3">
      {r.steps?.map((s, i) => (
        <div key={i} className="rounded-2xl border border-slate-100 bg-white px-5 py-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-blue-600 text-xs font-black text-white">
              {s.order}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-slate-900">{s.title}</p>
                {s.time_minutes && (
                  <span className="shrink-0 text-xs text-slate-400">{fmtTime(s.time_minutes)}</span>
                )}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.description}</p>
              {s.pro_tip && (
                <div className="mt-2.5 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2">
                  <p className="text-xs text-amber-700"><span className="font-bold">Tip:</span> {s.pro_tip}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PatternTab({ r }: { r: HarnessResult }) {
  const [activePage, setActivePage] = useState(0);
  const svgPages = r.svg_pattern_pages ?? [];

  return (
    <div className="space-y-5">
      {/* Print instructions */}
      <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3">
        <p className="text-xs font-bold text-amber-700 uppercase tracking-wide">Print Instructions</p>
        <p className="mt-1 text-xs text-amber-800">
          Print at <strong>100% scale — do not "fit to page"</strong>. Verify the 1" calibration square measures exactly 1" before cutting fabric.
        </p>
      </div>

      {/* SVG Pattern Pages */}
      {svgPages.length > 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden">
          {/* Page selector tabs */}
          {svgPages.length > 1 && (
            <div className="flex overflow-x-auto border-b border-slate-100 bg-slate-50 px-2 py-2 gap-1">
              {svgPages.map((page, i) => (
                <button
                  key={page.id}
                  onClick={() => setActivePage(i)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activePage === i
                      ? "bg-brand-blue-600 text-white"
                      : "text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {page.label}
                </button>
              ))}
            </div>
          )}
          {/* SVG display */}
          <div className="overflow-auto p-4">
            <div
              className="mx-auto border border-slate-200 shadow-sm"
              style={{ maxWidth: "100%" }}
              dangerouslySetInnerHTML={{ __html: svgPages[activePage]?.svg ?? "" }}
            />
          </div>
        </div>
      ) : (
        /* Fallback: pattern piece list */
        r.pattern_pieces?.length > 0 && (
          <div className="rounded-2xl border border-slate-100 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
                <Scissors className="h-3.5 w-3.5" /> Pattern Pieces
              </p>
            </div>
            <div className="divide-y divide-slate-50">
              {r.pattern_pieces.map((p, i) => (
                <div key={i} className="flex items-start justify-between gap-4 px-5 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                    {p.cut_width_inches && (
                      <p className="mt-0.5 text-xs text-slate-400">
                        Cut: {p.cut_width_inches.toFixed(2)}" × {p.cut_height_inches?.toFixed(2)}"
                      </p>
                    )}
                    {p.notes && <p className="mt-0.5 text-xs text-slate-400">{p.notes}</p>}
                  </div>
                  <span className="shrink-0 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-2.5 py-0.5 text-xs font-bold text-brand-blue-700">
                    ×{p.quantity ?? p.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )
      )}

      <div className="rounded-2xl border border-brand-blue-100 bg-brand-blue-50 px-5 py-5 text-center">
        <Ruler className="mx-auto mb-2 h-6 w-6 text-brand-blue-500" />
        <p className="font-semibold text-brand-blue-900">True 1:1 Scale — 96px = 1 inch</p>
        <p className="mt-1 text-sm text-brand-blue-600">
          Pattern pieces include 5/8" seam allowance, grain lines, and notches. Download the PDF for all pages.
        </p>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function HarnessStudio() {
  const [stage, setStage] = useState<Stage>("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState<HarnessResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [dragging, setDragging] = useState(false);
  const [inputMode, setInputMode] = useState<"photo" | "measure">("photo");
  const [measurements, setMeasurements] = useState({
    chest_girth: "",
    neck_girth: "",
    back_length: "",
    shoulder_width: "",
    dog_weight_lbs: "",
  });
  const fileRef = useRef<HTMLInputElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startScanAnimation = useCallback(() => {
    setScanStep(0);
    intervalRef.current = setInterval(() => {
      setScanStep(s => {
        if (s >= SCAN_STEPS.length - 1) return s;
        return s + 1;
      });
    }, 5000);
  }, []);

  const stopScanAnimation = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const handleMeasurements = useCallback(async () => {
    const m = measurements;
    if (!m.chest_girth || !m.neck_girth || !m.back_length || !m.shoulder_width || !m.dog_weight_lbs) {
      setError("Please fill in all measurements.");
      return;
    }
    setError(null);
    setResult(null);
    setTab("overview");
    setStage("generating");
    startScanAnimation();

    try {
      const dogMeasurements = {
        chest_girth: parseFloat(m.chest_girth),
        neck_girth: parseFloat(m.neck_girth),
        back_length: parseFloat(m.back_length),
        shoulder_width: parseFloat(m.shoulder_width),
        dog_weight_lbs: parseFloat(m.dog_weight_lbs),
      };
      const scan = {
        size_class: dogMeasurements.dog_weight_lbs < 10 ? "XS" : dogMeasurements.dog_weight_lbs < 25 ? "S" : dogMeasurements.dog_weight_lbs < 50 ? "M" : dogMeasurements.dog_weight_lbs < 80 ? "L" : "XL",
        harness_style: "step-in vest",
        difficulty: "beginner",
        diy_cost_cents: 2800,
        retail_price_cents: 5500,
        build_time_minutes: 180,
      };

      const genRes = await fetch("/api/harness/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scan, measurements: dogMeasurements }),
      });

      if (!genRes.ok) throw new Error("Pattern generation failed");
      const data: HarnessResult = await genRes.json();
      stopScanAnimation();
      setScanStep(SCAN_STEPS.length);
      setResult(data);
      setStage("done");
    } catch (e) {
      stopScanAnimation();
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setStage("error");
    }
  }, [measurements, startScanAnimation, stopScanAnimation]);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Image must be under 15 MB.");
      return;
    }

    setError(null);
    setResult(null);
    setTab("overview");

    // Show preview immediately
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setStage("uploading");

    try {
      // 1. Upload to get a URL the AI can read
      setStage("analyzing");
      startScanAnimation();

      // Convert to base64 data URL for vision API (no auth needed for public demo)
      const reader = new FileReader();
      const photoUrl: string = await new Promise((res, rej) => {
        reader.onload = () => res(reader.result as string);
        reader.onerror = rej;
        reader.readAsDataURL(file);
      });

      // 2. Vision scan — identify the product
      const scanRes = await fetch("/api/harness/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo_url: photoUrl }),
      });

      if (!scanRes.ok) throw new Error("Vision scan failed");
      const scan = await scanRes.json();

      setStage("generating");

      // 3. Full generation
      const genRes = await fetch("/api/harness/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo_url: photoUrl, scan }),
      });

      if (!genRes.ok) throw new Error("Generation failed");
      const data: HarnessResult = await genRes.json();

      stopScanAnimation();
      setScanStep(SCAN_STEPS.length);
      setResult(data);
      setStage("done");
    } catch (e) {
      stopScanAnimation();
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setStage("error");
    }
  }, [startScanAnimation, stopScanAnimation]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const reset = () => {
    stopScanAnimation();
    setStage("idle");
    setPreview(null);
    setResult(null);
    setError(null);
    setScanStep(0);
    if (fileRef.current) fileRef.current.value = "";
  };

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <Star className="h-3.5 w-3.5" /> },
    { id: "materials", label: "Materials", icon: <Package className="h-3.5 w-3.5" /> },
    { id: "steps", label: "Steps", icon: <FileText className="h-3.5 w-3.5" /> },
    { id: "pattern", label: "Pattern", icon: <Scissors className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white">
      {/* ── Hero header ───────────────────────────────────────────── */}
      <section className="border-b border-slate-100 bg-white py-16 text-center">
        <div className="mx-auto max-w-3xl px-4">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-4 py-1.5">
            <Heart className="h-3.5 w-3.5 text-brand-blue-500" />
            <span className="text-xs font-bold text-brand-blue-700">AI-Powered Harness Pattern Maker</span>
          </div>
          <h1 className="mb-4 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Your Dog. Your Fit.
            <br />
            <span className="text-brand-blue-600">Your Pattern.</span>
          </h1>
          <p className="mx-auto max-w-xl text-lg leading-relaxed text-slate-500">
            Upload a photo of your dog, or a harness you love, and our AI
            reverse-engineers a complete sewing pattern — custom-fitted, with a
            materials list and step-by-step instructions — ready to print and sew.
          </p>

          {/* Trust signals */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-sm text-slate-400">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Free to try</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> No login required</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> PDF download included</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Any breed, any size</span>
          </div>
        </div>
      </section>

      {/* ── Main studio area ───────────────────────────────────────── */}
      <section className="mx-auto max-w-3xl px-4 py-14">

        {/* ── IDLE — upload dropzone ─────────────────────────────── */}
        {stage === "idle" && (
          <div className="space-y-10">
            {/* Input mode toggle */}
            <div className="flex justify-center">
              <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1">
                <button
                  onClick={() => setInputMode("photo")}
                  className={`rounded-xl px-5 py-2 text-sm font-semibold transition-colors ${inputMode === "photo" ? "bg-brand-blue-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-900"}`}
                >
                  📸 Upload Photo
                </button>
                <button
                  onClick={() => setInputMode("measure")}
                  className={`rounded-xl px-5 py-2 text-sm font-semibold transition-colors ${inputMode === "measure" ? "bg-brand-blue-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-900"}`}
                >
                  📏 Enter Measurements
                </button>
              </div>
            </div>

            {inputMode === "measure" ? (
              /* Measurement form */
              <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
                <div className="mb-6 text-center">
                  <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-blue-100">
                    <Ruler className="h-7 w-7 text-brand-blue-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Enter Your Dog's Measurements</h2>
                  <p className="mt-1 text-sm text-slate-500">Use a soft measuring tape for the most accurate pattern</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { key: "chest_girth", label: "Chest Girth", hint: "Widest part of the chest, behind front legs", emoji: "🫁" },
                    { key: "neck_girth", label: "Neck Girth", hint: "Around the neck at collar position", emoji: "⭕" },
                    { key: "back_length", label: "Back Length", hint: "Base of neck to base of tail", emoji: "📏" },
                    { key: "shoulder_width", label: "Shoulder Width", hint: "Across the shoulders/withers", emoji: "↔️" },
                    { key: "dog_weight_lbs", label: "Dog Weight (lbs)", hint: "Used to size hardware and webbing", emoji: "⚖️" },
                  ].map(({ key, label, hint, emoji }) => (
                    <div key={key} className={key === "dog_weight_lbs" ? "sm:col-span-2" : ""}>
                      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                        {emoji} {label} <span className="font-normal text-slate-400">(inches)</span>
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        placeholder={key === "dog_weight_lbs" ? "e.g. 25" : "e.g. 14.5"}
                        value={measurements[key as keyof typeof measurements]}
                        onChange={e => setMeasurements(prev => ({ ...prev, [key]: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-brand-blue-400 focus:outline-none focus:ring-2 focus:ring-brand-blue-100"
                      />
                      <p className="mt-1 text-xs text-slate-400">{hint}</p>
                    </div>
                  ))}
                </div>
                {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
                <button
                  onClick={handleMeasurements}
                  className="mt-6 w-full rounded-2xl bg-brand-blue-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-brand-blue-700 transition-colors"
                >
                  Generate Pattern →
                </button>
              </div>
            ) : (
              /* Dropzone */
              <div
                className={`group relative cursor-pointer rounded-3xl border-2 border-dashed p-10 text-center transition-all duration-200 ${
                  dragging
                    ? "border-brand-blue-500 bg-brand-blue-50"
                    : "border-slate-200 bg-white hover:border-brand-blue-400 hover:bg-brand-blue-50/40"
                }`}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onInputChange}
                />
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-blue-100">
                  <Upload className="h-9 w-9 text-brand-blue-600" />
                </div>
                <p className="text-xl font-bold text-slate-900">Drop your photo here</p>
                <p className="mt-2 text-slate-500">or click to browse</p>
                <p className="mt-4 text-sm text-slate-400">
                  Works best with: a photo of your dog, an existing harness, or a harness you found online
                </p>
                <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm">
                  <Upload className="h-4 w-4" /> Choose Photo
                </div>
              </div>
            )}

            {/* What you can upload — photo mode only */}
            {inputMode === "photo" && <div className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: "🐕", title: "Photo of your dog", desc: "AI measures proportions to size the pattern perfectly" },
                { icon: "🎽", title: "A harness you love", desc: "Lay it flat and photograph it — we'll reverse-engineer the pattern" },
                { icon: "📱", title: "Screenshot or reference", desc: "Found one online? Screenshot it and upload — we'll copy the design" },
              ].map((c, i) => (
                <div
                  key={i}
                  onClick={() => fileRef.current?.click()}
                  className="cursor-pointer rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="mb-3 text-3xl">{c.icon}</div>
                  <p className="font-semibold text-slate-900">{c.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{c.desc}</p>
                </div>
              ))}
            </div>}

            {/* How it works */}
            <div className="rounded-3xl border border-slate-100 bg-white p-8">
              <h2 className="mb-6 text-center text-lg font-bold text-slate-900">How it works</h2>
              <div className="grid gap-6 sm:grid-cols-4">
                {[
                  { step: "1", icon: <Upload className="h-5 w-5" />, label: "Upload", desc: "Drop any dog or harness photo" },
                  { step: "2", icon: <Loader2 className="h-5 w-5" />, label: "AI Analyzes", desc: "30 seconds to scan and engineer" },
                  { step: "3", icon: <Scissors className="h-5 w-5" />, label: "Pattern Created", desc: "Full pattern pieces + materials list" },
                  { step: "4", icon: <Download className="h-5 w-5" />, label: "Download PDF", desc: "Print and sew at home" },
                ].map((s, i) => (
                  <div key={i} className="text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-blue-50 text-brand-blue-600">
                      {s.icon}
                    </div>
                    <p className="text-xs font-black text-brand-blue-600">Step {s.step}</p>
                    <p className="font-semibold text-slate-900">{s.label}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── SCANNING / GENERATING ─────────────────────────────── */}
        {(stage === "analyzing" || stage === "generating" || stage === "uploading") && (
          preview
            ? <ScanScreen preview={preview} step={scanStep} />
            : (
              <div className="flex flex-col items-center justify-center gap-6 rounded-3xl border border-slate-100 bg-white p-16 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-brand-blue-500" />
                <div>
                  <p className="text-xl font-bold text-slate-900">Calculating your pattern…</p>
                  <p className="mt-2 text-slate-500">{SCAN_STEPS[scanStep]?.text ?? "Generating sewing instructions…"}</p>
                </div>
              </div>
            )
        )}

        {/* ── ERROR ─────────────────────────────────────────────── */}
        {stage === "error" && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-10 text-center">
            <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-400" />
            <p className="font-semibold text-red-800">{error ?? "Something went wrong."}</p>
            <button
              onClick={reset}
              className="mt-6 rounded-full bg-red-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* ── DONE — results ────────────────────────────────────── */}
        {stage === "done" && result && (
          <div className="space-y-6">
            {/* Header result card */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-soft-lg">
              {preview && (
                <div className="absolute right-0 top-0 h-full w-40 overflow-hidden opacity-10">
                  <Image src={preview} alt="" fill className="object-cover object-left" unoptimized />
                </div>
              )}
              <div className="relative">
                <div className="mb-1 flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${
                      DIFF_COLOR[result.difficulty?.toLowerCase()] ?? "border-slate-200 bg-slate-50 text-slate-600"
                    }`}
                  >
                    {result.difficulty}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span className="text-xs font-semibold text-emerald-600">Pattern ready</span>
                </div>
                <h2 className="text-2xl font-black text-slate-900">{result.title}</h2>
                <p className="mt-1.5 text-sm text-slate-500">{result.assembly_overview?.slice(0, 120)}…</p>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              <StatCard label="DIY Cost" value={fmt(result.estimated_cost_cents)} sub="materials only" />
              <StatCard label="Retail Price" value={fmt(result.retail_price_cents)} sub="store equivalent" />
              <StatCard
                label="You Save"
                value={fmt(result.money_saved_cents)}
                sub="making it yourself"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Build Time" value={fmtTime(result.estimated_time_minutes)} />
              <StatCard label="Pattern Pieces" value={`${result.pattern_pieces?.length ?? "—"}`} sub="pieces" />
            </div>

            {/* Tabs */}
            <div className="rounded-3xl border border-slate-100 bg-white shadow-sm">
              <div className="flex border-b border-slate-100">
                {TABS.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`flex flex-1 items-center justify-center gap-1.5 px-2 py-3.5 text-xs font-bold transition-colors ${
                      tab === t.id
                        ? "border-b-2 border-brand-blue-600 text-brand-blue-700"
                        : "text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    {t.icon} {t.label}
                  </button>
                ))}
              </div>
              <div className="p-5">
                {tab === "overview" && <OverviewTab r={result} />}
                {tab === "materials" && <MaterialsTab r={result} />}
                {tab === "steps" && <StepsTab r={result} />}
                {tab === "pattern" && <PatternTab r={result} />}
              </div>
            </div>

            {/* CTA row */}
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={async () => {
                  const res = await fetch("/api/harness/pdf", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(result),
                  });
                  const html = await res.text();
                  const blob = new Blob([html], { type: "text/html" });
                  const url = URL.createObjectURL(blob);
                  window.open(url, "_blank");
                }}
                className="flex items-center justify-center gap-2 rounded-2xl bg-brand-blue-600 px-6 py-4 font-bold text-white shadow-sm transition-colors hover:bg-brand-blue-700"
              >
                <Download className="h-4.5 w-4.5" /> Download PDF Pattern
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={reset}
                className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                Try Another Photo
              </button>
            </div>

            <p className="text-center text-xs text-slate-400">
              Opens a print-ready page — use your browser&apos;s Print → Save as PDF to save.
            </p>
          </div>
        )}
      </section>

      {/* ── Social proof strip ─────────────────────────────────────── */}
      {stage === "idle" && (
        <section className="border-t border-slate-100 bg-white py-10">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <p className="mb-6 text-sm font-semibold uppercase tracking-widest text-slate-400">
              Patterns generated for every breed
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {["Chihuahua", "Golden Retriever", "German Shepherd", "Dachshund", "Bulldog", "Poodle", "Labrador", "Corgi"].map(b => (
                <span key={b} className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-600">
                  {b}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
