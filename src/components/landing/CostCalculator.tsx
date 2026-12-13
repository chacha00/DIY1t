"use client";

import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { TrendingDown, Plus, Minus } from "lucide-react";

const ITEMS = [
  { key: "harnesses", label: "Harnesses", emoji: "🦮", avgRetail: 58, avgDiy: 14 },
  { key: "beds",      label: "Beds",      emoji: "🛏️", avgRetail: 72, avgDiy: 19 },
  { key: "sweaters",  label: "Sweaters",  emoji: "🧶", avgRetail: 42, avgDiy:  9 },
  { key: "collars",   label: "Collars",   emoji: "📿", avgRetail: 28, avgDiy:  7 },
  { key: "toys",      label: "Toys",      emoji: "🎾", avgRetail: 18, avgDiy:  4 },
] as const;

type ItemKey = typeof ITEMS[number]["key"];

const MONTHLY_PRICE = 9.99;
const ANNUAL_PRICE  = 99;

export function CostCalculator() {
  const [counts, setCounts] = useState<Record<ItemKey, number>>({
    harnesses: 2,
    beds: 1,
    sweaters: 2,
    collars: 2,
    toys: 6,
  });

  function adjust(key: ItemKey, delta: number) {
    setCounts(prev => ({ ...prev, [key]: Math.max(0, prev[key] + delta) }));
  }

  const retailTotal = ITEMS.reduce((sum, it) => sum + it.avgRetail * counts[it.key], 0);
  const diyTotal    = ITEMS.reduce((sum, it) => sum + it.avgDiy    * counts[it.key], 0);
  const savedRaw    = retailTotal - diyTotal;
  const savedAfterSub = savedRaw - ANNUAL_PRICE;
  const hasItems    = Object.values(counts).some(v => v > 0);

  return (
    <section className="bg-slate-50 py-20 sm:py-28">
      <Container>
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-ds-emerald-200 bg-ds-emerald-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-ds-emerald-700 mb-4">
              <TrendingDown className="h-3.5 w-3.5" />
              Savings Calculator
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              How much will you save?
            </h2>
            <p className="mt-3 text-lg text-slate-500">
              Tell us what you buy for your pets each year.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-6 sm:p-8 shadow-soft">
            {/* Item counters */}
            <div className="space-y-4">
              {ITEMS.map(it => (
                <div key={it.key} className="flex items-center gap-4">
                  <span className="text-2xl w-8 shrink-0 text-center">{it.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{it.label}</p>
                    <p className="text-xs text-slate-400">avg ${it.avgRetail} retail · ${it.avgDiy} DIY</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => adjust(it.key, -1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 transition-colors"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-base font-bold text-slate-900">
                      {counts[it.key]}
                    </span>
                    <button
                      onClick={() => adjust(it.key, 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="w-20 text-right shrink-0">
                    {counts[it.key] > 0 ? (
                      <span className="text-sm font-bold text-ds-emerald-600">
                        Save ${(it.avgRetail - it.avgDiy) * counts[it.key]}
                      </span>
                    ) : (
                      <span className="text-sm text-slate-300">—</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div className="my-6 border-t border-slate-100" />

            {/* Results */}
            {hasItems ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">What you spend buying retail</span>
                  <span className="font-semibold text-slate-700 line-through">${retailTotal.toLocaleString()}/yr</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Your DIY cost with DIY1T</span>
                  <span className="font-semibold text-slate-700">${diyTotal.toLocaleString()}/yr</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">DIY1T annual subscription</span>
                  <span className="font-semibold text-slate-700">−${ANNUAL_PRICE}/yr</span>
                </div>

                {/* Big savings number */}
                <div className="rounded-2xl bg-gradient-to-br from-ds-emerald-500 to-ds-emerald-700 px-6 py-5 text-white shadow-[0_4px_20px_rgba(16,185,129,0.35)] mt-4">
                  <p className="text-sm font-bold text-white/70 uppercase tracking-widest">Your estimated yearly savings</p>
                  <p className="text-5xl font-extrabold mt-1">
                    ${Math.max(0, savedAfterSub).toLocaleString()}
                  </p>
                  <p className="text-sm text-white/80 mt-1">
                    After the cost of DIY1T+ · {Math.round((savedRaw / retailTotal) * 100)}% off retail
                  </p>
                </div>

                <p className="text-center text-xs text-slate-400 pt-1">
                  DIY1T+ is only <strong className="text-slate-600">$9.99/month</strong> or <strong className="text-slate-600">$99/year</strong> — a clear financial decision.
                </p>

                <LinkButton href="/register" className="mt-2 w-full justify-center">
                  Start Saving — Free to Try
                </LinkButton>
              </div>
            ) : (
              <p className="text-center text-sm text-slate-400 py-4">
                Add items above to see your savings estimate.
              </p>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
