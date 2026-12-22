const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

const ALLOWED_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

export interface ParsedYoutube {
  videoId: string;
  watchUrl: string;
  embedUrl: string;
}

function hostnameOf(url: URL): string {
  return url.hostname.toLowerCase();
}

export function parseYoutubeUrl(input: string | null | undefined): ParsedYoutube | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID.test(trimmed)) {
    return toParsed(trimmed);
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return null;
  }

  const host = hostnameOf(url);
  if (!ALLOWED_HOSTS.has(host)) {
    return null;
  }

  let videoId: string | null = null;

  if (host === "youtu.be" || host === "www.youtu.be") {
    videoId = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "watch") {
      videoId = url.searchParams.get("v");
    } else if (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live" || parts[0] === "v") {
      videoId = parts[1] ?? null;
    } else if (url.searchParams.get("v")) {
      videoId = url.searchParams.get("v");
    }
  }

  if (!videoId) return null;
  videoId = videoId.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 11);
  if (!YOUTUBE_ID.test(videoId)) return null;
  return toParsed(videoId);
}

export function sanitizeYoutubeUrl(input: string | null | undefined): string | null {
  const parsed = parseYoutubeUrl(input);
  return parsed ? parsed.watchUrl : null;
}

export function youtubeEmbedUrl(input: string | null | undefined): string | null {
  const parsed = parseYoutubeUrl(input);
  return parsed ? parsed.embedUrl : null;
}

function toParsed(videoId: string): ParsedYoutube {
  return {
    videoId,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
  };
}

export const PRIME_AMIGOS_CHANNEL_URL = "https://www.youtube.com/@PrimeAmigos";
