# Visual Identity & Creative Layer Guide

> **Audience:** humans + Claude Code.
> **Purpose:** every new artwork added to the museum should *feel like it belongs*. This document is the single source of truth for what "belonging" means here.

---

## 1. The shape of an artwork

Every piece is one entry in `window.ART` (inside `art-data.js`). The schema is fixed; if you add a piece, you fill in **every** field — no exceptions, no inventing new top-level keys.

```js
{
  id:        "kebab-case-id",        // unique, used in URLs and HALLWAY_ORDER
  title:     "Título da Obra",        // Portuguese, sentence-case, may include parenthetical
  artist:    "Miguel" | "Manuel" | "Muna",  // child's first name
  age:       6,                       // age at time of making
  year:      2026,                    // year made
  signature: "Miguel Miró",           // shown under title — see §4
  src:       "assets/art/<file>.jpeg",
  w:         3648,                    // original pixel width
  h:         4799,                    // original pixel height
  bg:        "#1a5a9a",               // single dominant colour (see §3)
  palette:   ["#…", "#…", "#…"],      // 3–6 swatches (see §3)
  anim:      "miro",                  // key into window.ANIMS (see §5)
  medium:    "Barro e palitos",       // OPTIONAL — only if non-paint (clay, collage…)
  interactive: "paint-rainbow",       // OPTIONAL — only if anim is interactive
  views:     [{ label: "De cima" }],  // OPTIONAL — 3D pieces or a sheet with a back, see "Several views" below
  dots: [                             // 3–4 discovery hotspots (see §6)
    { x: 32, y: 22, label: "Olho amarelo", detail: "Um olho que pisca" }
  ]
}
```

**Several views (3D pieces, [ADR-0019](docs/decisions/0019-artwork-views.md); a sheet whose back is part of the work, [ADR-0020](docs/decisions/0020-views-for-the-back-of-a-sheet.md)).** `views` is a list of angles or sides shown as chips under the frame. The first entry is the main photo and carries only a `label` (`src`, `w`, `h`, `dots` come from the piece). Each later entry is `{ label, src, w, h, dots }`: its own photo, size and 3–4 dots. Extra photos live in `assets/art/<id>/views/<n>.jpeg`. The `anim` runs on the main view only; the wall, thumbnails, postal and album use the main photo. For a back, the labels are "Frente" and "Verso". Leave the field out for a flat work with nothing on the back worth showing.

Then append the new `id` to `window.HALLWAY_ORDER` at the bottom of the file, and the Parede de Galeria hangs it automatically.

Give it a frame. Without one it falls back to a plain white frame, which is the look to avoid. In `gallery.css` ("Frame looks shared by several pieces"), add the piece's selector to one of the shared looks: ouro entalhado (old museum gilt), carvalho claro, moderno (thin black with a wide passe-partout), sem moldura (the work alone, floating), laca, or nogueira com filete dourado. Pick one that suits the work and differs from the pieces hung just before it in `HALLWAY_ORDER`. The same frame is used for the piece on its page and in the Sala de Experimentação, so there is nothing more to add for them. A one-off `.gw-piece-<id> .gw-frame` rule is fine too, like the older pieces have; a new shared look is a design change, not part of filing a piece.

The `artist` value also drives the per-artist galleries: each distinct name becomes a chip in the app bar and a `#/<artist>` route (`#/<artist>/<id>` opens a piece). Both walls are laid out automatically: artist galleries fit one screen (`autoWallLayout`), "Todos" flows into rows of equal height and scrolls (`flowWallLayout`), so a new piece needs no slot.

---

## 2. Tone of voice

The museum is in **Portuguese (PT-PT)**, written for and about children. The voice is:

- **Warm, never precious.** "Olho que pisca" not "Receptáculo ocular dinâmico".
- **Concrete.** Describe what a 6-year-old sees: "um gato cor-de-rosa", not "uma figura felina".
- **Short.** Titles ≤ 6 words. Dot labels ≤ 3 words. Dot details ≤ 6 words.
- **No emoji.** Ever. Imagery does the work.

Title patterns that work well:
- Literal: *"O Maestro de Boné Preto"*
- Playful with a parenthetical: *"Auto-Retrato (com nariz que mexe)"*
- Stylistic reference: *"Os Girassóis do Miguel"* (the child's version of a famous work)

---

## 3. Colour: `bg` and `palette`

The wall theme uses the artwork's own colours — this is what makes each frame feel custom-fitted.

- **`bg`** — *one* dominant colour, used as the ground of the shared postal ("Enviar como postal"). Pick the strongest non-white field in the painting. Avoid pure white (`#ffffff`) and pure black (`#000000`).
- **`palette`** — 3 to 6 colours **actually present in the painting**, ordered most→least dominant. These render as swatches under the title on the artwork's page.

Rules:

1. **Sample, don't invent.** Open the photo, eyedropper real pixels. `node scripts/palette.js <photo>` proposes a `bg` and `palette` from real pixels (`--audit` checks the whole catalogue); you still look and decide.
2. **No greys, no whites in the swatches unless they're a deliberate element** (e.g. the doily in *LUNA*).
3. **Hex only**, lowercase, 6 digits (`#ec3a8a`, not `#EC3A8AFF`).
4. **`bg` must appear in `palette`** — they share at least one colour, often the first.
5. **Contrast check.** The postal sets the title in pale text on `bg`. If `bg` is dark, it reads fine. If `bg` is very pale (<L 80), pick a slightly more saturated neighbouring colour from the palette so the title doesn't disappear.

---

## 4. Signature

Goes under the title in italic. Three flavours:

| Pattern | When | Example |
|---|---|---|
| Just the name | Default | `"Miguel"` |
| Name + reference | The piece is "after" a famous artist | `"Miguel Miró"`, `"Miguel · à maneira de Andy Warhol"` |
| Name + family name | A more "serious" or sculpted piece | `"Miguel Bragança"` |

Use a middle dot (`·`, `\u00b7`) not a hyphen for the "à maneira de" pattern.

---

## 5. The animation routine (`anim`)

This is the **creative layer** — the thing that happens when you click into a painting. Every artwork picks ONE routine from `window.ANIMS` (defined at the bottom of `art-animations.jsx`).

### 5a. Existing routines — reuse first, invent last

| `anim` key | What it does | Good fit for |
|---|---|---|
| `miro` | Disco lights + floating music notes over the painting | Bold, dancing, abstract-figurative work |
| `sunflowers` | Side-by-side slider comparing child's version to a reference image | "Cover" of a famous painting. The reference is `assets/art/<id>/reference.jpg`; a piece other than `vangogh` adds its entry (image + right-hand label) to `COMPARE_REFS` in `art-animations.jsx` |
| `warhol` | Four-panel grid cycles through pop palettes | 2×2 or 4-up compositions |
| `portrait` | Eyes track cursor; mouth opens when you talk into the mic | Faces / self-portraits |
| `matisse` | Cutout shape sways gently on an invisible string | Cutout / collage / mobile pieces |
| `story` | Guided story mode — narrator highlights dots in sequence | Narrative drawings ("once upon a time…") |
| `sculpture` | Slow spotlight + faint 3D tilt | 3D objects, clay, mixed media |
| `luna` | Layers drift independently like a paper mobile | Vertical collage / mixed-paper works |
| `rainbow` | Scratch-to-reveal canvas overlay | Drawings where colour itself is the subject |
| `mbappe` | Collage pieces drift; gentle sparkles | Magazine cut-outs / collages |
| `maestro` | Figure's arms pulse like conducting | Standing figure portraits |
| `jogador` | A drawn football is kept up between the figure's two boots, rising to the belt and bouncing once on the way back | A standing figure that is a footballer or has feet to juggle with. Ball size and path are `JOGADOR_BALL` and `JOGADOR_PATH` in `art-animations.jsx` — re-measure for a new drawing |
| `portal` | The drawn door swings open (tap to toggle, also loops by itself) on a swirl of palette colours; "ideas" float out | A door or opening as the subject. Door box is `PORTAL_BOX` in `art-animations.jsx` — re-measure for a new drawing |
| `teia` | Spiders slowly drop and climb on silk threads from the top edge | Webs, scribbled tangles, anything "alive with tiny creatures" |
| `relogio` | A second hand sweeps the dial of a cut-out watch (30 s a turn); the collage stays still | A collage with a watch or clock someone pointed at. Dial centre and hand are `RELOGIO` in `art-animations.jsx` — re-measure for a new drawing |
| `palitos` | Two stick arms, cut from the photo, sway out of step around the shoulder (±4°, about 2 s a swing) | A figure with sticks or limbs that read as arms. Boxes are `PALITOS` (keyed by artwork `id`) in `art-animations.jsx` — add an entry for a new drawing |
| `rasgacola` | Four torn scraps lift off the collage one after another, cast a soft shadow, and settle back | A collage with torn paper pieces. Boxes and shapes are `RASGACOLA` in `art-animations.jsx` — re-measure for a new drawing |
| `meiodemim` | The two drawn eyes, cut from the photo, turn slowly in opposite directions | A face or portrait with round, separate eyes. Discs are `MEIODEMIM_EYES` in `art-animations.jsx` — re-measure for a new drawing |
| `maemargarida` | The eye of the collaged face glances left and right | A collage face with one eye that can look. Box is `MARGARIDA_EYE` in `art-animations.jsx` — re-measure for a new drawing |
| `agentesecreto` | A magnifying lens drifts over the photo along a path, enlarging what it passes over | A piece about looking closely or searching. Lens and path are `AGENTE_LENS` and `AGENTE_PATH` in `art-animations.jsx` — re-measure for a new drawing |
| `outono` | Green leaves unfurl on the edge of the leafy tree's crown; green leaves let go of the bare tree's twigs, turn brown as they sway down, and fade on the ground (about 20 s a cycle) | Two trees, or one tree in two seasons, where leaves can be born and fall. Buds and twig tips are `OUTONO_BUDS` and `OUTONO_FALLS` in `art-animations.jsx` (image pixels) — re-measure for a new drawing |
| `floresta` | A dried plant, cut from the photo as a transparent PNG, sways slowly (±1°, 6 s a swing) about the point where its stem enters the glue; the rest of the photo stays still | A 3D piece with a tall, thin thing that stands up and could catch the wind. Box and pivot are `FLORESTA_PLANT` in `art-animations.jsx`, the cut-out is `assets/art/<id>/parts/planta.png` — re-measure and re-cut for a new piece |
| `crescer` | The garden grows out of the empty board: the corks with their acorn caps, then the twig, then the tall plant, each a transparent cut-out scaling up from the foot of its stem; then the photo itself fades in over them, holds, and fades out for the next loop (14 s) | A 3D piece where several things stand up from a base and could grow. Parts are `CRESCER_PARTS` in `art-animations.jsx`, cut-outs in `assets/art/<id>/parts/`, and the empty board under them is `parts/chao.jpeg`, the photo with the parts filled in from their neighbouring pixels — re-measure and re-cut for a new piece |
| `enfeites` | Six cut-out ornaments drop in one by one on thread, hung on a drawn tree in two palette greens, and sway about their knot; then the photo fades in over them, holds, and fades out (20 s) | A set of separate objects that could hang or stand together on a shared stage. Ornaments are `ENFEITES_ORN` in `art-animations.jsx` (not in `scripts/check-dots.js`: the dots sit on the ornaments by design, one per kind), cut-outs in `assets/art/<id>/parts/`; the tree is drawn in SVG from the palette, not cut from a photo |
| `passaro` | The paper bird lifts its head to look at the snow, holds, and lowers it; then its tail gives two quick wags (8 s) | A collage whose animal has a separately glued head or tail. Parts are `PASSARO_PARTS` in `art-animations.jsx`, cut-outs in `assets/art/<id>/parts/`, and `parts/fundo.jpeg` is the small patch of the photo with the parts filled in from the paper beside them — re-measure and re-cut for a new piece |
| `risco` | The black line, cut from the photo, gets up from its watercolour, hops left and right across the paper, and slots back into its colours; the colours stay behind (24 s, most of it the walk) | A drawing where the paint and the line do not coincide, so they read as two layers. `parts/risco.png` is the line at full image size, `parts/cores.jpeg` the photo with the line filled in from the pixels beside it, in the box `RISCO_CORES` in `art-animations.jsx` — re-cut for a new piece |
| `piscadela` | Lids cut from a clean patch of the photo's own paper come down over the drawn eyes, hold, and go back up: a half-second blink every 3.5 s | A face with separate, round eyes someone said blink. Eye boxes and lid patch are `PISCADELA_EYES` and `PISCADELA_LID` in `art-animations.jsx` — re-measure for a new drawing |
| `pendulo` | Only the hanging cut-out, a transparent PNG cut from the photo, swings ±4° about the hole of its string (3.2 s a side); the board behind stays still | A cut-out hung from a string in front of a board. Box and pivot are `PENDULO_PART`, the cut-out is `parts/forma.png` and `parts/fundo.jpeg` the same box with the board filled in from its own texture — re-measure and re-cut for a new piece |
| `luar` | A ring of the halo's own colour (from `palette`) brightens round a drawn moon and fades (5 s); the moon itself stays clear | A moon or sun with a halo the child drew round it. Centre, radius and palette entry are `LUAR` in `art-animations.jsx` — re-measure for a new drawing |
| `pintinhas` | The empty pencil circles the child drew fill one by one with the palette's black, smallest to biggest, hold and fade (16 s) | A drawing with empty circles or shapes that echo something painted. Circles are `PINTINHAS_CIRCLES` in `art-animations.jsx` (image pixels) — re-measure for a new drawing |
| `brincar` | The family hops one after another, as in a game, cut from the sheet over a clean copy of it (7.5 s) | Separate figures standing in a row on plain paper; re-measure the boxes and re-cut `parts/` for another drawing |
| `piruetas` | One shape at a time lifts off the page, turns once and settles back; the field's colour shows in the gap (15 s) | A composition of flat coloured shapes; re-trace the corners in `PIRUETAS_FORMAS` |
| `chapeus` | The hats the people wear lift and tip, one after another, as a hello (7.5 s) | Drawn hats with plain paper above them; re-measure `CHAPEUS` and re-cut `parts/` |
| `troca` | The cut-out portraits trade places clockwise, from one coloured paper to the next (14 s) | A Pop-Art grid of cut-outs on separate backgrounds; re-measure `TROCA` |
| `coracoes` | The hearts drawn round the scene beat one after another, going round (8 s) | A ring of separate drawn hearts; re-trace the outlines in `CORACOES` |
| `spinjitzu` | One ninja at a time spins on the spot inside rings of its own colour (10 s) | Ninjago-style fighters drawn apart on plain paper; re-measure `SPINJITZU` and re-cut `parts/` |

**Default to reuse, but only when it is a genuine fit.** A new "talking head" should use `portrait`, not a new function. A new collage should try `mbappe` or `luna` first. If the only match is a generic routine (a spotlight, sparkles, notes), the piece deserves its own: see §5b.

### 5b. Inventing a new routine

Only when *no* existing routine is a genuine fit. The working method is the `animar-obra` skill
(`.claude/skills/animar-obra/`); the principles and the parts contract are in
[`docs/design/ARTWORK_ANIMATION.md`](docs/design/ARTWORK_ANIMATION.md). Every new routine must
pass three tests:

1. **Swapped-drawing:** moved onto another artwork it would stop making sense. If not, it is a filter.
2. **Child:** what moves is something the child drew, named in the dots, or said (intake form or audio description).
3. **Original:** with the animation off the work is the untouched photograph, and while it moves nothing tears, smears or hides the drawing.

A routine may cut the drawing into moving parts, cut from the photo and never repainted
(crops first; transparent PNGs at `assets/art/<id>/parts/` only when needed). Parts are assets
of the routine, not fields of `ART`. Process:

1. Add a new function `XxxAnimation({ art })` in `art-animations.jsx`.
2. It receives `art` (the data object) and renders an `aria-hidden` overlay inside `.anim-layer`.
3. Use the painting's own `palette` for any decorative elements — never bring in new colours from outside.
4. Register it in both maps at the bottom of the file:
   ```js
   window.ANIMS = { …, mynew: MyNewAnimation };
   Object.assign(window, { …, MyNewAnimation });
   ```
5. Add corresponding CSS in `gallery.css` under the section comment `/* === <name> animation === */`.
6. Add its row to the §5a table in the same commit.

**Animation rules of thumb:**
- **One idea per routine.** Don't combine three effects.
- **Slow.** Easings ≥ 1.5s. Children watch; they don't scrub.
- **Looped, not finite.** No "the animation ended" state.
- **Pauseable.** If it has sound or strong motion, expose a pause toggle.
- **Respect `prefers-reduced-motion`** — the existing CSS already does, follow the pattern.

### 5c. What `anim` may point at

`window.ANIMS` holds more keys than §5a lists, because the Sala de Experimentação effects
(`art-templates*.jsx`, `art-painters*.jsx`) register into the same lookup. **Those effects are
not eligible as an artwork's `anim`.** They are filters by nature: they run on any picture,
which is exactly what §5b rules out. Only the keys in the §5a table are valid, and
`scripts/docs-lint.js` fails if an `anim` in `art-data.js` is not in that table. (FND-07.)

---

## 6. Discovery dots

The hotspots that say "tap me to learn what this is". They are how the child narrates their own piece.

- **3 or 4 dots.** Never 1, never 6+.
- **Coordinates are percentages of the image**, not pixels. `x` and `y` ∈ [0, 100].
- **Spread them.** No two dots within 15% of each other on either axis.
- **Never on an animated spot.** A number must not sit on the part that moves (an eye that turns, a scrap that lifts, the lens path): it hides the surprise. Put it on a neighbouring thing, at least 4% clear of the box. `node scripts/check-dots.js` enforces it; when you add or re-measure a routine, add its boxes to `SPOTS` there.
- **Each dot points to something a child would actually point at**: a face, a hand, a signature, a weird shape — not an art-historical observation.
- **`label` is the noun** ("Bigodes"). **`detail` is the *gossip*** ("Cosido com fio vermelho"). Both stay short.

---

## 7. The photo itself

Every artwork has one folder, named by its `id` ([ADR-0016](docs/decisions/0016-asset-layout.md)):

```
assets/art/<id>/
├── photo.jpeg     ← the photo (required); `src` in art-data.js points here
├── thumb-480.jpeg ← wall-sized copies (480 / 960 px wide), made by `npm run thumbs` (QUA-12);
├── thumb-960.jpeg ←   no schema field: `gallery-core.jsx` derives the `srcset` from `src`
├── audio.mp3      ← the audio description (optional); listed in audio-data.js
├── reference.jpg  ← a reference image some routines need (e.g. sunflowers); optional
├── views/         ← extra angles of a 3D piece, or the back of a sheet, `<n>.jpeg` (optional, `views` in §1)
└── parts/         ← transparent PNGs cut for an animation (optional, see §5b)
```

- The filename is always `photo.jpeg`; the identity is the folder, which equals the `id`.
- `id` is all lowercase, no hyphens or spaces (`manuelfigure`, `casaaranhas`), and never changes once published.
- In `intake/` the photo keeps the human name `<artist>-<short-noun>.jpeg`; it is renamed when filed.

Pre-flight before committing:

1. **Rotate so up is up.**
2. **Crop the messy edges** — table, fingers, masking tape — unless they're part of the work.
3. **Resize.** Long edge ≤ 3000px. (`w`/`h` in `art-data.js` must match the final file.)
4. **Compress.** MozJPEG q≈78 (Squoosh) — usually drops a 4 MB phone photo to 400–600 KB with no visible loss.
5. **No filter.** No "auto-enhance", no warming, no contrast boost. The painting is the painting.

---

## 8. Hallway order

The order pieces appear on the wall lives in `window.HALLWAY_ORDER` at the bottom of `art-data.js`. Rules:

- **New pieces go at the end** by default. Only re-order on purpose.
- **Alternate visual energy.** Avoid two very-busy or two very-quiet pieces in a row. If your new piece is loud (Warhol-ish), drop it after a calmer one.
- **One artist run.** It's fine to have several Miguels in a row — most of the catalogue is his — but if you have a Manuel or Muna piece, don't bury it between two pieces by another sibling.

---

## 9. Checklist for a new piece

Before you commit, walk this list:

- [ ] Photo lives at `assets/art/<id>/photo.jpeg`, ≤ 600 KB, long edge ≤ 3000px; audio (if any) at `assets/art/<id>/audio.mp3`.
- [ ] New `ART` entry with **all** required fields filled.
- [ ] `npm run thumbs` has been run and `thumb-480.jpeg` / `thumb-960.jpeg` sit beside the photo (they are committed).
- [ ] `w` and `h` match the final image.
- [ ] `bg` is dominant, non-white, non-black, and appears in `palette`.
- [ ] `palette` has 3–6 hexes, all sampled from the painting.
- [ ] `signature` follows the patterns in §4.
- [ ] `anim` is a key from the §5a table (never a Sala effect, §5c). A genuinely new routine passes the three tests (§5b), is registered in both maps in `art-animations.jsx`, and has its §5a row.
- [ ] 3 or 4 dots, spread out, child-pointable, short labels, none on an animated spot (`node scripts/check-dots.js`).
- [ ] `id` added to `HALLWAY_ORDER`.
- [ ] Its selector added to one of the frame looks in `gallery.css` (§1), not the same as its neighbours'.
- [ ] Local preview: tap the new frame, click each dot, watch the animation for one full loop.
- [ ] Diff is *only* the new entry + new asset(s). No drive-by edits to other pieces.

---

## 10. What never to change without a conversation

These are global identity choices. Don't tweak them when adding a piece:

- The fonts (`Cormorant Garamond` for titles, `Inter` for body, `JetBrains Mono` for chrome labels, `Caveat` for handwritten bits).
- The two wall themes (`whitecube`, `wall`) and their colour systems.
- The artwork's page and the Sala de Experimentação: a light catalogue page, the same plate for every piece ([`docs/design/IDENTITY.md`](docs/design/IDENTITY.md) §2).
- The frame proportions and shadow recipe in `gallery.css`.
- The app bar / brand mark (`FMB · ART`).
- Portuguese as the UI language.

Change any of those = a redesign, not an addition.
