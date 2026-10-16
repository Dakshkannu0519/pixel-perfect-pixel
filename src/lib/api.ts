import { API_URL } from "./config";

export type ClipConfig = {
  duration: 15 | 30 | 45 | 60;
  count: 3 | 4 | 5;
  aspect: "9:16" | "16:9" | "1:1";
  captions: "none" | "minimal" | "bold" | "dynamic";
  language: "auto" | "en" | "hi" | "hinglish";
  contentType: "auto" | "funny" | "emotional" | "educational" | "surprising" | "podcast";
};

export const STAGES = [
  ["preparing", "Preparing source"],
  ["extracting_audio", "Extracting audio"],
  ["transcribing", "Transcribing speech"],
  ["identifying", "Identifying highlights"],
  ["selecting", "Selecting timestamps"],
  ["rendering", "Rendering clips"],
  ["packaging", "Preparing downloads"],
] as const;
export type Stage = (typeof STAGES)[number][0];

export type Clip = {
  id: string; title: string; duration: number; start: number; end: number;
  hook: string; score: number; video_url: string; download_url: string; transcript?: string;
  score_method?: string; score_factors?: string[]; score_confidence?: "low" | "medium" | "unrated";
  captions_burned_in?: boolean;
};
export type Job = {
  id: string; status: "queued" | "running" | "done" | "failed";
  stage?: Stage; message?: string; clips?: Clip[]; zip_url?: string | null; error?: string;
};

export const backendConfigured = () => Boolean(API_URL);

export async function createJob(source: { url?: string; file?: File }, config: ClipConfig): Promise<string> {
  let res: Response;
  if (source.file) {
    const fd = new FormData();
    fd.append("file", source.file);
    fd.append("config", JSON.stringify(config));
    res = await fetch(`${API_URL}/jobs/upload`, { method: "POST", body: fd });
  } else {
    res = await fetch(`${API_URL}/jobs`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source_url: source.url, config }),
    });
  }
  if (!res.ok) {
    let message = `Server error ${res.status}`;
    try {
      const data = (await res.json()) as { detail?: string | { msg?: string }[] };
      if (typeof data.detail === "string") message = data.detail;
    } catch { /* Keep the HTTP status message if the server returned no JSON. */ }
    throw new Error(message);
  }
  return ((await res.json()) as { job_id: string }).job_id;
}

export async function getJob(id: string): Promise<Job> {
  const res = await fetch(`${API_URL}/jobs/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error(`Couldn't read job status (${res.status})`);
  return res.json();
}
