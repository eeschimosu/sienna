import { describe, expect, it } from "vitest";
import demo from "../public/samples/demo.mp4?inline";
import api from "../worker/index";

const bytes = Uint8Array.from(atob(demo.slice(demo.indexOf(",") + 1)), (c) => c.charCodeAt(0));

/** Top-level MP4 boxes in file order */
function boxes(data: Uint8Array): string[] {
  const view = new DataView(data.buffer);
  const names: string[] = [];
  for (let at = 0; at + 8 <= data.length; ) {
    names.push(String.fromCharCode(...data.slice(at + 4, at + 8)));
    const size = view.getUint32(at);
    if (size < 8) break;
    at += size;
  }
  return names;
}

describe("Playground film", () => {
  it("starts before it has fully loaded, has sound, and stays under 5 MB", () => {
    const order = boxes(bytes);
    expect(order.indexOf("moov")).toBeGreaterThan(-1);
    expect(order.indexOf("moov")).toBeLessThan(order.indexOf("mdat"));
    const head = new TextDecoder("latin1").decode(bytes.slice(0, 100_000));
    expect(head).toContain("avc1");
    expect(head).toContain("mp4a");
    expect(bytes.length).toBeLessThanOrEqual(5_000_000);
  });
});

describe("GET /samples/:file", () => {
  const ASSETS = {
    fetch: async (req: Request) => {
      expect(req.headers.get("Range")).toBeNull();
      return req.url.endsWith("/demo.mp4")
        ? new Response("0123456789", { headers: { "Content-Type": "video/mp4", ETag: '"v1"' } })
        : new Response("<!doctype html>", { headers: { "Content-Type": "text/html" } });
    },
  };
  const get = (headers: Record<string, string> = {}, file = "demo.mp4") =>
    api.request(`https://sienna.iglustar.io/samples/${file}`, { headers }, { ASSETS } as never);

  it("answers byte ranges with 206, which Safari needs to play video", async () => {
    const cases: Array<[string, string, string]> = [
      ["bytes=0-1", "01", "bytes 0-1/10"],
      ["bytes=4-", "456789", "bytes 4-9/10"],
      ["bytes=-3", "789", "bytes 7-9/10"],
      ["bytes=8-99", "89", "bytes 8-9/10"],
    ];
    for (const [range, body, contentRange] of cases) {
      const res = await get({ Range: range });
      expect(res.status).toBe(206);
      expect(res.headers.get("Content-Range")).toBe(contentRange);
      expect(res.headers.get("Content-Length")).toBe(String(body.length));
      expect(res.headers.get("Content-Type")).toBe("video/mp4");
      expect(await res.text()).toBe(body);
    }
  });

  it("sends the whole file without a usable range, and 416 past the end", async () => {
    for (const headers of [{}, { Range: "bytes=0-1,4-5" }, { Range: "bytes=0-1", "If-Range": '"old"' }]) {
      const res = await get(headers as Record<string, string>);
      expect(res.status).toBe(200);
      expect(res.headers.get("Accept-Ranges")).toBe("bytes");
      expect(await res.text()).toBe("0123456789");
    }
    const past = await get({ Range: "bytes=10-" });
    expect(past.status).toBe(416);
    expect(past.headers.get("Content-Range")).toBe("bytes */10");
  });

  it("returns 404 for a missing file instead of the app's HTML", async () => {
    expect((await get({}, "nope.mp4")).status).toBe(404);
  });
});
