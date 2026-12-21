// Shows, hides, and orders the card's works. Save writes card-wall.picks.json.
import { GROUPS } from "./card-wall.data.js";
import { build } from "./card-wall.arrange.js";

const DRAFT = "card-wall-draft";
const main = document.querySelector("main");
const status = document.querySelector("#status");

let saved = await fetch("card-wall.picks.json", { cache: "no-store" })
  .then(r => (r.ok ? r.json() : {})).catch(() => ({}));
// A draft made against older saved picks is dropped, so it cannot undo them.
let savedKey = JSON.stringify(saved);
const stored = localStorage.getItem(DRAFT + "-base") === savedKey ? localStorage.getItem(DRAFT) : null;
if (!stored) localStorage.removeItem(DRAFT);
let groups = build(GROUPS, stored ? JSON.parse(stored) : saved);

const original = new Map(GROUPS.flatMap(g => g.works.map(w => [w.id, g.id])));
function asText() {
  const works = groups.flatMap(g => g.works);
  const sections = {}, added = [];
  for (const group of groups) {
    for (const { on, ...work } of group.works) {
      if (!original.has(work.id)) added.push({ ...work, section: group.id });
      else if (original.get(work.id) !== group.id) sections[work.id] = group.id;
    }
  }
  return JSON.stringify({ order: works.map(w => w.id), off: works.filter(w => !w.on).map(w => w.id), sections, added }) + "\n";
}

const dialog = document.querySelector("#add");
const form = dialog.querySelector("form");
let destination;
function addTo(group) {
  destination = group;
  form.reset();
  form.querySelector("h2").textContent = "Add to " + group.name;
  form.querySelector("p").textContent = "";
  dialog.showModal();
}
document.querySelector("#cancel").onclick = () => dialog.close();
form.onsubmit = async event => {
  event.preventDefault();
  const data = new FormData(form);
  const url = value => {
    const u = new URL(value, location.href);
    if (!["https:", "http:"].includes(u.protocol)) throw Error("Use a web address or a relative path.");
    return u.origin === location.origin ? u.pathname + u.search + u.hash : u.href;
  };
  const submit = form.querySelector("[type=submit]");
  const group = destination;
  try {
    submit.disabled = true;
    const t = data.get("title").trim(), src = data.get("media").trim();
    if (!t || !src) throw Error("Enter a title and media path.");
    const file = url(src);
    const href = data.get("link").trim() ? url(data.get("link").trim()) : null;
    const video = /\.(webm|mp4|mov|m4v)$/i.test(new URL(file, location.href).pathname);
    const node = el(video ? "video" : "img", { preload: "metadata" });
    form.querySelector("p").textContent = "Checking media…";
    await new Promise((resolve, reject) => {
      node[video ? "onloadedmetadata" : "onload"] = resolve;
      node.onerror = () => reject(Error("Could not load the media. Check the direct URL or path."));
      node.src = file;
    });
    if (!dialog.open || destination !== group) return;
    group.works.push({ id: crypto.randomUUID(), t, k: data.get("credit").trim(), file, href, video,
      w: node.videoWidth || node.naturalWidth, h: node.videoHeight || node.naturalHeight, on: true });
    dialog.close();
    changed("Added " + t + ". Not saved yet.");
  } catch (error) { form.querySelector("p").textContent = error.message; }
  finally { submit.disabled = false; }
};

function changed(message) {
  localStorage.setItem(DRAFT, asText());
  localStorage.setItem(DRAFT + "-base", savedKey);
  status.textContent = message;
  render();
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function button(label, name, run, props = {}) {
  const node = el("button", { type: "button", textContent: label, ...props });
  node.setAttribute("aria-label", name);
  node.addEventListener("click", run);
  return node;
}

function card(group, work, i) {
  const pick = button("", `Show ${work.t}`, () => {
    work.on = !work.on;
    changed(`${work.t}: ${work.on ? "shown" : "hidden"}. Not saved yet.`);
  }, { className: "pick" });
  pick.setAttribute("aria-pressed", work.on);
  pick.append(work.video && !work.poster ? el("video", { src: work.file, muted: true, preload: "metadata" }) : el("img", { src: work.poster || work.file, alt: "", loading: "lazy" }),
    el("b", { textContent: work.on ? "Shown" : "Hidden" }));
  const move = step => () => {
    const list = group.works;
    [list[i], list[i + step]] = [list[i + step], list[i]];
    changed(`Moved ${work.t}. Not saved yet.`);
  };
  const select = el("select", {}, ...groups.map(g => el("option", { value: g.id, textContent: g.name, selected: g === group })));
  select.setAttribute("aria-label", "Section for " + work.t);
  select.onchange = () => {
    group.works.splice(i, 1);
    const target = groups.find(g => g.id === select.value);
    target.works.push(work);
    changed("Moved " + work.t + " to " + target.name + ". Not saved yet.");
  };
  return el("figure", {}, pick, el("figcaption", { textContent: work.t }), select,
    el("div", { className: "row" },
      button("◀", `Move ${work.t} earlier`, move(-1), { disabled: i === 0 }),
      button("▶", `Move ${work.t} later`, move(1), { disabled: i === group.works.length - 1 })));
}

function render() {
  // Rebuilding would lose keyboard focus, so put it back on the same control.
  const focus = document.activeElement?.getAttribute("aria-label");
  main.replaceChildren(...groups.map(group => {
    const all = on => () => {
      for (const work of group.works) work.on = on;
      changed(`${group.name}: ${on ? "all shown" : "all hidden"}. Not saved yet.`);
    };
    const shown = group.works.filter(w => w.on).length;
    return el("section", { id: group.id },
      el("div", { className: "head" },
        el("h2", { textContent: group.heading }),
        el("span", { textContent: `${shown} of ${group.works.length} shown` }),
        el("div", { className: "row" },
          button("+ Add", "Add to " + group.name, () => addTo(group)),
          button("All", `Show all of ${group.name}`, all(true)),
          button("None", `Hide all of ${group.name}`, all(false)))),
      el("div", { className: "grid" }, ...group.works.map((work, i) => card(group, work, i))));
  }));
  if (focus) main.querySelector(`[aria-label="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
}

// The chosen file is remembered, so later saves need no file dialog.
function handleStore(mode, run) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("card-picker", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("files");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const request = run(open.result.transaction("files", mode).objectStore("files"));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    };
  });
}

async function save() {
  const text = asText();
  if (!window.showSaveFilePicker) {
    const link = el("a", { href: URL.createObjectURL(new Blob([text], { type: "application/json" })), download: "card-wall.picks.json" });
    link.click();
    URL.revokeObjectURL(link.href);
    status.textContent = "Downloaded card-wall.picks.json. Move it into the xyhtamura.github.io/card folder.";
    return;
  }
  let handle = await handleStore("readonly", s => s.get("card-directory-picks")).catch(() => null);
  if (handle && (await handle.requestPermission({ mode: "readwrite" })) !== "granted") handle = null;
  if (!handle) {
    status.textContent = "Choose card-wall.picks.json in the xyhtamura.github.io/card folder.";
    handle = await window.showSaveFilePicker({ suggestedName: "card-wall.picks.json", types: [{ accept: { "application/json": [".json"] } }] });
    await handleStore("readwrite", s => s.put(handle, "card-directory-picks"));
  }
  const file = await handle.createWritable();
  await file.write(text);
  await file.close();
  saved = JSON.parse(text);
  savedKey = JSON.stringify(saved);
  localStorage.setItem(DRAFT + "-base", savedKey);
  status.textContent = `Saved ${handle.name} on this computer. The live card changes once it is published.`;
}

document.querySelector("#save").addEventListener("click", () => {
  save().catch(error => {
    status.textContent = error.name === "AbortError" ? "Not saved." : `Not saved: ${error.message}. Use Copy picks instead.`;
  });
});
document.querySelector("#copy").addEventListener("click", () => {
  navigator.clipboard.writeText(asText()).then(
    () => { status.textContent = "Copied the card settings."; },
    () => { status.textContent = "Could not copy. Use Save instead."; });
});
document.querySelector("#revert").addEventListener("click", () => {
  localStorage.removeItem(DRAFT);
  groups = build(GROUPS, saved);
  render();
  status.textContent = "Back to the last saved picks.";
});

render();
