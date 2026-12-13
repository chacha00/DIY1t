import { TrendingDown, ArrowRight } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { PricingPlans } from "@/components/pricing/PricingPlans";

export default function PricingPage() {
  return (
    <>
      <Header />
      <main className="flex-1">

        {/* Hero */}
        <div className="bg-gradient-to-br from-slate-50 via-white to-ds-emerald-50 pt-20 pb-16 sm:pt-28 sm:pb-20 text-center">
          <Container>
            <div className="inline-flex items-center gap-2 rounded-full border border-ds-emerald-200 bg-ds-emerald-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-ds-emerald-700 mb-5">
              <TrendingDown className="h-3.5 w-3.5" />
              Stop Paying Retail
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              How much will you save?
            </h1>
            <p className="mt-4 text-lg text-slate-500 max-w-xl mx-auto">
              DIY1T members save an average of <strong className="text-slate-700">$47 per project</strong> vs. buying retail.
              Most recoup their subscription cost on the very first build.
            </p>

            {/* Social proof strip */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
              <span><strong className="text-slate-700">$184,000+</strong> saved by members</span>
              <span className="h-4 w-px bg-slate-200" />
              <span><strong className="text-slate-700">12,000+</strong> projects built</span>
              <span className="h-4 w-px bg-slate-200" />
              <span><strong className="text-slate-700">79%</strong> average cost reduction</span>
            </div>
          </Container>
        </div>

        {/* Plans */}
        <PricingPlans />

        {/* Savings proof strip */}
        <div className="bg-slate-50 py-14">
          <Container>
            <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mb-8">Real savings from real projects</p>
            <div className="mx-auto max-w-4xl grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { product: "Dog Harness", retail: "$58", diy: "$14", saved: "$44" },
                { product: "Pet Bed", retail: "$72", diy: "$19", saved: "$53" },
                { product: "Dog Sweater", retail: "$42", diy: "$9", saved: "$33" },
                { product: "Leash & Collar", retail: "$38", diy: "$8", saved: "$30" },
              ].map(({ product, retail, diy, saved }) => (
                <div key={product} className="rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-soft">
                  <p className="text-xs font-semibold text-slate-500 mb-3">{product}</p>
                  <p className="text-2xl font-extrabold text-ds-emerald-600">Saved {saved}</p>
                  <div className="mt-2 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <span className="line-through">{retail}</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-semibold text-slate-700">{diy} DIY</span>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </div>

      </main>
      <Footer />
    </>
  );
}
