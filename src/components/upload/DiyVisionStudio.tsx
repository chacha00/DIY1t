"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Download, ArrowRight, CheckCircle2, Clock, Loader2,
  AlertCircle, Package, Wrench, TrendingDown, Sparkles,
  FileText, ShoppingCart, AlertTriangle, ChevronRight,
  Star, Scissors,
} from "lucide-react";
import { Dropzone } from "@/components/upload/Dropzone";
import type {
  MaterialLineItem, ProjectStep, PatternPiece,
  ProjectMeasurement, DifficultyLevel, DiyScore,
} from "@/types/database";

// ─── Types ────────────────────────────────────────────────────────────────────

interface StudioResult {
  title: string;
  difficulty: DifficultyLevel;
  estimated_cost_cents: number;
  estimated_time_minutes: number;
  retail_price_cents: number;
  money_saved_cents: number;
  assembly_overview: string | null;
  construction_notes: string | null;
  diy_score: DiyScore | null;
  tags: string[];
  materials: MaterialLineItem[];
  tools: { name: string; required: boolean }[];
  steps: ProjectStep[];
  safety_warnings: string[];
  pattern_pieces: PatternPiece[];
  measurements: ProjectMeasurement[];
  beginner_tips: string[];
  cost_tiers: { label: string; cost_cents: number; recommended_for: string }[];
}

type Stage = "idle" | "uploading" | "analyzing" | "complete" | "error";
type Tab = "overview" | "materials" | "pattern" | "steps" | "download";

// ─── Analyze messages ─────────────────────────────────────────────────────────

const ANALYZE_STEPS = [
  { icon: "🔍", text: "Identifying product type and structure" },
  { icon: "🧵", text: "Analyzing seams, hardware, and components" },
  { icon: "⚙️", text: "Reverse-engineering construction methods" },
  { icon: "📐", text: "Engineering pattern pieces to scale" },
  { icon: "💰", text: "Calculating material costs and savings" },
  { icon: "✨", text: "Finalizing your complete build plan" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCents(cents: number | null | undefined) {
  if (cents == null) return "—";
  return `$${(cents / 100).toFixed(0)}`;
}

function formatMinutes(minutes: number | null | undefined) {
  if (!minutes) return "—";
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

const DIFFICULTY_COLOR: Record<string, string> = {
  beginner: "bg-ds-emerald-100 text-ds-emerald-700",
  easy: "bg-ds-emerald-100 text-ds-emerald-700",
  medium: "bg-amber-100 text-amber-700",
  advanced: "bg-orange-100 text-orange-700",
  expert: "bg-red-100 text-red-700",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function AnalyzeScreen({ previewUrl, currentStep }: { previewUrl: string; currentStep: number }) {
  const pct = Math.min(100, Math.round(((currentStep + 0.5) / ANALYZE_STEPS.length) * 100));

  return (
    <div className="mx-auto max-w-2xl">
      {/* Photo with scan overlay */}
      <div className="relative mx-auto mb-8 aspect-square max-w-xs overflow-hidden rounded-3xl shadow-soft-lg">
        <Image src={previewUrl} alt="Your photo" fill className="object-cover" />
        {/* Animated scan line */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute left-0 right-0 h-0.5 bg-brand-blue-400/80 shadow-[0_0_12px_3px_rgba(59,130,246,0.6)]"
            style={{
              top: `${((currentStep % 3) / 2) * 85 + 5}%`,
              transition: "top 1.5s ease-in-out",
            }}
          />
        </div>
        {/* Corner grid overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-brand-blue-900/40 via-transparent to-brand-blue-900/50" />
        {/* DIY Vision badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-xl bg-white/10 backdrop-blur border border-white/20 px-3 py-1.5">
          <Image src="/images/diy vision logo.png" alt="" width={14} height={14} className="h-3.5 w-3.5 object-contain brightness-0 invert" />
          <span className="text-[11px] font-bold text-white">DIY Vision™ Analyzing</span>
        </div>
        {/* Progress pct */}
        <div className="absolute bottom-3 right-3 rounded-xl bg-black/60 backdrop-blur px-3 py-1.5 text-sm font-bold text-white">
          {pct}%
        </div>
      </div>

      {/* Steps list */}
      <div className="space-y-2.5">
        {ANALYZE_STEPS.map((step, i) => {
          const done = i < currentStep;
          const active = i === currentStep;
          return (
            <div
              key={i}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition-all duration-500 ${
                done
                  ? "border-ds-emerald-200 bg-ds-emerald-50"
                  : active
                  ? "border-brand-blue-200 bg-brand-blue-50"
                  : "border-slate-100 bg-white opacity-40"
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-ds-emerald-500" />
              ) : active ? (
                <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin text-brand-blue-500" />
              ) : (
                <div className="h-4.5 w-4.5 shrink-0 rounded-full border-2 border-slate-200" />
              )}
              <span
                className={`text-sm font-medium ${
                  done ? "text-ds-emerald-700" : active ? "text-brand-blue-800" : "text-slate-400"
                }`}
              >
                {step.text}
              </span>
              {done && (
                <span className="ml-auto text-[11px] font-bold text-ds-emerald-600">✓</span>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-6 text-center text-sm text-slate-400">
        This takes 20–40 seconds — your plan is being crafted by an expert AI system
      </p>
    </div>
  );
}

// ─── Result tabs ──────────────────────────────────────────────────────────────

function OverviewTab({ result }: { result: StudioResult }) {
  return (
    <div className="space-y-5">
      {result.assembly_overview && (
        <div className="rounded-2xl border border-brand-blue-100 bg-brand-blue-50 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-blue-400 mb-2">Assembly Overview</p>
          <p className="text-sm leading-relaxed text-brand-blue-900">{result.assembly_overview}</p>
        </div>
      )}

      {result.construction_notes && (
        <div className="rounded-2xl border border-slate-100 bg-slate-50 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Construction Notes</p>
          <p className="text-sm leading-relaxed text-slate-700">{result.construction_notes}</p>
        </div>
      )}

      {result.beginner_tips && result.beginner_tips.length > 0 && (
        <div className="rounded-2xl border border-amber-100 bg-amber-50 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-3 flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5" /> Pro Tips
          </p>
          <ul className="space-y-2">
            {(result.beginner_tips as string[]).slice(0, 5).map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                <ChevronRight className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.safety_warnings && result.safety_warnings.length > 0 && (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-widest text-red-500 mb-3 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" /> Safety
          </p>
          <ul className="space-y-1.5">
            {result.safety_warnings.slice(0, 4).map((w, i) => (
              <li key={i} className="text-sm text-red-700">{w}</li>
            ))}
          </ul>
        </div>
      )}

      {result.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {result.tags.map((t) => (
            <span key={t} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function MaterialsTab({ result }: { result: StudioResult }) {
  const total = result.materials.reduce((s, m) => s + (m.cost_cents ?? 0), 0);

  return (
    <div className="space-y-4">
      <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-white overflow-hidden">
        {result.materials.map((item, i) => (
          <div key={i} className="flex items-start gap-3 px-5 py-3.5">
            <Package className="h-4 w-4 shrink-0 mt-0.5 text-brand-blue-400" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800">{item.name}</p>
              <p className="text-xs text-slate-400">{item.quantity}{item.unit ? ` ${item.unit}` : ""}</p>
              {item.alt_options && item.alt_options.length > 0 && (
                <p className="mt-0.5 text-xs text-slate-400">
                  Alt: {item.alt_options.map(a => a.label).join(", ")}
                </p>
              )}
            </div>
            <div className="shrink-0 text-right">
              {item.cost_cents > 0 && (
                <span className="text-sm font-bold text-slate-700">{formatCents(item.cost_cents)}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {total > 0 && (
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-100 px-5 py-3">
          <span className="text-sm font-semibold text-slate-600">Total Materials Cost</span>
          <span className="text-lg font-extrabold text-slate-900">{formatCents(total)}</span>
        </div>
      )}

      {result.tools.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-2">
            <Wrench className="h-4 w-4 text-brand-blue-400" />
            <p className="text-sm font-bold text-slate-800">Tools Needed</p>
          </div>
          <div className="px-5 py-4 flex flex-wrap gap-2">
            {result.tools.map((t, i) => (
              <span
                key={i}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  (t as { required?: boolean }).required === false
                    ? "bg-slate-100 text-slate-500"
                    : "bg-brand-blue-50 text-brand-blue-700"
                }`}
              >
                {(t as { name?: string }).name ?? String(t)}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-ds-emerald-100 bg-ds-emerald-50 px-5 py-3 flex items-center gap-3">
        <ShoppingCart className="h-4 w-4 text-ds-emerald-600 shrink-0" />
        <p className="text-xs text-ds-emerald-700">
          <span className="font-bold">Upgrade to DIY+</span> for one-click Amazon shopping links for every item.
        </p>
      </div>
    </div>
  );
}

function PatternTab({ result }: { result: StudioResult }) {
  if (result.pattern_pieces.length === 0 && result.measurements.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400 text-sm">
        No pattern pieces generated for this build type.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {result.pattern_pieces.length > 0 && (
        <>
          <div className="flex items-center gap-2">
            <Scissors className="h-4 w-4 text-brand-blue-400" />
            <p className="text-sm font-bold text-slate-800">Pattern Pieces</p>
            <span className="ml-auto text-xs text-slate-400">{result.pattern_pieces.length} pieces</span>
          </div>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-white overflow-hidden">
            {result.pattern_pieces.map((p, i) => (
              <div key={i} className="px-5 py-3.5 flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-500">
                  {p.quantity}×
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{p.name}</p>
                  {p.notes && <p className="text-xs text-slate-400 mt-0.5">{p.notes}</p>}
                  {p.cut_instruction && (
                    <p className="text-xs text-brand-blue-600 font-medium mt-0.5">{p.cut_instruction}</p>
                  )}
                </div>
                <div className="shrink-0 text-right text-xs text-slate-500">
                  <p className="font-mono">{p.width_in}" × {p.height_in}"</p>
                  {p.seam_allowance_in && (
                    <p className="text-slate-400">SA: {p.seam_allowance_in}"</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {result.measurements.length > 0 && (
        <>
          <p className="text-sm font-bold text-slate-800 mt-5">Key Measurements</p>
          <div className="grid grid-cols-2 gap-2">
            {result.measurements.map((m, i) => (
              <div key={i} className="rounded-xl border border-slate-100 bg-white px-4 py-3">
                <p className="text-xs text-slate-400">{m.label}</p>
                <p className="text-base font-bold text-slate-800 mt-0.5">{m.value}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function StepsTab({ result }: { result: StudioResult }) {
  return (
    <div className="space-y-3">
      {result.steps.map((step, i) => (
        <div key={i} className="flex gap-4 rounded-2xl border border-slate-100 bg-white px-5 py-4">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-blue-600 text-xs font-bold text-white mt-0.5">
            {i + 1}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-800">{step.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function DownloadTab({ projectId }: { projectId: string }) {
  const [downloading, setDownloading] = useState<string | null>(null);

  function download(kind: string, url: string) {
    setDownloading(kind);
    window.location.href = url;
    setTimeout(() => setDownloading(null), 2500);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-brand-blue-100 bg-brand-blue-50 px-5 py-4">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-blue-400 mb-1">Your project is saved</p>
        <p className="text-sm text-brand-blue-700">
          Find it anytime in your dashboard. Download your instructions or shopping list below.
        </p>
      </div>

      <button
        onClick={() => download("instructions", `/api/projects/${projectId}/pdf?kind=instructions`)}
        disabled={downloading !== null}
        className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left transition-colors hover:border-brand-blue-300 hover:bg-brand-blue-50 disabled:opacity-60"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue-600 text-white">
          {downloading === "instructions" ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileText className="h-5 w-5" />}
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800">Download Instructions PDF</p>
          <p className="text-xs text-slate-400">Complete build plan with pattern pieces and steps</p>
        </div>
        <Download className="ml-auto h-4 w-4 text-slate-400 shrink-0" />
      </button>

      <button
        onClick={() => download("shopping_list", `/api/projects/${projectId}/pdf?kind=shopping_list`)}
        disabled={downloading !== null}
        className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left transition-colors hover:border-ds-emerald-300 hover:bg-ds-emerald-50 disabled:opacity-60"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ds-emerald-600 text-white">
          {downloading === "shopping_list" ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShoppingCart className="h-5 w-5" />}
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800">Download Shopping List</p>
          <p className="text-xs text-slate-400">Printable list of materials with quantities and costs</p>
        </div>
        <Download className="ml-auto h-4 w-4 text-slate-400 shrink-0" />
      </button>

      <div className="pt-2">
        <Link
          href={`/dashboard/projects/${projectId}`}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-brand-blue-600 py-3.5 text-sm font-bold text-brand-blue-600 transition-colors hover:bg-brand-blue-600 hover:text-white"
        >
          <Sparkles className="h-4 w-4" />
          Open Full Interactive Project
          <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="mt-2 text-center text-xs text-slate-400">
          Mark steps complete, upload build photos, get AI feedback
        </p>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function DiyVisionStudio({
  hasUnlimited = false,
  visionProduct,
  visionCategory,
}: {
  hasUnlimited?: boolean;
  visionProduct?: string;
  visionCategory?: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [analyzeStep, setAnalyzeStep] = useState(0);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [result, setResult] = useState<StudioResult | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [monthlyLimitHit, setMonthlyLimitHit] = useState(false);
  const generationDone = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function handleFileSelected(f: File) {
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setError(null);
  }

  // Advance analyze steps every 6s
  useEffect(() => {
    if (stage !== "analyzing") {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setAnalyzeStep((s) => {
        if (generationDone.current) return s;
        return (s + 1) % ANALYZE_STEPS.length;
      });
    }, 6000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [stage]);

  const handleGenerate = useCallback(async () => {
    if (!file) { setError("Please upload a photo first."); return; }
    setError(null);
    generationDone.current = false;

    try {
      setStage("uploading");
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadJson.error ?? "Upload failed");

      setStage("analyzing");
      setAnalyzeStep(0);

      const generateRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageId: uploadJson.imageId,
          imageUrl: uploadJson.url,
          buildType: visionCategory ?? "auto",
          budget: "any",
          skillLevel: "easy",
          preferredMaterials: "No preference",
          timeAvailable: "any",
          visionContext: visionProduct
            ? `User scanned a "${visionProduct}" with DIY Vision and wants to build it themselves.`
            : undefined,
        }),
      });
      const generateJson = await generateRes.json();
      if (!generateRes.ok) {
        if (generateRes.status === 402) setMonthlyLimitHit(true);
        throw new Error(generateJson.error ?? "Generation failed");
      }

      generationDone.current = true;
      // Run through remaining steps quickly for visual satisfaction
      const remaining = ANALYZE_STEPS.length - analyzeStep - 1;
      if (remaining > 0) {
        let i = 0;
        const flash = setInterval(() => {
          setAnalyzeStep((s) => s + 1);
          i++;
          if (i >= remaining) clearInterval(flash);
        }, 200);
        await new Promise((r) => setTimeout(r, remaining * 200 + 400));
      }

      setResult(generateJson.projectData);
      setProjectId(generateJson.projectId);
      setActiveTab("overview");
      setStage("complete");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStage("idle");
    }
  }, [file, visionCategory, visionProduct, analyzeStep]);

  // ── Idle / upload stage ────────────────────────────────────────────────────
  if (stage === "idle" || stage === "uploading") {
    return (
      <div className="space-y-6">
        {visionProduct && (
          <div className="flex items-center gap-3 rounded-2xl border border-brand-blue-100 bg-brand-blue-50 px-4 py-3">
            <Image src="/images/diy vision logo.png" alt="" width={20} height={20} className="h-5 w-5 object-contain shrink-0" />
            <div>
              <p className="text-sm font-semibold text-brand-blue-800">Building from DIY Vision scan</p>
              <p className="mt-0.5 text-xs text-brand-blue-600">
                Identified: <strong>{visionProduct}</strong> — upload a photo to generate your build plan.
              </p>
            </div>
          </div>
        )}

        {/* Upload zone */}
        <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white p-8 transition-colors hover:border-brand-blue-300">
          <div className="mb-5 flex items-center justify-center gap-2">
            <Image src="/images/diy vision logo.png" alt="DIY Vision™" width={24} height={24} className="h-6 w-6 object-contain" />
            <span className="text-base font-extrabold text-slate-900">DIY Vision™ Studio</span>
          </div>
          <Dropzone onFileSelected={handleFileSelected} />
          {previewUrl && (
            <div className="mt-5 flex items-center gap-4 rounded-2xl border border-brand-blue-100 bg-brand-blue-50 p-3">
              <Image
                src={previewUrl}
                alt="Selected"
                width={64}
                height={64}
                className="h-16 w-16 rounded-xl object-cover shadow-soft shrink-0"
              />
              <div>
                <p className="text-sm font-semibold text-brand-blue-800">Photo ready</p>
                <p className="text-xs text-brand-blue-500">{file?.name}</p>
              </div>
              <div className="ml-auto">
                <button
                  onClick={() => { setFile(null); setPreviewUrl(null); }}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  Change
                </button>
              </div>
            </div>
          )}
        </div>

        {stage === "uploading" && (
          <div className="flex items-center gap-3 rounded-2xl border border-brand-blue-100 bg-brand-blue-50 px-5 py-4">
            <Loader2 className="h-5 w-5 animate-spin text-brand-blue-500 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-brand-blue-800">Uploading your photo…</p>
              <p className="text-xs text-brand-blue-500">Almost there…</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-2xl bg-red-50 px-5 py-4 text-sm font-medium text-red-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {monthlyLimitHit && !hasUnlimited && (
          <div className="rounded-2xl bg-brand-orange-50 px-5 py-4">
            <p className="text-sm font-semibold text-brand-orange-700">Monthly limit reached</p>
            <p className="mt-1 text-xs text-brand-orange-600">
              You&apos;ve used all 3 free projects this month.{" "}
              <Link href="/pricing" className="underline">Upgrade to DIY+</Link> for unlimited projects.
            </p>
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={!file || stage === "uploading" || (monthlyLimitHit && !hasUnlimited)}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-brand-blue-600 py-4 text-base font-bold text-white shadow-soft transition-all hover:bg-brand-blue-700 hover:shadow-soft-lg disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
        >
          {stage === "uploading" ? (
            <><Loader2 className="h-5 w-5 animate-spin" /> Uploading…</>
          ) : (
            <><Sparkles className="h-5 w-5" /> Analyze with DIY Vision™</>
          )}
        </button>

        <p className="text-center text-xs text-slate-400">
          Upload any pet product photo — harness, bed, sweater, collar, toy, and more.
          Results in under 60 seconds.
        </p>
      </div>
    );
  }

  // ── Analyzing stage ────────────────────────────────────────────────────────
  if (stage === "analyzing" && previewUrl) {
    return (
      <div className="py-4">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-4 py-1.5 mb-3">
            <Image src="/images/diy vision logo.png" alt="" width={14} height={14} className="h-3.5 w-3.5 object-contain" />
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue-700">DIY Vision™ Active</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">DIY Vision™ is analyzing your photo…</h2>
          <p className="mt-1 text-sm text-slate-500">Building your complete DIY plan</p>
        </div>
        <AnalyzeScreen previewUrl={previewUrl} currentStep={analyzeStep} />
      </div>
    );
  }

  // ── Complete stage ─────────────────────────────────────────────────────────
  if (stage === "complete" && result && projectId) {
    const saved = result.money_saved_cents;
    const pct = result.retail_price_cents > 0
      ? Math.round((saved / result.retail_price_cents) * 100)
      : 0;

    const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
      { key: "overview", label: "Overview", icon: Sparkles },
      { key: "materials", label: "Materials", icon: Package },
      { key: "pattern", label: "Pattern", icon: Scissors },
      { key: "steps", label: "Steps", icon: FileText },
      { key: "download", label: "Download", icon: Download },
    ];

    return (
      <div className="space-y-6">
        {/* Success banner */}
        <div className="flex items-center gap-3 rounded-2xl border border-ds-emerald-200 bg-ds-emerald-50 px-5 py-3">
          <CheckCircle2 className="h-5 w-5 text-ds-emerald-500 shrink-0" />
          <div>
            <p className="text-sm font-bold text-ds-emerald-800">DIY Vision™ analysis complete!</p>
            <p className="text-xs text-ds-emerald-600">Your project has been saved to your dashboard.</p>
          </div>
          <Link
            href={`/dashboard/projects/${projectId}`}
            className="ml-auto flex items-center gap-1 rounded-xl bg-ds-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-ds-emerald-700 transition-colors shrink-0"
          >
            Full View <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Left panel: photo + summary */}
          <div className="space-y-4">
            {/* Photo */}
            {previewUrl && (
              <div className="relative aspect-square overflow-hidden rounded-3xl shadow-soft-lg">
                <Image src={previewUrl} alt={result.title} fill className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-base font-extrabold text-white leading-tight">{result.title}</p>
                </div>
              </div>
            )}

            {/* Metadata */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${DIFFICULTY_COLOR[result.difficulty] ?? "bg-slate-100 text-slate-600"}`}>
                {result.difficulty}
              </span>
              <span className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                <Clock className="h-3 w-3" />
                {formatMinutes(result.estimated_time_minutes)}
              </span>
            </div>

            {/* Savings card */}
            <div className="rounded-2xl bg-gradient-to-br from-ds-emerald-500 to-ds-emerald-700 p-5 text-white shadow-[0_4px_20px_rgba(16,185,129,0.3)]">
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/70 mb-3">Cost Comparison</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">Retail price</span>
                  <span className="font-semibold line-through text-white/60">{formatCents(result.retail_price_cents)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">Your DIY cost</span>
                  <span className="font-semibold">{formatCents(result.estimated_cost_cents)}</span>
                </div>
                <div className="my-2 border-t border-white/20" />
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[11px] text-white/70 uppercase tracking-wide">You save</p>
                    <p className="text-4xl font-extrabold leading-none mt-0.5">{formatCents(saved)}</p>
                  </div>
                  <div className="text-right">
                    <span className="rounded-xl bg-white/20 px-2.5 py-1 text-sm font-bold">{pct}% off</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs text-white/60">
                <TrendingDown className="h-3 w-3" />
                vs buying retail
              </div>
            </div>

            {/* Quick download */}
            <button
              onClick={() => { window.location.href = `/api/projects/${projectId}/pdf?kind=instructions`; }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-blue-600 py-3 text-sm font-bold text-white hover:bg-brand-blue-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              Download PDF Instructions
            </button>

            {/* New project */}
            <button
              onClick={() => {
                setFile(null);
                setPreviewUrl(null);
                setResult(null);
                setProjectId(null);
                setStage("idle");
                setAnalyzeStep(0);
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-600 transition-colors pt-1"
            >
              ← Analyze another photo
            </button>
          </div>

          {/* Right panel: tabs */}
          <div className="min-w-0">
            {/* Tab nav */}
            <div className="mb-5 flex gap-1 rounded-2xl border border-slate-100 bg-slate-50 p-1 overflow-x-auto">
              {TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-all ${
                    activeTab === key
                      ? "bg-white text-brand-blue-700 shadow-soft"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="min-h-[400px]">
              {activeTab === "overview" && <OverviewTab result={result} />}
              {activeTab === "materials" && <MaterialsTab result={result} />}
              {activeTab === "pattern" && <PatternTab result={result} />}
              {activeTab === "steps" && <StepsTab result={result} />}
              {activeTab === "download" && <DownloadTab projectId={projectId} />}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
