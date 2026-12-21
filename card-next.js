import { GROUPS, CONTACT } from "./card-next.data.js";

const stage = document.querySelector("#stage");
const groupsEl = document.querySelector("#groups");
const viewer = document.querySelector("#viewer");
const attract = document.querySelector("#attract");
const IDLE_MS = 90_000;
const isVideo = src => /\.(webm|mp4)$/.test(src);
const song = name => `https://xyhtamura.github.io/mit/media/music/${name}.mp3`;
const cover = name => `https://xyhtamura.github.io/mit/media/music/covers/${name}.jpg`;
const title = name => name.replace(/-/g, " ");

// Screens in order: opening, every work, contact.
const screens = [
  { kind: "home", group: "home" },
  ...GROUPS.flatMap(g => g.works.map(w => ({ kind: w.songs ? "songs" : "work", group: g.id, ...w }))),
  { kind: "contact", group: "contact" },
];
const firstOf = id => screens.findIndex(s => s.group === id);
let current = 0;
let turn = 0;
const player = new Audio();
player.addEventListener("ended", () => markPlaying(null));

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// ---------- media tiles ----------
function loadMedia(src) {
  return new Promise(resolve => {
    if (isVideo(src)) {
      const video = el("video", { muted: true, loop: true, autoplay: true, playsInline: true, src });
      video.onloadedmetadata = () => resolve({ node: video, ratio: video.videoWidth / video.videoHeight, src });
      video.onerror = () => resolve(null);
    } else {
      const img = el("img", { src, alt: "" });
      img.decode().then(() => resolve({ node: img, ratio: img.naturalWidth / img.naturalHeight, src }), () => resolve(null));
    }
  });
}

// Try every way of breaking the pictures into rows and keep the one that covers
// most of the box. Pictures keep their own shape, so nothing is cropped.
function arrange(cluster, tiles, evenness = cluster.evenness) {
  const gap = 10;
  const W = cluster.clientWidth, H = cluster.clientHeight;
  const n = tiles.length;
  if (!W || !H || !n) return;
  let best = null;
  for (let mask = 0; mask < 1 << (n - 1); mask++) {
    const rows = [[tiles[0]]];
    for (let i = 1; i < n; i++) {
      if (mask & (1 << (i - 1))) rows.push([tiles[i]]);
      else rows.at(-1).push(tiles[i]);
    }
    const free = H - gap * (rows.length - 1);
    if (free <= 0) continue;
    const sized = rows.map(row => {
      const sum = row.reduce((a, t) => a + t.ratio, 0);
      return { row, sum, height: (W - gap * (row.length - 1)) / sum };
    });
    const total = sized.reduce((a, r) => a + r.height, 0);
    const scale = Math.min(1, free / total);
    let area = 0, smallest = Infinity;
    for (const r of sized) for (const t of r.row) {
      const side = r.height * scale;
      area += side * side * t.ratio;
      smallest = Math.min(smallest, side * side * t.ratio);
    }
    const score = area + smallest * n * evenness; // no picture shrunk to a stamp
    if (!best || score > best.score) best = { score, sized, scale, total };
  }
  let y = (H - best.total * best.scale - gap * (best.sized.length - 1)) / 2;
  for (const r of best.sized) {
    const h = r.height * best.scale;
    let x = (W - (h * r.sum + gap * (r.row.length - 1))) / 2;
    for (const t of r.row) {
      Object.assign(t.box.style, { left: x + "px", top: y + "px", width: h * t.ratio + "px", height: h + "px" });
      x += h * t.ratio + gap;
    }
    y += h + gap;
  }
}

async function cluster(items, mine, evenness = 0.35) {
  const box = el("div", { className: "cluster", evenness });
  stage.append(box);
  const loaded = await Promise.all(items.map(async item => {
    const media = await loadMedia(item.src);
    return media && { ...media, ...item };
  }));
  if (mine !== turn) return;
  const tiles = loaded.filter(Boolean);
  for (const t of tiles) {
    t.box = el("button", { type: "button", className: "tile" }, t.node);
    if (t.label) t.box.append(el("span", { textContent: t.label }));
    t.box.setAttribute("aria-label", t.label || "Open picture");
    if (t.tap) t.box.addEventListener("click", () => t.tap(t.box));
    else if (!isVideo(t.src)) t.box.addEventListener("click", () => {
      viewer.replaceChildren(el("img", { src: t.src, alt: "" }));
      viewer.showModal();
    });
    box.append(t.box);
  }
  box.tiles = tiles;
  arrange(box, tiles);
}

// ---------- screens ----------
function markPlaying(button) {
  for (const b of stage.querySelectorAll('[aria-pressed="true"]')) b.setAttribute("aria-pressed", "false");
  button?.setAttribute("aria-pressed", "true");
}

function playSong(name, button) {
  if (button.getAttribute("aria-pressed") === "true") {
    player.pause();
    markPlaying(null);
    return;
  }
  player.src = song(name);
  player.play().then(() => markPlaying(button), () => markPlaying(null));
}

function render() {
  const screen = screens[current];
  const mine = ++turn;
  player.pause();
  stage.replaceChildren();
  if (screen.kind === "home") {
    stage.append(el("header", { className: "hello" },
      el("img", { src: "xyh01.jpg", alt: "Xyh Tamura" }),
      el("div", {},
        el("h1", { textContent: "Xyh Tamura" }),
        el("p", { textContent: "Transdisciplinary artist-researcher, singer-songwriter, creative technologist" }))));
    const pick = { tools: 1, sound: 1, screen: 1, play: 0, words: 0, research: 0 };
    cluster(GROUPS.map(g => {
      const work = g.works[pick[g.id]] ?? g.works[0];
      return { src: work.media[0], label: g.name, tap: () => go(firstOf(g.id)) };
    }), mine);
  } else if (screen.kind === "contact") {
    const list = el("ul", {}, ...CONTACT.map(([text, href]) =>
      el("li", {}, el("a", { textContent: text, href, target: "_blank", rel: "noopener" }))));
    stage.append(el("h2", { textContent: "Find me" }),
      el("div", { className: "contact" },
        el("img", { src: "card/qr-site.png", alt: "QR code for xyhtamura.github.io" }),
        el("div", {}, list, el("small", { id: "offline", textContent: offlineNote }))));
  } else {
    stage.append(el("h2", { textContent: screen.title }));
    cluster(screen.kind === "songs"
      ? screen.songs.map(name => ({ src: cover(name), label: title(name), tap: b => playSong(name, b) }))
      : screen.media.map(src => ({ src })), mine, screen.kind === "songs" ? 4 : 0.35);
  }
  for (const b of groupsEl.children) b.setAttribute("aria-current", b.dataset.group === screen.group);
}

function go(index) {
  current = (index + screens.length) % screens.length;
  history.replaceState(null, "", location.pathname + "#" + current);
  render();
}

// ---------- controls ----------
for (const [id, name] of [["home", "Xyh"], ...GROUPS.map(g => [g.id, g.name]), ["contact", "Contact"]]) {
  const b = el("button", { type: "button", textContent: name });
  b.dataset.group = id;
  b.addEventListener("click", () => go(firstOf(id)));
  groupsEl.append(b);
}
for (const b of document.querySelectorAll("[data-step]")) b.addEventListener("click", () => go(current + Number(b.dataset.step)));
addEventListener("keydown", e => {
  if (e.key === "ArrowRight") go(current + 1);
  if (e.key === "ArrowLeft") go(current - 1);
});

let down = null, swiped = false;
// Without this a drag that starts on a picture becomes a picture drag.
stage.addEventListener("dragstart", e => e.preventDefault());
stage.addEventListener("pointerdown", e => { down = [e.clientX, e.clientY]; swiped = false; });
stage.addEventListener("pointerup", e => {
  if (!down) return;
  const dx = e.clientX - down[0], dy = e.clientY - down[1];
  down = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { swiped = true; go(current - Math.sign(dx)); }
});
stage.addEventListener("click", e => { if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);
viewer.addEventListener("click", () => viewer.close());

new ResizeObserver(() => {
  const box = stage.querySelector(".cluster");
  if (box?.tiles) arrange(box, box.tiles);
}).observe(stage);

// ---------- idle loop ----------
const introFile = () => innerWidth >= innerHeight ? "https://xyhtamura.github.io/mit/intro-landscape.mp4" : "https://xyhtamura.github.io/mit/intro.mp4";
let idleTimer;
function wake() {
  clearTimeout(idleTimer);
  if (!attract.hidden) { attract.pause(); attract.hidden = true; }
  idleTimer = setTimeout(() => {
    if (!player.paused || document.hidden) return wake();
    attract.src = introFile();
    attract.hidden = false;
    attract.play().catch(() => { attract.hidden = true; });
  }, IDLE_MS);
}
for (const type of ["pointerdown", "keydown"]) addEventListener(type, wake, true);
// The tap that wakes the card must not also press what lies under it.
attract.addEventListener("click", e => e.stopPropagation());
wake();

// ---------- offline copy ----------
let offlineNote = "";
function note(text) {
  offlineNote = text;
  const target = document.querySelector("#offline");
  if (target) target.textContent = text;
}

async function saveForOffline() {
  if (!("serviceWorker" in navigator) || !window.caches) return;
  await navigator.serviceWorker.register("card-next-sw.js", { scope: "./card-next" });
  const urls = new Set([
    "card/archive/card-next.html", "card-next.css", "card-next.js", "card-next.data.js",
    "xyh01.jpg", "xyhfavicon.png", "card/qr-site.png", "https://xyhtamura.github.io/mit/intro.mp4", "https://xyhtamura.github.io/mit/intro-landscape.mp4",
  ]);
  for (const s of screens) {
    s.media?.forEach(src => urls.add(src));
    s.songs?.forEach(name => { urls.add(song(name)); urls.add(cover(name)); });
  }
  const cache = await caches.open("card-next");
  let failed = 0, done = 0;
  for (const url of urls) {
    try {
      if (!(await cache.match(url))) await cache.add(url);
    } catch { failed++; }
    note(`Saving for offline: ${++done} of ${urls.size}`);
  }
  note(failed ? `Offline copy is missing ${failed} files.` : "Saved for offline.");
}

go(Math.min(screens.length - 1, Math.max(0, parseInt(location.hash.slice(1), 10) || 0)));
saveForOffline().catch(() => note("Offline copy unavailable."));
