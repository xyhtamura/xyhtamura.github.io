"""Build selected/index.html: the general edition of the MIT portfolio.

Reads the published MIT page (F:/xyh/mit/index.html) and writes a copy with the
lab sorting removed and more works added as picture clusters. The copy sets
<base href="/mit/">, so it uses the MIT page's media, players, and demos in
place; nothing large is duplicated and the MIT page is not changed.

Re-run after publishing a change to the MIT page:
    python scripts/make-selected.py
Edit MORE below to change the added works.
"""
from __future__ import annotations

import html
import re
import sys
from pathlib import Path

from PIL import Image

SITE = Path(__file__).resolve().parent.parent
SOURCE = SITE.parent / "mit" / "index.html"
OUT = SITE / "selected" / "index.html"
PUBLIC = "https://xyhtamura.github.io/"
W = "img/works/"

# id, title, year, credit line, sentence, rows of (picture, alt), links
MORE = [
    ("drawing-the-hours", "Drawing the Hours", "2026", "A meadow gesture game for tablet and browser",
     "You draw loops and strokes among moving garden inhabitants across four quiet hours of a day.",
     [[("img/drawingthehours.png", "Loops of cord drawn around creatures in a dark meadow"),
       ("img/drawingthehours2.png", "A note card shown during the game")],
      [(W + "drawing-the-hours-embed.jpg", "Drawing the Hours title card with insects")]],
     [("Play", "drawing-the-hours/")]),
    ("foam-green-city", "Foam Green City and Five Ways Through", "2026", "Walkable and playable browser worlds",
     "A walk through a procedurally arranged Filipino domestic interior, and five short pieces set among plants.",
     [[(W + "foam-green-city.png", "A foam-green corridor in Foam Green City"),
       (W + "five-ways-through.jpg", "Text over a field of plants in Five Ways Through")]],
     [("Foam Green City", "foam-green-city/"), ("Five Ways Through", "five-ways-through/")]),
    ("touch-screen", "TOUCH-SCREEN", "2026", "Group exhibition with Somewarez, Misprint Coffee Commons, Manila",
     "I made the arcade cabinet launcher, a five-in-one multicart, a tablet installation, and the menu soundtrack.",
     [[(W + "somewarez-multicart.png", "Five-in-one multicart selection screen"),
       (W + "somewarez-launcher.png", "Arcade cabinet launcher screen")]],
     [("Play the multicart", "somewarez-multicart/")]),
    ("landline", "a landline imagining a line probe during a storm", "2026", "Algorithmic sound piece",
     "A telephone line degrades over the performance while a modem tries to connect.",
     [[(W + "landline.jpg", "The landline score page with its player")]],
     [("Play", "landline/")]),
    ("impossibility", "The Impossibility of Form in the Mind", "2026", "Animated short, 1 min 47 s",
     "Asked to imagine sleeping, the viewer watches a room disappear and a bed unfold into an open world.",
     [[("img/impossibility-of-form-101.jpg", "A bed on a pink plane"),
       ("img/impossibility-of-form-13.jpg", "A room under a dotted blue sky")],
      [("img/impossibility-of-form-40.jpg", "A curving horizon"),
       ("img/impossibility-of-form-85.jpg", "A figure crossing a red plain")]],
     [("Watch", "https://youtu.be/BXfktUThxjs")]),
    ("open4", "Open4 and Harvests Happen", "2025-2026", "Video and animation",
     "A video built from archival tape transitions, and an oil pastel drawing redrawn live to 19-tone music.",
     [[(W + "open4.jpg", "Open4 title page with a telephone"),
       (W + "harvests-happen.jpg", "Oil pastel goblin beside a pressed plant")]],
     [("Open4", "open4/"), ("Harvests Happen", "harvests-happen/")]),
    ("scores", "Scores for film and stage", "2009-2020", "Composer and sound designer",
     "Short films including Naughty Maids, Handaan, and Palibut-Libot, documentary, and concert work.",
     [[("card/handaan.jpg", "Handaan poster"), ("card/palibut.jpg", "Frames from Palibut-Libot")],
      [("card/jaro.jpeg", "Documentary interview frame"), ("card/carte.jpeg", "Carte d'Or advertisement")]],
     []),
    ("releases", "Aftergreen and Desiderata", "2026", "Albums",
     "Aftergreen is a cleancore and ambient album as Cyberpaean. Desiderata is drone made from voice and breath.",
     [[(W + "aftergreen.jpg", "Aftergreen cover, a leaf and water drops"),
       (W + "file-id-diz.png", "FILE_ID.DIZ cover in bright dithered colour")]],
     [("Aftergreen", "https://cyberpaean.bandcamp.com/album/aftergreen"),
      ("Desiderata", "https://xyhtamura.bandcamp.com/album/desiderata")]),
    ("design", "Xyh Fonts and Catchment", "2026", "Type design and a physics arcade game",
     "Four display typefaces, and a game in which charge and momentum bend each particle's path.",
     [[(W + "xyh-fonts.jpg", "Specimen of the Xyh typefaces"),
       (W + "catchment.jpg", "Catchment detector screen")]],
     [("Fonts", "fonts/"), ("Catchment", "catchment/")]),
]

# Fragment links would resolve against <base>, so set the hash by hand.
# On a local server, pictures from the site folder are read from that folder.
HELPERS = """<script>
    document.addEventListener("click", event => {
      const link = event.target.closest?.('a[href^="#"], a[href^="./#"]');
      if (!link) return;
      event.preventDefault();
      location.hash = link.getAttribute("href").split("#")[1];
    }, true);
    if (!location.hostname.endsWith("github.io")) {
      addEventListener("DOMContentLoaded", () => {
        for (const node of document.querySelectorAll("[data-site]")) {
          const name = node.tagName === "IMG" ? "src" : "href";
          node.setAttribute(name, "/xyhtamura.github.io/" + node.dataset.site);
        }
      });
    }
  </script>"""


def slot(path: str, alt: str) -> str:
    with Image.open(SITE / path) as image:
        width, height = image.size
    e = html.escape
    return (f'<a class="slot" data-site="{e(path)}" href="{PUBLIC}{e(path)}" style="--ar:{width / height:.4f}">'
            f'<img data-site="{e(path)}" src="{PUBLIC}{e(path)}" width="{width}" height="{height}" '
            f'loading="lazy" alt="{e(alt)}"></a>')


def entry(key, title, year, credit, sentence, rows, links) -> str:
    e = html.escape
    collage = "\n".join('<div class="collage-row">' + "".join(slot(*item) for item in row) + "</div>"
                        for row in rows)
    anchors = " · ".join(
        f'<a href="{e(url if url.startswith("http") else PUBLIC + url)}" target="_blank" '
        f'rel="noopener noreferrer">{e(label)} ↗</a>' for label, url in links)
    tail = f" {anchors}" if anchors else ""
    return f"""<article id="work-{key}" tabindex="-1" class="work-entry" data-labs="">
  <header class="work-head">
    <h3 id="{key}-title">{e(title)} <span class="year">{e(year)}</span></h3>
    <p class="credit">{e(credit)}</p>
  </header>
  <div class="work-top">
    <div class="collage">
{collage}
    </div>
    <div class="work-copy"><ul class="work-summary"><li>{e(sentence)}{tail}</li></ul></div>
  </div>
</article>
"""


def swap(text: str, old: str, new: str, count: int = 1) -> str:
    found = text.count(old)
    if found != count:
        raise SystemExit(f"MIT page changed: expected {count} of {old!r}, found {found}. Update this script.")
    return text.replace(old, new)


def main() -> int:
    page = SOURCE.read_text(encoding="utf-8")

    page = swap(page, '<meta charset="utf-8">', '<meta charset="utf-8">\n  <base href="/mit/">\n  ' + HELPERS)
    page = swap(page, "Portfolio of intermedia work and research</title>", "Selected work</title>")
    page = swap(page, '<a class="intro-jump" href="#labs">By lab</a>',
                '<a class="intro-jump" href="#labs">Music, instruments, and text</a>\n'
                '        <a class="intro-jump" href="#more">More work</a>')

    # One hidden choice that every entry belongs to, so selection.mjs shows them all.
    page, n = re.subn(r'<h2 id="lab-heading">.*?</fieldset>',
                      '<h2 id="lab-heading">Music, instruments, and text</h2>'
                      '<fieldset class="lab-switch" hidden><label><input type="radio" name="lab" '
                      'value="all" checked> Music, instruments, and text</label></fieldset>',
                      page, flags=re.S)
    if n != 1:
        raise SystemExit("MIT page changed: lab switch not found.")
    page = re.sub(r'(class="work-entry" data-labs=")[^"]*"', r'\1all"', page)
    page, n = re.subn(r'(<nav class="lab-rail"[^>]*>).*?(</nav>)', r"\1\2", page, flags=re.S)
    if n != 1:
        raise SystemExit("MIT page changed: lab rail not found.")

    more = ('<section id="more" class="selection"><h2>More work</h2>\n'
            + "".join(entry(*item).replace('data-labs=""', 'data-labs="all"') for item in MORE)
            + "</section>\n")
    marker = '<dialog class="viewer"'
    head, tail = page.split(marker, 1)
    cut = head.rfind("</section>") + len("</section>")
    page = head[:cut] + "\n" + more + head[cut:] + marker + tail
    page = swap(page, "</head>",
                "<style>.lab-switch, .lab-rail, .lab-notice { display: none !important; }</style>\n</head>")

    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(page, encoding="utf-8", newline="\n")
    print("wrote", OUT.relative_to(SITE), f"({len(MORE)} works added)")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
