# Website notes

2026-12-19 — Claude Code — Added a “The Scenes” section to `the-magic-staff/` with all 12 scene fragments, grouped by act, and renumbered the sections after it. Web copies and posters are in `the-magic-staff/media/scenes/` (82 MB), made from Xyh’s downloads without re-encoding; the black border on 1.1–2.3 is trimmed through the H.264 crop fields, and 2.4 to 3.3 are left as downloaded (2.4 has a border in its first half only). The original downloads are still in `the-magic-staff/`, untracked: do not `git add` them. Browser check on the root server: all 12 load at the expected size and length, all posters return 200, one played. Left as found on narrow phones: the 魔杖 mark in the top strip breaks onto two lines, and a wide gallery photo overflows by 3 px. Not committed or pushed.

2026-12-19 — Claude Code — Checked the 15 videos Xyh added to `the-magic-staff/` (untracked, 320×240). They are 12 distinct scenes: Act 1 scenes 1–5, Act 2 scenes 1–4, Act 3 scenes 1–3, about 35 minutes. `act2scene1.mp4`, `act2scene2.mp4`, `2wefq.mp4`, and `The Magis Staff (Act 2 Scene 2).mp4` are byte-identical copies of 2.2; 2.1 is `The Magis Staff (Act 2 Scene 1).mp4`. Audio and frame matching against `media/video/` put about 24 minutes outside the published clips, with no match at all for 1.5, 2.1, 2.2, or 3.2. The published clips are cropped from this same recording. Nothing on the page was changed and no file was moved; adding the scenes is undecided.

2026-11-28 — Codex — Rendered [LOVE-LETTER-FOR-YOU.TXT in portrait](loveletterforyou/loveletterforyou-vertical.mp4). The poem halves start at opposite corners and grow toward the centered screenshot. Open `loveletterforyou/render.html?format=portrait` over localhost to preview the layout or export PNG frames and audio into an empty folder. Inspected seven frames from the encoded MP4 and decoded both streams with FFmpeg. FFprobe counted 360 frames at 1080 × 1920 and 60 fps. The AAC stream hash and packet timestamps matched the square master. Impeccable flagged two existing 11 px text styles in the renderer. The portrait file is local.

2026-11-28 — Codex — Replaced the Of Another Shore homepage placeholder with the suite map and a still from *three floor home*. Updated their descriptions in the slide portfolio and restored Sgueltch’s shared cover there. Constrained the homepage media strips to the entry body so additional images can scroll into view on narrow screens. In Chrome at 390 and 1440 px, opened the entry, checked both images and the lightbox, and confirmed that horizontal scrolling reaches the second still at 390 px. Both slide entries loaded their images, and the suite video loaded its metadata. Checked media paths in both views against tracked files. The manifest records ten skipped captures, the Ave Maria slide still needs performance documentation, and The Magic Staff entry has no still. Impeccable reported existing homepage contrast findings. GitHub Pages publication is pending.

2026-11-28 — Codex — Revised the portrait and landscape portfolio cuts with Aliquoto, the Istorya map, Plasticoid, the Night Bus score, the Carte d’Or ad, Second Life graphics, and The Dice Cult footage. Paired the Pacing To cover and singing footage, the Tanim-Kalye images, and The Magic Staff video and photo. The wide cut puts the pairs in rows and uses a separate Night Bus score crop. Updated the project links and renamed the workshop cue to “LLMs and the Patterns.” Inspected frames from both cuts and matched the audio and caption hashes to the preceding edit.

2026-11-27 — Codex — Added a first-person introduction in five bullets with a jump link above the video. The physics cutaway combines the thesis title, the Euler–Lagrange equation, and four ray trajectories from Figure 3.4. Chrome checked the text with the player script blocked, keyboard access at phone and desktop widths, and the thesis cue with its caption. FFmpeg frame hashes isolated the edit to the 39 frames of the thesis cutaway and confirmed identical audio.

2026-11-26 — Codex — Added a landscape layout to the unlisted portfolio video. On wide viewports, the portrait video sits between two linked works. A shuffled set of twelve existing site works supplies stills and muted clips, and reduced-motion mode holds a still pair. Checked the layout in Chrome at phone and desktop sizes, including rotation and 568-pixel landscape, and ran the Impeccable detector against the local Pages copy.

2026-11-26 — Codex — Revised the unlisted portfolio video. Added the Insulae Incognitae presentation, the Pacing To cover with singing footage, the love-letter-for-you.txt WebM, the KOSMICA forum poster and Radial Poetics slide, and the physics thesis title page. Updated the timed links and pointed Pacing To to the label’s release. Reviewed all five rendered shots, checked the five destinations, and matched the AAC and caption hashes to the previous cut.

2026-11-26 — Codex — Added Xyh’s fashion portrait at 0:50.8 in the portfolio video. Checked the rendered shot and compared the narration, singing, and caption hashes with the preceding cut. Prepared the unlisted route for GitHub Pages.

2026-11-26 — Codex — Revised the portfolio video to 55.1 seconds with separate cutaways for the spoken list and a three-second singing excerpt. Chrome played through the excerpt and checked captions and shot links. The update is local.

2026-11-26 — Codex — Updated the portfolio video with a xyhnthesizer performance break, the Open4 festival poster, and three new cutaways. In Chrome, played through the break and checked the shifted captions and project links. The website copy contains the rendered edit, captions, and cue data. The update is local.

2026-11-26 — Codex — Added three research fragments to the portfolio video backdrop from the existing site assets. Chrome checked the phone and desktop composition, and all eleven image URLs returned HTTP 200 on the local website route. The update is local.

2026-11-26 — Codex — Set the portfolio video against a collage of eight existing project images and fitted the player to the portrait frame. In Chrome at 320, 390, and 1440 pixels, checked image decoding, captions, the footage link, and the native controls. The revision is local.

2026-11-25 — Codex — Added the unlisted `/portfolio-video/` route. The captioned montage links each cutaway directly to the work or its public catalog. Checked all 28 cutaways in Chrome, the native controls at 390 and 1440 pixels, and a tap that paused playback and opened a separate tab.

2026-11-20 — Codex — Prepared the coordinated release of the Posthuman
Circuits outline, including Xyh’s design revision and the submitted Loab PDF.
Updated the Organ entry to the 4 mm to 384,400 km range from the instrument’s
new build.

2026-11-20 — Codex — Added a question about how people construct experiences
of non-human scales and replaced the method section with a short Making-with
conclusion. Preserved the revised design. Checked the new copy and its layout
in Chrome at 1440 and 390 px. The revision remains local.

2026-11-19 — Codex — Revised the three questions in the Posthuman Circuits
outline and added Tanim-Kalye (“Plant-Streets”), Of Another Shore, and the
original Cybernetic Inquiry. Reused their portfolio images. Identified Radial
Poetics as a KOSMICA Forum talk and From Interiority to Interaction as a P&D
article. Copied and linked the nine-page Loab PDF named in the DH2027
submission record. Its SHA-256 matches the PDF served by the local link.
Checked all 15 images and the outline at five widths in Chrome. The changes
remain local.

2026-11-19 — Codex — Renamed two Posthuman Circuits branches to Non-human
scales and Machine agencies. Added questions about organisms meeting culture
and technology and about how code and technical structures mediate machine
sensing. Linked the ESNMA acceptance, Noema acceptance, and DH2027 submission
to their venues. Revised the work descriptions for the Organ, the landline
piece, Tabota, and goopCodecs. The Organ range extension is described as the
next version while its local revision awaits publication. Checked the
headings, questions, venue links, thumbnails, and overflow in Chrome at 1440
and 390 px. This revision is local pending Xyh’s further additions.

2026-11-19 — Codex — Revised the Posthuman Circuits outline around three
research questions and broadened the opening from composition to creation.
Added A Comma Poem, Catchment, the landline piece, and From Interiority to
Interaction. Gave all nine works thumbnails and added the submitted Placing
the Nonhuman abstract as an unlisted HTML page. Compared its four paragraphs
and five keywords with the Noema submission ODT. Chrome decoded all twelve
images and checked widths from 320 to 1440 px, the mobile jump links, and the
abstract layout at 390 px. Checked the new public work and journal links over
HTTPS. The Noema essay is forthcoming, and the Tabota vocal study is proposed.

The theme images reuse the sprout photograph from A Comma Poem and include
[Earthrise](https://science.nasa.gov/resource/apollo-8s-iconic-earthrise/) by
Bill Anders under [NASA’s media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/),
and [4 women at telephone switchboard](https://www.loc.gov/pictures/item/2019699918/)
from the Library of Congress Matson collection, which lists no known
restrictions on publication. Both archival photographs carry credits on the
outline. The Library’s catalog returned HTTP 403 to the automated check, so the
caption links to its image server.

2026-11-19 — Codex — Built the Posthuman Circuits discussion outline for
Eldad Tsabary as a direct-link page at `/posthuman-circuits/`. Its three
branches link six existing works and summarize the related research, including
the comparison between raw and mean-centered vector reversal in the Loab
study. The page uses `noindex` and sits outside the portfolio and sitemap.
Chrome DOM checks covered 320, 390, 900, 1024, and 1440 px. Inspected the 390 and
1440 px captures and checked the six public work destinations with HTTPS.
ResearchGate returned 403 to automated requests, so two paper titles link to
their portfolio entries. The vocal study remains proposed, and the Loab
manuscript is identified by title and submission status.

2026-11-13 — Codex — Updated the Fonts specimen and all three Bract downloads
to Regular 1.101. Its four forms of 4 have an open top and a projecting
crossbar. Refreshed the Bract and comparison proof sheets, the catalog, and
the versioned font URLs. Ran `scripts/check-fonts.cjs` through the local
server. Edge loaded all four faces, verified the twelve download hashes and
344 glyph cells, and checked the controls and 390 px layout.

2026-10-26 — Codex — Revised Whisper house's web and print prose to the writing
voice, preserving the four family experiences and open interpretations.
Regenerated the notes PDFs from the print page and retained the original score.
Read the rendered browser text, checked the narrow layout, inspected all five
PDF notes pages, and compared the combined score's text and pixels with the
original. Details and renderer usage are in [Whisper house notes](whisperhouse/NOTES.md).
No development plan or curated portfolio image changed. Remote publication and
a desktop browser layout check remain undone.

2026-10-18 — Antigravity — Published `fonts/` as a dedicated web page for Xyh Fonts, making Bract Regular 1.000, Sump Regular 0.003, and Skirl Oblique 1.001 available with an interactive type tester, wardrobe comparison, 346-character glyph explorer, and downloadable TTF/WOFF/WOFF2 packages. Added *Xyh Fonts* as a design entry (`data-cats="design"`) on the landing page (`index.html`) with direct link `/fonts/`, specimen comparison still (`img/works/xyh-fonts.jpg`), interactive portfolio (`portfolio/data.js`), general CV (`profiles/cv/cv.md`), detailed portfolio summaries (`profiles/cv/portfolio.md`), and `sitemap.xml`. Rebuilt general CV HTML and PDF. Verified HTTP 200 responses on all font assets and specimen endpoints at localhost:8000.

2026-10-04 — Codex — Added a collapsed “Earlier work and names” note to the existing footer in `index.html`, identifying Xyh Tamura as also known as Cy Tamura and linking The Magic Staff and Promil gifted-child coverage. Added JSON-LD connecting Xyh, Cy, and Cye Tamura to one Person identifier and The Magic Staff to that person as author and creator. Kept the main biography and search description focused on current work. Opened the local page in the Codex browser, confirmed the note starts collapsed, expanded it and read the rendered footer, parsed the JSON-LD from the DOM, and checked the note has no horizontal overflow at the browser's default viewport. Mobile layout and search-engine interpretation remain unverified. No portfolio work entries or development plans changed; no remote push performed.

2026-10-05 — Codex — Updated Insulae Incognitae's title and canonical `/insulae-incognitae/` destination across the landing page, interactive portfolio data, active slide cuts, sitemap, and image capture manifest following Xyh's repository rename. Retained stable portfolio IDs, anchors, and asset filenames. Regenerated `work-images.js` with the existing SyncOnly command. Read the landing-page entry and destination from the local browser DOM; all six slide-cut audits passed, including heading-to-link-registry checks, and `portfolio/data.js` parses. The parent's notes record Sulat and generator checks at the renamed route. No portfolio plans changed, and no remote push was performed; the live site still needs these commits published.

2026-10-16 — Claude Code — Added `five-ways-through/`: a landing page with Xyh's five-sentence text as links over a live background, five interactive WebGL pieces (Running, Exchange, Hours, Toward, Forgetting), a generated credits page, and the data they load (about 24 MB). The folder's development log, asset provenance, and description are kept locally and gitignored (`five-ways-through/.gitignore`); `five-ways-through/README.md` says how it is built. No portfolio entry, sitemap, or `work-images.json` change was made.

2026-10-23 — Codex — Expanded Xyh Fonts to Bract Regular 1.100, Sump Regular
1.000, Skirl Oblique 1.100, and Lode Regular 1.000. The first three are complete
irregular Latin revisions, not seven-letter previews. Each maps 346 codepoints
with accents, mark stacking, fitted spacing, and four contextual states. Added
the catalog, exact export hashes, Lode downloads/proofs, alternate controls,
unsupported-character feedback, and mobile layout fixes. Updated both portfolio
entries and the private CV/portfolio Markdown. Captured and inspected the four-face
4:3 representative image; preserved the earlier image. The browser check in
`scripts/check-fonts.cjs` checks twelve downloaded file hashes, real contextual
pixel differences for all four fonts, controls, 344 glyph cells, and the 390 px
layout. Source geometry, shaping, accent, and repeat-export checks are recorded
in the local fontmaking workspace. Existing personal and creative use terms
remain; no reference-bank fonts or build libraries are published. The publication
branch excludes the two earlier unrelated unpublished site commits.

2026-10-23 — Codex — Published the font-only tree as
`916cf9ce13ada685579cee6e4d718aef975fe2e0` through the connected Xyh GitHub
account after the local HTTPS credential helper could not authenticate. Every
uploaded blob and the assembled Git tree matched the checked local commit.
GitHub Pages run `39839524244` completed successfully. Ran `check-fonts.cjs`
against `https://xyhtamura.github.io/fonts/`: all twelve live download hashes,
four contextual pixel comparisons, controls, 344 glyph cells, and the 390 px
layout pass, with no font-page errors. Landing and slide portfolio images and
Lode descriptions load at 1440 and 390 px. Returned to local main and merged
the remote font commit; both earlier draft commit IDs and contents remain
local. No requested Latin production or publication step remains pending.

2026-10-23 — Codex — Added `kikik/`, a static presentation of the electroacoustic and text poems with their existing artist statements. Audio reuses `../kikik.mp3`; the text image, PDF, and UTF-8 text are copies of the finished local `../kikik/text/out/` files. The audio statement comes from `F:/Eggs2/kikik/XYH_DESCRIPTION.pdf`; its source copy and extracted cache are retained in the local kikik project's `text/` folder. Preserved statement wording and restored the PDF's six translation rows in HTML. Updated the shared work-image record to the actual text poem and regenerated `work-images.js`. Edge loaded audio metadata (196.67 s), advanced playback beyond one second, loaded all three poem files with HTTP 200, and reported no horizontal overflow at 1440 and 390 px. Inspected the full mobile screenshot. No third-party assets added. Undone: publication; the portfolio's existing tool descriptions remain unchanged because this task adds the work page only.

## 2026-12-19 — Claude Code — new calling card and a general edition of the MIT portfolio

- `card-next.html` is a draft replacement for `card.html`, which is unchanged. One work per screen as a picture cluster, song playback, an idle loop (the MIT intro video after 90 s), a contact screen with a QR code, and an offline copy of about 124 MB saved on first load. Edit `card-next.data.js` to add, drop, or reorder works.
- `scripts/make-card-stills.py` makes the stills in `card/new/` from renders and builds outside this repository. Several of those works are unpublished (Confluence, Orchard Estate, Skybox City, In the Outer Hallway, XP Fountain, Know Me Do); pushing publishes their pictures.
- `selected/` is generated by `scripts/make-selected.py` from `F:/xyh/mit/index.html`: lab sorting removed, 9 entries added. It uses `/mit/` media in place. Re-run after the MIT page changes. Its text for the added works is condensed from `index.html` and has not been reviewed by Xyh.
- Checked in headless Chrome with `scripts/check-card.cjs` (all 30 screens at 1280×800, 30 portrait screenshots at 800×1280, offline reload) and `scripts/check-selected.cjs` (20 works, no broken pictures or errors, both sizes). Arrow, swipe, song, and idle loop were exercised once. Not checked on the actual tablet or in Safari.
- Not pushed. Open: Xyh reviews the picks; then decide whether `card-next` replaces `card.html`.

## 2026-12-19 — Claude Code — wall card for a 15 to 30 second look

- `card-wall.html` is a second draft of the calling card, made after Xyh said there may be only 15 to 30 seconds to show everything and no chance to play sound. One scrolling page, one picture or silent 4 s loop per work (71), seven plain categories, then a QR code. Tapping a tile shows it large with its name, a short kind, and a link where there is a public one. About 6.4 MB, saved for offline use. `card.html` and `card-next.html` are unchanged.
- Edit `card-wall.json`, then run `python scripts/make-wall.py` (writes `card/wall/` and `card-wall.data.js`; `--check-links` requests each link). ResearchGate answers that check with 403.
- Checked with `scripts/check-wall.cjs` in headless Chrome at 800×1280 and 1280×800: no broken pictures or errors, a section chip, one tap, and an offline reload. Not tried on the tablet.
- Guesses for Xyh to correct: the titles "Portrait", "Sculpture", and "Drawing" for three pictures from the old card, and the kinds given to "Return to Office" (music video) and the other performance clips.
- Not pushed. Pictures of unpublished work are included.

## 2026-12-19 — Claude Code — the wall is the live card

- Xyh asked to push and to retire the old page, and chose the card rather than the home page. The wall is now `card.html` (was `card-wall.html`; its `.css`, `.js`, `.json` and data files keep the `card-wall` names). The earlier card is `card-old.html`. `index.html` is unchanged. `card/index.html` redirects `/card/`, which returned 404 before.
- `card-next.html` and `selected/` are published and unlinked.

## 2026-12-19 — Claude Code — larger pictures and more space on the card

- Rows on `card.html` are now 170 to 330 px high (were 110 to 200), sections are spaced further apart, and on a phone the section buttons stay on one scrolling line. Stills are 960 px and loops 640 px, about 9.4 MB, each with a version in its address so a saved offline copy updates.
- Length from top to contact is now about 8 screens at 800×1280, 8 at 1920×1080, and 18 at 390×844 (was about 3 on the tablet).
- Checked with `scripts/check-wall.cjs` at those three sizes: no broken pictures or errors, offline reload passes.

## 2026-12-20 — Claude Code — posters on the card, and a picker

- Research: added the Loab tile (`card/loab.png`, drawn by `scripts/make-loab-card.cjs` from the DH2027 figures), the KOSMICA and Practice Sharing posters; removed Element Projections and Composition Without Audition. Posters come first and the section has taller rows. Film: the Open4 tile is now the attaque[e]r le visible poster. Posters are copies of Xyh's Instagram downloads, in `card/posters/`.
- `card-picker.html` shows, hides, and reorders works per section. Save writes `card-wall.picks.json` (Chrome asks for the file once); Copy picks puts the same text on the clipboard. `card.html?draft` previews unsaved picks. Three spare posters start hidden (`"off": true` in `card-wall.json`): Timbre 2026, the LLM workshop, and Artem Zine 3.
- Checked with `scripts/check-picker.cjs` and `scripts/check-wall.cjs` (phone and tablet). Saving was tested against a browser-private file, not the real one.
- Open: Music still shows all 17; Xyh will pick.

## 2026-12-20 — Claude Code — two exhibition posters on the card

- Art & Fashion: added a still of the Proposal for (An)other History poster (98B, 2025). Games: the TOUCH-SCREEN tile is now the exhibition poster, joined from its two halves, and is shown again. Each comes first in its section.
- `card-picker.js` now drops a draft made against older saved picks, so it cannot undo a published change.
- Checked with `scripts/check-wall.cjs` and `scripts/check-picker.cjs`.

## 2026-12-20 — Claude Code — moving game tiles and a title card

- Games: Drawing the Hours and Catchment are now loops of people playing, cropped from a reposted story and from Xyh's reel (`card/clips/`). Foam Green City is a recording of its automatic walk, made by `scripts/capture-fgc.cjs`. The three follow the exhibit poster, and the section has taller rows. A work can set `len` in `card-wall.json` for a loop longer than 4 seconds.
- The name, photo, and line under it now fill the first screen, with the Music heading showing below.
- Checked with `scripts/check-wall.cjs` at 390×844 and 800×1280, and by screenshot at 1280×720 as well. Not tried on the tablet itself.
