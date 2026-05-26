/**
 * Convert any YouTube URL form (watch?v=, youtu.be/, /embed/, /live/) into
 * the canonical `/embed/{id}` URL we use in iframes.
 *
 * Returns null when the input doesn't look like a YouTube URL.
 */
export function youtubeEmbedUrl(input: string | null | undefined): string | null {
  if (!input) return null;
  try {
    const u = new URL(input.trim());
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.replace(/^\//, "");
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (u.pathname === "/watch") {
        const id = u.searchParams.get("v");
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
      }
      if (u.pathname.startsWith("/embed/") || u.pathname.startsWith("/live/")) {
        const id = u.pathname.split("/").pop();
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}
