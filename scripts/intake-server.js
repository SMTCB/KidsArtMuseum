#!/usr/bin/env node
/**
 * FMB · ART — formulário local de nova obra (UPL-11, ADR-0017 layer 3)
 *
 * Leva uma obra nova do ficheiro ao museu, num só programa aberto no browser:
 *   1. arrastar a foto (JPEG, PNG, WebP ou HEIC) e, se houver, o áudio;
 *   2. confirmar o recorte, já sugerido nos casos fáceis (detect-crop.js);
 *   3. preencher o que se sabe sobre a obra;
 *   4. ver a obra montada no museu, com a proposta do Claude (intake-draft.js), e aprovar
 *      (intake-publish.js arruma, faz o commit e envia) ou rejeitar.
 * Enquanto não é aprovada, a obra fica em intake/, como o Claude Code a espera
 * (ver intake/README.md):
 *   intake/<artista>-<nome>.jpeg   foto otimizada (como scripts/optimize.js)
 *   intake/<artista>-<nome>.md     ficha preenchida
 *   intake/<artista>-<nome>.mp3    descrição em áudio, se houver
 *   intake/<artista>-<nome>.obra.json   a proposta em curso (fora do git)
 * e guarda em album/originais/ (fora do git) a foto de que o álbum impresso é feito. Se a foto
 * foi recortada ou era HEIC, essa é uma cópia em JPEG, e o ficheiro intocado fica em
 * album/originais/intactas/.
 *
 * Só corre na tua máquina (127.0.0.1). Nada é publicado sem carregar em "Aprovar".
 *
 * Uso:  npm run intake      (ou duplo clique em "Nova obra.cmd")
 */
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { exec, execFile } = require("child_process");
const sharp = require("sharp");
const { isWhole, isValid, straighten } = require("./straighten");
const { suggest } = require("./detect-crop");
const { ANIMS, FRAMES, draft, basic, problems, crowded } = require("./intake-draft");
const { newId, entry, withPiece, publish, reject, artList, recentFrames } = require("./intake-publish");

const root = path.join(__dirname, "..");
const intake = path.join(root, "intake");
const PORT = Number(process.env.PORT) || 8787;
const MAX_BODY = 80 * 1024 * 1024; // foto + áudio em base64

const slug = (s) =>
  String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const yaml = (s) => JSON.stringify(String(s || "")); // string segura em YAML

function ficha(f, name) {
  return `---
photo: ${yaml(name + ".jpeg")}
artist: ${yaml(f.artist)}
age: ${Number(f.age) || ""}
year: ${Number(f.year) || new Date().getFullYear()}
title: ${yaml(f.title)}
---

## Contexto
${(f.context || "").trim()}


## Descrição do artista
${(f.words || "").trim()}


## Sugestões de animação
${(f.anim || "").trim()}


## Notas extra
${(f.notes || "").trim()}
`;
}

const BAD_PHOTO = "Não consegui ler a foto. Usa JPEG, PNG, WebP ou HEIC.";

// HEIC is recognised by its contents: phones and sharing tools rename files freely.
const isHeic = (buf) => /^ftyp(heic|heix|heim|heis|hevc|hevx|hevm|hevs|mif1|msf1)/.test(buf.subarray(4, 12).toString("latin1"));

// Puts a colour profile inside a JPEG (APP2 segment), so later steps convert the colours properly.
function withProfile(jpeg, icc) {
  const parts = [], MAX = 65519, total = Math.ceil(icc.length / MAX);
  for (let i = 0; i < total; i++) {
    const chunk = icc.subarray(i * MAX, (i + 1) * MAX);
    const head = Buffer.from("\xff\xe2\0\0ICC_PROFILE\0\0\0", "latin1");
    head.writeUInt16BE(chunk.length + 16, 2);
    head[16] = i + 1;
    head[17] = total;
    parts.push(head, chunk);
  }
  return Buffer.concat([jpeg.subarray(0, 2), ...parts, jpeg.subarray(2)]);
}

// A photo sharp can read. HEIC becomes a full-size JPEG that keeps the iPhone's colour profile.
async function readable(buf) {
  if (!isHeic(buf)) return buf;
  let decode;
  try { decode = require("heic-decode"); }
  catch (e) { throw new Error("Falta a peça que lê HEIC: corre npm install e abre o formulário outra vez."); }
  let decoded;
  try { decoded = await decode({ buffer: buf }); } // já vem na orientação certa
  catch (e) { throw new Error(BAD_PHOTO); }
  const { width, height, data } = decoded;
  const jpeg = await sharp(Buffer.from(data.buffer, data.byteOffset, data.byteLength), { raw: { width, height, channels: 4 } })
    .removeAlpha().jpeg({ quality: 95, chromaSubsampling: "4:4:4" }).toBuffer();
  const { icc } = await sharp(buf).metadata();
  return icc ? withProfile(jpeg, icc) : jpeg;
}

// A crop worth offering, or null. Only a convenience: if it fails, the photo still opens.
async function suggestion(input) {
  try {
    const { data, info } = await sharp(input).rotate().flatten({ background: "#ffffff" }).toColourspace("srgb")
      .resize(400, 400, { fit: "inside" }).raw().toBuffer({ resolveWithObject: true });
    const { quad } = suggest(data, info.width, info.height);
    return quad && isValid(quad) ? quad : null;
  } catch (e) {
    console.warn("Sem sugestão de recorte:", e.message);
    return null;
  }
}

// What the form shows: upright, small, and in a format every browser can display.
async function preview(f) {
  if (!f.photo || !f.photo.data) throw new Error("Falta a foto.");
  const input = await readable(Buffer.from(f.photo.data, "base64"));
  try {
    const small = await sharp(input).rotate().resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" }).jpeg({ quality: 85 }).toBuffer();
    return { image: "data:image/jpeg;base64," + small.toString("base64"), suggestion: await suggestion(input) };
  } catch (e) {
    throw new Error(BAD_PHOTO);
  }
}

// The area inside the four corners, straightened, at the photo's full resolution.
async function cutOut(input, quad) {
  const { data, info } = await sharp(input).rotate().flatten({ background: "#ffffff" })
    .toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
  const out = straighten(data, info.width, info.height, info.channels, quad);
  return sharp(Buffer.from(out.data.buffer), { raw: { width: out.width, height: out.height, channels: info.channels } })
    .jpeg({ quality: 95, chromaSubsampling: "4:4:4" }).toBuffer();
}

const run = (cmd, args) => new Promise((resolve, reject) => {
  execFile(cmd, args, { windowsHide: true, timeout: 120000 }, (err, stdout) => (err ? reject(err) : resolve(String(stdout).trim())));
});

const isMp3 = (b) => b.subarray(0, 3).toString("latin1") === "ID3" ||
  (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && (b[1] & 0x06) !== 0);

// MP3 mono a 64 kbps (docs/design/AUDIO_AND_COMMENTS.md), venha o áudio em que formato vier.
async function toMp3(audio) {
  const buf = Buffer.from(audio.data, "base64");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fmb-audio-"));
  try {
    const from = path.join(dir, "de" + (path.extname(String(audio.name || "")).replace(/[^.a-z0-9]/gi, "") || ".bin"));
    const to = path.join(dir, "para.mp3");
    fs.writeFileSync(from, buf);
    try {
      await run("ffmpeg", ["-y", "-i", from, "-vn", "-ac", "1", "-b:a", "64k", to]);
    } catch (e) {
      if (e.code === "ENOENT" && isMp3(buf)) return { data: buf, secs: Math.round(Number(audio.secs)) || 1 };
      throw new Error(e.code === "ENOENT"
        ? "Para usar este áudio converte-o primeiro para MP3 (ou instala o ffmpeg)."
        : "Não consegui ler o áudio. Experimenta outro ficheiro (MP3, M4A, WAV ou OGG).");
    }
    const secs = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", to]).catch(() => audio.secs);
    return { data: fs.readFileSync(to), secs: Math.round(Number(secs)) || 1 };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// ── A obra em curso ──────────────────────────────────────────────────────────
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const jobFile = (name) => path.join(intake, name + ".obra.json");

function loadJob(name) {
  if (!NAME.test(String(name)) || !fs.existsSync(jobFile(name)) || !fs.existsSync(path.join(intake, name + ".jpeg"))) {
    throw new Error("Esta obra já não está à espera de aprovação.");
  }
  return JSON.parse(fs.readFileSync(jobFile(name), "utf8"));
}
const storeJob = (job) => fs.writeFileSync(jobFile(job.name), JSON.stringify(job, null, 2), "utf8");

function pending() {
  return fs.readdirSync(intake).filter((f) => f.endsWith(".obra.json")).map((f) => f.slice(0, -10))
    .filter((name) => NAME.test(name) && fs.existsSync(path.join(intake, name + ".jpeg")))
    .map((name) => { const j = loadJob(name); return { name, title: j.draft.title, artist: j.fields.artist }; });
}

// Deita fora a obra em curso para a voltar a guardar com as correções (o formulário ainda a tem).
function discard(name) {
  const job = loadJob(name);
  const files = [".jpeg", ".md", ".mp3", ".obra.json"].map((e) => path.join(intake, name + e));
  for (const f of [...files, ...job.originals.map((rel) => path.join(root, rel))]) fs.rmSync(f, { force: true });
}

const view = (job) => ({
  name: job.name, id: job.id, draft: job.draft, fields: job.fields, secs: job.secs,
  audio: fs.existsSync(path.join(intake, job.name + ".mp3")),
  problems: problems(job.draft), crowded: crowded(job.draft.dots), version: job.version
});

async function save(f) {
  const artist = String(f.artist || "").trim();
  if (!artist) throw new Error("Falta o nome do artista.");
  if (!f.title || !String(f.title).trim()) throw new Error("Falta o título (ou uma sugestão).");
  if (!f.photo || !f.photo.data) throw new Error("Falta a foto.");
  if (!(Number(f.age) >= 1 && Number(f.age) <= 99)) throw new Error("Falta a idade do artista quando fez a obra.");
  if (!(Number(f.year) >= 1900 && Number(f.year) <= 2100)) throw new Error("Falta o ano da obra.");

  const base = slug(f.shortName || f.title);
  if (!base) throw new Error("Nome curto inválido.");
  const name = `${slug(artist)}-${base}`;
  if (!NAME.test(name)) throw new Error("O nome do artista precisa de ter letras.");
  const out = (ext) => path.join(intake, name + ext);
  if (f.replace !== name && ([".jpeg", ".md"].some((e) => fs.existsSync(out(e))) ||
      fs.existsSync(path.join(intake, "processed", name + ".md")))) {
    throw new Error(`Já existe uma entrada chamada "${name}". Escolhe outro nome curto.`);
  }

  const quad = f.quad || null;
  if (quad && !isValid(quad)) throw new Error("O recorte não é válido. Carrega em “Usar a foto inteira” e tenta outra vez.");

  // Tudo o que pode falhar vem antes de escrever (ou de apagar a versão anterior).
  const buf = Buffer.from(f.photo.data, "base64");
  const input = await readable(buf);
  let data, info, format, cut = null;
  try {
    format = isHeic(buf) ? "heic" : (await sharp(buf).metadata()).format;
    if (quad && !isWhole(quad)) cut = await cutOut(input, quad);
    ({ data, info } = await sharp(cut || input).rotate().resize(3000, 3000, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true }).toBuffer({ resolveWithObject: true }));
  } catch (e) {
    throw new Error(BAD_PHOTO);
  }
  const audio = f.audio && f.audio.data ? await toMp3(f.audio) : null;
  if (f.replace && fs.existsSync(jobFile(String(f.replace)))) discard(f.replace);

  fs.writeFileSync(out(".jpeg"), data);
  // The photo the printed album is made from (POD-04), out of git; filing renames it to <id>.
  // Normally the untouched file. After a crop, or from HEIC (which the album cannot read), it is
  // a full-size JPEG instead, and the untouched file is kept in intactas/.
  const origDir = path.join(root, "album", "originais");
  const print = cut || (format === "heic" ? input : null);
  const keepDir = print ? path.join(origDir, "intactas") : origDir;
  fs.mkdirSync(keepDir, { recursive: true });
  const originals = [path.join(keepDir, `${name}.${format}`)];
  fs.writeFileSync(originals[0], buf);
  if (print) {
    originals.push(path.join(origDir, `${name}.jpeg`));
    fs.writeFileSync(originals[1], print);
  }

  fs.writeFileSync(out(".md"), ficha({ ...f, artist }, name), "utf8");
  if (audio) fs.writeFileSync(out(".mp3"), audio.data);

  const fields = { artist, age: Number(f.age), year: Number(f.year), title: String(f.title).trim(), transcript: "" };
  for (const k of ["context", "words", "anim", "notes"]) fields[k] = String(f[k] || "").trim();
  const recent = recentFrames(root, Object.keys(FRAMES));
  const frame = Object.keys(FRAMES).find((k) => k !== "agentesecreto" && !recent.includes(k)) || "natal23";
  const first = await basic(out(".jpeg"), fields, frame);
  const job = {
    name, id: newId(root, first.title), fields, draft: first, secs: audio ? audio.secs : 0,
    originals: originals.map((p) => path.relative(root, p).replace(/\\/g, "/")), version: 1
  };
  storeJob(job);

  return {
    ...view(job),
    width: info.width, height: info.height,
    kb: Math.round(data.length / 1024),
    cropped: !!cut
  };
}

async function propose(f) {
  const job = loadJob(f.name);
  const change = String(f.request || "").trim() ? { previous: job.draft, request: String(f.request).trim() } : null;
  const proposal = await draft(path.join(intake, job.name + ".jpeg"), job.fields, recentFrames(root, Object.keys(FRAMES)), change);
  const current = loadJob(f.name); // pode ter sido rejeitada entretanto
  current.draft = { ...proposal };
  if (!ANIMS[proposal.anim]) current.draft.anim = "luna";
  if (!FRAMES[proposal.frame]) current.draft.frame = job.draft.frame;
  current.id = newId(root, current.draft.title || current.fields.title);
  current.version++;
  storeJob(current);
  return view(current);
}

const short = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);
const percent = (v) => Math.round(Math.min(100, Math.max(0, Number(v) || 0)) * 10) / 10;

// As alterações feitas à mão no ecrã de aprovação.
function update(f) {
  const job = loadJob(f.name), d = f.draft || {};
  const palette = Array.isArray(d.palette) ? d.palette.filter((c) => /^#[0-9a-f]{6}$/.test(c)).slice(0, 6) : job.draft.palette;
  job.draft = {
    ...job.draft,
    title: short(d.title, 80), signature: short(d.signature, 80), medium: short(d.medium, 80),
    anim: ANIMS[d.anim] ? d.anim : job.draft.anim,
    frame: FRAMES[d.frame] ? d.frame : job.draft.frame,
    palette,
    // A explicação é da animação proposta; escolhida outra à mão, deixa de valer.
    reason: ANIMS[d.anim] && d.anim !== job.draft.anim ? "" : job.draft.reason,
    bg: palette.includes(d.bg) ? d.bg : palette[0],
    dots: (Array.isArray(d.dots) ? d.dots : []).slice(0, 4).map((p) => ({
      x: percent(p.x), y: percent(p.y), label: short(p.label, 40), detail: short(p.detail, 90)
    }))
  };
  job.fields.transcript = short(f.transcript, 1200);
  job.id = newId(root, job.draft.title || job.fields.title);
  job.version++;
  storeJob(job);
  return view(job);
}

let publishing = false;
async function approve(f) {
  if (publishing) throw new Error("Já estou a publicar, espera um momento.");
  publishing = true;
  try {
    const job = loadJob(f.name);
    job.id = newId(root, job.draft.title);
    const result = await publish(root, { ...job, send: f.send !== false });
    return { ...result, id: job.id, title: job.draft.title };
  } finally {
    publishing = false;
  }
}

// ── A obra montada no museu, antes de aprovar ────────────────────────────────
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".jsx": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".jpeg": "image/jpeg", ".jpg": "image/jpeg",
  ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".woff2": "font/woff2"
};

// Ficheiro com suporte a Range, sem o qual o browser não deixa saltar no áudio.
function sendBytes(req, res, buf, type) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
  const headers = { "Content-Type": type, "Cache-Control": "no-store", "Accept-Ranges": "bytes" };
  if (range && (range[1] || range[2])) {
    const from = range[1] ? Number(range[1]) : Math.max(0, buf.length - Number(range[2]));
    const to = range[1] && range[2] ? Math.min(Number(range[2]), buf.length - 1) : buf.length - 1;
    if (from <= to) {
      res.writeHead(206, { ...headers, "Content-Range": `bytes ${from}-${to}/${buf.length}`, "Content-Length": to - from + 1 });
      return res.end(buf.subarray(from, to + 1));
    }
  }
  res.writeHead(200, { ...headers, "Content-Length": buf.length });
  res.end(buf);
}

// /museu/<entrada>/... é o museu tal como está, mais a obra em curso. Nada é escrito no projeto.
async function museum(req, res, name, rel) {
  const job = loadJob(name);
  const file = rel || "index.html";
  const mine = `assets/art/${job.id}/`;
  const photo = path.join(intake, job.name + ".jpeg");

  if (file.startsWith(mine)) {
    const what = file.slice(mine.length);
    const thumb = /^thumb-(480|960)\.jpeg$/.exec(what);
    if (what === "photo.jpeg") return sendBytes(req, res, fs.readFileSync(photo), "image/jpeg");
    if (thumb) {
      const small = await sharp(photo).resize({ width: Number(thumb[1]), withoutEnlargement: true }).jpeg({ quality: 72 }).toBuffer();
      return sendBytes(req, res, small, "image/jpeg");
    }
    if (what === "audio.mp3") return sendBytes(req, res, fs.readFileSync(path.join(intake, job.name + ".mp3")), "audio/mpeg");
  }
  if (["art-data.js", "audio-data.js", "gallery.css"].includes(file)) {
    const size = await sharp(photo).metadata();
    const hasAudio = fs.existsSync(path.join(intake, job.name + ".mp3"));
    const files = withPiece(root, entry(job.id, job.draft, job.fields, size), job.draft.frame,
      hasAudio ? { secs: job.secs, text: job.fields.transcript } : null);
    const body = files[file] !== undefined ? files[file] : fs.readFileSync(path.join(root, file), "utf8");
    return send(res, 200, body, TYPES[path.extname(file)]);
  }

  // Só as páginas do museu: ficheiros da raiz e o que está em assets/.
  const full = path.resolve(root, file);
  const type = TYPES[path.extname(full).toLowerCase()];
  const inside = path.relative(root, full).replace(/\\/g, "/");
  const allowed = type && !inside.startsWith("..") && !path.isAbsolute(inside) &&
    !inside.split("/").some((p) => p.startsWith(".")) && (!inside.includes("/") || inside.startsWith("assets/"));
  if (!allowed || !fs.existsSync(full) || !fs.statSync(full).isFile()) return send(res, 404, { error: "Não existe." });
  sendBytes(req, res, fs.readFileSync(full), type);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error("Ficheiros demasiado grandes.")); req.destroy(); }
      else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const send = (res, code, body, type = "application/json; charset=utf-8") => {
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
};

const POSTS = {
  "/preview": preview,
  "/save": save,
  "/draft": propose,
  "/update": async (f) => update(f),
  "/publish": approve,
  "/reject": async (f) => { reject(root, loadJob(f.name)); return { rejected: true }; }
};

const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || "";
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)) return send(res, 403, { error: "Só local." });
    const url = new URL(req.url, "http://127.0.0.1");

    if (req.method === "GET") {
      const museu = /^\/museu\/([a-z0-9-]+)\/(.*)$/.exec(url.pathname);
      if (museu) return await museum(req, res, museu[1], decodeURIComponent(museu[2]));
      if (url.pathname === "/") {
        return send(res, 200, fs.readFileSync(path.join(__dirname, "intake-form.html"), "utf8"), "text/html; charset=utf-8");
      }
      if (url.pathname === "/artists") return send(res, 200, [...new Set(artList(root).map((a) => a.artist))]);
      if (url.pathname === "/options") {
        return send(res, 200, { anims: Object.fromEntries(Object.entries(ANIMS).map(([k, a]) => [k, a.label])), frames: FRAMES });
      }
      if (url.pathname === "/pending") return send(res, 200, pending());
      if (url.pathname === "/job") return send(res, 200, view(loadJob(url.searchParams.get("name"))));
      if (url.pathname === "/straighten.js") {
        return send(res, 200, fs.readFileSync(path.join(__dirname, "straighten.js"), "utf8"), "text/javascript; charset=utf-8");
      }
    }
    if (req.method === "POST" && Object.hasOwn(POSTS, url.pathname)) {
      if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.origin || "")) {
        return send(res, 403, { error: "Origem inválida." });
      }
      return send(res, 200, await POSTS[url.pathname](JSON.parse(await readBody(req))));
    }
    send(res, 404, { error: "Não existe." });
  } catch (e) {
    send(res, 400, { error: e.message });
  }
});

const address = `http://127.0.0.1:${PORT}/`;
const open = () => { if (!process.env.NO_OPEN) exec(`start "" "${address}"`); };

// Se o programa já estiver aberto, um segundo duplo clique só volta a abrir a página.
server.on("error", (e) => {
  if (e.code !== "EADDRINUSE") throw e;
  console.log(`\nO programa já está aberto: ${address}\n`);
  open();
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`\nNova obra: ${address}\n(deixa esta janela aberta; Ctrl+C para fechar)\n`);
  open();
});
