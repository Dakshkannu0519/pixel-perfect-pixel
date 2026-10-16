import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CinematicBackground } from "@/components/clipforge/Background";
import { Nav } from "@/components/clipforge/Nav";
import { Hero, type Source } from "@/components/clipforge/Hero";
import { Workspace } from "@/components/clipforge/Workspace";
import { Features, Footer, HowItWorks, OpenSource, ProductPreview } from "@/components/clipforge/Sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClipForge AI — Find the Moment. Forge the Clip." },
      { name: "description", content: "Turn videos up to 20 minutes into short clips with optional captions and speech-based hook scores. Built for creators." },
      { property: "og:title", content: "ClipForge AI — Find the Moment. Forge the Clip." },
      { property: "og:description", content: "Turn long-form videos into scroll-stopping short clips with intelligent AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [source, setSource] = useState<Source | null>(null);
  const pick = (s: Source | null) => { setSource(s); window.scrollTo({ top: 0, behavior: "smooth" }); };
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <CinematicBackground />
      <Nav />
      <main>
        {source ? <Workspace source={source} onReset={() => pick(null)} /> : (
          <>
            <Hero onSource={pick} />
            <div id="workspace" className="scroll-mt-28"><ProductPreview /></div>
          </>
        )}
        <HowItWorks />
        <Features />
        <OpenSource />
      </main>
      <Footer />
    </div>
  );
}
