export async function convertWithCuelinks(url: string): Promise<string | null> {
  const key = process.env.CUELINKS_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://developers.cuelinks.com/pub_api/v3/links/convert", {
      method: "POST",
      headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ url, shorten: false }),
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const link = json?.tracking_url ?? json?.data?.tracking_url ?? json?.affiliate_url ?? json?.data?.affiliate_url;
    if (typeof link === "string" && link.startsWith("https://")) return link;
    throw new Error(`no link in response: ${Object.keys(json ?? {})}`);
  } catch (err) {
    console.warn("Cuelinks conversion failed:", (err as Error).message);
    return null;
  }
}
