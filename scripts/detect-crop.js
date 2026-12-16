// detect-crop.js — suggests a crop for the intake form, or nothing.
//
// It only speaks up in the easy case: one solid thing (a sheet, a cut-out, an object)
// on a plain surface. A drawing on a page that fills the photo gets no suggestion,
// because the paper around the drawing is part of the work. When in doubt, say nothing:
// a missed crop costs one drag, a wrong one cuts a child's drawing.
//
//   suggest(rgb, width, height) -> { quad, straighten } | { quad: null, reason }
//   rgb: 3 channels, small (longest side about 400 px). quad: TL, TR, BR, BL, 0..1.

const BORDER = 0.025; // outer band used to learn the surface colour
const MIN_DISTANCE = 14; // closer than this to the surface is surface
const PAD = 0.025; // air left around an object that is not a straight sheet
const COLOURED = 40; // a surface this colourful is usually the paper the child worked on

function toYcc(rgb, n) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    out[i * 3] = 0.299 * r + 0.587 * g + 0.114 * b;
    out[i * 3 + 1] = -0.169 * r - 0.331 * g + 0.5 * b;
    out[i * 3 + 2] = 0.5 * r - 0.419 * g - 0.081 * b;
  }
  return out;
}

const median = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1] || 0;

/** Least squares v = a + b·x + c·y, so uneven light across the table is not "a thing". */
function fitPlane(pts, values) {
  const m = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  pts.forEach(([x, y], i) => {
    const row = [1, x, y];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) m[r][c] += row[r] * row[c];
      m[r][3] += row[r] * values[i];
    }
  });
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 3; r++) {
      if (r === c || !m[c][c]) continue;
      const f = m[r][c] / m[c][c];
      for (let k = c; k < 4; k++) m[r][k] -= f * m[c][k];
    }
  }
  return [0, 1, 2].map((r) => (m[r][r] ? m[r][3] / m[r][r] : 0));
}

/** The surface around the thing: its colour as a tilted plane, and how much it varies. */
function learnSurface(ycc, w, h) {
  const band = Math.max(2, Math.round(Math.max(w, h) * BORDER));
  const pts = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x < band || y < band || x >= w - band || y >= h - band) pts.push([x / w, y / h, y * w + x]);
    }
  }
  const start = [0, 1, 2].map((c) => median(pts.map((p) => ycc[p[2] * 3 + c])));
  let planes = start.map((v) => [v, 0, 0]);
  const distance = (x, y, i) => {
    let sum = 0;
    for (let c = 0; c < 3; c++) {
      const d = ycc[i * 3 + c] - (planes[c][0] + planes[c][1] * x + planes[c][2] * y);
      // brightness counts for less than colour: shadows are not edges
      sum += (d * (c ? 1.6 : 0.8)) ** 2;
    }
    return Math.sqrt(sum);
  };
  for (let pass = 0; pass < 3; pass++) {
    const d = pts.map(([x, y, i]) => distance(x, y, i));
    const limit = Math.max(MIN_DISTANCE, median(d) * 2.5);
    const near = pts.filter((_, k) => d[k] <= limit);
    if (near.length < 10) break;
    planes = [0, 1, 2].map((c) => fitPlane(near, near.map((p) => ycc[p[2] * 3 + c])));
  }
  const d = pts.map(([x, y, i]) => distance(x, y, i));
  const limit = Math.min(45, Math.max(MIN_DISTANCE, median(d) * 4));
  const agreement = d.filter((v) => v <= limit).length / d.length;
  const colour = Math.hypot(planes[1][0] + (planes[1][1] + planes[1][2]) / 2, planes[2][0] + (planes[2][1] + planes[2][2]) / 2);
  return { distance, limit, agreement, colour };
}

/** Grow (grow = true) or shrink a mask by r pixels. */
function morph(mask, w, h, r, grow) {
  const want = grow ? 1 : 0;
  let src = mask;
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const out = new Uint8Array(src);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (src[y * w + x] === want) continue;
        for (let k = -r; k <= r; k++) {
          const xx = x + dx * k, yy = y + dy * k;
          if (xx >= 0 && yy >= 0 && xx < w && yy < h && src[yy * w + xx] === want) { out[y * w + x] = want; break; }
        }
      }
    }
    src = out;
  }
  return src;
}

function components(mask, w, h) {
  const seen = new Uint8Array(w * h);
  const found = [];
  for (let s = 0; s < w * h; s++) {
    if (!mask[s] || seen[s]) continue;
    const pixels = [s];
    seen[s] = 1;
    for (let k = 0; k < pixels.length; k++) {
      const i = pixels[k], x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < w * h && mask[j] && !seen[j]) { seen[j] = 1; pixels.push(j); }
      }
    }
    found.push(pixels);
  }
  return found.sort((a, b) => b.length - a.length);
}

/** Everything that cannot be reached from the photo's edge belongs to the thing. */
function fillHoles(mask, w, h) {
  const outside = new Uint8Array(w * h);
  const queue = [];
  const visit = (i) => { if (!mask[i] && !outside[i]) { outside[i] = 1; queue.push(i); } };
  for (let x = 0; x < w; x++) { visit(x); visit((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { visit(y * w); visit(y * w + w - 1); }
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k], x = i % w;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < w * (h - 1)) visit(i + w);
  }
  return outside.map((o) => (o ? 0 : 1));
}

/** Touches the photo's edge, or is long and thin. */
function stray(pixels, w, h) {
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (const i of pixels) {
    const x = i % w, y = (i / w) | 0;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const onEdge = x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1;
  const thin = Math.min(x1 - x0, y1 - y0) < Math.max(w, h) * 0.04;
  return onEdge || thin;
}

const median2 = (a) => a.sort((x, y) => x - y)[a.length >> 1];

/** A line v = c + m·u through the points that shrugs off a torn corner or a bit of shadow. */
function robustLine(pts) {
  const slopes = [];
  const gap = Math.max(1, pts.length >> 2);
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + gap; j < pts.length; j += 3) slopes.push((pts[j][1] - pts[i][1]) / (pts[j][0] - pts[i][0]));
  }
  const m = slopes.length ? median2(slopes) : 0;
  return [median2(pts.map(([u, v]) => v - m * u)), m];
}

/**
 * The corners, if the thing is a sheet: where its four sides would meet. Each side is a
 * line fitted along the outline, so a notched or folded corner does not pull it inwards.
 */
function sheetCorners(pixels, w, h) {
  const top = new Array(w).fill(h), bottom = new Array(w).fill(0);
  const left = new Array(h).fill(w), right = new Array(h).fill(0);
  for (const i of pixels) {
    const x = i % w, y = (i / w) | 0;
    top[x] = Math.min(top[x], y);
    bottom[x] = Math.max(bottom[x], y + 1);
    left[y] = Math.min(left[y], x);
    right[y] = Math.max(right[y], x + 1);
  }
  // the middle of each side only: the ends belong to the neighbouring sides
  const side = (values, empty) => {
    const used = values.map((v, u) => [u + 0.5, v]).filter(([, v]) => v !== empty);
    const cut = Math.round(used.length * 0.12);
    return robustLine(used.slice(cut, used.length - cut));
  };
  const t = side(top, h), b = side(bottom, 0), l = side(left, w), r = side(right, 0);
  const meet = ([c, m], [d, k]) => { // y = c + m·x meets x = d + k·y
    const x = (d + k * c) / (1 - k * m);
    return [x, c + m * x];
  };
  return [meet(t, l), meet(t, r), meet(b, r), meet(b, l)];
}

/** Share of the thing that a clockwise quad would leave out. */
function leftOut(q, pixels, w) {
  const sides = q.map(([ax, ay], s) => {
    const [bx, by] = q[(s + 1) % 4];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    return [ax, ay, (bx - ax) / len, (by - ay) / len];
  });
  let out = 0;
  for (const i of pixels) {
    const x = (i % w) + 0.5, y = ((i / w) | 0) + 0.5;
    if (sides.some(([ax, ay, dx, dy]) => dx * (y - ay) - dy * (x - ax) < -2)) out++;
  }
  return out / pixels.length;
}

const area = (q) => Math.abs(q.reduce((s, [x, y], i) => {
  const [nx, ny] = q[(i + 1) % q.length];
  return s + x * ny - nx * y;
}, 0)) / 2;

/** Share of a quad's outline that runs along pixels of the thing's own edge. */
function edgeFit(q, mask, w, h) {
  let hit = 0, total = 0;
  const reach = 3;
  q.forEach(([ax, ay], s) => {
    const [bx, by] = q[(s + 1) % 4];
    for (let t = 0.04; t < 0.97; t += 0.02) {
      const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const nx = (by - ay) / len, ny = -(bx - ax) / len; // points out of a clockwise quad
      const at = (k) => {
        const xx = Math.round(x + nx * k - 0.5), yy = Math.round(y + ny * k - 0.5);
        return xx >= 0 && yy >= 0 && xx < w && yy < h ? mask[yy * w + xx] : 0;
      };
      total++;
      if (at(-reach) && !at(reach)) hit++;
    }
  });
  return hit / total;
}

function suggest(rgb, w, h) {
  const n = w * h;
  const no = (reason) => ({ quad: null, reason });
  const ycc = toYcc(rgb, n);
  const surface = learnSurface(ycc, w, h);
  if (surface.agreement < 0.9) return no("no plain surface around the edges");

  let raw = new Uint8Array(n);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) raw[y * w + x] = surface.distance(x / w, y / h, y * w + x) > surface.limit ? 1 : 0;
  }
  const closed = morph(morph(raw, w, h, 3, true), w, h, 3, false);
  const clean = morph(morph(closed, w, h, 1, false), w, h, 1, true);
  const filled = fillHoles(clean, w, h);

  const found = components(filled, w, h).filter((c) => c.length > n * 0.0025); // smaller is grit
  if (!found.length) return no("nothing stands out");
  const main = found[0];
  // Something poking into the photo from outside, or a crease in the surface, is not the work.
  const things = found.filter((c) => c === main || c.length > main.length * 0.15 || !stray(c, w, h));
  const all = things.reduce((s, c) => s + c.length, 0);
  if (main.length / all < 0.93) return no("several separate things, like a drawing on its page");
  if (main.length < n * 0.08) return no("what stands out is too small to be the work");

  // Lines drawn on the page are thin and leave the page showing between them; a sheet or
  // an object is thick all the way through.
  const mine = new Uint8Array(n);
  for (const i of main) mine[i] = closed[i];
  const r = Math.round(Math.max(w, h) * 0.015);
  const thick = morph(morph(mine, w, h, r, false), w, h, r, true);
  const solid = main.reduce((s, i) => s + thick[i], 0) / main.length;
  if (solid < 0.8) return no("looks like lines drawn on a page");

  // Keep every piece in the box, including the small ones.
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (const c of things) {
    for (const i of c) {
      const x = i % w, y = (i / w) | 0;
      if (x < x0) x0 = x;
      if (x + 1 > x1) x1 = x + 1;
      if (y < y0) y0 = y;
      if (y + 1 > y1) y1 = y + 1;
    }
  }
  const norm = (pts) => pts.map(([x, y]) => ({ x: +(Math.min(w, Math.max(0, x)) / w).toFixed(4), y: +(Math.min(h, Math.max(0, y)) / h).toFixed(4) }));

  // A straight-sided sheet: follow its four corners, which also straightens it.
  const q = sheetCorners(main, w, h);
  const fill = main.length / Math.max(1, area(q));
  if (things.length === 1 && fill > 0.95 && fill < 1.05 && area(q) / n > 0.25 && edgeFit(q, filled, w, h) > 0.8 && leftOut(q, main.filter((i) => thick[i]), w) < 0.005) {
    if (area(q) / n > 0.94) return no("already fills the photo");
    return { quad: norm(q), straighten: true };
  }

  if (surface.colour > COLOURED) return no("the surface is strongly coloured, so it is probably part of the work");
  const px = Math.round(w * PAD), py = Math.round(h * PAD);
  const box = [[x0 - px, y0 - py], [x1 + px, y0 - py], [x1 + px, y1 + py], [x0 - px, y1 + py]];
  const clipped = box.map(([x, y]) => [Math.min(w, Math.max(0, x)), Math.min(h, Math.max(0, y))]);
  if (area(clipped) / n > 0.85) return no("already fills the photo");
  return { quad: norm(clipped), straighten: false };
}

module.exports = { suggest };
