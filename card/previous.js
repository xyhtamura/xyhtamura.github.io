import { GROUPS } from "./previous.data.js";
import { arrange } from "./card-wall.arrange.js";

// The picks come from card-picker.html. ?draft shows its unsaved draft.
const draft = new URLSearchParams(location.search).has("draft");
const picks = draft
  ? JSON.parse(localStorage.getItem("card-wall-draft") || "{}")
  : await fetch("previous.picks.json").then(r => (r.ok ? r.json() : {})).catch(() => ({}));
const groups = GROUPS
  .map(g => ({ ...g, works: arrange(g.works, picks).filter(w => w.on) }))
  .filter(g => g.works.length);

const bar = document.querySelector("#bar");
const viewer = document.querySelector("#viewer");
const frame = viewer.querySelector(".frame");
const open = viewer.querySelector("a");

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function media(work, eager) {
  if (!work.video) return el("img", { src: work.file, alt: "", loading: eager ? "eager" : "lazy", width: work.w, height: work.h });
  const video = el("video", { src: work.file, poster: work.poster, muted: true, loop: true, playsInline: true, preload: "none" });
  video.setAttribute("muted", "");
  return video;
}

// Only loops on screen run.
const onScreen = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) target.play().catch(() => {});
    else target.pause();
  }
});

function show(work) {
  const node = media(work, true);
  if (work.video) node.autoplay = true;
  frame.replaceChildren(node);
  viewer.querySelector("h2").textContent = work.t;
  viewer.querySelector("p").textContent = work.k;
  open.hidden = !work.href;
  if (work.href) open.href = work.href;
  viewer.showModal();
}

let count = 0;
for (const group of groups) {
  const tiles = el("div", { className: "tiles" });
  for (const work of group.works) {
    const node = media(work, ++count <= 16);
    if (work.video) onScreen.observe(node);
    const tile = el("button", { type: "button", className: "tile" }, node);
    tile.setAttribute("aria-label", `${work.t}, ${work.k}`);
    tile.style.setProperty("--r", (work.w / work.h).toFixed(3));
    tile.addEventListener("click", () => show(work));
    tiles.append(tile);
  }
  document.querySelector("#groups").append(el("section", { id: group.id, className: "group" },
    el("h2", { textContent: group.name }), tiles));
}

const links = [...groups, { id: "contact", name: "Contact" }]
  .map(({ id, name }) => el("a", { href: "#" + id, textContent: name }));
bar.append(...links);

// Mark the section under the bar.
let queued = 0;
function mark() {
  queued = 0;
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  let current = null;
  for (const link of links) {
    if (document.querySelector(link.hash).getBoundingClientRect().top < innerHeight * 0.35) current = link;
  }
  if (atEnd) current = links.at(-1);
  for (const link of links) link.setAttribute("aria-current", link === current);
  // On a phone the buttons scroll sideways; keep the current one in view.
  if (current && bar.scrollWidth > bar.clientWidth) {
    bar.scrollTo({ left: current.offsetLeft - (bar.clientWidth - current.offsetWidth) / 2 });
  }
}
addEventListener("scroll", () => { queued ||= requestAnimationFrame(mark); }, { passive: true });
mark();

viewer.querySelector("button").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener("close", () => frame.replaceChildren());

