export function isExampleSource(url: string | null) {
  if (!url) return false;
  try { const host = new URL(url).hostname; return host === "invalid" || host.endsWith(".invalid"); }
  catch { return false; }
}
