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
  captions_burned_in?: boolean; output_resolution?: string;
};
export type Job = {
  id: string; status: "queued" | "running" | "done" | "failed";
  stage?: Stage; message?: string; clips?: Clip[]; zip_url?: string | null; error?: string;
};

export const backendConfigured = () => Boolean(API_URL);

export async function createJob(source: { url?: string; file?: File }, config: ClipConfig, onUploadProgress?: (percent: number) => void): Promise<string> {
  let res: Response;
  if (source.file) {
    const fd = new FormData();
    fd.append("file", source.file);
    fd.append("config", JSON.stringify(config));
    // XMLHttpRequest exposes real upload-byte progress (fetch does not).
    if (onUploadProgress) {
      return new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_URL.replace(/\/$/, "")}/jobs/upload`);
        xhr.timeout = 10 * 60 * 1000;
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && event.total > 0) {
            onUploadProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
          }
        };
        xhr.onload = () => {
          let data: { job_id?: string; detail?: string } | null = null;
          try { data = JSON.parse(xhr.responseText); } catch { /* Non-JSON error */ }
          if (xhr.status >= 200 && xhr.status < 300 && data?.job_id) {
            onUploadProgress(100);
            resolve(data.job_id);
          } else {
            reject(new Error(typeof data?.detail === "string" ? data.detail : `Upload failed (${xhr.status})`));
          }
        };
        xhr.onerror = () => reject(new Error("Network error while uploading video."));
        xhr.ontimeout = () => reject(new Error("Upload timed out. Please try again."));
        xhr.send(fd);
      });
    }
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


/** Download a backend file without navigating the current ClipForge page.
 *  Errors remain on the results page so users can retry without losing clips.
 */
export async function downloadFile(url: string, filename: string): Promise<void> {
  if (!url || !/^https?:\/\//i.test(url)) {
    throw new Error("The download link is not available yet. Please try again.");
  }
  const response = await fetch(url, { method: "GET", mode: "cors" });
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "This file is no longer on the server. Clips are temporary; please generate them again."
        : `Download failed (server returned ${response.status}). Please try again.`,
    );
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    throw new Error("The server returned an unexpected response instead of your file.");
  }
  const blob = await response.blob();
  if (blob.size === 0) throw new Error("The server returned an empty file.");
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    // Give the browser time to hand the data to its download manager.
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(objectUrl);
    }, 60_000);
  }
}

export const LAST_JOB_KEY = "clipforge.lastJobId.v5";
export function rememberJobId(id: string): void {
  try { window.sessionStorage.setItem(LAST_JOB_KEY, id); } catch { /* Storage may be disabled */ }
}
export function forgetJobId(): void {
  try { window.sessionStorage.removeItem(LAST_JOB_KEY); } catch { /* Storage may be disabled */ }
}
export function readRememberedJobId(): string | null {
  try {
    const id = window.sessionStorage.getItem(LAST_JOB_KEY);
    return id && /^[a-f0-9]{32}$/.test(id) ? id : null;
  } catch { return null; }
}
