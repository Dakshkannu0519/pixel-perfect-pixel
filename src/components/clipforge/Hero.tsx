import { useRef, useState } from "react";
import { motion } from "motion/react";
import { AlertCircle, Loader2, Upload } from "lucide-react";
import { LogoIcon } from "./Logo";
import { HeroTimeline } from "./HeroTimeline";
import type { VideoMeta } from "@/lib/metadata.functions";

// Keep the public Source type unchanged: other parts of the project still refer
// to it. The YouTube entry point is only hidden while cloud retrieval is unreliable.
export type Source = { kind: "youtube"; url: string; meta: VideoMeta } | { kind: "file"; file: File };

const MAX_BYTES = 300 * 1024 * 1024;
const MAX_SECONDS = 20 * 60;

async function browserVideoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (duration: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
      resolve(duration);
    };
    timer = setTimeout(() => finish(null), 5000);
    video.preload = "metadata";
    video.onloadedmetadata = () => finish(Number.isFinite(video.duration) ? video.duration : null);
    video.onerror = () => finish(null);
    video.src = url;
  });
}

export function Hero({ onSource }: { onSource: (s: Source) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file?: File) {
    if (!file || checking) return;
    setError(null);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["mp4", "mov", "mkv", "webm"].includes(ext)) {
      setError("Please choose an MP4, MOV, MKV, or WebM file.");
      return;
    }
    if (file.size < 1) {
      setError("This video file is empty.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("This test version supports files up to 300 MB. Please compress the video first.");
      return;
    }
    setChecking(true);
    try {
      const seconds = await browserVideoDuration(file);
      if (seconds !== null && seconds > MAX_SECONDS + 0.5) {
        setError("Videos must be 20 minutes or shorter. Please trim your source video.");
      } else if (seconds !== null && seconds < 15) {
        setError("Choose a video that's at least 15 seconds long.");
      } else {
        onSource({ kind: "file", file });
      }
    } finally {
      setChecking(false);
      if (fileRef.current) fileRef.current.value = "";
    }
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
            <motion.span key={w} variants={word} transition={{ duration: 0.6 }}
              className={`mr-[0.25em] inline-block ${w === "Best Moments" ? "text-gradient" : ""}`}>{w}</motion.span>
          ))}
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground">
          Turn a video into scroll-stopping clips with clean captions and speech-aware highlights.
          Upload a video from your device to get started.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
          className="mx-auto mt-10 max-w-xl">
          <button type="button" disabled={checking} onClick={() => fileRef.current?.click()}
            className="bg-brand mx-auto flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl px-6 text-lg font-semibold text-primary-foreground transition-all hover:shadow-glow disabled:opacity-70">
            {checking ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" />}
            {checking ? "Checking video…" : "Upload a video to forge clips"}
          </button>
          <input ref={fileRef} type="file" accept=".mp4,.mov,.mkv,.webm,video/mp4,video/quicktime,video/webm"
            className="hidden" aria-label="Choose a video file" onChange={(e) => void onFile(e.target.files?.[0])} />
          <p className="mt-3 text-sm text-muted-foreground">MP4, MOV, MKV or WebM · Maximum 20 minutes · Maximum 300 MB</p>
          {error && <p role="alert" className="mt-3 inline-flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" />{error}</p>}
          <p className="mt-4 text-xs text-muted-foreground">Only upload videos you own or have permission to edit.
            YouTube direct-link imports are temporarily unavailable.</p>
        </motion.div>
      </div>
      <HeroTimeline />
    </section>
  );
}
