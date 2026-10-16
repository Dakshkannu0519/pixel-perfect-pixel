import { describe, expect, it } from "vitest";
import { parseYouTubeId, formatDuration } from "./youtube";

describe("parseYouTubeId", () => {
  it("standard watch url", () => expect(parseYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3")).toBe("dQw4w9WgXcQ"));
  it("shorts url", () => expect(parseYouTubeId("youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ"));
  it("share link", () => expect(parseYouTubeId("https://youtu.be/dQw4w9WgXcQ?si=x")).toBe("dQw4w9WgXcQ"));
  it("live replay", () => expect(parseYouTubeId("https://www.youtube.com/live/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ"));
  it("rejects other sites", () => expect(parseYouTubeId("https://vimeo.com/123")).toBeNull());
  it("rejects garbage", () => expect(parseYouTubeId("hello")).toBeNull());
});

describe("formatDuration", () => {
  it("formats", () => {
    expect(formatDuration(75)).toBe("1:15");
    expect(formatDuration(3725)).toBe("1:02:05");
  });
});
