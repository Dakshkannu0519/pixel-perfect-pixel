import { createServerFn } from "@tanstack/react-start";
import { parseYouTubeId } from "./youtube";

export type VideoMeta = { id: string; title: string; channel: string; thumbnail: string };

/** Public metadata via YouTube's official oEmbed endpoint (no key, no scraping). */
export const getVideoMeta = createServerFn({ method: "POST" })
  .inputValidator((d: { url: string }) => {
    if (typeof d?.url !== "string" || d.url.length > 500) throw new Error("Invalid URL");
    return d;
  })
  .handler(async ({ data }): Promise<{ ok: true; meta: VideoMeta } | { ok: false; error: string }> => {
    const id = parseYouTubeId(data.url);
    if (!id) return { ok: false, error: "That doesn't look like a YouTube video link." };
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`,
    );
    if (!res.ok) return { ok: false, error: "This video is private, removed, or can't be embedded." };
    const j = (await res.json()) as { title: string; author_name: string };
    return {
      ok: true,
      meta: { id, title: j.title, channel: j.author_name, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` },
    };
  });
