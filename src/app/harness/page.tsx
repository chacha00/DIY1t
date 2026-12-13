import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HarnessStudio } from "@/components/harness/HarnessStudio";

export const metadata = {
  title: "Dog Harness Pattern Maker | DIY1T",
  description:
    "Upload a photo of your dog (or any harness you love) — our AI reverse-engineers it into a full sewing pattern PDF, materials list, and step-by-step instructions. Free to try.",
};

export default function HarnessPage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <HarnessStudio />
      </main>
      <Footer />
    </>
  );
}
