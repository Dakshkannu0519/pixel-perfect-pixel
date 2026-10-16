import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ArrowLeft, Check, Download, FileText, Info, Loader2, Play, Sparkles, Server, FileVideo } from "lucide-react";
import type { Source } from "./Hero";
import { STAGES, backendConfigured, createJob, getJob, downloadFile, rememberJobId, type ClipConfig, type Job, type Clip } from "@/lib/api";
import { formatDuration } from "@/lib/youtube";

type Opt<T> = { value: T; label: string; hint?: string };
const groups: { key: keyof ClipConfig; title: string; options: Opt<any>[] }[] = [
  { key: "duration", title: "Clip duration", options: [15, 30, 45, 60].map((v) => ({ value: v, label: `${v}s` })) },
  { key: "count", title: "Number of clips", options: [3, 4, 5].map((v) => ({ value: v, label: `${v} clips` })) },
  { key: "aspect", title: "Aspect ratio", options: [
    { value: "9:16", label: "9:16", hint: "Vertical" }, { value: "16:9", label: "16:9", hint: "Landscape" }, { value: "1:1", label: "1:1", hint: "Square" }] },
  { key: "captions", title: "Captions", options: ["none", "minimal", "bold", "dynamic"].map((v) => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1) })) },
  { key: "language", title: "Language", options: [
    { value: "auto", label: "Auto Detect" }, { value: "en", label: "English" }, { value: "hi", label: "Hindi" }, { value: "hinglish", label: "Hinglish" }] },
  { key: "contentType", title: "Content type", options: [
    { value: "auto", label: "Automatic Highlights" }, { value: "funny", label: "Funny" }, { value: "emotional", label: "Emotional" },
    { value: "educational", label: "Educational" }, { value: "surprising", label: "Surprising" }, { value: "podcast", label: "Podcast Highlights" }] },
];

const DEFAULTS: ClipConfig = { duration: 30, count: 4, aspect: "9:16", captions: "minimal", language: "auto", contentType: "auto" };

export function Workspace({ source, onReset }: { source: Source; onReset: () => void }) {
  const [config, setConfig] = useState<ClipConfig>(DEFAULTS);
  const [consent, setConsent] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [phase, setPhase] = useState<"config" | "processing" | "done">("config");
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState<string | null>(null);
  const configured = backendConfigured();

  async function start() {
    if (uploading) return;
    setError(null);
    setUploading(true);
    setUploadProgress(source.kind === "file" ? 0 : null);
    try {
      const id = await createJob(
        source.kind === "youtube" ? { url: source.url } : { file: source.file },
        config,
        source.kind === "file" ? setUploadProgress : undefined,
      );
      rememberJobId(id);
      setJob({ id, status: "queued" });
      setPhase("processing");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't start processing.");
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  }

  useEffect(() => {
    if (phase !== "processing" || !job?.id) return;
    let stop = false;
    const tick = async () => {
      try {
        const j = await getJob(job.id);
        if (stop) return;
        setJob(j);
        if (j.status === "done") setPhase("done");
        else if (j.status === "failed") setError(j.error || "Processing failed.");
        else setTimeout(tick, 2500);
      } catch (e) {
        if (!stop) setError(e instanceof Error ? e.message : "Lost connection to the server.");
      }
    };
    tick();
    return () => { stop = true; };
  }, [phase, job?.id]);

  return (
    <section id="workspace" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-32 pb-20">
      <button onClick={onReset} className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> New source
      </button>
      <AnimatePresence mode="wait">
        {phase === "config" && (
          <motion.div key="config" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <SourcePanel source={source} />
            <div className="surface-card rounded-3xl p-6">
              <h2 className="text-2xl font-bold">Configure your clips</h2>
              <p className="mt-2 text-sm text-muted-foreground">Maximum source length: 20 minutes. Captions require clear spoken audio.</p>
              <div className="mt-6 space-y-6">
                {groups.map((g) => (
                  <fieldset key={g.key}>
                    <legend className="mb-2.5 text-xs font-medium uppercase tracking-widest text-muted-foreground">{g.title}</legend>
                    <div className="flex flex-wrap gap-2">
                      {g.options.map((o) => {
                        const sel = config[g.key] === o.value;
                        return (
                          <button key={String(o.value)} type="button" aria-pressed={sel}
                            onClick={() => setConfig({ ...config, [g.key]: o.value })}
                            className={`relative rounded-xl border px-4 py-2.5 text-sm transition-all ${sel ? "border-primary bg-primary/10 text-foreground shadow-glow" : "border-border bg-surface text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}>
                            {o.label}{o.hint && <span className="ml-1.5 text-xs text-muted-foreground">{o.hint}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
              <label className="mt-8 flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface p-4 text-sm">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[var(--primary)]" />
                <span className="text-muted-foreground">I own this content or have permission to process it.</span>
              </label>
              {!configured && (
                <div role="status" className="mt-4 flex gap-3 rounded-xl border border-highlight/30 bg-highlight/5 p-4 text-sm">
                  <Server className="mt-0.5 size-4 shrink-0 text-highlight" />
                  <span className="text-muted-foreground"><b className="text-foreground">Processing isn't connected yet.</b> The clipping server hasn't been configured, so clips can't be generated right now.</span>
                </div>
              )}
              {error && <p role="alert" className="mt-4 flex items-center gap-2 text-sm text-destructive"><AlertTriangle className="size-4" />{error}</p>}
              {uploading && (
                <div role="status" aria-live="polite" className="mt-5 rounded-xl border border-primary/30 bg-primary/5 p-4">
                  <div className="flex items-center justify-between gap-3 text-sm font-medium">
                    <span>{uploadProgress === 100 ? "Upload complete. Waiting for server..." : "Uploading your video..."}</span>
                    <span>{uploadProgress === null ? "Please wait" : `${uploadProgress}%`}</span>
                  </div>
                  <div role="progressbar" aria-label="Video upload" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploadProgress ?? undefined}
                    className="mt-3 h-2 overflow-hidden rounded-full bg-elevated">
                    <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${uploadProgress ?? 0}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Please keep this page open. Larger files take longer. You only need to click once.</p>
                </div>
              )}
              <button onClick={start} disabled={!consent || !configured || uploading}
                className="bg-brand mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl font-semibold text-primary-foreground transition-all hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-40">
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                {uploading ? "Uploading, please wait..." : "Generate AI Clips"}
              </button>
            </div>
          </motion.div>
        )}
        {phase === "processing" && <Processing key="proc" job={job} error={error} onRetry={() => { setPhase("config"); setError(null); setJob(null); }} />}
        {phase === "done" && job && <Results key="done" job={job} />}
      </AnimatePresence>
    </section>
  );
}

function SourcePanel({ source }: { source: Source }) {
  if (source.kind === "file") {
    return (
      <div className="surface-card rounded-3xl p-6">
        <div className="flex aspect-video items-center justify-center rounded-2xl bg-surface"><FileVideo className="size-12 text-primary" /></div>
        <h3 className="mt-4 truncate text-lg font-semibold">{source.file.name}</h3>
        <p className="text-sm text-muted-foreground">{(source.file.size / 1024 ** 2).toFixed(1)} MB · Local upload</p>
      </div>
    );
  }
  const m = source.meta;
  return (
    <div className="surface-card rounded-3xl p-6">
      <div className="aspect-video overflow-hidden rounded-2xl bg-surface">
        <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${m.id}`} title={m.title} loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
      </div>
      <h3 className="mt-4 line-clamp-2 text-lg font-semibold">{m.title}</h3>
      <p className="text-sm text-muted-foreground">{m.channel}</p>
      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs text-success"><Check className="size-3" /> Source available</span>
    </div>
  );
}

function Processing({ job, error, onRetry }: { job: Job | null; error: string | null; onRetry: () => void }) {
  const idx = Math.max(0, STAGES.findIndex(([k]) => k === job?.stage));
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="surface-card mx-auto max-w-2xl rounded-3xl p-8">
      <h2 className="text-2xl font-bold">Forging your clips</h2>
      <p className="mt-1 text-sm text-muted-foreground">{job?.message ?? "This can take a few minutes for longer videos."}</p>
      <div className="relative mt-8 h-14 overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex h-full gap-1 p-2">{Array.from({ length: 24 }).map((_, i) => <div key={i} className="flex-1 rounded bg-elevated" />)}</div>
        {!error && <div className="anim-scan absolute inset-y-0 left-0 w-[10%]"><div className="mx-auto h-full w-0.5 bg-highlight shadow-[0_0_20px_4px_var(--highlight)]" /></div>}
      </div>
      <ol className="mt-8 space-y-3" aria-live="polite">
        {STAGES.map(([k, label], i) => {
          const state = job?.stage ? (i < idx ? "done" : i === idx ? "active" : "todo") : i === 0 ? "active" : "todo";
          return (
            <li key={k} className={`flex items-center gap-3 text-sm transition-colors ${state === "todo" ? "text-muted-foreground/50" : "text-foreground"}`}>
              <span className={`flex size-6 items-center justify-center rounded-full border ${state === "done" ? "border-success bg-success/15" : state === "active" ? "border-primary" : "border-border"}`}>
                {state === "done" ? <Check className="size-3.5 text-success" /> : state === "active" ? (error ? <AlertTriangle className="size-3.5 text-destructive" /> : <Loader2 className="size-3.5 animate-spin text-primary" />) : null}
              </span>
              {label}
            </li>
          );
        })}
      </ol>
      {error && <div className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
        <p role="alert">{error}</p>
        <p className="mt-2 text-xs">If speech recognition fails, return to settings and select Captions: None while we investigate.</p>
        <button type="button" onClick={onRetry} className="mt-3 rounded-lg border border-destructive/40 px-3 py-2 text-sm font-semibold">Back to settings</button>
      </div>}
    </motion.div>
  );
}

/** Results are exported so this tab can restore existing clips after a reload/back navigation. */
export function Results({ job }: { job: Job }) {
  const clips = job.clips ?? [];
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function save(url: string | null | undefined, filename: string, key: string) {
    if (downloading) return;
    if (!url) {
      setDownloadError("The download is not available yet. Please try again shortly.");
      return;
    }
    setDownloading(key);
    setDownloadError(null);
    try {
      await downloadFile(url, filename);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : "Download failed. Please try again.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Your clips are ready</h2>
          <p className="text-muted-foreground">{clips.length} clips generated</p>
        </div>
        <button type="button"
          disabled={!job.zip_url || downloading !== null}
          onClick={() => void save(job.zip_url, `ClipForge_AI_${job.id.slice(0, 8)}_all_clips.zip`, "all")}
          className="bg-brand inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40">
          {downloading === "all" ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          {downloading === "all" ? "Preparing download..." : "Download All (.ZIP)"}
        </button>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">Downloads stay on this page. If you refresh this tab, ClipForge will try to restore your clips while the server still has them.</p>
      {downloadError && (
        <div role="alert" className="mb-5 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          {downloadError}
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {clips.map((c, i) => <ClipCard key={c.id} clip={c} i={i}
          busy={downloading !== null}
          saving={downloading === c.id}
          onDownload={() => void save(c.download_url, `ClipForge_AI_clip_${c.id}.mp4`, c.id)} />)}
      </div>
    </motion.div>
  );
}

function ClipCard({ clip, i, busy, saving, onDownload }: {
  clip: Clip;
  i: number;
  busy: boolean;
  saving: boolean;
  onDownload: () => void;
}) {
  const [play, setPlay] = useState(false);
  const [showT, setShowT] = useState(false);
  return (
    <motion.article initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
      className="surface-card group overflow-hidden rounded-3xl transition-all hover:-translate-y-1 hover:border-primary/40">
      <div className="relative aspect-video bg-surface">
        {play ? <video src={clip.video_url} controls autoPlay className="size-full object-contain" /> : (
          <button type="button" onClick={() => setPlay(true)} className="flex size-full items-center justify-center" aria-label={`Preview ${clip.title}`}>
            <video src={`${clip.video_url}#t=0.5`} preload="metadata" muted className="absolute inset-0 size-full object-cover opacity-60" />
            <span className="relative flex size-12 items-center justify-center rounded-full bg-foreground/90 text-background"><Play className="size-5 fill-current" /></span>
          </button>
        )}
      </div>
      <div className="p-5">
        <h3 className="font-semibold">{clip.title}</h3>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          {formatDuration(clip.start)} – {formatDuration(clip.end)} · {formatDuration(clip.duration)}
          {clip.output_resolution ? ` · ${clip.output_resolution}` : ""}
        </p>
        <p className="mt-3 text-sm text-muted-foreground"><span className="text-foreground">Opening hook:</span> {clip.hook}</p>
        <div className="mt-4" title="Speech-based editorial hook-quality rubric. This is not an observed retention rate, view estimate, or engagement percentage.">
          <div className="flex items-center justify-between text-xs"><span className="inline-flex items-center gap-1 text-muted-foreground">Hook quality (estimated) <Info className="size-3" /></span><span className="font-semibold">{clip.score > 0 ? `${clip.score}/100` : "Not rated"}</span></div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-elevated"><div className="bg-brand h-full" style={{ width: `${clip.score > 0 ? clip.score : 0}%` }} /></div>
          <p className="mt-2 text-xs text-muted-foreground">Editorial score, not a measured viewer-retention percentage.</p>
          {clip.score_factors?.length ? <p className="mt-1 text-xs text-muted-foreground">Signals: {clip.score_factors.slice(0, 3).join(" · ")}</p> : null}
        </div>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onDownload} disabled={busy}
            className="bg-brand inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold text-primary-foreground opacity-90 transition group-hover:opacity-100 group-hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-40">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            {saving ? "Downloading..." : "Download MP4"}
          </button>
          {clip.transcript && <button type="button" onClick={() => setShowT(!showT)} className="rounded-xl border border-border px-3 text-sm" aria-expanded={showT}><FileText className="size-4" /><span className="sr-only">View Transcript</span></button>}
        </div>
        {showT && <p className="mt-3 max-h-40 overflow-auto rounded-xl bg-surface p-3 text-xs text-muted-foreground">{clip.transcript}</p>}
      </div>
    </motion.article>
  );
}
