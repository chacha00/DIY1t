"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ArrowRight, Clock, Wrench, DollarSign, TrendingDown, Sparkles } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

const EXAMPLES = [
  {
    label: "Dog Harness",
    image: "/images/harness.jpg",
    material: "Ripstop Nylon + 1.5in Webbing",
    difficulty: "Intermediate",
    difficultyColor: "text-ds-amber-600 bg-ds-amber-50",
    buildTime: "2h 15m",
    retailPrice: "$78",
    diyCost: "$24",
    savings: "$54",
    savingsPct: "69%",
    tags: ["Adjustable", "Padded", "Machine Washable"],
  },
  {
    label: "Pet Bed",
    image: "/images/bed.jpg",
    material: "Canvas Duck Cloth + Memory Foam",
    difficulty: "Beginner",
    difficultyColor: "text-ds-emerald-600 bg-ds-emerald-50",
    buildTime: "1h 30m",
    retailPrice: "$72",
    diyCost: "$19",
    savings: "$53",
    savingsPct: "74%",
    tags: ["Removable Cover", "Washable", "Non-Slip Base"],
  },
  {
    label: "Cat Sweater",
    image: "/images/sweater.jpg",
    material: "Merino Wool Blend (DK Weight)",
    difficulty: "Beginner",
    difficultyColor: "text-ds-emerald-600 bg-ds-emerald-50",
    buildTime: "3h 00m",
    retailPrice: "$42",
    diyCost: "$9",
    savings: "$33",
    savingsPct: "79%",
    tags: ["Custom Fit", "Stretchy", "Crocheted"],
  },
];

const ROWS = [
  { icon: Wrench, label: "Material", key: "material" as const },
  { icon: Sparkles, label: "Difficulty", key: "difficulty" as const },
  { icon: Clock, label: "Build Time", key: "buildTime" as const },
  { icon: DollarSign, label: "Retail Price", key: "retailPrice" as const },
  { icon: TrendingDown, label: "DIY Cost", key: "diyCost" as const },
];

export function DiyVisionOutput() {
  const [active, setActive] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [revealed, setRevealed] = useState(false);

  function selectExample(i: number) {
    if (i === active) return;
    setScanning(true);
    setRevealed(false);
    setActive(i);
    setTimeout(() => {
      setScanning(false);
      setRevealed(true);
    }, 900);
  }

  useEffect(() => {
    setRevealed(true);
  }, []);

  const ex = EXAMPLES[active];

  return (
    <section className="bg-white py-20 sm:py-28">
      <Container>
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-blue-700 mb-4">
            <Image src="/images/diy vision logo.png" alt="DIY Vision™" width={14} height={14} className="h-3.5 w-3.5 object-contain" />
            Live Output Preview
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            See exactly what you get
          </h2>
          <p className="mt-3 text-lg text-slate-500 max-w-xl mx-auto">
            Upload any pet product photo. DIY Vision™ returns a complete build plan in under 60 seconds.
          </p>
        </div>

        {/* Example selector */}
        <div className="flex justify-center gap-3 mb-10 flex-wrap">
          {EXAMPLES.map((e, i) => (
            <button
              key={e.label}
              onClick={() => selectExample(i)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                active === i
                  ? "bg-brand-blue-600 text-white shadow-md"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>

        <div className="mx-auto max-w-4xl grid gap-6 lg:grid-cols-2 items-stretch">

          {/* Left: product photo */}
          <div className="relative overflow-hidden rounded-3xl bg-slate-100 aspect-square lg:aspect-auto lg:min-h-[380px]">
            <Image
              src={ex.image}
              alt={ex.label}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            {/* Scanning overlay */}
            {scanning && (
              <div className="absolute inset-0 bg-brand-blue-900/60 flex flex-col items-center justify-center gap-3 z-10">
                <div className="relative h-16 w-16">
                  <div className="absolute inset-0 rounded-full border-4 border-white/30 animate-ping" />
                  <div className="absolute inset-2 rounded-full border-2 border-white/60 animate-spin" />
                  <Image src="/images/diy vision logo.png" alt="" width={32} height={32} className="absolute inset-0 m-auto h-8 w-8 object-contain brightness-0 invert" />
                </div>
                <p className="text-sm font-bold text-white/90 animate-pulse">DIY Vision™ analyzing…</p>
              </div>
            )}
            {/* Corner badge */}
            <div className="absolute top-3 left-3 rounded-xl bg-white/90 backdrop-blur px-3 py-1.5 text-xs font-bold text-slate-700 shadow-soft">
              {ex.label}
            </div>
            <div className="absolute bottom-3 right-3 flex flex-wrap gap-1.5">
              {ex.tags.map(t => (
                <span key={t} className="rounded-lg bg-white/90 backdrop-blur px-2 py-1 text-[10px] font-bold text-slate-600 shadow-soft">{t}</span>
              ))}
            </div>
          </div>

          {/* Right: output panel */}
          <div className={`flex flex-col rounded-3xl border border-slate-100 bg-slate-50 p-6 shadow-soft transition-opacity duration-500 ${revealed && !scanning ? "opacity-100" : "opacity-0"}`}>
            {/* Header */}
            <div className="flex items-center gap-2 mb-5">
              <Image src="/images/diy vision logo.png" alt="DIY Vision™" width={20} height={20} className="h-5 w-5 object-contain" />
              <p className="text-sm font-bold text-slate-800">DIY Vision™ Analysis</p>
              <span className="ml-auto rounded-full bg-ds-emerald-100 px-2 py-0.5 text-[10px] font-bold text-ds-emerald-700">Complete</span>
            </div>

            {/* Data rows */}
            <div className="flex flex-col gap-3 flex-1">
              {ROWS.map(({ icon: Icon, label, key }) => (
                <div key={label} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-soft">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Icon className="h-3.5 w-3.5 text-brand-blue-400" />
                    {label}
                  </div>
                  <span className={`text-sm font-bold ${key === "difficulty" ? ex.difficultyColor + " rounded-lg px-2 py-0.5" : "text-slate-800"}`}>
                    {ex[key]}
                  </span>
                </div>
              ))}

              {/* Savings hero */}
              <div className="rounded-xl bg-gradient-to-br from-ds-emerald-500 to-ds-emerald-700 px-4 py-4 text-white shadow-[0_4px_16px_rgba(16,185,129,0.3)]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">Estimated Savings</p>
                    <p className="text-3xl font-extrabold leading-none mt-1">{ex.savings}</p>
                    <p className="text-xs text-white/80 mt-1">{ex.savingsPct} off retail · per build</p>
                  </div>
                  <TrendingDown className="h-10 w-10 text-white/30" />
                </div>
              </div>
            </div>

            <LinkButton href="/dashboard/new" className="mt-5 w-full justify-center gap-2">
              Generate My Pattern
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <p className="mt-2 text-center text-[11px] text-slate-400">Free · No card required · Ready in &lt;60s</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
