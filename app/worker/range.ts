/** Applies a single-part Range header to a complete response. Anything it cannot parse gets the full body. */
export async function serveRange(full: Response, range?: string, ifRange?: string): Promise<Response> {
  if (full.status !== 200) return full;
  const headers = new Headers(full.headers);
  headers.set("Accept-Ranges", "bytes");

  const match = /^bytes=(\d*)-(\d*)$/.exec(range?.trim() ?? "");
  const stale = ifRange !== undefined && ifRange !== full.headers.get("ETag");
  if (!match || (!match[1] && !match[2]) || stale) {
    return new Response(full.body, { status: 200, headers });
  }

  const body = await full.arrayBuffer();
  const size = body.byteLength;
  // "-500" asks for the last 500 bytes
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;

  if (start >= size || start > end) {
    headers.set("Content-Range", `bytes */${size}`);
    headers.delete("Content-Length");
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(body.slice(start, end + 1), { status: 206, headers });
}
