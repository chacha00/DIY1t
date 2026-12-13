import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { DiyVisionStudio } from "@/components/upload/DiyVisionStudio";
import type { Subscription } from "@/types/database";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ vision_product?: string; vision_category?: string }>;
}) {
  const { vision_product, vision_category } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plan")
    .eq("user_id", user!.id)
    .eq("status", "active")
    .maybeSingle<Pick<Subscription, "plan">>();

  const hasUnlimited =
    subscription?.plan === "monthly_unlimited" || subscription?.plan === "annual_unlimited";

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <Image
          src="/images/diy vision logo.png"
          alt="DIY Vision™"
          width={36}
          height={36}
          className="h-9 w-9 object-contain"
        />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">DIY Vision™ Studio</h1>
          <p className="text-sm text-slate-500">
            Upload any product photo — get a complete build plan in under 60 seconds.
          </p>
        </div>
      </div>

      <DiyVisionStudio
        hasUnlimited={hasUnlimited}
        visionProduct={vision_product}
        visionCategory={vision_category}
      />
    </div>
  );
}
