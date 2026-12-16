/**
 * FMB · ART — arrumar uma obra aprovada no museu (os passos 6 a 10 do CLAUDE.md) e, antes
 * disso, mostrar como ela vai ficar: a pré-visualização usa exatamente as mesmas transformações
 * a art-data.js, audio-data.js e gallery.css que a publicação grava.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFile } = require("child_process");
const sharp = require("sharp");
const { problems } = require("./intake-draft");

const DATA = ["art-data.js", "audio-data.js", "gallery.css"];

const read = (root, f) => fs.readFileSync(path.join(root, f), "utf8");
const eolOf = (s) => (s.includes("\r\n") ? "\r\n" : "\n");
const q = (v) => JSON.stringify(String(v));

function evaluate(source) {
  const window = {};
  vm.runInNewContext(source, { window });
  return window;
}

const artList = (root) => evaluate(read(root, "art-data.js")).ART;

/** As molduras (de entre `refs`) das duas últimas obras penduradas. */
function recentFrames(root, refs) {
  const order = evaluate(read(root, "art-data.js")).HALLWAY_ORDER;
  const rules = read(root, "gallery.css").split("}").map((r) => r.split("{")[0]);
  const has = (rule, id) => new RegExp(`\\.gw-piece-${id} \\.gw-frame(?![\\w-])`).test(rule);
  return order.slice(-2).map((id) => refs.find((ref) => rules.some((r) => has(r, id) && has(r, ref)))).filter(Boolean);
}

/** Um id novo: minúsculas, sem hífenes nem espaços, único (ART_GUIDE §7). */
function newId(root, title, taken = []) {
  const base = String(title).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 30) || "obra";
  const used = new Set([...artList(root).map((a) => a.id), ...fs.readdirSync(path.join(root, "assets", "art")), ...taken]);
  let id = base;
  for (let n = 2; used.has(id); n++) id = base + n;
  return id;
}

/** A entrada de art-data.js, pela ordem do esquema (ART_GUIDE §1). */
function entry(id, draft, fields, size) {
  return {
    id,
    title: draft.title,
    artist: fields.artist,
    age: Number(fields.age),
    year: Number(fields.year),
    signature: draft.signature,
    src: `assets/art/${id}/photo.jpeg`,
    w: size.width, h: size.height,
    bg: draft.bg,
    palette: draft.palette,
    ...(draft.medium ? { medium: draft.medium } : {}),
    anim: draft.anim,
    ...(draft.anim === "rainbow" ? { interactive: "paint-rainbow" } : {}),
    dots: draft.dots.map(({ x, y, label, detail }) => ({ x, y, label, detail }))
  };
}

function entryText(e) {
  const line = (k) => (e[k] === undefined ? [] : [`    ${k}: ${typeof e[k] === "number" ? e[k] : q(e[k])},`]);
  return [
    "  {",
    ...["id", "title", "artist", "age", "year", "signature", "src"].flatMap(line),
    `    w: ${e.w}, h: ${e.h},`,
    ...line("bg"),
    `    palette: [${e.palette.map(q).join(", ")}],`,
    ...["medium", "anim", "interactive"].flatMap(line),
    "    dots: [",
    e.dots.map((d) => `      { x: ${d.x}, y: ${d.y}, label: ${q(d.label)}, detail: ${q(d.detail)} }`).join(",\n"),
    "    ]",
    "  }"
  ].join("\n");
}

// Acrescenta antes do fecho `];` (ou `};`) da lista que começa em `opening`.
function append(source, opening, close, text, joiner) {
  const eol = eolOf(source);
  const start = source.indexOf(opening);
  const end = start < 0 ? -1 : source.indexOf(eol + close, start);
  if (end < 0) throw new Error(`Não encontrei "${opening}" para acrescentar a obra.`);
  const head = source.slice(0, end).replace(/,?[ \t\r\n]*$/, "");
  const comma = head.endsWith(opening) ? "" : ",";
  return head + comma + joiner.replace(/\n/g, eol) + text.replace(/\n/g, eol) + source.slice(end);
}

function addArt(source, e) {
  const withEntry = append(source, "window.ART = [", "];", entryText(e), "\n");
  return append(withEntry, "window.HALLWAY_ORDER = [", "];", q(e.id), " ");
}

function addAudio(source, id, audio) {
  const lines = [`  ${q(id)}: {`, `    src:  ${q(`assets/art/${id}/audio.mp3`)},`, `    secs: ${audio.secs}${audio.text ? "," : ""}`];
  if (audio.text) lines.push(`    text: ${q(audio.text)}`);
  lines.push("  }");
  return append(source, "window.AUDIO = {", "};", lines.join("\n"), "\n");
}

/** Dá à obra a moldura que `ref` já usa: junta o seu seletor antes de cada um dos de `ref`. */
function addFrame(css, ref, id) {
  const eol = eolOf(css);
  const mine = new RegExp(`^(\\s*)\\.gw-piece-${ref}(?![\\w-])([^,{]*)(,|\\{)`);
  return css.split(eol).flatMap((line) => {
    const m = line.match(mine);
    return m ? [`${m[1]}.gw-piece-${id}${m[2].trimEnd()},`, line] : [line];
  }).join(eol);
}

/** Os três ficheiros tal como ficam com esta obra. Falha se o resultado não for o esperado. */
function withPiece(root, e, frame, audio) {
  const before = read(root, "art-data.js");
  const art = addArt(before, e);
  const was = evaluate(before), now = evaluate(art);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!same(now.ART.slice(0, -1), was.ART) || !same(now.ART[now.ART.length - 1], e) ||
      !same(now.HALLWAY_ORDER, [...was.HALLWAY_ORDER, e.id])) {
    throw new Error("Não consegui acrescentar a obra a art-data.js sem estragar o resto.");
  }
  const files = { "art-data.js": art, "gallery.css": addFrame(read(root, "gallery.css"), frame, e.id) };
  if (audio) {
    files["audio-data.js"] = addAudio(read(root, "audio-data.js"), e.id, audio);
    if (!evaluate(files["audio-data.js"]).AUDIO[e.id]) throw new Error("Não consegui acrescentar o áudio.");
  }
  return files;
}

const run = (cmd, args, cwd) => new Promise((resolve, reject) => {
  execFile(cmd, args, { cwd, windowsHide: true, timeout: 120000 }, (err, stdout, stderr) =>
    err ? reject(new Error(String(stderr || err.message).trim())) : resolve(String(stdout).trim()));
});

// Só envia quando o que vai no envio é esta obra e mais nada.
async function canSend(root) {
  if (process.env.NO_GIT) return "o envio está desligado neste arranque (NO_GIT)";
  try {
    if (await run("git", ["rev-parse", "--abbrev-ref", "HEAD"], root) !== "main") return "o projeto não está no ramo main";
    if (await run("git", ["status", "--porcelain", "--", ...DATA], root)) return "há outras alterações por guardar em art-data.js, audio-data.js ou gallery.css";
    if (await run("git", ["rev-list", "--count", "@{u}..HEAD"], root) !== "0") return "há commits anteriores que ainda não foram enviados";
    return "";
  } catch (e) {
    return "o git não respondeu: " + e.message.split("\n")[0];
  }
}

async function send(root, paths, message) {
  await run("git", ["add", "--", ...paths], root);
  await run("git", ["commit", "-m", message, "--", ...paths], root);
  await run("git", ["push"], root);
}

function move(from, to) {
  if (!fs.existsSync(from) || fs.existsSync(to)) return;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.renameSync(from, to);
}

/**
 * Arruma a obra aprovada e publica-a. `job`: { name, id, fields, draft, secs, originals, send }.
 * Com send === false a obra fica só neste computador.
 * Devolve { published, note }. Se a arrumação falhar, o museu fica como estava.
 */
async function publish(root, job) {
  const wrong = problems(job.draft);
  if (wrong.length) throw new Error(wrong.join(" "));
  const { name, id, fields, draft } = job;
  const intake = path.join(root, "intake");
  const photo = path.join(intake, name + ".jpeg");
  const mp3 = path.join(intake, name + ".mp3");
  const folder = path.join(root, "assets", "art", id);
  if (!fs.existsSync(photo)) throw new Error("A foto desta obra já não está na bandeja.");
  if (fs.existsSync(folder) || artList(root).some((a) => a.id === id)) throw new Error(`Já existe uma obra "${id}" no museu.`);

  const size = await sharp(photo).metadata();
  const e = entry(id, draft, fields, size);
  const hasAudio = fs.existsSync(mp3);
  const files = withPiece(root, e, draft.frame, hasAudio ? { secs: job.secs || 1, text: fields.transcript } : null);
  // Antes de escrever: depois os ficheiros estão sempre alterados.
  const blocked = job.send === false ? "escolheste não enviar já" : await canSend(root);
  const backup = Object.fromEntries(Object.keys(files).map((f) => [f, read(root, f)]));

  try {
    fs.mkdirSync(folder, { recursive: true });
    fs.copyFileSync(photo, path.join(folder, "photo.jpeg"));
    if (hasAudio) fs.copyFileSync(mp3, path.join(folder, "audio.mp3"));
    await run(process.execPath, [path.join(root, "scripts", "thumbs.js"), id], root);
    for (const [f, content] of Object.entries(files)) fs.writeFileSync(path.join(root, f), content, "utf8");
  } catch (err) {
    for (const [f, content] of Object.entries(backup)) fs.writeFileSync(path.join(root, f), content, "utf8");
    fs.rmSync(folder, { recursive: true, force: true });
    throw new Error("Não consegui arrumar a obra: " + err.message);
  }

  // Daqui para a frente a obra está no museu: o resto é arrumação da bandeja.
  const form = path.join(intake, "processed", name + ".md");
  move(path.join(intake, name + ".md"), form);
  for (const rel of job.originals || []) {
    const from = path.join(root, rel);
    move(from, path.join(path.dirname(from), id + path.extname(from)));
  }
  for (const f of [photo, mp3, path.join(intake, name + ".obra.json")]) fs.rmSync(f, { force: true });

  if (blocked) return { published: false, note: `A obra está no museu neste computador, mas não foi enviada: ${blocked}.` };
  const paths = [...Object.keys(files), `assets/art/${id}`, ...(fs.existsSync(form) ? [`intake/processed/${name}.md`] : [])];
  try {
    await send(root, paths, `Add: ${draft.title} (${fields.artist})`);
  } catch (err) {
    return { published: false, note: "A obra está no museu neste computador, mas o envio falhou: " + err.message.split("\n").slice(-2).join(" ") };
  }
  return { published: true, note: "Enviada. Fica no site público daqui a cerca de um minuto." };
}

/** Rejeitar não apaga: a obra sai da bandeja para intake/rejeitadas/ (fora do git). */
function reject(root, job) {
  const bin = path.join(root, "intake", "rejeitadas", `${job.name}-${Date.now()}`);
  for (const ext of [".jpeg", ".md", ".mp3", ".obra.json"]) move(path.join(root, "intake", job.name + ext), path.join(bin, job.name + ext));
  for (const rel of job.originals || []) {
    move(path.join(root, rel), path.join(bin, rel.includes("intactas") ? "intacta-" + path.basename(rel) : "original-" + path.basename(rel)));
  }
}

module.exports = { newId, entry, withPiece, publish, reject, artList, recentFrames };
