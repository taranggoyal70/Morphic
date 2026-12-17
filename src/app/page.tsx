import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { FinalCta } from "@/components/landing/final-cta";
import { HeroSection } from "@/components/landing/hero-section";
import { ProcessSection } from "@/components/landing/process-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export const metadata: Metadata = {
  title: "Morphic — Evidence-bound AI incident fixes",
  description:
    "Bind a production AI incident, reviewed source, repository regression, and human approval into one drift-resistant release record.",
};

export default async function HomePage() {
  const { userId } = await auth();
  if (userId) redirect("/workspaces");

  return (
    <div className="min-h-screen bg-ink">
      <SiteHeader />
      <main id="main-content">
        <HeroSection />
        <ProcessSection />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
