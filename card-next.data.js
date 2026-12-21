// What the card shows. One work is one screen: a title and a cluster of media.
// To drop a work, delete its block. To reorder, move it. Images, .webm and .mp4
// loops can be mixed. Paths starting /mit/ come from the MIT portfolio repo.
const C = "https://xyhtamura.github.io/mit/media/collage/";
const W = "img/works/";
const N = "card/new/";
const collage = (...names) => names.map(n => C + n + ".jpg");

export const GROUPS = [
  { id: "tools", name: "Instruments", works: [
    { title: "TaboTa", media: collage("tabota-roll", "tabota-cycla", "tabota-stanzuary", "tabota-kikik-poem", "tabota-antemelos", "tabota-kikik", "tabota-binlod") },
    { title: "The Unbounded Organ · Gliese", media: ["img/unboundedorgan1.png", "img/unboundedorgan2.png", ...collage("gliese-organ", "gliese-rays", "gliese-tool", "gliese-impulse")] },
    { title: "Anexacta · Physa", media: collage("anexacta-aliquoto", "anexacta-cella", "anexacta-moire", "anexacta-physa", "anexacta-biomemristor") },
    { title: "Cytophones", media: collage("cytophones-touch", "cytophones-windows", "cytophones-stomata", "cytophones-halocline", "cytophones-seismocyte") },
    { title: "Hindcasts · DHuenut", media: collage("hindcasts-dhuenut", "hindcasts-metachamber", "hindcasts-prolepsis", "hindcasts-remanence") },
    { title: "Sgueltch", media: [...collage("sgueltch-colorclot", "sgueltch-lesions", "sgueltch-ooid", "sgueltch-scute", "sgueltch-typebojangler"), W + "syncytium.png"] },
    { title: "Confluence", media: [N + "confluence-2.jpg", N + "confluence-1.jpg", N + "confluence-3.jpg"] },
    { title: "Xyh Fonts", media: [W + "xyh-fonts.jpg", W + "xyh-fonts-four-faces.jpg"] },
  ] },
  { id: "sound", name: "Music", works: [
    { title: "Songs", songs: ["know-me-do", "lie", "perihelion", "hyacinth", "aloe-vera", "lupad", "sunstroke", "pin", "fire-in-the-head", "the-woven", "dawn", "as-soon-as-i-am-naked"], media: [] },
    { title: "Eosforos", media: collage("eosforos-cover", "eosforos-live", "eosforos-rig", "eosforos-flare", "eosforos-roil") },
    { title: "Singing and performing", media: [...collage("singing-finale", "singing-poster", "singing-home", "singing-synthesizer", "singing-pacing-to"), "card/per.mp4"] },
    { title: "Aftergreen · FILE_ID.DIZ", media: [W + "aftergreen.jpg", W + "file-id-diz.png"] },
    { title: "Scores for film and stage", media: ["card/handaan.jpg", "card/palibut.jpg", "card/jaro.jpeg", "card/carte.jpeg", W + "manifest.jpg", W + "manifest-screening.png"] },
  ] },
  { id: "screen", name: "Film", works: [
    { title: "The Impossibility of Form in the Mind", media: ["card/impossibility-form.webm", "img/impossibility-of-form-101.jpg", "img/impossibility-of-form-13.jpg", "img/impossibility-of-form-40.jpg", "img/impossibility-of-form-85.jpg"] },
    { title: "Fashion Hour · Sea Sky Pass", media: ["card/fashion-hour.webm", "card/sea-sky-pass.webm", "img/fashionhour2.jpg", "img/fashionhour3.jpg"] },
    { title: "In the Outer Hallway", media: [N + "hallway-1.jpg", N + "hallway-2.jpg"] },
    { title: "XP Fountain · Harvests Happen", media: [N + "xpfountain-2.jpg", N + "goblincore-1.jpg", N + "xpfountain-1.jpg", N + "goblincore-2.jpg"] },
    { title: "Know Me Do", media: [N + "knowmedo-1.jpg", N + "knowmedo-2.jpg"] },
    { title: "Open4 · Of Another Shore", media: [W + "open4.jpg", W + "of-another-shore.jpg", ...collage("elit-shore")] },
  ] },
  { id: "play", name: "Games and worlds", works: [
    { title: "Drawing the Hours", media: ["img/drawingthehours.png", "img/drawingthehours2.png", W + "drawing-the-hours-embed.jpg"] },
    { title: "TOUCH-SCREEN", media: [W + "somewarez-multicart.png", W + "somewarez-launcher.png", W + "file-id-diz.png"] },
    { title: "Foam Green City · Five Ways Through", media: [W + "foam-green-city.png", W + "five-ways-through.jpg", W + "cornice.jpg", "img/ombak-lock2.png", W + "catchment.jpg"] },
    { title: "Orchard Estate", media: [1, 4, 5, 2, 3].map(i => N + "orchard-" + i + ".jpg") },
    { title: "Skybox City", media: [N + "skybox-1.jpg", N + "skybox-2.jpg"] },
  ] },
  { id: "words", name: "Words", works: [
    { title: "Electronic literature", media: [...collage("elit-plasticoid", "elit-world", "elit-metalloids", "elit-cybernetic", "elit-fonts", "elit-same-time"), W + "landline.jpg"] },
  ] },
  { id: "research", name: "Research", works: [
    { title: "Istorya sang Bȧlatyagon", media: collage("istorya-map", "istorya-mapping", "istorya-workshop", "istorya-discussion", "istorya-writing", "istorya-performance") },
    { title: "Tanim-Kalye", media: collage("tanim-street", "tanim-window", "tanim-rice", "tanim-fern", "tanim-ligas", "tanim-guide", "tanim-rice-window", "tanim-fern-window") },
    { title: "Essays and papers", media: ["pfr/media/paper-composition-without-audition.jpg", "pfr/media/paper-biomemristor.jpg", W + "element-projections.jpg", "img/hauntotechnics.jpg"] },
  ] },
];

export const CONTACT = [
  ["xyhtamura.github.io", "https://xyhtamura.github.io/"],
  ["xyhtamura0@gmail.com", "mailto:xyhtamura0@gmail.com"],
  ["instagram @xyh.tamura", "https://www.instagram.com/xyh.tamura/"],
];
