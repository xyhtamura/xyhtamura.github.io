// Offline copy for card-next.html. The page fills the "card-next" cache itself.
// Online, the network wins so edits show at once; offline, the cache answers.
const NAME = "card-next";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

async function slice(response, range) {
  const data = await response.arrayBuffer();
  const [, from, to] = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const start = from ? Number(from) : Math.max(0, data.byteLength - Number(to));
  const end = from && to ? Math.min(Number(to), data.byteLength - 1) : data.byteLength - 1;
  return new Response(data.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": response.headers.get("Content-Type") || "application/octet-stream",
      "Content-Range": `bytes ${start}-${end}/${data.byteLength}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const media = /\.(mp4|webm|mp3|jpe?g|png|woff2)$/i.test(new URL(request.url).pathname);
  event.respondWith((async () => {
    const cache = await caches.open(NAME);
    const hit = await cache.match(request.url, { ignoreVary: true });
    // Pictures and sound come from the copy; code and styles are checked first.
    if (media && hit) {
      // Refresh a changed picture for next time.
      if (/\.(jpe?g|png)$/i.test(request.url)) {
        fetch(request.url, { cache: "no-cache" }).then(r => r.ok && cache.put(request.url, r), () => {});
      }
      const range = request.headers.get("range");
      return range ? slice(hit, range) : hit;
    }
    try {
      const fresh = await fetch(request);
      const keep = fresh.status === 200 || fresh.type === "opaque";
      if (keep && (hit || /fonts\.(googleapis|gstatic)\.com/.test(request.url) || !media)) cache.put(request.url, fresh.clone());
      return fresh;
    } catch (error) {
      if (hit) return hit;
      throw error;
    }
  })());
});
