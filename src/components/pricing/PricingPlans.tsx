"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { CheckoutButton } from "@/components/billing/CheckoutButton";
import { cn } from "@/lib/cn";

const FREE_FEATURES = [
  "3 complete DIY plans per month",
  "Printable patterns sized to your pet",
  "Full materials list with cost estimates",
  "Step-by-step build instructions",
  "Downloadable PDF guide",
];

const DIY_PLUS_FEATURES = [
  "Create unlimited custom DIY plans",
  "Stop overpaying: 8 cost-cutting variations per project",
  "Custom-fit patterns for every pet",
  "Every project saved forever",
  "One-click shopping lists with live cost estimates",
  "Priority DIY Vision™ analysis — results in seconds, not minutes",
];

const MAKER_PRO_FEATURES = [
  "Everything in DIY+",
  "Commercial-use patterns you can sell",
  "Generate 5 project variations at once",
  "SVG exports for cutting machines",
  "Know exactly what to charge with the profit calculator",
  "List on Etsy in minutes with the listing helper",
  "Earn commissions when members buy through your links",
];

export function PricingPlans() {
  const [yearly, setYearly] = useState(false);

  return (
    <div className="py-16 sm:py-20 bg-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        {/* Toggle */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <span className={cn("text-sm font-semibold", !yearly ? "text-slate-900" : "text-slate-400")}>
            Monthly
          </span>
          <button
            onClick={() => setYearly(!yearly)}
            className={cn(
              "relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-500",
              yearly ? "bg-brand-blue-600" : "bg-slate-200"
            )}
            aria-label="Toggle yearly billing"
          >
            <span
              className={cn(
                "inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform",
                yearly ? "translate-x-8" : "translate-x-1"
              )}
            />
          </button>
          <span className={cn("text-sm font-semibold", yearly ? "text-slate-900" : "text-slate-400")}>
            Yearly
          </span>
          {yearly && (
            <span className="rounded-full bg-ds-emerald-100 px-2.5 py-0.5 text-xs font-bold text-ds-emerald-700">
              Save up to $51
            </span>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">

          {/* Free */}
          <Card className="flex flex-col p-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Free</h3>
              <p className="text-xs text-slate-400 mt-0.5">Try it — no card needed</p>
            </div>

            <div className="mt-5 rounded-2xl bg-ds-emerald-50 px-5 py-4">
              <p className="text-3xl font-extrabold text-ds-emerald-700">Saved $141</p>
              <p className="text-xs text-ds-emerald-600 mt-1">3 projects × avg $47 savings</p>
            </div>

            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-slate-900">$0</span>
              <span className="text-sm text-slate-400">/ month</span>
            </div>

            <ul className="mt-6 space-y-3 flex-1">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-ds-emerald-500" />
                  {f}
                </li>
              ))}
            </ul>

            <LinkButton href="/register" variant="outline" className="mt-8 w-full">
              Start Free
            </LinkButton>
          </Card>

          {/* DIY+ */}
          <Card className="relative flex flex-col border-2 border-brand-blue-500 p-8 shadow-soft-lg">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <Badge color="orange">
                <Sparkles className="h-3 w-3" />
                Most Popular
              </Badge>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">DIY+</h3>
              <p className="text-xs text-slate-400 mt-0.5">Build unlimited pet products and never pay retail again.</p>
            </div>

            <div className="mt-5 rounded-2xl bg-ds-emerald-50 px-5 py-4">
              <p className="text-3xl font-extrabold text-ds-emerald-700">Saved $564</p>
              <p className="text-xs text-ds-emerald-600 mt-1">Per year — 12 projects × avg $47</p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-ds-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-ds-emerald-500" />
                Break even after your very first project
              </div>
            </div>

            <div className="mt-4">
              {yearly ? (
                <>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-900">$99</span>
                    <span className="text-sm text-slate-400">/ year</span>
                  </div>
                  <p className="mt-1 text-xs text-ds-emerald-600 font-semibold">
                    That&apos;s $8.25 / month — save $20 vs monthly
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-900">$9.99</span>
                    <span className="text-sm text-slate-400">/ month</span>
                  </div>
                  <p className="mt-1 text-xs text-ds-emerald-600 font-semibold">
                    or $99 / year — save $20
                  </p>
                </>
              )}
            </div>

            <ul className="mt-6 space-y-3 flex-1">
              {DIY_PLUS_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-ds-emerald-500" />
                  {f}
                </li>
              ))}
            </ul>

            <CheckoutButton planId="monthly_unlimited" className="mt-8 w-full">
              Start DIY+
            </CheckoutButton>

            <p className="mt-3 text-center text-[11px] text-slate-400">
              Cancel anytime · No contracts
            </p>
          </Card>

          {/* Maker Pro */}
          <Card className="flex flex-col p-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Maker Pro</h3>
              <p className="text-xs text-slate-400 mt-0.5">Turn your DIY skills into a business.</p>
            </div>

            <div className="mt-5 rounded-2xl bg-yellow-50 px-5 py-4">
              <p className="text-3xl font-extrabold text-yellow-700">Saved $2,820+</p>
              <p className="text-xs text-yellow-600 mt-1">60 projects/yr × avg $47 — plus pattern sales</p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-yellow-700">
                <span className="h-1.5 w-1.5 rounded-full bg-yellow-500" />
                Pays for itself the day you sell your first pattern
              </div>
            </div>

            <div className="mt-4">
              {yearly ? (
                <>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-900">$249</span>
                    <span className="text-sm text-slate-400">/ year</span>
                  </div>
                  <p className="mt-1 text-xs text-yellow-600 font-semibold">
                    That&apos;s $20.75 / month — save $51 vs monthly
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-900">$24.99</span>
                    <span className="text-sm text-slate-400">/ month</span>
                  </div>
                  <p className="mt-1 text-xs text-yellow-600 font-semibold">
                    or $249 / year — save $51
                  </p>
                </>
              )}
            </div>

            <ul className="mt-6 space-y-3 flex-1">
              {MAKER_PRO_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-ds-emerald-500" />
                  {f}
                </li>
              ))}
            </ul>

            <CheckoutButton planId="annual_unlimited" className="mt-8 w-full">
              Go Pro
            </CheckoutButton>

            <p className="mt-3 text-center text-[11px] text-slate-400">
              Cancel anytime · No contracts
            </p>
          </Card>
        </div>

        <p className="mt-12 text-center text-xs text-slate-400">
          Free plan resets to 3 projects on the 1st of every month.
          Paid plans cancel anytime from your billing dashboard.
        </p>
      </div>
    </div>
  );
}
