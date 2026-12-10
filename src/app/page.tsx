import { Threshold } from "@/components/ui/Threshold";
import dynamic from "next/dynamic";
import { SiteProvider } from "@/components/providers/SiteProvider";
import { Nav } from "@/components/nav/Nav";
import { BrixGauge } from "@/components/nav/BrixGauge";
import { MobileBar } from "@/components/nav/MobileBar";
import { CapCursor } from "@/components/ui/CapCursor";
import { Hero } from "@/components/hero/Hero";
import { DispatchBoard } from "@/components/dispatch/DispatchBoard";
import { ThreeMeanings } from "@/components/meanings/ThreeMeanings";
import { OnTap } from "@/components/flight/OnTap";
import { getLiveBeers } from "@/lib/tapSheet";
const BarTop = dynamic(() => import("@/components/bartop/BarTop").then((m) => m.BarTop));
const Kitchen = dynamic(() => import("@/components/kitchen/Kitchen").then((m) => m.Kitchen));
const ElisLounge = dynamic(() => import("@/components/lounge/ElisLounge").then((m) => m.ElisLounge));
const BeerGarden = dynamic(() => import("@/components/garden/BeerGarden").then((m) => m.BeerGarden));
const Press = dynamic(() => import("@/components/press/Press").then((m) => m.Press));
const Visit = dynamic(() => import("@/components/visit/Visit").then((m) => m.Visit));
const Reviews = dynamic(() => import("@/components/reviews/Reviews").then((m) => m.Reviews));
const Faq = dynamic(() => import("@/components/faq/Faq").then((m) => m.Faq));
import { FinalCta } from "@/components/cta/FinalCta";
import { Footer } from "@/components/footer/Footer";
import { PourModal } from "@/components/cta/PourModal";

// Rooms below the fold are code-split so hydration runs in smaller pieces (still server-rendered).

/** The building, room by room: door, bay 01-09, what guests say, the street out front. */
export default async function Page() {
  // the tap count for the status pills; the list itself is read again (from the same cache) in <OnTap />
  const { beers, source } = await getLiveBeers();
  return (
    <SiteProvider tapCount={source === "sheet" ? beers.length : undefined}>
      <a href="#main" className="t-mono fixed left-3 top-3 z-[95] -translate-y-24 bg-gold px-4 py-3 text-[0.72rem] text-black focus:translate-y-0">
        Skip to content
      </a>
      <Nav />
      <BrixGauge />
      <main id="main">
        <Hero />
        {/* what's on comes first: it changes the most, and it is what regulars come back to check */}
        <DispatchBoard />
        <Threshold />
        <ThreeMeanings />
        <Threshold />
        <BarTop />
        <Threshold />
        <OnTap />
        <Threshold />
        <Kitchen />
        <Threshold />
        <ElisLounge />
        <Threshold />
        <BeerGarden />
        <Threshold />
        <Press />
        <Threshold />
        <Visit />
        <Reviews />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <MobileBar />
      <PourModal />
      <CapCursor />
      <div aria-hidden className="grain" />
    </SiteProvider>
  );
}
