const PORTFOLIO = {
  name: "Xyh Tamura",
  sections: [
    { id: "intermedia", label: "Intermedia"},
	{ id: "music", label: "music" },
	{ id: "theater", label: "Theater" },
	{ id: "fashion", label: "Fashion" },
	  { id: "technology", label: "Technology" },

  
    { id: "scoring", label: "Scoring" },
  { id: "research", label: "Research" }
    // You can append "major-works", "instruments", etc. here
  ]
};

let secRange = {};

const slides = [
  // --------------------------------------------------
  // 0. TITLE SLIDE
  // --------------------------------------------------
  { kind: "title" },

  // --------------------------------------------------
  // 1. SECTION: INTERMEDIA
  // --------------------------------------------------
  {
    kind: "divider",
    sec: {
      id: "intermedia",
      label: "Intermedia",
      description: "Intermedia art, electronic literature, creative code, sound art, and installations."
    }
  },

  {
    kind: "set",
    main: {
      id: "taper-17",
      title: "Taper #17: Prime",
      year: "2026 (upcoming)",
      tags: ["intermedia", "electronic literature", "computational poetry", "2 KB", "prime numbers"],
      exhibitions: [
        {
          type: "Upcoming in",
          venue: "Bad Quarto",
          event: "Taper #17: Prime",
          year: "2026 (upcoming)"
        }
      ],
      blurb: "Three computational poems accepted for Taper #17, the journal of computational poetry published by Bad Quarto (upcoming). Each poem is one self-contained HTML page whose code fits in 2,048 bytes, written to the issue's theme of prime numbers.",
      links: [
        { label: "Taper (Bad Quarto)", url: "https://taper.badquar.to/" }
      ]
    },
    children: [
      {
        kind: "panels",
        label: "Accepted Pieces (Taper #17)",
        panels: [
          {
            id: "bumebecome",
            title: "bumebecome",
            year: "2026",
            tags: ["computational lipogram", "Filipino alphabet", "2 KB"],
            blurb: "A computational lipogram building a lexicon from the letters at the prime-numbered positions of the 28-letter Filipino alphabet: B, C, E, G, K, M, O, Q, and U. Tagalog roots and English arrivals are conjugated with the infix -um-, which is also made of prime letters (buko, bumubuko; become, bumebecome). Because the prime-position letters depend on which official alphabet is counted, the poem follows from the history of Philippine language policy.",
            links: [
              { label: "Open Poem", url: "https://xyhtamura.github.io/17/bumebecome/" }
            ]
          },
          {
            id: "drawing-the-day",
            title: "Drawing the Day",
            year: "2026",
            tags: ["generative drawing", "International Date Line", "2 KB"],
            blurb: "Generated paths attempting the International Date Line. Each path starts at the North Pole on 180° and makes seventeen southward decisions between random drift and a pull back to the antimeridian, threading four schematic Pacific island fields. Paths that reach the South Pole are drawn bold; paths that hit an island are drawn dotted.",
            links: [
              { label: "Open Poem", url: "https://xyhtamura.github.io/17/drawing-the-day/" }
            ]
          },
          {
            id: "primer-for-a-song",
            title: "Primer for a Song",
            year: "2026",
            tags: ["synthesized voice", "glossolalia", "Web Audio", "2 KB"],
            blurb: "A synthesized voice that sings glossolalia using prime-numbered partials, formants at prime multiples of 55 Hz, and consonant noise bursts at prime multiples of 470 Hz, drawing a new seventeen-pitch scale at each listening. Verses of three, five, or seven lines, each of three, five, or seven syllables, are shown in IPA as they are sung.",
            links: [
              { label: "Open Poem", url: "https://xyhtamura.github.io/17/primer-for-a-song/" }
            ]
          }
        ]
      }
    ]
  },

  {
    kind: "piece",
    piece: {
      id: "touch-screen",
      title: "TOUCH-SCREEN",
      year: "2026",
      tags: ["games", "intermedia", "technology", "music", "soundtrack", "arcade cabinet", "chiptune", "FM synthesis", "multicart", "tablet installation", "launcher", "net art"],
      exhibitions: [
        {
          type: "Exhibited at",
          venue: "Misprint Coffee Commons, Escolta, Manila",
          event: "TOUCH-SCREEN",
          details: "Month-long exhibition curated and produced by Agu Crisostomo and Nissie Arcega, assisted by Frank Brobio.",
          year: "November 2026"
        }
      ],
      media: [
        { type: "image", src: "../img/works/somewarez-multicart.png", label: "TOUCH-SCREEN 5-in-1 multicart selection screen" },
        { type: "image", src: "../img/works/somewarez-launcher.png", label: "Somewarez TOUCH-SCREEN arcade cabinet fullscreen launcher interface" },
        { type: "image", src: "../img/works/file-id-diz.png", label: "FILE_ID.DIZ album cover" }
      ],
      blurb: "A month-long exhibition celebrating the act of play and navigating lived experiences through video games and their intersection with contemporary life, hosted at Misprint Coffee Commons, Regina Building, Escolta, Manila in November 2026. Xyh developed the custom arcade cabinet launcher software, compiled the 5-in-1 multicart (Cornice, Ombak Lock, Foam Green City, Drawing the Hours, and Sulat) loaded into the physical arcade cabinet, produced the dedicated tablet installation edition of Drawing the Hours, and composed FILE_ID.DIZ, a nine-track attract menu soundtrack album of keygen-style chip and FM synthesis spanning 12-TET, 19-EDO, quarter-comma meantone, and harmonic overtone tunings.",
      links: [
        { label: "Play 5-in-1 Multicart", url: "https://xyhtamura.github.io/somewarez-multicart/" },
        { label: "FILE_ID.DIZ on Bandcamp", url: "https://xyhtamura.bandcamp.com/album/file-id-diz" },
        { label: "TOUCH-SCREEN on Instagram", url: "https://www.instagram.com/p/Dfbs9KQo-lK/?img_index=1" },
        { label: "Somewarez", url: "https://www.instagram.com/somewarez/" }
      ]
    }
  },

  {
    kind: "piece",
    piece: {
      id: "open4",
      title: "Open4",
      year: "2025–2026",
      tags: ["ambient video", "archival video", "queer temporality", "found footage", "film"],
      exhibitions: [
        {
          type: "Screened at",
          venue: "attaque(e)r le visible",
          event: "VIDEOAKTION #7",
          year: "November 6–8, 2026"
        }
      ],
      media: [
        { type: "image", src: "../img/works/open4.jpg", label: "Open4 ambient video still" }
      ],
      blurb: "Ambient videos looping transitional footage, empty rooms, and objects from archival gay adult media from the 1980s to the mid 2000s, transforming setting shots into liminal environments of queer temporality, silence, and longing.",
      links: [
        { label: "Open4", url: "https://xyhtamura.github.io/open4/" },
        { label: "VIDEOAKTION #7", url: "https://www.attaqueerlevisible.com/videoaktion-7/" }
      ]
    }
  },

  {
    kind: "piece",
    piece: {
      id: "harvests-happen",
      title: "Harvests Happen",
      year: "2026",
      tags: ["intermedia", "visuals", "animation", "oil pastel", "WebGL", "Web Audio", "microtonal", "comfy synth", "dungeon synth", "19-TET"],
      blurb: "An animated oil pastel drawing of a goblin sitting on a stool in a green room beside a pressed plant growing from a rock, breathing and fidgeting while paper insects and fish pass through. The drawing is redrawn live eight times a second and loops every 15 seconds in sync with comfy synth music in 19-tone equal temperament.",
      media: [
        { type: "image", src: "../img/works/harvests-happen.jpg", label: "Harvests Happen animated oil pastel goblin scene" }
      ],
      links: [
        { label: "Open Piece", url: "https://xyhtamura.github.io/harvests-happen/" }
      ]
    }
  },

  {
    kind: "piece",
    piece: {
      id: "five-ways-through",
      title: "Five Ways Through",
      year: "2026",
      tags: ["intermedia", "electronic literature", "interactive", "botany", "procedural 3D", "WebGL", "Web Audio"],
      blurb: "Five short interactive browser pieces, one for each sentence of a five-sentence text, set in a field of plants at night, by day, and in coloured dark. Lit by an on-camera flash and played with a photographed hand, the pieces combine herbarium specimens and rigged cutouts moving in the wind, with a septimal synth and field recordings.",
      media: [
        { type: "image", src: "../img/works/five-ways-through.jpg", label: "Five Ways Through interactive plant and hand pieces" }
      ],
      links: [
        { label: "Play Pieces", url: "https://xyhtamura.github.io/five-ways-through/" }
      ]
    }
  },

{
    kind: "piece",
    piece: {
      id: "the-impossibility-of-form-in-the-mind",
      title: "The Impossibility of Form in the Mind",
      year: "2026",
      tags: ["film", "animated short", "3D computer graphics", "early CGI", "spoken word", "voiceover", "tape print-through", "CRT"],
      blurb: "A 1 min 47 s animated short in the manner of early 1980s computer graphics, narrated by Xyh. Asked to imagine sleeping, the viewer watches a room disappear and a bed unfold into the floor of an open world beneath a sky painted on a ceiling. As pain and vertigo shrink the space the speaker can sense, the horizon curves, gravity lets go, and the body tumbles, changing into unnamed folded forms and finally an egg on a plate that stops falling and accelerates away. The render reproduces early consumer 3D (flat shading, vertex snapping, affine texture warp, a chrome egg) and is finished through two of Xyh's own tools: Remanence, which simulates magnetic tape print-through on picture and sound, and SiltCRT, a phosphor-screen emulator.",
      media: [
        { type: "image", src: "../img/impossibility-of-form-13.jpg", label: "bedroom marble environment fading away" },
        { type: "image", src: "../img/impossibility-of-form-40.jpg", label: "bed unfolding into open floor" },
        { type: "image", src: "../img/impossibility-of-form-85.jpg", label: "figure floating over curved horizon" },
        { type: "image", src: "../img/impossibility-of-form-101.jpg", label: "faceted chrome egg on chrome plate" }
      ],
      links: [
        { label: "Watch on YouTube", url: "https://youtu.be/BXfktUThxjs" }
      ]
    }
  },

{
    kind: "piece",
    piece: {
      id: "fashion-hour-omnipresence",
      title: "Fashion Hour Omnipresence",
      year: "2026",
      tags: ["intermedia", "videopoem", "3D computer graphics", "early web", "electronic literature", "IDM"],
      blurb: "A 17.5-second videopoem in procedural 3D graphics contemplating early internet life. The camera travels through a space bounded by a cloud ceiling, rippling ocean, and sand wall, passing warped non-Platonic solids and eight animated graphics from the early web that assemble into a found image-text poem. The rendering reproduces the material artifacts of mid-90s consumer 3D (affine texture mapping, vertex snapping, and 5/6/5 colour under an ordered Bayer dither), scored to a synthesized, EQ-dampened classic-rock ballad intro with IDM elements, and accompanied by a companion poem in its video caption.",
      links: [
        { label: "Watch on Instagram", url: "https://www.instagram.com/p/DdhDkZMz4zr/" }
      ]
    }
  },

  {
    kind: "piece",
    piece: {
      id: "foam-green-city",
      title: "Foam Green City",
      year: "2026",
      tags: ["intermedia", "virtual world", "procedural architecture", "walkthrough", "3D graphics", "WebGL"],
      exhibitions: [
        {
          type: "Exhibited at",
          venue: "Misprint Coffee Commons, Escolta",
          event: "TOUCH-SCREEN (Somewarez)",
          details: "Included in the 5-in-1 arcade multicart loaded into the arcade cabinet. Curated by Agu Crisostomo and Nissie Arcega.",
          year: "November 2026"
        }
      ],
      blurb: "An autonomous browser-based 3D walkthrough of a procedurally arranged Filipino domestic interior. Foam-green walls, small family photos, modest furniture, and household objects recur along a slow, curving and twisting route with automatic or WASD movement, interrupted by occasional vast spaces, covered basketball courts, and open-air roofing-sheet walkways.",
      links: [
        { label: "Enter Walkthrough", url: "https://xyhtamura.github.io/foam-green-city/" },
        { label: "TOUCH-SCREEN", url: "https://www.instagram.com/p/Dfbs9KQo-lK/?img_index=1" }
      ]
    }
  },

  {
    kind: "piece",
    piece: {
      id: "drawing-the-hours",
      title: "Drawing the Hours",
      year: "2026",
      tags: ["games", "music", "soundtrack", "ost", "gesture game", "browser game", "combinatorics", "touch"],
      exhibitions: [
        {
          type: "Exhibited at",
          venue: "Misprint Coffee Commons, Escolta",
          event: "TOUCH-SCREEN (Somewarez)",
          details: "Dedicated tablet installation and included in the 5-in-1 arcade multicart. Curated by Agu Crisostomo and Nissie Arcega.",
          year: "November 2026"
        }
      ],
      blurb: "A tablet and browser meadow gesture game where the player draws with continuous cord loops and strokes among moving garden inhabitants. Successive visits across four quiet hours (morning, noon, dusk, and midnight) introduce combinatorial stroke interactions, enclosed loops, multi-pocket separations, length-based colour changes, and environmental hazards on a tactile paper playfield.",
      links: [
        { label: "Play Game", url: "https://xyhtamura.github.io/drawing-the-hours/" },
        { label: "Original Soundtrack (Bandcamp)", url: "https://xyhtamura.bandcamp.com/album/drawing-the-hours" },
        { label: "TOUCH-SCREEN", url: "https://www.instagram.com/p/Dfbs9KQo-lK/?img_index=1" }
      ]
    }
  },

{
    kind: "piece",
    piece: {
      id: "cutline",
      title: "CUTLINE",
      year: "2026",
      tags: ["intermedia", "generative poetry", "electronic literature", "live collage"],
      blurb: "An open generative poetry deck assembled live from outside language. Each draw queries keyless sources, cuts retrieved fragments into a poem, builds a collage from public image searches, and returns its synthesized title to the deck; operator cards can replace, reinterpret, return, mash, or skip cards in the reading.",
      links: [
        { label: "Open Deck", url: "https://xyhtamura.github.io/cutline/" }
      ]
    }
  },
{
    kind: "piece",
    piece: {
      id: "plica",
      title: "plica",
      year: "2026",
      tags: ["intermedia", "games", "electronic literature", "generative collage", "interactive web"],
      blurb: "plica is an interactive generative collage built as an indefinitely unfolding sheet of paper. An artist-curated bank of themes and language seeds live searches for text and images, which are combined with procedural graphics, typography, blank space, and transformative effects. These are pulled from keyless public APIs (Wikipedia, Datamuse, PoetryDB, and Wikimedia Commons).",
      links: [
        { label: "Launch App", url: "https://xyhtamura.github.io/plica/" }
      ]
    }
  },
{
    kind: "piece",
    piece: {
      id: "ombak-lock",
      title: "Ombak Lock",
      year: "2026",
      tags: ["intermedia", "games", "acoustic puzzle", "sound art", "web audio"],
      exhibitions: [
        {
          type: "Exhibited at",
          venue: "Misprint Coffee Commons, Escolta",
          event: "TOUCH-SCREEN (Somewarez)",
          details: "Included in the 5-in-1 arcade multicart loaded into the arcade cabinet. Curated by Agu Crisostomo and Nissie Arcega.",
          year: "November 2026"
        }
      ],
      blurb: "An acoustic tuning puzzle game picked by ear, where zero-beat is failure. Grounded in Balinese gamelan's ombak (paired tuning where nominal unison shimmers with cultivated beating), the player must match target beat rates and depth across three multi-tone tumblers without allowing any two frequencies to reach unison.",
      links: [
        { label: "Launch Game", url: "https://xyhtamura.github.io/ombak-lock/" },
        { label: "TOUCH-SCREEN", url: "https://www.instagram.com/p/Dfbs9KQo-lK/?img_index=1" }
      ]
    }
  },
{
    kind: "piece",
    piece: {
      id: "comma-poem-villa",
      title: "A Comma Poem, after José García Villa’s “I, it, was, that, saw,” before the coming El Niño",
      year: "2026",
      tags: ["intermedia", "bio-art", "electronic literature", "interactive web", "climate art"],
      media: [
        { type: "image", src: "../acommapoem/comma.png", label: "sprouted comma map on black gulaman slab" },
        { type: "image", src: "../acommapoem/poem.png", label: "original punctuation field mapping coordinates" }
      ],
      blurb: "A physical and browser poem that isolates the commas in José García Villa’s “I, it, was, that, saw,” and transfers their coordinates through a stencil into mung bean sprouts on black gulaman. The germinating punctuation turns Villa’s cultivatory image into a temporary domestic response to agricultural and water anxiety around the developing 2026 El Niño; the interface lets readers fade between the source punctuation and its living transfer.",
      links: [
        { label: "Open Poem", url: "https://xyhtamura.github.io/acommapoem/" },
      ]
    }
  },
{
    kind: "set",
    main: {
      id: "of-another-shore",
      title: "Of Another Shore",
      year: "2025→",
      tags: ["intermedia suite"],
      media: [
        { type: "image", src: "../img/works/of-another-shore.jpg", label: "Moon, window, and scattered links on the pink sky map" },
        { type: "video-loop", src: "../card/EDI.mp4", label: "suite video fragment" },
        { type: "image", src: "../card/threefloor.jpeg", label: "Handwritten verse over a pastel stairway in three floor home" }
      ],
      blurb: "An intermedia suite linking electronic literature, experimental pop, videopoetry, web art, performance scores, and simulations through a decentralized hypertext. Its shore is the present: a boundary where personal, ancestral, geological, virtual, remembered, and speculative times remain adjacent but inaccessible to one another. Individual works use that structure to test how identity and inheritance are assembled across incompatible media and temporal scales.",
      links: [
        { label: "Launch Suite", url: "https://xyhtamura.github.io/of-another-shore/" }
      ]
    },
    children: [
      {
        kind: "panels",
        label: "Suite Extensions & Artifacts",
        panels: [
          {
            id: "insulae-incognita",
            title: "Insulae Incognitae",
            year: "2025→",
            tags: ["intermedia", "algorithmic poetry", "installation", "web art"],
            exhibitions: [
              {
                type: "Exhibited at",
                venue: "98B Collaboratory",
                event: "proposal for (an)other history",
                details: "— Physical installation with Orange Pi and monitor. Curated by Dayang Yraola.",
                year: "2025"
              }
            ],
            blurb: "A media art algorithmic poem generating a digital archipelago constructed from special Unicode characters and historical scripts of cultures holding precolonial contact with Manila.",
            links: [
              { label: "Open Poem", url: "https://xyhtamura.github.io/insulae-incognitae/" },
              { label: "Exhibition Note", url: "https://www.dayangyraola.com/2025/07/proposal-for-another-history-98b-fub-9.html" },
              { label: "98B Collaboratory", url: "https://www.instagram.com/98bcollaboratory/" }
            ]
          },
          {
            id: "whisper-house",
            title: "Whisper House",
            year: "2025→",
            tags: ["conceptual performance", "score", "soundscape"],
            blurb: "A score for four performers, designated as guests, inside an empty house. Frying an egg, turning encyclopedia pages, listening at doors, and cooing into rooms organize domestic actions into a quiet, distributed soundscape.",
            links: [
              { label: "View Score", url: "https://xyhtamura.github.io/whisperhouse/" }
            ]
          }
        ]
      }
    ]
  },
  {
    kind: "piece",
    piece: {
      title: "Table of Metalloids",
      year: "2024→",
      tags: ["hypertext", "e-lit", "HTML"],
      media: [
        { type: "image", src: "../card/table.jpeg", label: "interface — hue field editor" }
      ],
      blurb: "An interactive literature collection organized as a periodic table of the seven metalloids. Each element’s physical and chemical properties constrain a different work—New Weird fiction, body horror, kinetic poetry, science writing, nonfiction, or prose poetry—about objects including termite symbiosis, programmable skin, undersea cables, metallic wolves, and radioactive decay.",
      links: [
        { label: "Table of Metalloids", url: "https://xyhtamura.github.io/table-of-metalloids/" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      id: "manifest",
      title: "Manifest",
      year: "2024–2025→",
      tags: ["short film", "videopoem", "live score", "collaboration", "Pacific"],
      collaborators: "Bea Mariano", 
      exhibitions: [
        {
          type: "Presented at",
		  venue: "WHYNoT",
          event: "On the Verge",
          year: "2025"
        },
        {
          type: "Presented at",
		  venue: "Search Mindscape Foundation / Immersive Art",
          event: "Of Echoes and Currents",
          year: "2024"
        }
      ],
      media: [
        { type: "image", src: "../img/works/manifest.jpg", label: "live score performance with projection" },
        { type: "image", src: "../img/works/manifest-screening.png", label: "Manifest audience screening" },
        { type: "image", src: "../card/manifest.jpeg", label: "film still: oceanic archive" }
      ],
      blurb: "A short film and videopoem made with Bea Mariano, accompanied by my live score. It stitches the wreck of the USS Samuel B. Roberts, Manila construction sites, archival photographs, handwashing footage, microorganisms, and ocean imagery to examine how American military history remains embedded in Philippine development. The title connects cargo records, apparitions, futures made material, and manifest destiny; construction workers rotated sideways become divers moving through the same Pacific archive.",
      links: [
        { label: "Manifest", url: "https://vimeo.com/1019003508" }, 
        { label: "Bea Mariano", url: "https://www.beamariano.com/" }
      ]
    }
  },

  {
    kind: "piece",
    piece: {
      id: "cornice",
      title: "Cornice",
      year: "2026",
      tags: ["art game", "ASCII terrarium", "web art", "generative audio", "cyberpunk"],
      exhibitions: [
        {
          type: "Exhibited at",
          venue: "Misprint Coffee Commons, Escolta",
          event: "TOUCH-SCREEN (Somewarez)",
          details: "Included in the 5-in-1 arcade multicart loaded into the arcade cabinet. Curated by Agu Crisostomo and Nissie Arcega.",
          year: "November 2026"
        }
      ],
      blurb: "A browser-based poem, art game, and ASCII terrarium set on a nocturnal balcony above an impossible city. WASD movement, inspectable textual specimens, movable objects, randomized vistas, changing weather, and a reactive sound engine make the terminal window behave as a small ecology.",
      links: [
        { label: "Launch Game", url: "https://xyhtamura.github.io/cornice" },
        { label: "TOUCH-SCREEN", url: "https://www.instagram.com/p/Dfbs9KQo-lK/?img_index=1" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      id: "media",
      title: "Media",
      year: "2026",
      tags: ["virtual exhibit", "sculpture", "intermedia", "electronic literature"],
      media: [
        { type: "image", src: "../media/media.png", label: "gelatin poem — virtual exhibit" }
      ],
      blurb: "A physical gelatin poem and an interactive browser counterpart. Four clear gel strata suspend fragments of cut-up documents so depth determines which texts remain legible; the interface models the same block and lets readers change its virtual cut depth to expose lower layers.",
      links: [
        { label: "Open Exhibit", url: "https://xyhtamura.github.io/media/" }
      ]
    }
  },
  {
  kind: "panels",
  sec: { id: "literature", label: "Literature" },
  panels: [
    {
      id: "plasticoid",
      title: "Plasticoid",
      year: "2024→",
      tags: ["cyberpoetry", "digital collage", "docupoetry"],
      media: [
        { type: "video-loop", src: "../card/plasticoid.mp4", label: "Plasticoid hypertext collage" }
      ],
      blurb: "A hypertext collage poem whose images and text fragments link outward to academic papers, public-domain archives, found media, recordings, forums, discarded materials, and commercial packaging. Citation is both structure and subject: the linked fragments model identity as an arrangement of references shaped by academia, plastics, capitalism, globalization, and ecological crisis.",
      links: [
        { label: "Plasticoid", url: "https://xyhtamura.github.io/plasticoid/" }
      ]
    },
    {
      id: "shook",
      title: "Shook",
      year: "2024→",
      tags: ["electronic literature", "videopoetry", "docupoetry", "web art", "disaster"],
      media: [
        { type: "image", src: "../img/shook1.jpg", label: "browser-based disaster interface" },
        { type: "image", src: "../img/shook2.jpg", label: "browser-based disaster interface" },
        { type: "image", src: "../img/shook3.jpg", label: "browser-based disaster interface" }
      ],
      blurb: "An ongoing suite of electronic literature, videopoetry, docupoetry, and web art about the afterlives of disaster from a Filipino-Japanese perspective. The 1990 Luzon earthquake, 2011 Tōhoku earthquake, and 2020 Taal eruption organize works about the post-Marcos state, Japan’s Lost Decades, the pandemic-era internet, family memory, and inherited trauma. Browser poems, movable windows, archival video, blackout editing, and Windows XP interfaces make each geological rupture a point from which different historical times are read.",
      links: []
    },
    {
      id: "galvanism",
      title: "Galvanism",
      year: "2025",
      tags: ["web poetry", "electronic literature", "body porosity", "infrastructure", "Philippines"],
      media: [
        { type: "image", src: "../img/works/galvanism.jpg", label: "web sequence — conductive body" }
      ],
      blurb: "A web-based poetic sequence about body porosity in the 2000s Philippines. A Filipino-Japanese neuroqueer speaker conducts television, dial-up internet, typhoons, political unrest, language, ghosts, floods, and voltage; electricity links nervous sensation to infrastructure, weather, media, and empire.",
      links: [
        // { label: "Galvanism", url: "..." }
      ]
    },
	{
      title: "Where You Were Last Seen",
      year: "2025",
      tags: ["textual-visual art", "drawing", "maps", "asemic writing", "disappearance"],
      media: [
        { type: "image", src: "../img/works/where-you-were-last-seen.jpg", label: "textual-visual work — disappearance map" }
      ],
      blurb: "Three textual-visual works combining hand and digital drawing, maps, diagrams, manipulated photographs, poetry, prose, and asemic writing. Police diagrams, scrapbooks, and hand-drawn cartography supply formats for recording disappearance through traces and uncertainty without converting it into death or recovery.",
      links: [
        // { label: "Where You Were Last Seen", url: "..." }
      ]
    }
  ]
},

  {
    kind: "piece",
    piece: {
      title: "Piyesta Plaza",
      year: "2025",
      tags: ["vaporwave", "hauntology", "listening event", "Filipino cultural memory", "live audiovisual performance"],
      collaborators: "Mono by Phono",
      exhibitions: [
        {
          venue: "Mono by Phono",
          event: "Piyesta Plaza",
          year: "2025"
        },
        {
          venue: "Mono by Phono",
          event: "Piyesta Plaza 1985–1995 Airwaves",
          year: "2025"
        }
      ],
      media: [
        { type: "video-loop", src: "../card/mono.mp4", label: "live audiovisual set — archival airwaves" },
		{ type: "image", src: "../card/vaporwave.jpeg", label: "live audiovisual set — archival airwaves" }
      ],
      blurb: "A vaporwave listening and social gathering hosted by Mono by Phono, using archival sound, image, fashion, commercials, and film footage to organize programs around Philippine cultural memory. Sets move among 1990s OPM, 1980s ballads, Martial Law-era disco, Manila Sound, film soundtracks, and folk songs. The project later became Piyesta Plaza 1985–1995 Airwaves, an album and live audiovisual performance about Philippine pop culture, People Power and its aftermath, and the early-1990s earthquakes.",
      links: [
	  { label: "Piyesta Plaza", url: "https://www.instagram.com/piyesta_plaza/" },
       { label: "Mono by Phono", url: "https://www.instagram.com/monobyphono/" }
       
      ]
    }
  },


  {
    kind: "grid",
    sec: {
      id: "short-works",
      label: "Short Works Portfolio",
    },
    pieces: [
      {
        id: "cutline",
        title: "CUTLINE",
        year: "2026",
        blurb: "An open generative poetry deck assembled live from outside language. Each draw queries keyless sources, cuts retrieved fragments into a poem, builds a collage from public image searches, and returns its synthesized title to the deck; operator cards can replace, reinterpret, return, mash, or skip cards in the reading.",
        tags: ["generative poetry", "electronic literature", "live collage"],
        links: [
          { label: "Open Deck", url: "https://xyhtamura.github.io/cutline/" }
        ]
      },
      {
        title: "Chanidae",
        year: "2025",
        blurb: "A web-based slide poem presented through animated text fragments, blue gradients, and subtitle-like placement. Arrow, swipe, and keyboard navigation pace the text across screens associated with water, depth, and disappearance.",
        tags: ["web-based", "slide poem", "electronic literature"]
      },
      {
        id: "love-letter",
        title: "LOVE-LETTER-FOR-YOU.TXT",
        year: "2025",
        blurb: "An algorithmic poem based on the ILOVEYOU virus, written through its creator's imagined persona and a postcolonial account of internet access and desire. Its words are replaced one by one with ILOVEYOU until the phrase overtakes the text and the poem performs its own viral collapse.",
        tags: ["algorithmic poem", "electronic literature", "generative text"],
        links: [
          { label: "Run It", url: "https://xyhtamura.github.io/loveletterforyou/" }
        ]
      },
      {
        id: "443am",
        title: "4:43 A.M.",
        year: "2025",
        blurb: "A lo-fi spoken-word poem recorded on a phone during an early-morning walk. Breath, footsteps, and traffic hold together a roadside animal death and an eroticized approaching runner, placing observation, fantasy, desire, violence, and complicity in the same field recording.",
        tags: ["spoken word", "field recording", "sound sketch"],
        links: [
          { label: "Listen", url: "https://xyhtamura.github.io/443am.mp3" }
        ]
      },
      {
        title: "Uniform",
        year: "2025",
        blurb: "Animated asemic writing short",
        tags: ["animation", "asemic writing", "video"]
      },
      {
        title: "72 Munting Panahon",
        year: "2025",
        blurb: "An interactive web timeline and timekeeper presenting a Filipino adaptation of the Japanese 72 microseasons (七十二候).",
        tags: ["interactive timeline", "web", "generative"]
      },
	  {
        title: "KuboCities",
        year: "2025",
        blurb: "An interactive GeoCities-style poem using GIFs, guestbooks, CRT glitches, and Web 1.0 layouts to archive millennial Manila. References to the EDSA revolts, pirated software, postcolonial technology, and urban mythology treat the early web as both personal memory and historical interface; visitor submissions can alter the archive.",
        tags: ["digital poem", "interactive", "web 1.0"]
      }
    ]
  },
  // --------------------------------------------------
  // 2. SECTION: MUSIC
  // --------------------------------------------------
  {
    kind: "divider",
    sec: {
      id: "music",
      label: "Music",
      description: "Electronic, experimental, and vocal works."
    }
  },
  {
    kind: "piece",
    piece: {
      id: "aftergreen",
      title: "Aftergreen",
      year: "2026",
      tags: ["music", "album", "cleancore", "ambient", "drone", "new age", "as Cyberpaean"],
      media: [
        { type: "image", src: "../img/works/aftergreen.jpg", label: "Aftergreen album cover art" }
      ],
      blurb: "A cleancore, ambient, and drone album exploring hyper-sanitized consumer soundscapes, bathroom rituals, and synthetic hygiene. Conceived in 2016 as a sonic definition of cleancore and completed in 2026, the album imagines a journey through a speculative spa designed for bathing. Constrained by the pitch set [0, 2, 4, 5, 7, 9] alongside quartal and quintal harmonies, the music balances sterile General MIDI sound fonts and sample-player presets against warm analog drones, expansive low-passed reverbs, and organic field recordings of water, steam, and flora.",
      links: [
        { label: "Listen to Aftergreen", url: "https://xyhtamura.github.io/cyberpaean/aftergreen/" },
        { label: "Bandcamp", url: "https://cyberpaean.bandcamp.com/album/aftergreen" }
      ]
    }
  },
{
    kind: "piece",
    piece: {
      title: "Pacing To",
      year: "2015",
      tags: ["Synthpop", "Vaporpop", "Collaboration", "Album Art"],
      media: [
        { type: "image", src: "../card/masm.jpeg", label: "film still — oceanic archive" },
		{ type: "image", src: "https://f4.bcbits.com/img/0004708717_10.jpg", label: "film still — oceanic archive" },
		{ type: "youtube", id: "ffGUR_9GX6E" }
      ],
      blurb: "A six-track synthpop and vaporpop EP made with Brazilian artist MASM, combining industrial music, bossa nova, trap EDM, eurodance, R&B, and minimalism through deliberately degraded playback. I co-wrote, sang, produced, mixed, mastered, and designed the album art, combining 3D and vector graphics with paper, VHS, and digital damage.",
      links: []
    }
  },

  {
    kind: "grid",
    sec: {
      id: "music",
      label: "Selected Tracks & Audio",
    },
    pieces: [
      {
        id: "landline",
        title: "a landline imagining a line probe during a storm",
        year: "2026",
        blurb: "An algorithmic sound piece that performs its own score in the browser, drawing a seed, duration, and storm per visit. A telephone line degrades across the performance while a modem attempts connection; each attempt synthesises ITU-T Recommendations (V.8 answer tone, V.34 line probe, V.21 capability exchange) directly from published definitions, measures the subscriber loop channel, and negotiates transmission rates in real time as weather worsens.",
        tags: ["algorithmic composition", "telecommunications", "sound art", "ITU-T", "browser synthesis", "Web Audio"],
        links: [
          { label: "Launch Piece", url: "https://xyhtamura.github.io/landline/" },
          { label: "Score (PDF)", url: "https://xyhtamura.github.io/landline/landline.pdf" },
          { label: "Reference Audio (FLAC)", url: "https://xyhtamura.github.io/landline/landline.flac" }
        ]
      },
      {
        id: "desiderata",
        title: "Desiderata",
        year: "2026",
        blurb: "Drone ambient made purely from manipulated voice and breath. Microtonally vocoded with oceans and insects, layered, stretched, recorded in odd places, and sampled (including speech synthesis) to produce a cyborg flesh-scape.",
        tags: ["Drone Ambient", "Vocal Synthesis", "Album"],
        exhibitions: [
          {
            type: "Selected for",
            venue: "The Wrong Biennale",
            event: "The Wrong Eclipse",
            details: "— 24-hour online sound exhibition. Curated by David Quiles Guilló.",
            year: "12 August 2026"
          }
        ],
        links: [
          { label: "Bandcamp", url: "https://xyhtamura.bandcamp.com/album/desiderata" },
          { label: "The Wrong Eclipse", url: "https://thewrong.org" }
        ]
      },
      {
        title: "Open Play Assembly 2",
        year: "2026",
        blurb: "Open Play Assembly 2 was a curated live free-improvisation performance organized by Joee Mejias, featuring Xyh on voice and synthesizer with bower gra! on processed electric violin and Blend Earth on electronics, loops, effects, and Filipino instruments. The set moved through loose sections: bright folktronica, moody violin-synth call-and-response, and a final ambient sound bed.",
        tags: ["Live Performance", "Free Improvisation", "Vocal & Synth"]
      },
      {
        id: "theia",
        title: "Theia",
        year: "2025",
        blurb: "Voice, synth, and drum piece sung from the perspective of the colliding protoplanet Theia — microtonal melody, guttural vocalization, voice-electronic hybridization.",
        tags: ["Microtonal", "Voice & Synth", "Eosforos", "as xyhtochrome"],
        exhibitions: [
          {
            type: "Selected for",
            venue: "The Wrong Biennale",
            event: "The Wrong Eclipse",
            details: "— 24-hour online sound exhibition. Curated by David Quiles Guilló.",
            year: "12 August 2026"
          }
        ],
        links: [
          { label: "Eosforos on Bandcamp", url: "https://xyhtochrome.bandcamp.com/album/eosforos" },
          { label: "The Wrong Eclipse", url: "https://thewrong.org" }
        ]
      },
      {
        title: "Sail",
        year: "2023",
        blurb: "Released as Cye Tamura. A piano driven pop ballad.",
        tags: ["Pop Ballad", "Piano"]
      },
      {
        title: "Lie",
        year: "2012–2018",
        blurb: "A meterless song built from multiplied harp recordings, granular synthesis, ocean field sound, and a voice that distorts into the instrumental field. The siren is treated as a digitally mediated voice whose source cannot be separated from its transmission.",
        tags: ["Experimental", "Granular Synthesis"]
      },
      {
        title: "Know Me Do",
        year: "2012–2018",
        blurb: "An IDM-pop song combining synthesized kicks, household recordings, musique concrète edits, soft distortion, and a hybrid acoustic-electronic plucked instrument. Its blabber-like lyrics place surveillance inside an unstable field of digital and analog sound objects.",
        tags: ["IDM Pop", "Musique Concrète"]
      },
      {
        title: "Hyacinth",
        year: "2012–2018",
        blurb: "A total-serial song setting a shrill head-voice melody against a repeating synthesizer loop in 7/4.",
        tags: ["Total Serialism", "Experimental"]
      },
      {
        title: "PT01 (Perihelion)",
        year: "2012–2018",
        blurb: "A short singer-songwriter piece in which a square-wave-like synthesizer and programmed beat take the accompanying roles usually assigned to guitar and drum kit.",
        tags: ["Synthpop", "Singer-Songwriter"]
      },
      {
        title: "Meiosis",
        year: "2009",
        blurb: "Asian Composer's League · instrumental electronic music based on simple waveforms, Philippine gongs, and vertical composition",
        tags: ["Instrumental", "Electronic"]
      }
    ]
  },

// --------------------------------------------------
  // SECTION: THEATER
  // --------------------------------------------------
  {
    kind: "divider",
    sec: {
      id: "theater",
      label: "Theater",
      description: "Performance, libretto, playwrighting, live streaming production, and theatrical experiments."
    }
  },
   {
    kind: "piece",
    piece: {
      id: "biopsy",
      title: "Biopsy",
      year: "2026",
      tags: ["playwriting", "experimental theater", "body horror", "institutional critique"],
      blurb: "An experimental play set in a pandemic-era biopsy room where three forgotten tumors—Glioblastoma, Meningioma, and Hematoma—become conscious and perform the roles of doctors, patients, administrators, and staff. Their biomass grows into a hospital of flesh, wires, mold, and paperwork; medical realism, bureaucratic absurdity, and body horror model how care, debt, migration, and public health assign people to institutional roles.",
      links: []
    }
  },
  {
    kind: "piece",
    piece: {
      id: "dice-cult",
      title: "The Dice Cult",
      year: "2020→",
      tags: ["virtual performance", "actual play", "TTRPG", "live streaming"],
      exhibitions: [
        {
          type: "Streamed on",
          venue: "Twitch & YouTube",
          event: "Serialized Tabletop Performances",
          year: "2020→"
        }
      ],
      blurb: "An actual play streaming collective producing serialized tabletop roleplaying performances using systems such as D&D 5e, Call of Cthulhu, and Vampire: The Masquerade. Roles encompassed live acting, long-form improvisation, character costuming, and remote ensemble storytelling, alongside full production support: video and audio editing, background music, soundscape creation, stream asset design, and community moderation.",
      links: [
        { label: "YouTube Channel", url: "https://www.youtube.com/@TheDiceCult/videos" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      id: "magic-staff",
      title: "The Magic Staff",
      year: "1999",
      tags: ["musical theater", "performance", "libretto", "songwriting"],
      exhibitions: [
        {
          type: "Staged at",
          venue: "Meralco Theatre",
          year: "1999"
        }
      ],
      blurb: "A full-scale musical production conceived and written at age nine, where I served as librettist, songwriter, and lead actor. Staged in collaboration with prominent figures in Philippine theatre, including Fides Cuyugan-Asensio, Bernardo Bernardo, and Monique Wilson.",
      links: [
        { label: "watch", url: "https://www.youtube.com/watch?v=R4hyaAySjG0" },
        { label: "Philstar Press", url: "https://www.philstar.com/pilipino-star-ngayon/showbiz/2000/11/04/118632/gifted-children-san-sila-galing-" }
      ]
    }
  },

// --------------------------------------------------
  // SECTION: FASHION
  // --------------------------------------------------
  {
    kind: "divider",
    sec: {
      id: "fashion",
      label: "Fashion",
      description: "Clothing, accessories, wearable objects, and body-based design."
    }
  },
  {
    kind: "piece",
    piece: {
      id: "titanopsis",
      title: "Titanopsis calcarea bizarre",
      year: "2018",
      tags: ["fashion"],
      collaborators: "George Palmos",
      media: [
        { type: "image", src: "../tcb.jpg", label: "the complete Titanopsis wearable suite" },
        { type: "image", src: "../img/TitanopsisRing.jpg", label: "the iridescent cockroach ring worn on a hand" }
      ],
      blurb: "Developed over several months for a succulent-themed wedding, this head-to-toe suite began with beige nail polish with green shimmer and a photograph of stone-like Titanopsis calcarea. Acid green, steel blue, brick red, and greyed beige move across a wavy appliquéd coat, metallic innerwear, neon trousers with asymmetrical folds, hair, makeup, nails, a modified kitchen glove, and an iridescent cockroach ring made from a multichrome-coated plastic toy. Xyh developed the concept, palette, silhouette, sketch, styling, cosmetics, and accessories; George Palmos collaborated on garment design and construction.",
      links: [
        { label: "Open CV Entry", url: "https://xyhtamura.github.io/#titanopsis" }
      ]
    }
  },

// --------------------------------------------------
  // SECTION: TECHNOLOGY
  // --------------------------------------------------
  {
    kind: "divider",
    sec: {
      id: "technology",
      label: "Technology",
      description: "Creative tools, instruments, software, web systems, experimental interfaces, and speculative technical prototypes."
    }
  },
  {
    kind: "piece",
    piece: {
      id: "xyh-fonts",
      title: "Xyh Fonts",
      year: "2026",
      tags: ["typography", "type design", "display fonts", "design", "type specimen", "Latin-1"],
      blurb: "Four original Latin display typefaces: narrow Bract, broad Sump, oblique Skirl, and heavy upright Lode with unequal polygonal chambers. Each maps 346 codepoints with accents, mark stacking, fitted spacing, and four contextual states. The collection includes an interactive specimen and downloadable TTF, WOFF, and WOFF2 files.",
      media: [
        { type: "image", src: "../img/works/xyh-fonts-four-faces.jpg", label: "Bract, Sump, Skirl, and Lode displaying the same words, accents, and numerals" }
      ],
      links: [
        { label: "Open Specimen", url: "https://xyhtamura.github.io/fonts/" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      id: "catchment",
      title: "Catchment",
      year: "2026",
      tags: ["particle physics", "arcade game", "detector aperture", "Particle Data Group", "physical installation", "Raspberry Pi"],
      blurb: "A particle-catcher arcade game and physical detector panel driven by Particle Data Group physics tables. Particles fall through a magnetic field where charge determines curvature and momentum sets the bend radius. Players steer a detector aperture across three quantum-number channels—charge (colour), parity (fill), and spin (shape)—absorbing matching particles into a six-slot detector stack where real decay lifetimes, matter-antimatter annihilation, pair production, and nuclear binding govern reactions before pile-up. Neutrinos pass as missing energy, free quarks hadronize into jets, and an in-game model card documents experimental provenance versus play idealizations.",
      links: [
        { label: "Play Game", url: "https://xyhtamura.github.io/catchment/" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      id: "unbounded-organ",
      title: "The Unbounded Organ",
      year: "2026",
      tags: ["digital waveguide", "physical modeling", "categorical drift", "acoustic cutoff", "offline render", "practice-led research"],
      media: [
        { type: "image", src: "../img/unboundedorgan1.png", label: "The Unbounded Organ interface showing pipe length controls, harmonic modes, and reference lengths" },
        { type: "image", src: "../img/unboundedorgan2.png", label: "The Unbounded Organ explainer showing the invariant waveguide recursion and 1D wave equation" }
      ],
      blurb: "A digital waveguide instrument and pipe organ model evaluated without range restriction, spanning pipe lengths from 8.575 mm to 40,075 km and rendered at its true rate. The same 1D physical waveguide specification produces three distinct acoustic categories as mode density increases: a musical note at human scale, a diffuse echo across kilometres, and a continuous ultra-slow drift at planetary scale. Compares physical atmospheric cutoff with digital medium constraints and renders offline audio with Markdown score export. Accompanied by the practice-led research paper Composition Without Audition, which argues that computational specifications of physical acoustics can be complete as musical compositions without phenomenal audition.",
      links: [
        { label: "Launch Instrument", url: "https://xyhtamura.github.io/unbounded-organ/" },
        { label: "Read Explainer", url: "https://xyhtamura.github.io/unbounded-organ/explainer.html" },
        { label: "Read Paper", url: "https://www.researchgate.net/publication/414228002_Composition_Without_Audition" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      id: "lamp-for-stilling-the-sun",
      title: "Lamp for Stilling the Sun",
      year: "2026",
      tags: ["light instrument", "stroboscopic", "flicker", "frequency drift", "visual perception"],
      blurb: "A browser light instrument with adjustable 4–18 Hz flicker, frequency drift, duty-cycle jitter, brightness, color temperature, and masks. Optional network seeding and camera feedback are off by default.",
      links: [
        { label: "Launch Instrument", url: "https://xyhtamura.github.io/lamp-for-stilling-the-sun/" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      id: "element-projections",
      title: "Element Projections",
      year: "2026",
      tags: ["periodic table", "PCA", "dimensional reduction", "ordering keys", "chemical property space", "distortion metrics"],
      blurb: "An interactive exploration of the periodic table of chemical elements as a two-dimensional projection of multidimensional property space. Formulates every layout as a pair of (ordering key, wrap rule), allowing users to switch between classical tables, chemical property PCA (Besalú 2013), Mendeleev number scales, and Archimedean spirals while measuring residual displacement vectors, Sneath atypicality, and topological neighborhood preservation.",
      links: [
        { label: "Launch Explorer", url: "https://xyhtamura.github.io/element-projections/" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      id: "stanzuary",
      title: "Stanzuary",
      year: "2026",
      tags: ["3D text editor", "spatial writing", "Tabota", "PNG export"],
      blurb: "A browser-based 3D text editor for writing and arranging text as spatial objects. Users can style fragments and move, rotate, or extrude them in three dimensions, then export the view as a transparent PNG or exchange the scene as Stanzuary JSON or portable .tabota events.",
      links: [
        { label: "Launch Editor", url: "https://xyhtamura.github.io/stanzuary/" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      id: "w2xdx",
      title: "W2XDX",
      year: "2026",
      tags: ["experimental television", "space-filling curves", "multipath channel", "signal receiver"],
      blurb: "An experimental television instrument that threads a luminance field along six space-filling scan curves, transmits the resulting waveform through a phenomenological multipath atmosphere, then recovers sync and reconstructs the picture. The same delayed echo becomes a raster ghost, Hilbert blur, or scattered snow because each standard maps one-dimensional signal time to two-dimensional space differently.",
      links: [
        { label: "Launch Receiver", url: "https://xyhtamura.github.io/w2xdx/" }
      ]
    }
  },
{
  kind: "set",
  main: {
    id: "anexacta",
    title: "Anexacta",
    year: "2026→",
    tags: ["equation-first synthesis", "spectral math", "Web Audio"],
    blurb: "A set of equation-first synthesizers that expose spectral structure, tuning, modulation, and feedback as editable mathematics.",
    links: [
      { label: "Open Collection", url: "https://xyhtamura.github.io/anexacta/" }
    ]
  },
  children: [
    {
      kind: "panels",
      label: "Instruments",
      panels: [
        {
          id: "aliquoto",
          title: "Aliquoto",
          year: "2026",
          tags: ["additive synthesis", "spectral grammar", "microtonal"],
          blurb: "A pure additive synthesizer for writing spectral series as summations, envelopes, and conditionals. Its offline equation parser and phase-exact AudioWorklet support fractional, irrational, subharmonic, and drift-modulated partial ratios.",
          links: [
            { label: "Launch Instrument", url: "https://xyhtamura.github.io/anexacta/aliquoto/" }
          ]
        },
        {
          id: "cella",
          title: "Cella",
          year: "2026",
          tags: ["resonator bank", "spectral math", "microtonal"],
          blurb: "A resonant additive synthesizer that maps custom equations onto a noise-driven resonator bank, with painted partials, Gaussian, Lorentzian, or Voigt spectral distributions, microtonal macro-detuning, and offline WAV rendering.",
          links: [
            { label: "Launch Instrument", url: "https://xyhtamura.github.io/anexacta/cella/" }
          ]
        },
        {
          id: "moire",
          title: "Moire",
          year: "2026",
          tags: ["phase modulation", "mathematical grammar", "live codegen"],
          blurb: "A phase-modulation synthesizer that replaces box-and-wire algorithm charts with live equations, arbitrary operator graphs, feedback loops, continuous drift, and non-integer ratios.",
          links: [
            { label: "Launch Instrument", url: "https://xyhtamura.github.io/anexacta/moire/" }
          ]
        },
        {
          id: "physa",
          title: "Physa",
          year: "2026",
          tags: ["memristive synthesis", "stateful dynamics", "microtonal", "vocal processing", "formants"],
          blurb: "A stateful charge-controlled memristor synthesizer and vocal processor built as a single-file browser instrument. It models dynamic, history-dependent resistance curves over a shared drive substrate, featuring a constant-Q voice filterbank, parallel capacitance (mould), senescence (surface wear), colony scaling, and unified Synth/Voice views.",
          links: [
            { label: "Launch Instrument", url: "https://xyhtamura.github.io/physa/" }
          ]
        }
      ]
    }
  ]
},
{
  kind: "piece",
  piece: {
    id: "driftham",
    title: "DriftHam",
    year: "2026",
    tags: ["internet radio", "generative listening", "browser-native", "radio-browser", "listening toy"],
    blurb: "An internet-radio drift device that moves through live stations from the Radio Browser database, holding each for a randomized interval before crossfading or cutting onward. Listeners can hold or skip stations, annotate favorites, and export the session as a plain-text tasting log.",
    links: [
      { label: "Launch App", url: "https://xyhtamura.github.io/driftham" }
    ]
  }
},


  {
kind: "piece",
piece: {
id: "binlod",
title: "Binlod",
year: "2026",
tags: ["granular MIDI", "event generator", "composition tool", "Tabota", "rhythm"],
blurb: "An event-domain granular MIDI generator. Each input note remains as a pinned anchor while density, spread, profile, velocity jitter, and seed controls generate a reproducible cloud around it for drums or pitched instruments.",
links: [
{ label: "Launch App", url: "https://xyhtamura.github.io/binlod" }
]
}
},

  {
    kind: "piece",
    piece: {
      id: "tabota",
      title: "TaboTa",
      year: "2025",
      tags: ["composition tool", "notation language", "microtonal", "polymetric", "web audio"],
      blurb: "A post-MIDI composition tool and JSON notation for microtonal, polymetric, and time-based media. Its editors draw held tones, glides, pitch contours, and voice assignments; Cycla builds recursive subdivision grammars and exports .cyc time maps. TaboTa translates among beats, seconds, unordered cues, frequencies, categories, and instructions: where .scl files tune pitch, .cyc files tune time.",
      links: [
        { label: "Launch Instrument", url: "https://xyhtamura.github.io/tabota/" }
      ]
    }
  },
  {
    kind: "set",
    main: {
      id: "hindcasts",
      title: "Hindcasts",
      year: "2025–2026→",
      tags: ["Software Suite", "Acausal DSP", "Un-live Effects"],
      blurb: "A suite of offline audio and video effects that process a static file as a complete span. Whole-file access allows an effect to respond before an event, filter in both temporal directions, measure across passes, and optimize against the file's full distribution.",
      media: [{ type: "image", src: "../img/works/hindcasts.jpg", label: "Hindcasts index causality readout display" }]
    },
    pieces: [
      {
        title: "Metachamber",
        year: "2026",
        tags: ["gap-aware reverb", "acausal decay", "envelope follower", "masking credit", "offline WAV bounce"],
        blurb: "An offline reverb that maps each event's release-to-next-onset gap, then fits or ducks its tail to the available span. The next event's level supplies masking credit, so inaudible spill need not be suppressed."
      },
      {
        title: "Pythia",
        year: "2025–2026",
        tags: ["acausal granular delay", "sidechain lookahead", "BPM sync", "pitch & pan spray", "offline WAV bounce"],
        blurb: "An acausal granular delay and sidechain processor that reads both files before rendering. A control signal supplies a future amplitude envelope; a source signal supplies pristine taps or grains, with negative delay, lookahead ducking, tempo-synced time, feedback, pitch, and pan controls."
      },
      {
        title: "Sounder",
        year: "2025",
        tags: ["un-live compressor", "depth · dynamics", "web audio"],
        blurb: "An offline dynamics processor that measures the file's amplitude distribution and maps it to a drawn transfer curve. The RMS window moves continuously from sample-level waveshaping to whole-file normalization."
      },
      {
        title: "Prolepsis",
        year: "2026",
        tags: ["acausal feedback field", "video processing", "framesmear"],
        blurb: "A video feedback field computed across a complete clip. Future and past frames can feed the current frame, producing trails before events and symmetric zero-phase wakes; rendered frames are cached for immediate scrubbing."
      }
    ]
  },
{
    kind: "set",
    main: {
      title: "Sgueltch",
      year: "2025",
      tags: ["Software Suite", "Aesthetic Philosophy", "Tool Design"],
      blurb: "A software suite built on the observation that digital errors inherit the geometry of the systems that fail. Its tools replace raster rows, codec blocks, and fixed glyph metrics with blobs, Voronoi territories, filaments, wet fields, or independent vectors, so corruption can seep, spread, and decay."
    },
    pieces: [
      {
        title: "Gurgulator",
        year: "2025",
        tags: ["Granular Resynthesis", "Web Audio"],
        blurb: "A browser-based granular resynthesizer tuned for gurgling sounds. It turns a loaded sample into irregular pitch bends, time warps, overlapping bursts, and filter movement, then feeds the result through convolution reverb.",
      },
      {
        title: "Pixel Lesions",
        year: "2025",
        tags: ["Image Processing", "Pixel Sorting"],
        blurb: "Pixel sorting confined to expanding lichen-, mycelium-, dendrite-, or slime-mold-shaped regions. Growth topology replaces the raster row or column as the sorting path.",
      },
      {
        title: "SiltCRT",
        year: "2025",
        tags: ["Shader Tool", "Interactive Image"],
        blurb: "A shader that replaces the regular RGB-triad lattice with silt cells, Gaussian bodies, or weighted Voronoi territories; a block grid remains as a control. Geometry and signal memory vary independently, combining dry refresh, remanence, or advected wet feedback with turbulence, chromatic bleed, Kawase bloom, and subtractive Umbra.",
      },
	        {
        title: "TypeBojangler",
        year: "2025",
        tags: ["typography", "SVG tool", "organic noise", "generative graphics"],
        blurb: "A text renderer that treats each character as an independently perturbed vector object. Seeded controls vary size, rotation, spacing, baseline, color, opacity, blur, breathing, and chromatic ghosts; users can load OTF or TTF fonts and export SVG or PNG.",
        links: [
          { label: "Launch App", url: "https://xyhtamura.github.io/typebojangler/" }
        ]
      },
      {
        id: "syncytium",
        title: "Syncytium",
        year: "2026",
        tags: ["cell growth", "geodesic voronoi", "video effect", "structure tensor", "acausal rendering"],
        blurb: "A video effect and generative tissue engine that derives cell membranes from an image's structure tensor instead of inking contours. Geodesic Voronoi colonies pool inside anatomical compartments, and Lag Graft allows bodies to sample past or future donor frames while membranes follow the present.",
        links: [
          { label: "Launch App", url: "https://xyhtamura.github.io/sgueltch/syncytium/" }
        ]
      }
    ]
	
  },
{
    kind: "set",
    main: {
      id: "goopcodecs",
      title: "goopCodecs",
      year: "2026→",
      tags: ["Software Suite", "Databending Codecs", "Substrate Distortion"],
      media: [
        { type: "image", src: "../img/works/sgueltch.jpg", label: "goopCodecs format interface" }
      ],
      blurb: "Browser-based codecs and native file formats built for databending. Ooid stores Gaussian blobs, Scute stores Voronoi territories, Vermis stores samples along a Hilbert filament, and Urumizuri stores a wet-state ink matrix; byte or text edits therefore deform those structures instead of exposing a conventional raster or block codec.",
      links: [
        { label: "Open Suite", url: "https://xyhtamura.github.io/sgueltch/goopCodecs.html" }
      ]
    },
    children: [
      {
        kind: "panels",
        label: "Codec Formats Registry",
        panels: [
          {
            id: "ooid",
            title: "ooid (.ooid)",
            year: "2026",
            tags: ["Gaussian blobs", "round loss"],
            blurb: "A layered anisotropic Gaussian blob still and video format. Byte corruption produces swelling fields, soft lesions, relayering, and shifting fog across alpha paths. Video uses independent ooid frames in a video container, allowing damage to stay frame-local or be pushed across boundaries.",
            links: [
              { label: "Open Codec", url: "https://xyhtamura.github.io/sgueltch/goopCodecs/ooid/" }
            ]
          },
          {
            id: "scute",
            title: "scute (.scute)",
            year: "2026",
            tags: ["Voronoi seeds", "cellular loss"],
            blurb: "A warped Voronoi-cell image codec that constructs territory boundaries from scattered seed coordinates. Corruption deforms and buckles borders, causing surviving cell territories to aggressively annex missing space. Record order is intentionally not meaningful, making shuffle operations external to the format grammar.",
            links: [
              { label: "Open Codec", url: "https://xyhtamura.github.io/sgueltch/goopCodecs/scute/" }
            ]
          },
          {
            id: "vermis",
            title: "vermis (.vermis)",
            year: "2026",
            tags: ["Hilbert thread", "flowing loss"],
            blurb: "A continuous space-filling Hilbert-thread image codec utilizing DPCM color deltas. The image is sampled along a Hilbert curve and repainted as one continuous filament instead of a square pixel grid. Corruption accumulates downstream, turning a damaged delta into a travelling stain, bruise, or phase shift through the body of the worm.",
            links: [
              { label: "Open Codec", url: "https://xyhtamura.github.io/sgueltch/goopCodecs/vermis/" }
            ]
          },
		  {
  id: "urumizuri",
  title: "urumizuri (.urumizuri)",
  year: "2026",
  tags: ["wet-state codec", "fluid databending"],
  blurb: "A wet-state snapshot codec that stores Bakezuri’s fluid ink bath as an uncompressed, byte-editable matrix of fixation states and pigment loads. Corruption acts on the material structure of the bath itself, producing shears, scars, dry gaps, channel faults, and other performable damage before the field is reopened in Bakezuri.",
  links: [
    { label: "Open Codec", url: "https://xyhtamura.github.io/sgueltch/goopCodecs/urumizuri/" }
  ]
},
        ]
      }
    ]
  },
  {
    kind: "grid",
    sec: {
      id: "technology",
      label: "Creative Code, Instruments, & Software Utilities",
    },
    pieces: [
	{
	  title: "Benzaiten",
	  year: "2026",
	  tags: ["video synthesiser", "WebGL", "GPGPU", "fluid simulation", "Navier-Stokes", "magnetohydrodynamics", "audio-responsive"],
	  blurb: "A WebGL video synthesiser driven by a live 2D fluid and magnetohydrodynamic simulation. Its velocity field warps procedural colour fields, uploaded media, or camera input across five solver regimes—including Navier–Stokes, viscoelastic shear, and induction-driven magnetic current sheets—under interactive touch and multi-band audio control. Includes Ganymede, a WebGL image-warping tool with animated noise fields, lens distortion, and audio reactivity.",
	  links: [
	    { label: "Launch Instrument", url: "https://xyhtamura.github.io/benzaiten/" },
	    { label: "Ganymede", url: "https://xyhtamura.github.io/ganymede" }
	  ]
	},
	{
	  id: "glitterizer",
	  title: "glitterizer",
	  year: "2026",
	  tags: ["procedural glitter", "advection fields", "PRNG particles", "dither & palette export", "canvas"],
	  blurb: "A procedural glitter painter and loop generator. Painting over an image writes low-resolution density, flow, focus, and tint fields; particles are derived deterministically from a seeded PRNG. Pluggable kits interpret focus as attention density or circle-of-confusion, while output profiles control palette quantization, Bayer/Floyd–Steinberg dither, and frame rates for client-side PNG, WebM, and GIF export.",
	  links: [
	    { label: "Launch App", url: "https://xyhtamura.github.io/glitterizer/" }
	  ]
	},
	{
	  title: "Aeropane",
	  year: "2026",
	  tags: ["frosted glass", "light scattering", "gel physics", "WebGL progressive render", "Frutiger Aero"],
      blurb: "A WebGL simulator of light passing through frosted, fluted, or hammered glass. A progressive slice renderer combines height-map normals, distance-dependent blur, Fresnel reflection, and Beer–Lambert absorption; a Frutiger Aero interface exposes the optical model.",
	  links: [
	    { label: "Launch App", url: "https://xyhtamura.github.io/aeropane/" }
	  ]
	},
	{
	  title: "kíkik",
	  year: "2026",
	  tags: ["swarm dequantizer", "audio onset analyzer", "hit-seeded granulator", "MIDI generator", "electroacoustic poem", "text poem"],
	  blurb: "A swarm dequantizer, audio onset analyzer, and hit-seeded event/sound granulator. Derived from field recordings of Platypleura fulvigera (cicada), the tool detects micro-peaks to extract a found score, which simultaneously feeds a swarm of MIDI notes (mapping spectral centroids to pitch) and a granulation engine (rendering voice/poem files at the recording's pace), maintaining deterministic playback from a stable seed. kíkik is also a poem in Hiligaynon, Japanese, and English, made in two versions from the same cicada recording: an electroacoustic piece in which the detected chirps trigger grains of the recorded poem, and a text poem in which they place the poem's letters on a monospaced grid, one character cell per tenth of a second.",
	  links: [
	    { label: "Launch App", url: "https://xyhtamura.github.io/kikik/" },
	    { label: "Listen", url: "https://xyhtamura.github.io/kikik.mp3" }
	  ]
	},
	{
	  title: "DHuenut",
	  year: "2026",
	  tags: ["color theory", "hue-vs-hue curve", "circle maps", "torus projection", "WebGL image processor"],
	  blurb: "A hue-remapping editor that models color transforms as circle maps S¹ → S¹ on a torus. A spline with winding-degree controls drives HSL or OKLCH remapping; the tool visualizes the map on a projected torus and exports a 3D LUT.",
	  links: [
	    { label: "Launch App", url: "https://xyhtamura.github.io/dhuenut/" }
	  ]
	},
	{
	  title: "Gliese",
	  year: "2026",
	  tags: ["planetary acoustics", "multi-tap delay", "ray tracing", "offline convolution", "web audio"],
	  blurb: "A multi-tap delay and reverb generator that derives tap times by ray-tracing sound through a spherically symmetric graded-index atmospheric channel. Users draft trajectories, inspect a 3D wavefront, and convolve stereo audio offline with the resulting tap set.",
	  links: [
	    { label: "Launch App", url: "https://xyhtamura.github.io/gliese/" }
	  ]
	},
	{
  title: "Remanence",
  year: "2026",
  tags: ["audio processing", "video processing", "acausal rendering", "tape print-through", "hindcasts"],
  blurb: "A model of magnetic print-through for audio and video. Mapping a complete clip onto a wound reel lets adjacent wraps exchange amplitude or image content, producing pre-echo, post-echo, drift, wear, and VHS bleed with WAV or WebM export.",
  links: [
    { label: "Launch App", url: "https://xyhtamura.github.io/hindcasts/remanence/" }
  ]
},
	{
  title: "CyberScotoma",
  year: "2026",
  tags: ["video processing", "datamosh", "acausal rendering", "voronoi", "motion estimation"],
  blurb: "A video effect in which noised Voronoi regions stop refreshing their source pixels, continue to advect under optical flow, and accept content from a later frame or a second clip. This combines the visual-field shape of a scintillating scotoma with acausal, non-macroblock datamosh.",
  links: [
    { label: "Launch App", url: "https://xyhtamura.github.io/sgueltch/cyberscotoma/" }
  ]
},
	{
  title: "Put Many Pictures Together",
  year: "2026",
  tags: ["image utilities", "layout tools", "html5 canvas", "client-side", "responsive design"],
  blurb: "A drag-and-drop tool for arranging images into justified rows, grids, columns, or freeform collages, then copying the result or exporting a high-resolution layout.",
  links: [
    { label: "Launch App", url: "https://xyhtamura.github.io/putmanypicturestogether" }
  ]
},
	{
  title: "Horn of Plenty",
  year: "2026",
  tags: ["audio texture synthesis", "acausal", "granular synthesis", "audio substrate", "hindcasts"],
  blurb: "A stationarizer that analyzes a finite sound, redistributes selected grains across time, and renders a statistically even texture long enough to sample without an audible loop.",
  links: [
    { label: "Launch Instrument", url: "https://xyhtamura.github.io/hindcasts/horn-of-plenty/" }
  ]
},
	{
  title: "Bakezuri / 化け摺り",
  year: "2026",
  tags: ["wet printing", "image separation", "suminagashi", "riso", "goopCodec"],
  blurb: "A wet-print simulator that deposits quantized image separations into a shared field modeled on risograph printing and suminagashi. Inks bleed, repel, fix, and misregister; .bakezuri stores the process recipe, while .urumizuri exposes the wet-state matrix for databending.",
  links: [
    { label: "Launch Instrument", url: "https://xyhtamura.github.io/bakezuri/" },
    { label: "Open urumizuri Codec", url: "https://xyhtamura.github.io/sgueltch/goopCodecs/urumizuri/" }
  ]
},
      {
        title: "Cytophone",
        year: "2026",
        tags: ["web audio", "modal synthesis", "physical modeling", "generative instrument"],
        blurb: "A family of browser instruments in which animated 2D bodies are both interface and sound source. Size, geometry, motion, contact, pressure, tension, or environmental data control each instrument's synthesis and spatialization; users play them by seeding, striking, bowing, plucking, dragging, or disturbing the simulated ecology.",
        links: [
          { label: "Launch Instrument", url: "https://xyhtamura.github.io/cytophone/" }
        ]
      },
      {
        title: "Glossolalia",
        year: "2026",
        tags: ["formant synthesis", "vocal tract model", "experimental interface", "web art"],
        blurb: "A browser-based formant-synthesis instrument in which drifting IPA glyphs act as sounding bodies. Position in vowel space controls a vocal-tract model that produces speech-like syllables without resolving into language.",
        links: [
          { label: "In Vitro", url: "https://xyhtamura.github.io/glossolalia-invitro.html" },
          { label: "Rabble", url: "https://xyhtamura.github.io/glossolalia-rabble.html" }
        ]
      },
      {
        title: "FrameSmear",
        year: "2025→",
        tags: ["video processing", "feedback engine", "web tool", "glitch art"],
        blurb: "A browser-based video feedback processor for frame accumulation, motion smear, and video reverb. Controls govern memory decay, opacity, drift, zoom, rotation, chromatic split, edge inscription, brightness persistence, and softening; results can be previewed, captured, or exported.",
        links: [
          { label: "Launch App", url: "https://xyhtamura.github.io/framesmear.html" }
        ]
      },
      {
        title: "xyhnthesizer",
        year: "2026",
        tags: ["Kontakt instrument", "sampler", "vocal synthesis", "sound design"],
        blurb: "A specialized Kontakt vocal-organ virtual instrument built entirely from custom, self-recorded vocal samples and custom script controls.",
        links: [
          { label: "Video Demo", url: "https://www.instagram.com/p/DXrk60ITOau/" }
        ]
      },
      {
        title: "stitcher",
        year: "2025",
        tags: ["utility", "LLM workflow", "archiving", "file parsing"],
        blurb: "A browser and Windows utility that concatenates files into one searchable .txt while preserving each source path, size, type, and delimiter.",
        links: [
          { label: "Launch App", url: "https://xyhtamura.github.io/stitcher/" }
        ]
      },
      {
        title: "Electropond",
        year: "2026",
        tags: ["FM synthesis", "physics engine", "microtonal", "visual music"],
        blurb: "A browser instrument in which moving plankton drive FM synthesis through color, collisions, and rippling microtonal fields.",
        links: [
          { label: "Launch Instrument", url: "https://xyhtamura.github.io/electropond/" }
        ]
      },
      {
        title: "Critterances",
        year: "2026",
        tags: ["procedural audio", "interaction audio", "creature design", "web audio"],
        blurb: "A procedural sound engine that generates chirps, murmurs, droplets, and filtered grains for imaginary creatures. It maps robot states such as thinking, transcribing, and crafting to distinct vocal behaviors, and also runs as a standalone browser toy.",
        links: [
          { label: "Launch App", url: "https://xyhtamura.github.io/critterances/" }
        ]
      }

    ]
  },
// --------------------------------------------------
  // SECTION: SCORING
  // --------------------------------------------------
  {
    kind: "divider",
    sec: {
      id: "scoring",
      label: "Scoring",
      description: "Commissioned composition, sound design, and music for film, documentary, podcast, and media projects."
    }
  },
{
    kind: "piece",
    piece: {
      title: "Naughty Maids",
      year: "2026",
      tags: ["short film", "music composer"],
      exhibitions: [
        {
          type: "Screened at",
		  venue: "Austin, Texas",
          event: "The Comedy Film Festival",
		  details: "Won: Best Pilot Script",
          year: "2026"
        },
        {
          type: "Screened at",
		  venue: "Glendale, California",
          event: "HollyShorts Film Festival — Official Selection",
          year: "2026"
        }
      ],
      blurb: "A short film score that incorporates cleaning materials as sound sources, blending Southern California influences with modern orchestration.",
      links: [
        { label: "Instagram", url: "https://www.instagram.com/stories/thenaughtymaids/" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      title: "Memory of Jaro",
      year: "2019",
      tags: ["full length documentary", "music composer", "sound designer", "sound recordist", "video editor"],
      blurb: "Full-length documentary score and complete audio-visual post-production management. Features 'Asó nga Tin-aw,' an end credits piece built from melodic fragments of Ilonggo folksongs.",
      links: [
        { label: "trailer", url: "https://youtu.be/ulzUkRW31S4" },
        { label: "Asó nga Tin-aw", url: "https://youtu.be/m5h0V8sohe4" }
      ]
    }
  },{
    kind: "piece",
    piece: {
      title: "Handaan",
      year: "2018",
      tags: ["short film", "music composer"],
      exhibitions: [
        {
          type: "Screened at",
          venue: "Las Vegas Filipino Short Film Festival",
          event: "",
          details: "— Nominated for Best Director, Best Cinematography",
          year: "2025"
        }
      ],
      blurb: "A narrative animation score combining gongs, bamboo instruments, and guitars with a contemporary orchestral and electronic soundtrack palette.",
      links: [
        { label: "watch", url: "https://vimeo.com/257075950/16254d49cb" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      title: "Palibut-Libot",
      year: "2018",
      tags: ["short film", "music composer"],
      exhibitions: [
        {
          type: "Screened at",
          venue: "FilAm Creative Film Festival",
          details: "— Won: Best Short Film",
          year: "2023"
        },
        {
          type: "Screened at",
          venue: "Las Vegas Filipino Short Film Festival",
          details: "— Nominated for Best Editing, Bahaghari (LGBTQ Award)",
          year: "2025"
        }
      ],
      blurb: "A Manila interpretation of neon-noir: a synth-driven Manila soundtrack using field recordings, noise, and rougher textures, moving away from glossy slickness toward something grimier and more unstable.",
      links: [
        { label: "watch", url: "https://vimeo.com/245099254/f42219fc27" }
      ]
    }
  },
  {
    kind: "piece",
    piece: {
      title: "Ave Maria, Gaia Mystica",
      year: "2007",
      tags: ["Soundscape", "Live Performance", "Custom Instrument"],
      media: [
        { type: "placeholder", label: "Performance Documentation" }
      ],
      blurb: "Roles: Music composer & performer for an Earth Day 2007 Event at Quirino Grandstand, Metro Manila. Transitional music for concert composed from non-human nature sounds such as star recordings, animal sounds, earth and ice sounds, and thunder. Includes live performance with a custom-made glass harmonica.",
      links: []
    }
  },
  // --------------------------------------------------
  // SECTION: RESEARCH
  // --------------------------------------------------
  {
    kind: "divider",
    sec: {
      id: "research",
      label: "Research",
      description: "Academic, para-academic, autotheoretical, participatory, and arts-based research."
    }
  },
{
  kind: "grid",
  sec: { id: "research", label: "Research" },
  pieces: [
    {
      id: "radial-poetics-planets-stars",
      title: "The Radial Poetics of Planets and Stars: Models of Layered Worlds",
      year: "2026",
      tags: ["space humanities", "history of science", "postphenomenology"],
      blurb: "A presentation and essay examining how the mathematical vision of planets and stars as concentric layered spheres (crust, mantle, core) operates as a cultural technology of scale. Tracing this radial imagination from Cold War submarine acoustics and nuclear test monitoring (Project Vela Uniform) through the Preliminary Reference Earth Model, popular media cutaways, and Apollo and InSight seismology on the Moon and Mars, it asks how a physical model enters visual culture and shapes the questions scientists ask about other worlds alongside non-central sky and wayfinding traditions.",
      exhibitions: [
        {
          venue: "KOSMICA Institute",
          event: "KOSMICA Forum 2026: New Astro-Vocabularies",
          year: "November 20, 2026"
        }
      ],
      links: [
        { label: "KOSMICA Programme", url: "https://kosmicainstitute.com/public_programmes/kosmica-forum-2026-new-astro-vocabularies/#spk-xyh-tamura" },
        { label: "Essay", url: "https://xyhtamura.github.io/blog/radial-poetics-planets-stars.html" },
        { label: "KOSMICA Institute", url: "https://kosmicainstitute.com/" }
      ]
    },
    {
      id: "noclip-gothic",
      title: "No-Clip Gothic: 3D Rendering and the Uncanny of the Postwar American Spatial Order",
      year: "2026",
      tags: ["media studies", "architectural uncanny"],
      blurb: "A paper investigating the shared manufacturing logic of postwar American commercial architecture and real-time 3D game engines. Postwar spatial production (standardized suburban housing, enclosed shopping malls, office parks) and real-time level design both assemble extensive environments through modular, repeatable assets instanced across coordinate grids. Liminal horror (the Backrooms) emerges from this historical convergence, introducing conflation without resolution: holding open opposing registers of physical reality and digital simulation without forcing a choice between them.",
      links: [
        { label: "ResearchGate", url: "https://www.researchgate.net/publication/415931464_No-Clip_Gothic_3D_Rendering_and_the_Uncanny_of_the_Postwar_American_Spatial_Order" }
      ]
    },
    {
      id: "medieval-retentions",
      title: "Medieval Retentions in Modern Physics: Law, Impetus, and Cosmic Harmony",
      year: "2026",
      tags: ["history of science", "medievalisms"],
      blurb: "An inquiry into how conceptual structures formed in medieval natural philosophy and late scholasticism continue to operate in modern physics after their theological foundations have been set aside. Across three distinct lobes, the paper traces how the language of natural laws retains Francisco Suárez's late-scholastic lex artificiorum as an artisan's norm-and-deviation model; introductory mechanics continually encounters student impetus preconceptions; and contemporary theoretical physics perpetuates quadrivial expectations of mathematical harmony between mind and cosmos.",
      links: [
        { label: "ResearchGate", url: "https://www.researchgate.net/publication/415933834_Medieval_Retentions_in_Modern_Physics_Law_Impetus_and_Cosmic_Harmony" }
      ]
    },
    {
      id: "composition-without-audition",
      title: "Composition Without Audition",
      year: "2026",
      tags: ["electroacoustic theory", "acoustic epistemology"],
      blurb: "A paper arguing that computational specifications of physical acoustics can be complete as musical compositions without entering phenomenal audition. Where electroacoustic theory historically privileges perceived sound-shapes, computational physical models (such as waveguide dimensions exceeding atmospheric acoustic cutoff) remain mathematically determinate across planetary scales, geologic durations, and stratified media, framing code as an inspectable proposition whose audible realization is contingent rather than constitutive.",
      links: [
        { label: "ResearchGate", url: "https://www.researchgate.net/publication/414228002_Composition_Without_Audition" },
        { label: "The Unbounded Organ", url: "https://xyhtamura.github.io/unbounded-organ/" }
      ]
    },
    {
      id: "biomemristor-as-instrument",
      title: "Biomemristor as Instrument",
      year: "2026",
      tags: ["electronic music", "history of science"],
      blurb: "A paper reconstructing the biomemristor as a scientific and artistic object following replication disputes over memristive behaviour in Physarum polycephalum. Tracing the concept across theoretical definition, physical thin films, and biological computing, the paper presents a performable comparison between Leon Chua's charge-controlled memristor and parallel RC models, extending the comparison into vocal processing where frequency bands abrade a shared resistance substrate.",
      links: [
        { label: "ResearchGate", url: "https://www.researchgate.net/publication/414172274_Biomemristor_as_Instrument" },
        { label: "Physa", url: "https://xyhtamura.github.io/physa/" }
      ]
    },
    {
      id: "hauntotechnics",
      title: "Hauntotechnics",
      year: "2026",
      tags: ["autotheory"],
      blurb: "An autotheoretical essay arguing that haunting is produced jointly by cultural memory and technical mediation. Filipino multo, Japanese yūrei, vaporwave, Hiroshima, U.S.–Philippine colonial memory, and Ringu show ghosts taking form through specific bodies, rituals, media systems, infrastructures, and habits of recognition; hauntotechnics names that mutual modification."
    },
    {
      id: "practice-sharing-iii",
      title: "Practice Sharing III",
      year: "2026",
      tags: ["artistic research"],
      blurb: "A practice sharing on treating language as material shaped by bodies, histories, interfaces, and modalities. Examples from web literature, code, sound poetry, installation, and performance scores trace my shift from using media to present language toward using each medium as a compositional system that changes it.",
      links: [
        { label: "My Entry", url: "https://www.researchcatalogue.net/view/4683157/4683220/6901/0" },
        { label: "Practice Sharing III", url: "https://www.researchcatalogue.net/view/4683157/4683094" },
        { label: "Language-Based Artistic Research Group", url: "https://www.researchcatalogue.net/view/835089/835129" }
      ],
      exhibitions: [
        {
          venue: "Journal for Artistic Research",
          event: "Language-Based Artistic Research Group",
          year: "2026"
        }
      ]
    },
    {
      id: "from-interiority-to-interaction",
      title: "From Interiority to Interaction: Reframing Personhood, Communication, and Affect with Artificial Interaction Partners through Japanese Cultures",
      year: "2025",
      tags: ["Philosophy of Technology"],
      blurb: "A paper analyzing artificial interaction partners through the social roles they already perform rather than as containers of hidden consciousness. AIBO, android Buddhist figures, companion robots, and LLMs show personhood emerging through communicative affordances involving affect, ritual, kinship, and care; the cases are drawn from Japanese robotics and relational accounts of personhood."
    },
    {
      id: "indeterminate-turn",
      title: "The Indeterminate Turn: Characterizing a Type of Poetic Experience Across Media",
      year: "2025",
      tags: ["intermedia poetics"],
      blurb: "A paper naming a type of poetic experience that recurs across videopoetry, poetic film, and conceptual art, and characterizing it as the indeterminate turn. Starting from Tom Konyves’s videopoetry manifesto and Brandon Gass’s account of poeticism in cinema, it argues the effect depends on juxtaposition that suggests rather than illustrates — image, text, and sound that decline to restate each other — and works through the volta, compression, affordance, the vanitas and Magritte, cliché, surprise, and non-narrativity to locate where the turn happens."
    },
    {
      id: "qualias-barber",
      title: "Qualia’s Barber",
      year: "2025",
      tags: ["philosophy of mind"],
      blurb: "An essay arguing that qualia are artifacts of partial attention. Reading Russell’s barber paradox against introspection, it holds that reporting an experience needs attention left over to report with, so the states of full absorption described in Zen and Dzogchen — shikantaza, rigpa — dissolve the observer that would do the reporting; and treating the noticing as part of the experience opens a recursion of being aware of being aware that settles at no particular level."
    },
    {
      id: "liquid-mind",
      title: "The Liquid Mind",
      year: "2025",
      tags: ["philosophy of mind"],
      blurb: "An essay arguing that a mind moves between integration and fragmentation rather than holding to either. Dissociative identity disorder, split-brain cases, and alien hand syndrome are read against Hilary Putnam’s anti-nesting principle, which holds that a conscious organism cannot have consciously experiencing parts; mental liquidity proposes coherence and separation as states a mind shifts between under internal and external conditions, with the dissociative cases carrying distinct neural signatures rather than only distinct reports."
    },
    {
      id: "commitments-of-physical-modeling",
      title: "The Commitments of Physical Modeling: Timbre, Mediation, and Virtual Instrument Construction",
      year: "2026",
      tags: ["Timbre Studies"],
      blurb: "A paper arguing that physical modeling does not recover a fixed timbre from mechanism. Virtual instruments construct timbral identity by selecting materials, mediation, acoustic space, bodily cues, and assumed listening competencies; each design therefore commits to a particular account of what the instrument is and which parts of its sound matter.",
      exhibitions: [
        {
          venue: "Université de Montréal",
          event: "International Conference on Timbre",
          year: "July 2026"
        }
      ]
    },
    {
      id: "dungeon-synth-synthetic-medievalisms",
      title: "Dungeon Synth as Transcultural and Transtemporal Construction: Synthetic Medievalisms",
      year: "2026",
      tags: ["Medieval Reception"],
      blurb: "A paper treating dungeon synth as mediated world-building rather than a revival of medieval music. Its synthetic medievalism is assembled from Norwegian black metal, American and Japanese game music, early MIDI and sound chips, fantasy literature, tabletop games, zines, pixel art, and online genre formation; the genre returns to late-twentieth-century media that had already converted the medieval into fantasy."
    },
    {
      id: "night-bus-intermedia-musicopoetics",
      title: "Intermedia Musicopoetics and Transpractice Songwriting in “Night Bus”",
      year: "2026",
      tags: ["music composition"],
      blurb: "A presentation analyzing Night Bus as an intermedia song within Of Another Shore. Enjambed sung lines, asemic vocality, timbre, polytonality, ostinato, and electronic processing connect songwriting to poetic practice; references to soliranin and indolanin move rowing and work-song rhythms into urban transit without claiming to reconstruct unrecorded historical forms.",
	  exhibitions: [
        {
          venue: "University of the Philippines",
          event: "Saliksik-Musika II",
          year: "June 2025"
        }
      ]
    },
    {
      id: "feeling-together",
      title: "Feeling Together: Affective Circuits and the Relational Self in Philippine Cultures Beyond Literary Individualism",
      year: "2025",
      tags: ["affect theory"],
      blurb: "A study of relational accounts of emotion and personhood through Tagalog concepts of loób and kapwa as theorized largely in Metro Manila, participant interviews, literary analysis, and autoethnography. It does not treat these terms as a national Filipino ontology: Hiligaynon, for example, has no direct equivalent of kapwa. Cases involving hiyâ, kilíg, and húgot test how feeling crosses language, ethical judgment, social expectation, perception, and performance.",
	  exhibitions: [
        {
          venue: "Nanyang Technological University",
          event: "Feeling Formal",
          year: "Jule 2025"
        }
      ]
    }
  ]
}
];

// Dynamically calculates the start and end slides for each section
// so the navigation dots and header tabs highlight correctly.
function buildSlides() {
  let currentSec = null;
  secRange = {}; // Reset just in case
  
  slides.forEach((s, i) => {
    if (s.sec && s.sec.id) {
      if (currentSec !== s.sec.id) {
        if (currentSec) {
          secRange[currentSec][1] = i - 1;
        }
        currentSec = s.sec.id;
        secRange[currentSec] = [i, i];
      } else {
        secRange[currentSec][1] = i;
      }
    }
  });
  
  if (currentSec) {
    secRange[currentSec][1] = slides.length - 1;
  }
}
