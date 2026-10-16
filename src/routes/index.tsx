import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CinematicBackground } from "@/components/clipforge/Background";
import { Nav } from "@/components/clipforge/Nav";
import { Hero, type Source } from "@/components/clipforge/Hero";
import { Workspace, Results } from "@/components/clipforge/Workspace";
import { forgetJobId, getJob, readRememberedJobId, type Job } from "@/lib/api";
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
  const [restoredJob, setRestoredJob] = useState<Job | null>(null);
  const [checkingSavedJob, setCheckingSavedJob] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  useEffect(() => {
    const id = readRememberedJobId();
    if (!id) return;
    let cancelled = false;
    setCheckingSavedJob(true);
    void getJob(id)
      .then((j) => {
        if (cancelled) return;
        if (j.status === "done") setRestoredJob(j);
        else if (j.status === "queued" || j.status === "running")
          setRestoreError("Your previous job is still processing. Please wait and refresh this page to check again.");
        else setRestoreError("Your previous job failed. Please upload your video again.");
      })
      .catch(() => {
        if (!cancelled) setRestoreError("Previous clips could not be restored. The temporary server files may have expired or the server restarted.");
      })
      .finally(() => { if (!cancelled) setCheckingSavedJob(false); });
    return () => { cancelled = true; };
  }, []);

  const pick = (s: Source | null) => {
    forgetJobId();
    setRestoredJob(null);
    setRestoreError(null);
    setSource(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <CinematicBackground />
      <Nav />
      <main>
        {source ? <Workspace source={source} onReset={() => pick(null)} /> : restoredJob ? (
          <section id="workspace" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-32 pb-20">
            <button type="button" onClick={() => pick(null)}
              className="mb-6 rounded-lg border border-border px-4 py-2 text-sm text-foreground">Start a new video</button>
            <p className="mb-6 text-sm text-muted-foreground">Restored your previous clips from this browser tab.</p>
            <Results job={restoredJob} />
          </section>
        ) : (
          <>
            <Hero onSource={pick} />
            <div id="workspace" className="scroll-mt-28"><ProductPreview /></div>
            {checkingSavedJob && <p className="mx-auto max-w-xl px-4 text-center text-sm text-muted-foreground">Checking for your previous clips...</p>}
            {restoreError && (
              <div role="status" className="mx-auto mt-3 max-w-xl rounded-xl border border-border bg-surface p-4 text-center text-sm text-muted-foreground">
                {restoreError}
                <button type="button" onClick={() => { forgetJobId(); setRestoreError(null); }} className="ml-3 underline">Dismiss</button>
              </div>
            )}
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
