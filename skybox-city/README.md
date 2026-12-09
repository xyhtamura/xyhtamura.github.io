# Skybox city study

A 3D take on the Wet-Dry World skybox from *Super Mario 64*: a hillside of
mud-brick tower houses submerged beneath a rippling water surface, with a dark
blue band below its wavering edge and a starburst sun seen through the water. The camera
starts on the flat telephoto view the skybox shows, zooms in, trades focal length
for distance until the city has depth, drops to a street, runs through the
alleys, and looks up at the water surface from a square. Walk mode lets you explore the
winding streets at eye height, with animated light ripples on the walls and ground. At the first junction, the left alley ends at a house.
The town stands on an island floating in open water.

Open the study at https://xyhtamura.github.io/skybox-city/. It is a static page
with no build step; any local web server pointed at this folder also runs it.

## Controls

- **Play** runs the 51-second sequence.
- **Time** seeks to any moment.
- **Overview** returns to the distant opening view and resets the lens zoom.
- **Glide in** approaches the street entrance. **Glide out** reverses the
  approach; either button can reverse a glide already in progress. The mouse
  wheel adjusts the approach distance, and dragging or the arrow keys turn
  the view. The glide follows a fixed entrance path.
- **Zoom** changes the lens magnification in any mode. Outside a glide, the
  mouse wheel also changes the lens zoom.
- **Walk** enters the streets at the current sequence position, or at the
  entrance if the camera is above the city. Use **WASD** to move, **Shift** to
  run, and the **arrow keys** to look. The walker steps onto the stairs,
  gutter edges, and doorsteps, and collides with benches, jars, and awning poles.
  Drag the view to look around, or click it
  to lock the mouse; **Esc** releases it. On touch screens, use the direction
  buttons to move and drag the view to look.
- **Reset walk** returns to the street entrance. **Sequence** returns to the
  paused camera sequence. Play, seeking, and video export are available in
  sequence mode.
- **Light ripples** changes the strength of the moving cyan light on surfaces.
- **Light rays** changes the soft shafts below the surface and through the
  city. At zero, the added shafts and their rendering passes are disabled.
  **Haze** changes how quickly distant buildings fade into blue. Both sliders
  reach zero to disable their added effect.
- **Warmth** moves the lighting from the earlier cool cast (0) toward the
  lavender-pink walls of the reference (1, the default): less green in the key
  light and fill, and less red lost to distance haze. The water is unaffected.
- **Save PNG** saves the current frame at 1280 × 720.
- **Download model (.glb)** saves the town this page has built as a glTF binary
  (about 22 MB): towers, streets and props, the landmark, and the island with its
  underside, in metres with y up. Each surface keeps its base colour as a vertex
  colour. Windows, cracks, friezes, and light are drawn by the page's shader and
  are not in the file. The model follows the URL's `seed` and `float`.
- **Render WebM** renders every frame at 1280 × 720 and 30 fps. A slow frame
  is never skipped, because rendering advances by frame number. Export requires
  WebCodecs and a VP9 encoder.

URL parameters: `?t=<seconds>` opens at a moment, `?walk=1` enters walk mode,
`?seed=<n>` builds a different city (default 7), and `?size=<w>x<h>` renders
another frame size, such as `1080x1920` for a vertical reel (default 1280 × 720).
By default the ground stops at an irregular island rim around the town and the
landmark, with a tapering underside of earth below it, so the town floats in open
water; `?float=0` runs the ground out to the horizon as in the reference.

Scripts can drive the camera with `skyboxStudy.renderAt(t, pose)`, where
`pose` is `{ position, target, fov, shadowSize, shadowAhead }`; `t` then only
sets the water and light animation. A separate vertical reel was rendered this
way. Parameters can be combined.

## Sequence

| Time | What happens |
| --- | --- |
| 0–4 s | Hold on the skybox view: 16° field of view from 260 m out, pitched up 6° and off to one side so the streets close up. |
| 4–8 s | Optical zoom onto the street mouth, down to about 6°. |
| 8–13 s | Dolly zoom: the camera closes in while the field of view widens, keeping the street mouth the same size, so the flat view opens into depth. |
| 13–16 s | Drop to eye height (1.65 m) at the street mouth. |
| 16–44 s | Run of 240 m at up to 9 m/s through the winding streets, uphill at about 11°. |
| 44–51 s | Stop in a square and tilt up 66° to the water surface. |

The run's length, and so the total duration, changes with `seed`.

## What it is made of

The geometry and most surface marks are procedural, and no texture or image from
the game is used. Two textures are built from photographed texture collections by
[scripts/make_textures.py](scripts/make_textures.py) into
[textures/](textures/):

- `plaster.png` packs three tileable detail maps into its colour channels:
  STUCCO8 and STUCCO10 (Autodesk Texture Universe, `ARCHITEC/`) and DRYMUD3
  (`GROUDCR/`). The walls take lime-plaster grain from it, the darker towers take
  cracked mud, and the street takes mud grain that fades out with distance.
- `rubble.jpg` is the rubble-stone band of BUILD264 (520 Photoreal Seamless
  Textures, `BUILDING/`), used for the base course.

The window and crack textures are generated, not photographed:
[scripts/make_glitch_textures.py](scripts/make_glitch_textures.py) writes
`windows.png` (32 tiles of 32 × 40 px: curtains, shutters, hung clothes, lattice,
reed blinds, bars, boarded windows, lamps, and two glitch tiles), `cracks.png`
(8 branching cracks), and `window-library.png`, a preview of every tile in two
palettes. The tiles are lo-fi on purpose: a few dithered tones, shifted rows,
smeared or repeated rows, masks out of register, and corrupt blocks. Each tile
stores tone, a dye mask, and an accent mask, so the shader recolours it per
window from eight muted colours.

- [plan.js](plan.js) places each junction on the hillside. A lane can change
  bearing at the next block, narrow between angled facades, or end against a
  house. The generator keeps a connected set of streets and leaves some loops
  open. Each seed reproduces the same junctions and blind alleys.
- [city.js](city.js) splits the blocks into lots and fits the tower walls to
  their corners. The towers range from mud to pale plaster. Some have whitewashed
  upper floors, a roof terrace, or a stair head. A ridge behind the city carries a broad terracotta landmark with
  stepped wings, low domes, short uneven turrets, and arched recesses, shaped
  after its silhouette in the reference image.
- Walls lean inward by 1.2–2.2 cm per metre of height. Upper walls also bend and
  skew in sections, with small differences in roof height and interrupted
  parapets. The deformation includes the windows and spouts; the bottom two
  metres above each building's floor datum remain fixed for doors and collision.
  Street-facing lots have doors with stone steps. Street faces also carry projecting
  wooden window boxes and wooden roof spouts. Bridges at 6.3 m cross the streets
  between towers, more often over the route. These details come from a second
  random stream, so they never move a tower.
- A third random stream, per lot, varies the roof line. On 62 % of plain roofs
  one or two narrower boxes rise one to three floors above the main block,
  flush with its outer walls, each with its own parapet. Whitewashed corner
  horns stand on 60 % of roofs. Footprints, the route, and the doorsteps are the
  same as without them.
- [streets.js](streets.js) adds, from its own random stream: signboards over
  some doors, potted plants and piles of sacks and crates against the walls
  (each with a collider), and cables strung across the cross streets at 5.4–6.6 m.
- The tower shader in [study.js](study.js) draws, from face coordinates:
  - windows as uneven quads, sheared, tapered, or with a tilted sill or lintel,
    each filled with a recoloured tile from the window library and framed in
    white plaster; on 45 % of bays a third window cuts across the first, drawn
    over it with its own frame;
  - vents, and small high openings on the ground floor;
  - stray patches of the same pixel tiles on bare wall, some whole and some
    showing only their coloured pixels;
  - cracks from the crack library, running out from window corners and across
    the plaster;
  - a stone base course up to about a metre above the street;
  - rain streaks, stains under the sills, and whitewash that drips at its lower
    edge;
  - plank doors with battens and iron studs, and door frames painted blue,
    teal, or ochre on about 42 % of houses;
  - white zigzag friezes along the floor lines;
  - diamond lattice on the window boxes.

  Fine marks fade to an average tone once they are narrower than a pixel or two,
  so the distant view does not shimmer. Upper windows are about 1.25–1.6 m wide
  and 1.6 m high. Singles and close pairs sit toward the left or right of a bay;
  bay counts and alignment vary between floors. Building seeds are quantized
  before hashing, so interpolation does not turn window and stone-course
  decisions into speckles.
- Shadows come from a 2048² depth map drawn from the key light. It covers
  640 m in the opening and narrows to 110 m around the runner, about 5 cm per
  texel. Edges are filtered bilinearly over a 4 × 4 block.
- The ground darkens near walls, from a blurred map of tower footprints, and is
  worn lighter down the middle of each street.
- [sky.js](sky.js) draws the water surface from below, with stretched, warped
  noise contours that break into overlapping ripples instead of continuous bands, a
  wavering lower edge, and a deep blue band beneath it. The sunlight has a white
  core, a cyan halo, thin rays, and a softer fan below it. The terrain drops behind the settlement so
  distant rising ground does not cover this band.
- [water-light.js](water-light.js) draws light scattering through the city at
  640 × 360, taking 32 samples along each view ray up to 650 m. Scene depth stops
  a ray at the first visible surface; the key light's shadow map blocks light
  behind roofs, bridges, and walls. A depth-aware filter softens the result
  before compositing it at 1280 × 720. Broad openings in the water drift along
  the key light's direction. The density is an artistic approximation. Sampling
  offsets stay fixed per pixel, and animation uses the scene time, so repeated
  captures of a paused frame match.
- Surface light ripples use two intersecting, animated wave patterns projected
  along the key light, with detail fading below pixel size. They are an artistic
  approximation of light through overhead water. The lighting has a cool cast;
  the haze attenuates red faster than blue and mixes surfaces toward deep blue
  with distance. Both effects use sequence time for repeatable stills and
  export; they animate continuously while walking.
- [walk.js](walk.js) moves a body with a 34 cm radius at 3.2 m/s, or 6 m/s while
  running, and keeps the eye 1.65 m above the slope. Short movement steps and
  building-footprint collision prevent crossing walls and allow sliding along
  them. It climbs height changes below 32 cm. Walking is limited to the city
  and its entrance; buildings have no interiors or roof access.
- [streets.js](streets.js) adds stone drainage channels, six-tread stair flights,
  benches, clay jars, cloth awnings, lantern fixtures, and laundry lines. The
  stair and gutter tops supply both the visible geometry and the walking
  height. A spatial grid limits height queries to nearby surfaces. Tall props
  supply separate collision footprints.
- [glide.js](glide.js) moves a reversible approach parameter from the opening
  camera through the forecourt to the entrance, with a wider field of view as
  the camera arrives. Mode changes blend the previous camera into this path.

The scene is lit from behind the opening camera, about 41° up, not from the
visible sun. The skybox lights its facades the same way.

## Vendored copies

- `vendor/threejs/three.module.min.js` is three.js r170, and
  `vendor/threejs/exporters/GLTFExporter.js` its glTF exporter from the same
  commit, each unmodified under a two-line stamp, with the MIT licence beside
  them.
- `vendor/framecast/webm-muxer.js` is the framecast WebM muxer at commit
  `bdf1eb9` under a one-line stamp. `study.js` holds its hash prefix as
  `CANON_SHA` and notifies in the status line if the canonical file changes.

`node scripts/check-vendor.mjs` fails if any copy has been edited. It compares
them with the author's local shelf of unmodified upstream files, so it runs only
in that workspace.

`node scripts/publish-site.mjs` copies the public files into the website
repository, which serves them at the address above; `--check` reports whether
that copy has drifted from this folder.

`node scripts/check-walk.mjs` checks wall collision, sliding, frame stalls,
spawn rejection, eye height, pitch limits, and boundaries, then checks the
scripted route, entrance movement, travel into and out of the first blind alley,
angled wall sliding, stair ascent, tread heights, and prop collision in city seeds 7, 19, and 42. It also checks that the glide reaches
both endpoints without overshooting. It requires Node.js and no installed
packages.

## Reference

A screenshot of the skybox guided the water, lighting, and composition. It is not
included in this repository.

Mario Wiki states the skybox is composited from altered photographs of Shibam,
Yemen, with the red domed building taken from the Mosque of Muhammad Ali in
Cairo. It was earlier believed to show Casares, Spain. No developer source was
found. The study uses the image as visual reference only.
