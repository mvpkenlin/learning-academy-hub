import { describe, expect, it } from "vitest";
import {
  parseYoutubeUrl,
  sanitizeYoutubeUrl,
  youtubeEmbedUrl,
} from "../src/lib/youtube";

describe("YouTube URL parsing", () => {
  it("parses watch, short, and shorts URLs", () => {
    expect(parseYoutubeUrl("https://www.youtube.com/watch?v=KfHuVpB-yhQ")?.videoId).toBe(
      "KfHuVpB-yhQ",
    );
    expect(parseYoutubeUrl("https://youtu.be/KfHuVpB-yhQ")?.videoId).toBe("KfHuVpB-yhQ");
    expect(parseYoutubeUrl("https://www.youtube.com/shorts/6hwYM9Houzo")?.videoId).toBe(
      "6hwYM9Houzo",
    );
  });

  it("builds a nocookie embed URL", () => {
    expect(youtubeEmbedUrl("https://youtu.be/KfHuVpB-yhQ")).toBe(
      "https://www.youtube-nocookie.com/embed/KfHuVpB-yhQ",
    );
  });

  it("rejects non-YouTube hosts and junk", () => {
    expect(parseYoutubeUrl("https://example.com/watch?v=KfHuVpB-yhQ")).toBeNull();
    expect(parseYoutubeUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeYoutubeUrl("not a url")).toBeNull();
  });

  it("sanitizes to a canonical watch URL", () => {
    expect(sanitizeYoutubeUrl("https://www.youtube.com/shorts/6hwYM9Houzo?feature=share")).toBe(
      "https://www.youtube.com/watch?v=6hwYM9Houzo",
    );
  });
});
