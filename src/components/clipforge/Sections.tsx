import { motion } from "motion/react";
import { Captions, Download, Github, Heart, RectangleHorizontal, Scissors, ScanSearch, Sparkles, Upload, Wand2, Clapperboard } from "lucide-react";
import { GITHUB_URL } from "@/lib/config";
import { Logo } from "./Logo";

const reveal = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { duration: 0.6 } };

function Heading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <motion.div {...reveal} className="mx-auto mb-14 max-w-2xl text-center">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-primary">{eyebrow}</p>
      <h2 className="text-balance text-4xl font-bold sm:text-5xl">{title}</h2>
      {sub && <p className="mt-4 text-muted-foreground">{sub}</p>}
    </motion.div>
  );
}

export function HowItWorks() {
  const steps = [
    { icon: Upload, t: "Upload Your Video", d: "Choose a video you have permission to edit, up to 20 minutes." },
    { icon: Wand2, t: "Let AI Find the Magic", d: "AI analyzes the content and identifies potential highlights." },
    { icon: Clapperboard, t: "Preview. Download. Create.", d: "Review generated clips and export your favorites." },
  ];
  return (
    <section id="how" className="scroll-mt-28 px-4 py-24">
      <Heading eyebrow="How it works" title="Three steps from long video to short clips." />
      <div className="relative mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        <div aria-hidden className="absolute top-10 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-primary/0 via-primary/60 to-highlight/0 md:block" />
        {steps.map((s, i) => (
          <motion.div key={s.t} {...reveal} transition={{ ...reveal.transition, delay: i * 0.12 }} className="relative text-center">
            <div className="surface-card mx-auto flex size-20 items-center justify-center rounded-2xl"><s.icon className="size-7 text-primary" /></div>
            <p className="mt-6 font-mono text-xs text-muted-foreground">STEP 0{i + 1}</p>
            <h3 className="mt-1 text-xl font-semibold">{s.t}</h3>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">{s.d}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function Features() {
  const f = [
    { icon: ScanSearch, t: "AI Highlight Detection", d: "Find compelling moments without watching hours of footage." },
    { icon: Scissors, t: "Smart Video Clipping", d: "Transform long videos into short-form content." },
    { icon: Captions, t: "Automatic Captions", d: "Add clean, synchronized subtitles when speech is present." },
    { icon: Download, t: "Creator-Ready Exports", d: "Download professional clips in high-quality MP4." },
    { icon: RectangleHorizontal, t: "Multiple Aspect Ratios", d: "Create content for Shorts, Reels, and more." },
    { icon: Heart, t: "Built for Creators", d: "An accessible workspace designed around your workflow." },
  ];
  return (
    <section id="features" className="scroll-mt-28 px-4 py-24">
      <Heading eyebrow="Features" title="Everything You Need. Nothing You Don't." />
      <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {f.map((x, i) => (
          <motion.div key={x.t} {...reveal} transition={{ ...reveal.transition, delay: (i % 3) * 0.08 }}
            className="surface-card group rounded-3xl p-7 transition-all hover:-translate-y-1 hover:border-primary/40">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/30 transition-transform group-hover:scale-110 group-hover:rotate-[-6deg]">
              <x.icon className="size-5 text-primary" />
            </div>
            <h3 className="mt-5 text-lg font-semibold">{x.t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{x.d}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function ProductPreview() {
  const marks = [12, 31, 52, 74];
  return (
    <section className="px-4 py-24">
      <Heading eyebrow="Workspace" title="A workspace built around the moment." sub="See where highlights sit on the timeline, then preview and export each clip." />
      <motion.div {...reveal} className="surface-card relative mx-auto max-w-5xl rounded-3xl p-4 sm:p-6">
        <span className="absolute top-4 right-4 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Interface Preview</span>
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <div>
            <div className="aspect-video rounded-2xl bg-gradient-to-br from-elevated via-surface to-primary/10" />
            <div className="relative mt-4 h-10 rounded-xl bg-surface">
              {marks.map((m) => <span key={m} className="absolute top-1.5 bottom-1.5 w-[9%] rounded-md bg-primary/30 ring-1 ring-primary/60" style={{ left: `${m}%` }} />)}
            </div>
          </div>
          <div className="space-y-3">
            {marks.slice(0, 3).map((m, i) => (
              <div key={m} className="flex gap-3 rounded-2xl bg-surface p-3">
                <div className="aspect-[9/16] w-12 rounded-lg bg-gradient-to-b from-primary/40 to-highlight/20" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-2 w-4/5 rounded bg-foreground/30" />
                  <div className="h-2 w-1/2 rounded bg-foreground/15" />
                  <div className="h-1.5 rounded-full bg-elevated"><div className="bg-brand h-full rounded-full" style={{ width: `${80 - i * 12}%` }} /></div>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border p-3 text-xs text-muted-foreground"><Download className="size-3.5" /> Export MP4 · 720p test quality</div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export function OpenSource() {
  return (
    <section className="px-4 py-24">
      <motion.div {...reveal} className="surface-card relative mx-auto max-w-4xl overflow-hidden rounded-3xl p-10 text-center sm:p-16">
        <div aria-hidden className="absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
        <span className="relative inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-primary"><Sparkles className="size-3" /> Open source</span>
        <h2 className="relative mt-5 text-balance text-4xl font-bold sm:text-5xl">Built for Creators. Open to Everyone.</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-muted-foreground">ClipForge AI starts with a simple idea: powerful creative tools should be accessible to everyone. Contributions, ideas and feedback are welcome.</p>
        {GITHUB_URL ? (
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-foreground px-5 py-3 font-semibold text-background transition-transform hover:-translate-y-0.5">
            <Github className="size-4" /> View on GitHub
          </a>
        ) : (
          <p className="relative mt-8 text-sm text-muted-foreground">Repository link coming soon.</p>
        )}
      </motion.div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border px-4 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
        <Logo size={24} />
        <p>Find the Moment. Forge the Clip.</p>
        <p>© {new Date().getFullYear()} ClipForge AI</p>
      </div>
    </footer>
  );
}
