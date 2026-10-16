import { useRef, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Link2, Loader2, Upload, AlertCircle } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { LogoIcon } from "./Logo";
import { HeroTimeline } from "./HeroTimeline";
import { parseYouTubeId } from "@/lib/youtube";
import { getVideoMeta, type VideoMeta } from "@/lib/metadata.functions";

export type Source = { kind: "youtube"; url: string; meta: VideoMeta } | { kind: "file"; file: File };

export function Hero({ onSource }: { onSource: (s: Source) => void }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [flash, setFlash] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const fetchMeta = useServerFn(getVideoMeta);
  const valid = parseYouTubeId(url) !== null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!valid) return setError("Paste a YouTube video, Shorts, share or live-replay link.");
    setLoading(true);
    try {
      const r = await fetchMeta({ data: { url } });
      if (!r.ok) return setError(r.error);
      onSource({ kind: "youtube", url, meta: r.meta });
    } catch {
      setError("Couldn't reach YouTube. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function onFile(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("video/")) return setError("Please choose a video file (MP4, MOV, WebM).");
    if (f.size > 2 * 1024 ** 3) return setError("Files up to 2 GB are supported.");
    onSource({ kind: "file", file: f });
  }

  const word = { hidden: { opacity: 0, y: 24, filter: "blur(8px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } };

  return (
    <section id="home" className="relative px-4 pt-36 pb-20 sm:pt-44">
      <div className="mx-auto max-w-4xl text-center">
        <div className="relative mx-auto mb-8 w-fit">
          <div className="absolute inset-0 -z-10 scale-[2.5] rounded-full bg-primary/30 blur-3xl" />
          <div className="anim-float"><LogoIcon size={64} animated /></div>
        </div>
        <motion.h1 initial="hidden" animate="show" transition={{ staggerChildren: 0.07 }}
          className="text-balance text-5xl font-bold leading-[1.02] sm:text-7xl">
          {["Your", "Best Moments", "Deserve", "the", "Spotlight."].map((w) => (
            <motion.span key={w} variants={word} transition={{ duration: 0.6 }} className={`mr-[0.25em] inline-block ${w === "Best Moments" ? "text-gradient" : ""}`}>{w}</motion.span>
          ))}
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground">
          Turn long-form videos into scroll-stopping clips with intelligent AI. Discover the strongest hooks, capture the best moments, and create content ready for your next big campaign.
        </motion.p>

        <motion.form onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
          className="mx-auto mt-10 max-w-2xl">
          <div className={`glass group flex flex-col gap-2 rounded-2xl p-2 transition-shadow focus-within:shadow-glow sm:flex-row ${flash ? "shadow-glow" : ""} ${error ? "ring-1 ring-destructive/60" : ""}`}>
            <label className="flex flex-1 items-center gap-3 px-3">
              <span className="sr-only">YouTube video URL</span>
              <Link2 className="size-5 shrink-0 text-primary" />
              <input value={url} type="url" inputMode="url" autoComplete="off"
                onChange={(e) => { setUrl(e.target.value); setError(null); }}
                onPaste={() => { setFlash(true); setTimeout(() => setFlash(false), 700); }}
                placeholder="Paste your YouTube video URL here..."
                aria-invalid={!!error} aria-describedby="url-msg"
                className="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/70" />
              {valid && <CheckCircle2 className="size-5 shrink-0 text-success" aria-label="Valid link" />}
            </label>
            <button type="submit" disabled={loading}
              className="bg-brand inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[length:200%_auto] px-6 font-semibold text-primary-foreground transition-all hover:bg-right hover:shadow-glow disabled:opacity-70">
              {loading ? <Loader2 className="size-4 animate-spin" /> : null}
              {loading ? "Checking video…" : "Forge My Clips ✨"}
            </button>
          </div>
          <div id="url-msg" role="alert" className="min-h-6 pt-2 text-sm">
            {error && <span className="inline-flex items-center gap-1.5 text-destructive"><AlertCircle className="size-4" />{error}</span>}
          </div>
          <p className="text-sm text-muted-foreground">AI-powered • Free to start • No editing skills required</p>
          <button type="button" onClick={() => fileRef.current?.click()}
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline">
            <Upload className="size-3.5" /> Or upload your own video
          </button>
          <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        </motion.form>
      </div>
      <HeroTimeline />
    </section>
  );
}
