# FMB · ART — Museu

A tiny digital museum for kids' art. Each piece sits on a hallway wall; tapping it opens a close-up view with a bespoke "creative layer" — a custom animation, a palette pulled from the painting, and tap-to-discover hotspots.

> **Status:** static prototype (`prototype-v1`). The source runs with no build step; Vercel runs `npm run build` and serves `dist/` (QUA-11). The platform rebuild is deferred (ADR-0017).

---

## 1. Local preview

Any static server works. Two easy options:

```bash
# Python (no install needed on macOS/Linux)
python3 -m http.server 8000

# or with npx
npx serve .
```

Then open <http://localhost:8000>.

> JSX is transpiled in the browser via `@babel/standalone`, so there is nothing to compile locally. Just edit the file and refresh.

---

## 2. Git + Vercel deploy

### One-time setup

```bash
# from the project folder
git init
git add .
git commit -m "Initial museum"
git branch -M main
git remote add origin git@github.com:<you>/<repo>.git
git push -u origin main
```

Then on Vercel:

1. **Add New… → Project** → import the GitHub repo.
2. Framework preset: **Other** (it's a static site).
3. Build command and output directory come from `vercel.json` (`npm run build`, `dist`).
4. Nothing else to set.
5. Deploy.

Every `git push` to `main` triggers a new deploy. PRs get a preview URL automatically.

### File map

```
.
├── index.html              ← entry point (loads everything below)
├── gallery.css             ← all styling (themes, frames, layouts)
├── gallery-core.jsx        ← React components: Hallway, Frame, Modal
├── art-animations.jsx      ← per-artwork animations + interactive overlays
├── art-data.js             ← THE catalogue. Add new pieces here.
├── art-templates*.jsx      ← Sala de Experimentação effects (register into window.ANIMS)
├── art-painters*.jsx       ← "À Maneira dos Mestres" effects (same)
├── experimentation-room.jsx← the effects room UI
├── vercel.json             ← clean URLs + cache headers
├── intake/                 ← the tray: drop a photo + form here (see intake/README.md)
├── scripts/                ← optimize.js (photos) · thumbs.js (wall thumbnails) · build.js (production build) · intake-server.js (new-piece program) · intake-draft.js (its proposal from Claude) · intake-publish.js (its preview and publishing) · straighten.js (crop and straighten, shared by the form and its server) · detect-crop.js (suggests a crop in the form) · docs-lint.js (documentation) · check-dots.js (no dot on an animated spot) · palette.js (proposes bg + palette from the photo) · album.js + album-folha.js (printed album, contact sheet)
├── docs/                   ← plan, product, design, engineering, decisions — start at docs/README.md
└── assets/
    └── art/<id>/           ← one folder per artwork: photo.jpeg, thumb-480/960.jpeg, audio.mp3, parts/ (ADR-0016)
```

> **Script load order in `index.html` matters.** Each JSX file appends to shared globals
> (`window.ANIMS`, `window.TEMPLATE_LIBRARY`) and `gallery-core.jsx` must load last.
> The source has no build step, so a bad order fails silently at runtime (production
> compiles the same files in the same order, see `scripts/build.js`). See
> [`docs/engineering/ARCHITECTURE.md`](./docs/engineering/ARCHITECTURE.md) §2.

---

## 3. Adding new art (with Claude Code)

Photos (and the audio description, if you have one) go in **`intake/`**, not `assets/art/` —
Claude Code files them into `assets/art/<id>/` once processed (see [ADR-0016](./docs/decisions/0016-asset-layout.md)).
The full procedure is in [`CLAUDE.md`](./CLAUDE.md); the parent-facing version (PT-PT) is in
[`intake/README.md`](./intake/README.md).

**Easiest (POD-05):** say `/FMBART_Museu` in Claude Code. The skill
(`.claude/skills/FMBART_Museu/`) asks whether it is a new piece or an album and guides you with
short questions. You save the photo, and the audio if there is one, in the entry tray
`intake/nova/` (out of git) with any name; Claude names the files, fills the form, processes
the entry and empties the tray.

**Without Claude Code open (UPL-11):** double-click `Nova obra.cmd` in the project folder (or
`npm run intake`). A local page takes the photo (JPEG, PNG, WebP or iPhone HEIC) and the audio,
dragged or chosen; proposes a crop; asks Claude for the title, palette, animation, frame and
discovery dots; then shows the finished piece in the museum for you to approve or reject.
Approving files it, commits it and pushes it. The proposal uses the Claude Code sign-in on this
computer and sends Claude the photo (if the sign-in expired, run `claude auth login`). How it
works: [`docs/engineering/ARCHITECTURE.md`](./docs/engineering/ARCHITECTURE.md) §5.
Steps A to D below are the manual route.

### A. Drop the photo in `intake/`

Lowercase, hyphenated, `<artist>-<short-noun>`:

```
intake/miguel-gato-cubista.jpeg
```

No need to resize or compress it — `scripts/optimize.js` runs automatically during intake.

### B. Fill the form

Copy `intake/TEMPLATE.md` to `intake/miguel-gato-cubista.md` (same base name as the photo)
and fill it in: artist, age, title hint, context, the child's own words.

### C. Ask Claude Code

> Processa a entrada `miguel-gato-cubista`

It optimizes the photo, reads its dimensions, samples the palette, drafts the entry in
`art-data.js`, picks an animation, places the discovery dots, and **shows you the diff for
approval** before committing.

### D. Verify

```bash
python -m http.server 8000
```

Open <http://localhost:8000>, click into the new frame, tap each dot, and watch the animation
through one full loop before approving.

---

## 4. The creative layer

Every artwork carries a small "creative layer" that makes it feel alive — the close-up animation, the palette swatches, the discovery dots, the signature line. The rules for this layer live in **[`ART_GUIDE.md`](./ART_GUIDE.md)**. Read it before adding new art.

The short version: each entry in `art-data.js` is a complete artwork "card" — photo + metadata + creative layer. Same schema, every time. That's how the museum stays visually coherent as new pieces land.

---

## 5. Common edits

| Want to… | Edit |
|---|---|
| Change wall colour / lighting | `gallery.css` → `:root` and `[data-theme="…"]` blocks |
| Reorder the hallway | `art-data.js` → `window.HALLWAY_ORDER` |
| Add an audio description | Save the mp3 as `assets/art/<id>/audio.mp3` and add one entry to `audio-data.js` (see its header) |
| Add an artist gallery | Nothing — a new `artist` value in `art-data.js` gets its own chip and `#/<artist>` route (`index.html`) |
| Add a theme tab | `index.html` → `THEMES` array + a new theme block in `gallery.css` |
| Tweak an animation | `art-animations.jsx` → the function named in the artwork's `anim` field |
| Make a printed album | `npm run album -- Miguel` writes `album/out/<slug>/miolo.pdf`, `capa.pdf` (front) and `capa-aberta.pdf` (back, spine and front on one sheet; pass the printer's spine with `--lombada <mm>`). It prints from the original photo in `album/originais/<id>.*` when there is one (intake keeps it there since POD-04), otherwise from the site photo. POD-01, POD-04, ADR-0018 |
| Make any album, guided | `/FMBART_Museu` in Claude Code. It asks the questions, shows a numbered contact sheet to choose works from (`npm run folha`), makes `livro.html` first (`--so livro`, seconds) and the PDFs only after a yes (`--so pdf`). `--originais` lists which works have an original photo. POD-05 |
| Make a gift album | Copy `album/presentes/exemplo.md` to `album/presentes/<nome>.md`, choose the works (`npm run album -- --lista`) and write the texts. Then run `npm run album -- <nome>`. Without a `## Dedicatória` section the first page leaves room to write one by hand (Para …, De <artists>). `capa-clara: sim` gives a light cover instead of the dark cloth. Gift files stay local and are not in git. POD-02 |
| Print where PDF is not accepted | `python scripts/album-imagens.py <álbum>` (Python with PyMuPDF and Pillow) writes one JPEG per page, cover to back cover, in `album/out/<slug>/hofmann/`, numbered in order, to drag into an online editor such as Hofmann's. The default size is 21x28 cm with 3 mm bleed; pass another as a second argument (`24x32`). `npm run album -- <álbum> --formato 21x28` makes only the PDFs at that size |
| Send an album to leaf through | Every album run also writes `album/out/<slug>/livro.html`, the same book with turning pages. It is one file that opens in any browser, so you can send it as it is. POD-03 |
| Send an album for iPhone or iPad | The same run writes `album/out/<slug>/livro.epub` (`scripts/album-epub.js`), a fixed-layout EPUB. Open it with Partilhar → Livros: real page turns, works offline, the QR codes are links. POD-06 |

---

## 6. Caveats

- **Two ways to run it.** The source (`index.html`) loads React development and Babel in the browser, so `python -m http.server` works with no build. Production runs `npm run build` (`scripts/build.js`, esbuild): it compiles every JSX file ahead of time, switches to production React, drops Babel, and Vercel serves `dist/`. Same files, same globals, same load order. QUA-11, ADR-0017.
- **Image weight.** `scripts/optimize.js` (MozJPEG q=78, auto-rotate, resize ≤3000 px) runs automatically during intake — you do not run Squoosh by hand. The full photo is still ~2.5 MB, but the wall and hallway load `thumb-480.jpeg` / `thumb-960.jpeg` through `srcset` (`npm run thumbs`, `scripts/thumbs.js`; QUA-12), about 0.5 MB for the whole Parede de Galeria instead of ~25 MB. Only the close-up loads the full photo. The platform-wide image pipeline remains **PLT-10**.
- **Case-sensitive paths.** Vercel is case-sensitive. Keep filenames lowercase to avoid surprises that only show up in production.

---

## 7. Planning & documentation

The plan, the product definition, and the decision log live in
**[`docs/`](./docs/README.md)**.

| Question | Doc |
|---|---|
| Where are we, what's next, and what's the full backlog? | [`docs/product/PLAN.md`](./docs/product/PLAN.md) |
| What is the product, and for whom? | [`docs/product/PLATFORM_DEFINITION.md`](./docs/product/PLATFORM_DEFINITION.md) |
| What does it look like? | [`docs/design/IDENTITY.md`](./docs/design/IDENTITY.md) |
| What's blocked on a decision? | [`docs/decisions/README.md`](./docs/decisions/README.md) |
| How does it actually work today? | [`docs/engineering/ARCHITECTURE.md`](./docs/engineering/ARCHITECTURE.md) |
| How do I keep docs from rotting? | [`docs/DOCUMENTATION_GUIDE.md`](./docs/DOCUMENTATION_GUIDE.md) |

```bash
npm run hooks   # once per clone: pre-commit runs docs-lint + check-dots (STR-04)
npm run check   # the same two checks by hand; CI runs them on every push
```

Checks front-matter, statuses, cross-references, index coverage, and review dates. Run it
before committing documentation changes.
