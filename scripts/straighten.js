/**
 * FMB · ART — recortar e endireitar uma foto a partir de quatro cantos.
 *
 * O mesmo código corre no formulário (pré-visualização) e em scripts/intake-server.js (a foto
 * guardada), por isso o que se vê é o que fica. Só muda a geometria: não há filtros nem retoques.
 * Método adaptado do Gallery Wall Studio (server/images.ts e shared/reference.ts).
 *
 * Um "quad" são quatro pontos {x, y} entre 0 e 1, pela ordem: cima-esquerda, cima-direita,
 * baixo-direita, baixo-esquerda.
 */
(function (root) {
  const whole = () => [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];

  const isWhole = (q) => whole().every((p, i) => Math.abs(p.x - q[i].x) < 0.002 && Math.abs(p.y - q[i].y) < 0.002);

  /** Four points inside the photo, going clockwise without crossing, and not too small. */
  function isValid(q) {
    if (!Array.isArray(q) || q.length !== 4) return false;
    if (!q.every((p) => p && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1)) return false;
    let area = 0;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4];
      if ((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x) <= 1e-6) return false;
      area += (a.x * b.y - b.x * a.y) / 2;
    }
    return area > 0.01;
  }

  /** Size in pixels of the straightened picture: the average of opposite sides. */
  function outputSize(q, width, height) {
    const d = (a, b) => Math.hypot((a.x - b.x) * width, (a.y - b.y) * height);
    return {
      width: Math.max(1, Math.round((d(q[0], q[1]) + d(q[3], q[2])) / 2)),
      height: Math.max(1, Math.round((d(q[0], q[3]) + d(q[1], q[2])) / 2))
    };
  }

  /** The 8-parameter homography that takes 4 points `src` to 4 points `dst`. */
  function homography(src, dst) {
    const A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const { x, y } = src[i], { x: u, y: v } = dst[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    for (let i = 0; i < 8; i++) {
      let piv = i;
      for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[piv][i])) piv = r;
      [A[i], A[piv]] = [A[piv], A[i]];
      [b[i], b[piv]] = [b[piv], b[i]];
      for (let r = i + 1; r < 8; r++) {
        const f = A[r][i] / A[i][i];
        for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c];
        b[r] -= f * b[i];
      }
    }
    const h = new Array(8).fill(0);
    for (let i = 7; i >= 0; i--) {
      let s = b[i];
      for (let c = i + 1; c < 8; c++) s -= A[i][c] * h[c];
      h[i] = s / A[i][i];
    }
    return [...h, 1];
  }

  /**
   * Straightens the area inside `quad`. `src` is raw pixels (`channels` bytes each) of a
   * `width` x `height` photo. Returns { data, width, height } with the same number of channels.
   */
  function straighten(src, width, height, channels, quad) {
    const size = outputSize(quad, width, height);
    const W = size.width, H = size.height;
    const H8 = homography(
      [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }],
      quad.map((p) => ({ x: p.x * width, y: p.y * height }))
    );
    const out = new Uint8ClampedArray(W * H * channels);
    const maxX = width - 1, maxY = height - 1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const xs = x + 0.5, ys = y + 0.5;
        const w = H8[6] * xs + H8[7] * ys + 1;
        const sx = (H8[0] * xs + H8[1] * ys + H8[2]) / w - 0.5;
        const sy = (H8[3] * xs + H8[4] * ys + H8[5]) / w - 0.5;
        const x0 = Math.floor(sx), y0 = Math.floor(sy);
        const fx = sx - x0, fy = sy - y0;
        // the four source pixels around the point, held inside the photo
        const left = x0 < 0 ? 0 : x0 > maxX ? maxX : x0;
        const right = x0 + 1 < 0 ? 0 : x0 + 1 > maxX ? maxX : x0 + 1;
        const top = (y0 < 0 ? 0 : y0 > maxY ? maxY : y0) * width;
        const bottom = (y0 + 1 < 0 ? 0 : y0 + 1 > maxY ? maxY : y0 + 1) * width;
        const a = (top + left) * channels, b = (top + right) * channels;
        const c = (bottom + left) * channels, d = (bottom + right) * channels;
        const o = (y * W + x) * channels;
        for (let k = 0; k < channels; k++) {
          out[o + k] = (src[a + k] * (1 - fx) + src[b + k] * fx) * (1 - fy) +
                       (src[c + k] * (1 - fx) + src[d + k] * fx) * fy;
        }
      }
    }
    return { data: out, width: W, height: H };
  }

  const api = { whole, isWhole, isValid, outputSize, straighten };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Straighten = api;
})(this);
