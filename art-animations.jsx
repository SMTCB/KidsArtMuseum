// Rich per-piece animations for each artwork.
// Each component is rendered inside the zoom-modal frame.
// Exports window.ANIMS so gallery-core.jsx can look up by anim id.

const { useState: useS, useEffect: useE, useRef: useR } = React;

// ============================================================
// MIRÓ — Full dance routine + disco lights + music notes
// ============================================================
function MiroAnimation({ art }) {
  return (
    <div className="anim-layer anim-miro-stage" aria-hidden>
      <div className="miro-disco" />
      <div className="miro-disco miro-disco-2" />
      <img src={art.src} alt="" className="anim-img anim-dance" />
      <div className="miro-spotlight" />
      {Array.from({ length: 8 }).map((_, i) => (
        <span key={"n" + i} className="music-note" style={{
          left: `${5 + (i * 13) % 90}%`,
          animationDelay: `${(i * 0.45) % 4}s`,
          fontSize: `${22 + (i % 3) * 8}px`,
          color: ["#f7d54a", "#ec3a2a", "#fff", "#2a6fd8"][i % 4]
        }}>{["♪", "♫", "♩", "♬"][i % 4]}</span>
      ))}
      {Array.from({ length: 14 }).map((_, i) => (
        <span key={"s" + i} className="disco-star" style={{
          left: `${(i * 11) % 95}%`,
          top: `${(i * 17) % 90}%`,
          animationDelay: `${(i * 0.2) % 2.4}s`
        }} />
      ))}
    </div>
  );
}

// ============================================================
// SUNFLOWERS — Side-by-side compare with Van Gogh's original
// ============================================================
const VAN_GOGH_URL = "assets/art/vangogh/reference.jpg";
// Other pieces that compare themselves with a master: the reference lives beside the
// photo (assets/art/<id>/reference.jpg, ADR-0016); anything not listed uses the sunflowers.
const COMPARE_REFS = {
  autoretratoverde: { src: "assets/art/autoretratoverde/reference.jpg", label: "Van Gogh, 1889" }
};

function SunflowersAnimation({ art }) {
  const ref = COMPARE_REFS[art.id] || { src: VAN_GOGH_URL, label: "Van Gogh, 1888" };
  const [pos, setPos] = useS(50); // 0..100, slider position
  const wrapRef = useR(null);
  const dragging = useR(false);

  const setFromEvent = (e) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    const x = ((t.clientX - r.left) / r.width) * 100;
    setPos(Math.max(0, Math.min(100, x)));
  };
  const onDown = (e) => { dragging.current = true; setFromEvent(e); e.preventDefault(); };
  const onMove = (e) => { if (dragging.current) setFromEvent(e); };
  const onUp = () => { dragging.current = false; };

  useE(() => {
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, []);

  return (
    <div className="anim-layer compare-layer" ref={wrapRef}
      onMouseDown={onDown} onTouchStart={onDown} aria-hidden>
      {/* Right side: Van Gogh original */}
      <img src={ref.src} alt="" className="anim-img compare-bottom" />
      {/* Left side: Miguel's painting, clipped */}
      <div className="compare-top" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={art.src} alt="" className="anim-img" />
      </div>
      {/* Vertical divider */}
      <div className="compare-divider" style={{ left: pos + "%" }}>
        <div className="compare-handle">
          <span>◀</span><span>▶</span>
        </div>
      </div>
      {/* Labels */}
      <div className="compare-label compare-label-left">{art.artist}, {art.age} anos</div>
      <div className="compare-label compare-label-right">{ref.label}</div>
    </div>
  );
}

// ============================================================
// SELF-PORTRAIT — Eyes follow cursor + talking mouth
// ============================================================
function PortraitAnimation({ art }) {
  const wrap = useR(null);
  const [eye, setEye] = useS({ x: 0, y: 0 });
  const [talking, setTalking] = useS(false);

  useE(() => {
    const el = wrap.current;
    if (!el) return;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = (e.clientX - cx) / r.width;
      const dy = (e.clientY - cy) / r.height;
      setEye({
        x: Math.max(-12, Math.min(12, dx * 36)),
        y: Math.max(-8, Math.min(8, dy * 28))
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Auto-talk every 5s for a couple seconds
  useE(() => {
    const tick = setInterval(() => {
      setTalking(true);
      setTimeout(() => setTalking(false), 2400);
    }, 6500);
    return () => clearInterval(tick);
  }, []);

  return (
    <div className="anim-layer" ref={wrap} aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <span className="pupil pupil-l" style={{ transform: `translate(${eye.x}px, ${eye.y}px)` }} />
      <span className="pupil pupil-r" style={{ transform: `translate(${eye.x}px, ${eye.y}px)` }} />
      <span className={"talk-mouth " + (talking ? "is-talking" : "")} />
      {talking && (
        <div className="speech-bubble portrait-speech">
          Olá! Sou o Miguel! 👋
        </div>
      )}
    </div>
  );
}

// ============================================================
// MATISSE — Swinging blue cutout + wind lines
// ============================================================
function MatisseAnimation({ art }) {
  return (
    <div className="anim-layer" aria-hidden>
      <img src={art.src} alt="" className="anim-img anim-swing" />
      <div className="wind-lines">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className="wind-line" style={{
            top: `${15 + i * 12}%`,
            animationDelay: `${(i * 0.4) % 2.4}s`
          }} />
        ))}
      </div>
    </div>
  );
}

// ============================================================
// ERA UMA VEZ — "Conta-me a história" guided story mode
// ============================================================
const STORY_BEATS = [
  {
    x: 15, y: 32, r: 14,
    text: "Era uma vez um gato cor-de-rosa com bigodes muito longos…"
  },
  {
    x: 47, y: 27, r: 16,
    text: "…que era amigo de uma cobra azul, a viver dentro de um ovo gigante!"
  },
  {
    x: 82, y: 30, r: 14,
    text: "Ao longe via-se um castelo azul, muito muito alto."
  },
  {
    x: 50, y: 75, r: 16,
    text: "Em baixo, uma girafa amarela espreitava o céu cor-de-rosa…"
  },
  {
    x: 78, y: 80, r: 13,
    text: "…e os meninos cantavam a sua canção favorita. Fim."
  }
];

function StoryAnimation({ art }) {
  const [step, setStep] = useS(-1); // -1 = idle, 0..n = story playing
  const beat = step >= 0 ? STORY_BEATS[step] : null;
  const playing = step >= 0;

  const start = () => setStep(0);
  const next = () => {
    if (step < STORY_BEATS.length - 1) setStep(step + 1);
    else setStep(-1);
  };

  // ESC to cancel
  useE(() => {
    if (!playing) return;
    const onKey = (e) => { if (e.key === "Escape") setStep(-1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing]);

  return (
    <div className="anim-layer" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />

      {/* Idle floaty sparkles + blinks */}
      {!playing && (
        <>
          <span className="blink blink-cat" style={{ left: "15%", top: "33%" }} />
          <span className="blink blink-snake" style={{ left: "48%", top: "27%", animationDelay: "0.7s" }} />
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className="sparkle" style={{
              left: `${10 + (i * 9) % 80}%`,
              top: `${15 + (i * 13) % 70}%`,
              animationDelay: `${(i * 0.3) % 2.5}s`
            }} />
          ))}
        </>
      )}

      {/* Spotlight overlay when a beat is active */}
      {playing && beat && (
        <div
          className="story-spotlight"
          style={{
            background: `radial-gradient(circle at ${beat.x}% ${beat.y}%, transparent 0%, transparent ${beat.r}%, rgba(10,5,20,0.92) ${beat.r * 1.8}%)`
          }}
        />
      )}

      {/* Story controls */}
      {!playing ? (
        <button className="story-start" onClick={() => start()}>
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>
          Conta-me a história
        </button>
      ) : (
        <div className="story-panel" onClick={(e) => e.stopPropagation()}>
          <div className="story-text">{beat.text}</div>
          <div className="story-controls">
            <div className="story-progress">
              {STORY_BEATS.map((_, i) => (
                <span key={i} className={"sp-dot " + (i === step ? "is-on" : i < step ? "is-done" : "")} />
              ))}
            </div>
            <button className="story-next" onClick={next}>
              {step < STORY_BEATS.length - 1 ? "Próximo" : "Acabou"}
              {step < STORY_BEATS.length - 1 && (
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// CLAY SCULPTURE — Moving spotlight + gentle 3D rotation
// ============================================================
function SculptureAnimation({ art }) {
  return (
    <div className="anim-layer" aria-hidden>
      <img src={art.src} alt="" className="anim-img anim-tilt" />
      <div className="clay-spot" />
    </div>
  );
}

// ============================================================
// LUNA — Floating collage pieces + breath
// ============================================================
function LunaAnimation({ art }) {
  return (
    <div className="anim-layer" aria-hidden>
      <img src={art.src} alt="" className="anim-img anim-breathe" />
      {Array.from({ length: 18 }).map((_, i) => (
        <span key={i} className="confetti" style={{
          left: `${(i * 13) % 95}%`,
          top: `-5%`,
          animationDelay: `${(i * 0.3) % 4}s`,
          background: art.palette[i % art.palette.length]
        }} />
      ))}
    </div>
  );
}

// ============================================================
// DIA DA MÃE — Scratch-to-reveal rainbow
// ============================================================
function RainbowAnimation({ art }) {
  const canvasRef = useR(null);
  const imgRef = useR(null);
  const drawing = useR(false);
  const [revealed, setRevealed] = useS(0);
  const [showHint, setShowHint] = useS(true);

  // Set up the cover layer once the image loads (canvas matches its size)
  const initCover = () => {
    const c = canvasRef.current;
    const img = imgRef.current;
    if (!c || !img) return;
    const r = c.getBoundingClientRect();
    c.width = r.width * 2;
    c.height = r.height * 2;
    const ctx = c.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(2, 2);
    // Fill with a sky-pink that matches the artwork's bg
    const grad = ctx.createLinearGradient(0, 0, 0, r.height);
    grad.addColorStop(0, "#f2c7d9");
    grad.addColorStop(1, "#f6dbe6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, r.width, r.height);
    // Add a subtle hint text
    ctx.fillStyle = "rgba(26,26,26,0.42)";
    ctx.font = "italic 22px 'Caveat', cursive";
    ctx.textAlign = "center";
    ctx.fillText("pinta para revelar", r.width / 2, r.height * 0.5);
  };

  useE(() => {
    const img = imgRef.current;
    if (img && img.complete) initCover();
  }, []);

  const xy = (e) => {
    const c = canvasRef.current;
    const r = c.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: t.clientX - r.left, y: t.clientY - r.top };
  };

  const stroke = (e) => {
    const c = canvasRef.current;
    if (!c) return;
    const { x, y } = xy(e);
    const ctx = c.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 38, 0, Math.PI * 2);
    ctx.fill();
  };

  const onDown = (e) => {
    drawing.current = true;
    setShowHint(false);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    stroke(e);
    e.preventDefault();
  };
  const onMove = (e) => {
    if (!drawing.current) return;
    stroke(e);
    if (Math.random() < 0.05) {
      const c = canvasRef.current;
      const ctx = c.getContext("2d");
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let cleared = 0;
      for (let i = 3; i < data.length; i += 4 * 40) {
        if (data[i] < 30) cleared++;
      }
      setRevealed(Math.min(100, Math.round((cleared / (data.length / (4 * 40))) * 100)));
    }
  };
  const onUp = () => { drawing.current = false; };

  const reset = () => {
    setRevealed(0);
    setShowHint(true);
    initCover();
  };

  return (
    <div className="anim-layer rainbow-reveal" aria-hidden>
      <img ref={imgRef} src={art.src} alt="" className="anim-img" onLoad={initCover} />
      <canvas
        ref={canvasRef}
        className="reveal-canvas"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      />
      {revealed > 70 && (
        <div className="rainbow-celebrate">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="celebrate-dot" style={{
              left: `${(i * 7) % 100}%`,
              top: `${(i * 11) % 100}%`,
              background: ["#ec3a2a", "#f08a2a", "#f7d54a", "#3aa46a", "#5a78d8", "#a04acb"][i % 6],
              animationDelay: `${(i * 0.05) % 1.4}s`
            }} />
          ))}
        </div>
      )}
      <div className="reveal-controls" onClick={(e) => e.stopPropagation()}>
        <div className="reveal-meter">
          <div className="reveal-meter-bar" style={{ width: revealed + "%" }} />
        </div>
        <span className="reveal-meter-label">{revealed}% revelado</span>
        <button className="reveal-reset" onClick={reset}>
          <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /></svg>
          Cobrir
        </button>
      </div>
    </div>
  );
}

// ============================================================
// WARHOL — Pop-art color cycling on each of the 4 panels
// ============================================================
const WARHOL_PALETTES = [
  // each entry: [tlBg, trBg, blBg, brBg]
  ["#ec3a8a", "#f7d54a", "#3aa46a", "#f08a2a"], // original-ish
  ["#f08a2a", "#ec3a8a", "#f7d54a", "#3aa46a"],
  ["#3aa46a", "#f08a2a", "#ec3a8a", "#f7d54a"],
  ["#f7d54a", "#3aa46a", "#f08a2a", "#ec3a8a"],
  ["#2a6fd8", "#ec3a2a", "#a04acb", "#f7d54a"],
  ["#a04acb", "#2a6fd8", "#ec3a2a", "#9aff3a"],
  ["#ec3a2a", "#2a6fd8", "#f7d54a", "#ec3a8a"]
];

function WarholAnimation({ art }) {
  const [phase, setPhase] = useS(0);
  const [paused, setPaused] = useS(false);
  const [burst, setBurst] = useS(null); // { idx, key }

  useE(() => {
    if (paused) return;
    const t = setInterval(() => {
      setPhase((p) => (p + 1) % WARHOL_PALETTES.length);
    }, 900);
    return () => clearInterval(t);
  }, [paused]);

  const colors = WARHOL_PALETTES[phase];

  const onPanelClick = (idx) => (e) => {
    e.stopPropagation();
    setBurst({ idx, key: Math.random() });
  };

  // The Warhol image has 4 quadrants. We position blend overlays over each.
  const panels = [
    { idx: 0, top: "2%",   left: "2%",  w: "47%", h: "47%" },
    { idx: 1, top: "2%",   left: "51%", w: "47%", h: "47%" },
    { idx: 2, top: "51%",  left: "2%",  w: "47%", h: "47%" },
    { idx: 3, top: "51%",  left: "51%", w: "47%", h: "47%" }
  ];

  return (
    <div className="anim-layer warhol-stage" aria-hidden>
      <div className="warhol-zigzag" />
      <img src={art.src} alt="" className="anim-img" />

      {panels.map((p) => (
        <div
          key={p.idx}
          className="warhol-panel"
          style={{
            top: p.top, left: p.left, width: p.w, height: p.h,
            background: colors[p.idx]
          }}
          onClick={onPanelClick(p.idx)}
        />
      ))}

      {/* Halftone dots overlay – pure pop-art */}
      <div className="warhol-halftone" />

      {/* Pulse a panel on click */}
      {burst && (
        <span
          key={burst.key}
          className="warhol-burst"
          style={{
            top: panels[burst.idx].top,
            left: panels[burst.idx].left,
            width: panels[burst.idx].w,
            height: panels[burst.idx].h
          }}
        />
      )}

      <div className="warhol-controls" onClick={(e) => e.stopPropagation()}>
        <button
          className="warhol-btn"
          onClick={() => setPaused(!paused)}
        >{paused ? "▶ play" : "⏸ pause"}</button>
        <button
          className="warhol-btn"
          onClick={() => setPhase((p) => (p + 1) % WARHOL_PALETTES.length)}
        >→ próximas cores</button>
      </div>
    </div>
  );
}

// ============================================================
// MBAPPÉ COLLAGE — pieces of the collage drift gently; sparkles
// ============================================================
function MbappeAnimation({ art }) {
  return (
    <div className="anim-layer mbappe-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img anim-breathe" />
      {/* Soccer ball icons + sparkles drifting up */}
      {Array.from({ length: 14 }).map((_, i) => (
        <span key={i} className="mbappe-spark" style={{
          left: `${(i * 11) % 95}%`,
          animationDelay: `${(i * 0.4) % 5}s`,
          background: ["#fff", "#f7d54a", "#1f7a3a", "#fff"][i % 4]
        }} />
      ))}
      <div className="mbappe-stamp">
        <span>⚽</span><span>MBAP</span><span>⚽</span>
      </div>
    </div>
  );
}

// ============================================================
// MANUEL MAESTRO — figure with waving arms (CSS pulse)
// ============================================================
function MaestroAnimation({ art }) {
  return (
    <div className="anim-layer maestro-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img anim-sway" />
      {/* Music notes float up from the maracas */}
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={"l" + i} className="maestro-note" style={{
          left: "22%",
          animationDelay: `${(i * 0.6) % 3}s`,
          color: ["#1f8a4a", "#c8211c", "#e8d96a"][i % 3]
        }}>{["♪", "♫", "♬"][i % 3]}</span>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={"r" + i} className="maestro-note" style={{
          left: "76%",
          animationDelay: `${0.3 + (i * 0.6) % 3}s`,
          color: ["#c8211c", "#1f8a4a", "#e8d96a"][i % 3]
        }}>{["♬", "♪", "♫"][i % 3]}</span>
      ))}
    </div>
  );
}

// ============================================================
// JOGADOR — the footballer keeps the ball up between his two green boots
// ============================================================
// Ball diameter and the points it visits (centres, % of the image), measured on Manuel's
// drawing: left boot, up to the belt, right boot with a small bounce, and back again.
const JOGADOR_BALL = { d: 11 };
const JOGADOR_PATH = [
  { x: 41, y: 81 }, { x: 53, y: 60 }, { x: 68, y: 79 }, { x: 69, y: 73 },
  { x: 70, y: 80 }, { x: 54, y: 62 }
];

function JogadorAnimation({ art }) {
  const D = JOGADOR_BALL.d, P = JOGADOR_PATH;
  const side = D;                       // ball side, % of image width
  const sideH = D * art.w / art.h;      // the same side as % of image height
  const vars = {};
  P.forEach((p, k) => {
    // translate() % is relative to the ball itself, so convert image % to ball sides
    vars["--bx" + k] = ((p.x - P[0].x) / side * 100) + "%";
    vars["--by" + k] = ((p.y - P[0].y) / sideH * 100) + "%";
  });
  return (
    <div className="anim-layer jogador-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <div className="jg-ball" style={{
        left: (P[0].x - side / 2) + "%", top: (P[0].y - sideH / 2) + "%",
        width: side + "%", height: sideH + "%", ...vars
      }}>
        <svg viewBox="0 0 100 100" className="jg-ball-svg">
          <circle cx="50" cy="50" r="46" fill={art.palette[2]} stroke={art.palette[1]} strokeWidth="6" />
          <polygon points="50,30 69,44 62,66 38,66 31,44" fill={art.palette[1]} />
          <path d="M50 30 L50 6 M69 44 L92 36 M62 66 L76 88 M38 66 L24 88 M31 44 L8 36"
            stroke={art.palette[1]} strokeWidth="6" strokeLinecap="round" fill="none" />
        </svg>
      </div>
    </div>
  );
}

// ============================================================
// PORTAL — tap the drawn door and it swings open on a swirl of ideas
// ============================================================
// Door box, as % of the image (matches Miguel's drawing).
const PORTAL_BOX = { l: 34, t: 30, w: 27, h: 54 };

function PortalAnimation({ art }) {
  const cols = art.palette;
  const [open, setOpen] = useS(false);

  // Opens by itself after a beat, then breathes open/shut so it never stops.
  useE(() => {
    let on = false;
    const first = setTimeout(() => { on = true; setOpen(true); }, 1200);
    const loop = setInterval(() => { on = !on; setOpen(on); }, 6500);
    return () => { clearTimeout(first); clearInterval(loop); };
  }, []);

  const B = PORTAL_BOX;
  return (
    <div className="anim-layer portal-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <div className={"portal-door" + (open ? " is-open" : "")}
        style={{ left: B.l + "%", top: B.t + "%", width: B.w + "%", height: B.h + "%" }}
        onClick={() => setOpen((o) => !o)}>
        <div className="portal-inside">
          <div className="portal-swirl" style={{
            background: `conic-gradient(${cols.join(", ")}, ${cols[0]})`
          }} />
          <div className="portal-inside-light" />
        </div>
        <div className="portal-leaf" style={{
          backgroundImage: `url(${art.src})`,
          backgroundSize: `${10000 / B.w}% ${10000 / B.h}%`,
          backgroundPosition: `${B.l / (100 - B.w) * 100}% ${B.t / (100 - B.h) * 100}%`
        }} />
      </div>
      {Array.from({ length: 9 }).map((_, i) => (
        <span key={i} className={"portal-idea" + (open ? " is-on" : "")} style={{
          left: `${B.l + 2 + (i * 7) % (B.w - 4)}%`,
          animationDelay: `${(i * 0.7) % 6}s`,
          background: cols[i % cols.length]
        }} />
      ))}
    </div>
  );
}

// ============================================================
// TEIA — spiders slowly climb up and down on silk threads
// ============================================================
function TeiaAnimation({ art }) {
  const cols = art.palette;
  const threads = [
    { x: 16, len: 34, delay: 0 },
    { x: 46, len: 22, delay: 1.8 },
    { x: 74, len: 40, delay: 3.2 },
    { x: 90, len: 28, delay: 0.9 }
  ];
  return (
    <div className="anim-layer teia-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {threads.map((t, i) => (
        <div key={i} className="teia-thread" style={{
          left: `${t.x}%`,
          "--len": `${t.len}%`,
          animationDelay: `${t.delay}s`
        }}>
          <span className="teia-line" style={{ background: cols[4] }} />
          <span className="teia-spider" style={{ background: cols[4] }} />
        </div>
      ))}
    </div>
  );
}

// ============================================================
// PALITOS — the two stick arms sway from the shoulder, out of step
// ============================================================
// Stick boxes per artwork, as % of the image. Each is a crop of the photo that
// turns around `pivot`, the end buried in the body.
const PALITOS = {
  clay: [
    { l: 3.5, t: 49, w: 28, h: 3,   pivot: "100% 50%", cls: "palito-l" },
    { l: 63,  t: 46.5, w: 28, h: 5, pivot: "0% 25%",  cls: "palito-r" }
  ],
  // Muna's "Ser Diferente É Normal": the two blue arms of the figure on the right
  sernormal: [
    { l: 58.75, t: 40.6, w: 14.85, h: 7.55, pivot: "100% 33%", cls: "palito-l" },
    { l: 77.8,  t: 35.6, w: 13.7,  h: 10.1, pivot: "0% 79%",   cls: "palito-r" }
  ]
};

function PalitosAnimation({ art }) {
  return (
    <div className="anim-layer palitos-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {(PALITOS[art.id] || []).map((B) => (
        <div key={B.cls} className={"palito " + B.cls} style={{
          left: B.l + "%", top: B.t + "%", width: B.w + "%", height: B.h + "%",
          transformOrigin: B.pivot,
          backgroundImage: `url(${art.src})`,
          backgroundSize: `${10000 / B.w}% ${10000 / B.h}%`,
          backgroundPosition: `${B.l / (100 - B.w) * 100}% ${B.t / (100 - B.h) * 100}%`
        }} />
      ))}
    </div>
  );
}

// ============================================================
// FLORESTA — the dried plant, Miguel's tree, sways in the wind from its glued base
// ============================================================
// The plant is a transparent cut-out of the photo (assets/art/floresta/parts/planta.png), laid
// exactly over its own place and turned about the point where the stem enters the glue.
// Box as % of the image; pivot as % of the cut-out. Re-measure for a new piece.
const FLORESTA_PLANT = { l: 10.15, t: 6.07, w: 43.85, h: 52.93, pivot: "61.3% 100%" };

function FlorestaAnimation({ art }) {
  const P = FLORESTA_PLANT;
  return (
    <div className="anim-layer floresta-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <img src={art.src.replace(/[^/]+$/, "parts/planta.png")} alt="" className="floresta-plant" style={{
        left: P.l + "%", top: P.t + "%", width: P.w + "%", height: P.h + "%",
        transformOrigin: P.pivot
      }} />
    </div>
  );
}

// ============================================================
// CRESCER — Muna's autumn garden grows out of the cardboard ground, then the photo comes back
// ============================================================
// Under everything is the empty ground (parts/chao.jpeg): the same photo with the plants and the
// corks taken out and filled from the pixels beside them. Each part is a transparent cut-out of
// the photo, laid over its own place, and grows from where it stands on the board: the three
// cork mushrooms first, then the little twig, then the tall plant with the drawings. Then the
// photograph itself fades in on top, holds, and fades out over the empty ground for the next loop.
// Boxes as % of the image; pivots as % of the cut-out (the foot of each stem). Delays in seconds.
const CRESCER_PARTS = [
  { name: "cogumelo1", l: 52.05, t: 55.87, w: 4.55,  h: 11.2,  pivot: "50% 100%",    delay: 0 },
  { name: "cogumelo2", l: 56.6,  t: 57.67, w: 4.7,   h: 9.4,   pivot: "50% 100%",    delay: 0.5 },
  { name: "cogumelo3", l: 66.55, t: 55.67, w: 5.05,  h: 10.87, pivot: "22.8% 100%",  delay: 1 },
  { name: "raminho",   l: 39.8,  t: 43.8,  w: 7.55,  h: 22.87, pivot: "88.1% 98.8%", delay: 1.8 },
  { name: "planta",    l: 22.25, t: 5.33,  w: 23.15, h: 61.73, pivot: "60.9% 99.4%", delay: 2.6 }
];

function CrescerAnimation({ art }) {
  const part = (n) => art.src.replace(/[^/]+$/, "parts/" + n);
  return (
    <div className="anim-layer crescer-stage" aria-hidden>
      <img src={part("chao.jpeg")} alt="" className="anim-img" />
      {CRESCER_PARTS.map((P) => (
        <img key={P.name} src={part(P.name + ".png")} alt="" className="crescer-part" style={{
          left: P.l + "%", top: P.t + "%", width: P.w + "%", height: P.h + "%",
          transformOrigin: P.pivot, animationDelay: P.delay + "s"
        }} />
      ))}
      <img src={art.src} alt="" className="anim-img crescer-photo" />
    </div>
  );
}

// ============================================================
// ENFEITES — Muna's six wooden ornaments hang one by one on a Christmas tree, then the photo returns
// ============================================================
// Under everything is a flat field in the photo's concrete colour with a tree drawn in two greens
// from the palette. Each ornament is a transparent cut-out of its own photo (parts/<name>.png),
// hung by a jute thread from a point on the tree, so it turns about that point, not about itself.
// Then the photograph fades in on top, holds, and fades out for the next loop.
// w: cut-out width as % of the stage; ratio: cut-out height / width; px,py: the hang hole as % of
// the cut-out; bx,by: where the thread is tied on the tree (% of the stage); tl: thread length
// (% of stage height). The boxes are re-computed in scripts/check-dots.js: keep both in step.
const ENFEITES_ORN = [
  { name: "borboleta",       w: 24, ratio: 499 / 560, px: 43.0, py: 52.1, bx: 50, by: 16, tl: 3, delay: 0 },
  { name: "caracolazul",     w: 24, ratio: 511 / 560, px: 49.3, py: 28.6, bx: 36, by: 38, tl: 3, delay: 0.8 },
  { name: "caracolverde",    w: 24, ratio: 464 / 560, px: 58.4, py: 19.7, bx: 64, by: 38, tl: 3, delay: 1.6 },
  { name: "girassolescuro",  w: 22, ratio: 552 / 560, px: 47.9, py: 9.4,  bx: 28, by: 62, tl: 3, delay: 2.4 },
  { name: "caracolamarelo",  w: 24, ratio: 392 / 560, px: 42.8, py: 20.6, bx: 50, by: 62, tl: 3, delay: 3.2 },
  { name: "girassolamarelo", w: 22, ratio: 551 / 560, px: 48.6, py: 12.3, bx: 72, by: 62, tl: 3, delay: 4 }
];

function EnfeitesAnimation({ art }) {
  const part = (n) => art.src.replace(/[^/]+$/, "parts/" + n);
  const k = art.w / art.h; // stage width / stage height
  return (
    <div className="anim-layer enfeites-stage" aria-hidden>
      <svg className="anim-img enfeites-tree" viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect width="100" height="100" fill={art.palette[0]} />
        <rect x="45" y="82" width="10" height="14" fill={art.palette[5]} />
        <polygon points="50,34 2,84 98,84" fill={art.palette[2]} transform="translate(0,6)" />
        <polygon points="50,18 16,60 84,60" fill={art.palette[1]} transform="translate(0,3)" />
        <polygon points="50,5 28,34 72,34" fill={art.palette[2]} />
        <polygon points="50,0 54,6 50,4 46,6" fill={art.palette[3]} />
      </svg>
      {ENFEITES_ORN.map((O, i) => {
        const hh = O.w * O.ratio * k;         // cut-out height, % of the stage height
        const tlp = (O.tl / hh) * 100;        // thread length, % of the cut-out height
        return (
          <div key={O.name} className="enfeites-hang" style={{
            left: (O.bx - O.w * O.px / 100) + "%", top: (O.by + O.tl - hh * O.py / 100) + "%",
            width: O.w + "%", height: hh + "%",
            transformOrigin: O.px + "% " + (O.py - tlp) + "%", animationDelay: O.delay + "s"
          }}>
            <div className="enfeites-sway" style={{
              transformOrigin: O.px + "% " + (O.py - tlp) + "%", animationDelay: (-i * 0.9) + "s"
            }}>
              <span className="enfeites-thread" style={{ left: O.px + "%", top: (O.py - tlp) + "%", height: tlp + "%" }} />
              <img src={part(O.name + ".png")} alt="" className="enfeites-orn" />
            </div>
          </div>
        );
      })}
      <img src={art.src} alt="" className="anim-img enfeites-photo" />
    </div>
  );
}

// ============================================================
// PASSARO — Manuel's paper bird lifts its head to look at the snow, then shakes its tail
// ============================================================
// The head is its own piece of paper glued over the body, so it is cut out (parts/cabeca.png)
// and tilts up about the back of its neck; the tail (parts/cauda.png) wags about the narrow
// waist. Under them a small patch of the photo (parts/fundo.jpeg) has the parts filled in from
// the blue paper beside them, and the body's red carried on behind the seams.
// Boxes as % of the image; pivots as % of the cut-out.
const PASSARO_FUNDO = { l: 19.9, t: 67.27, w: 26.35, h: 13.4 };
const PASSARO_PARTS = [
  { name: "cauda",  l: 20.35, t: 68.4,  w: 6.15, h: 11.67, pivot: "98.4% 49.1%" },
  { name: "cabeca", l: 38.85, t: 67.87, w: 6.95, h: 10.6,  pivot: "9.4% 83%" }
];

function PassaroAnimation({ art }) {
  const part = (n) => art.src.replace(/[^/]+$/, "parts/" + n);
  const box = (B) => ({ left: B.l + "%", top: B.t + "%", width: B.w + "%", height: B.h + "%" });
  return (
    <div className="anim-layer passaro-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <img src={part("fundo.jpeg")} alt="" className="passaro-fundo" style={box(PASSARO_FUNDO)} />
      {PASSARO_PARTS.map((P) => (
        <img key={P.name} src={part(P.name + ".png")} alt="" className={"passaro-" + P.name}
          style={{ ...box(P), transformOrigin: P.pivot }} />
      ))}
    </div>
  );
}

// ============================================================
// RISCO — Muna's black line gets up from its watercolour, walks about the paper and comes back
// ============================================================
// The paint and the line do not coincide in this drawing, so they are two layers: the line is
// cut from the photo (parts/risco.png, full size, so it moves in % of the image) and under it
// parts/cores.jpeg is the photo with the line filled in from the pixels beside it. Both fade
// in only around the walk; the rest of the loop is the untouched photo.
// Box as % of the image.
const RISCO_CORES = { l: 17.78, t: 6, w: 63.73, h: 93.8 };

function RiscoAnimation({ art }) {
  const part = (n) => art.src.replace(/[^/]+$/, "parts/" + n);
  const B = RISCO_CORES;
  return (
    <div className="anim-layer risco-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <img src={part("cores.jpeg")} alt="" className="risco-cores"
        style={{ left: B.l + "%", top: B.t + "%", width: B.w + "%", height: B.h + "%" }} />
      <img src={part("risco.png")} alt="" className="risco-linha" />
    </div>
  );
}

// ============================================================
// RELOGIO — the cut-out watch gets a second hand sweeping its dial
// ============================================================
// Dial centre and hand length, as % of the image width (measured on Miguel's collage).
const RELOGIO = { cx: 36, cy: 23.2, len: 4.8 };

function RelogioAnimation({ art }) {
  const R = RELOGIO;
  return (
    <div className="anim-layer relogio-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <div className="relogio-hand" style={{
        left: R.cx + "%", top: R.cy + "%", width: R.len + "%",
        background: art.palette[2]
      }} />
    </div>
  );
}

// ============================================================
// RASGACOLA — four torn scraps lift off the page one at a time, then settle back
// ============================================================
// Scraps measured on Miguel's collage, as % of the image. `shape` traces the torn
// edge as % of the box so the shadow follows the paper, not a rectangle.
const RASGACOLA = [
  { l: 63.1, t: 19.9, w: 29.0, h: 10.0, delay: 0,
    shape: "4% 16%, 24% 2%, 65% 1%, 94% 7%, 98% 36%, 99% 81%, 96% 98%, 46% 99%, 6% 91%, 0% 81%" },
  { l: 60.3, t: 31.8, w: 29.3, h: 10.5, delay: 4,
    shape: "0% 74%, 8% 26%, 18% 7%, 24% 0%, 55% 14%, 100% 37%, 91% 52%, 60% 74%, 31% 93%, 17% 100%, 3% 95%" },
  { l: 69.8, t: 49.3, w: 30.2, h: 20.0, delay: 8,
    shape: "8% 1%, 56% 0%, 100% 1%, 100% 86%, 68% 94%, 45% 100%, 13% 99%, 1% 94%, 6% 29%" },
  { l: 46.2, t: 71.8, w: 28.5, h: 15.5, delay: 12,
    shape: "1% 50%, 9% 29%, 40% 11%, 57% 1%, 72% 3%, 96% 24%, 100% 40%, 91% 69%, 57% 85%, 23% 97%, 17% 100%, 6% 82%" }
];

function RasgaColaAnimation({ art }) {
  return (
    <div className="anim-layer rasgacola-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {RASGACOLA.map((B, i) => (
        <div key={i} className="rc-scrap" style={{
          left: B.l + "%", top: B.t + "%", width: B.w + "%", height: B.h + "%",
          animationDelay: B.delay + "s"
        }}>
          <div className="rc-shadow" style={{ animationDelay: B.delay + "s" }}>
            <div className="rc-shape" style={{ clipPath: `polygon(${B.shape})`, background: art.palette[4] }} />
          </div>
          <div className="rc-face" style={{
            clipPath: `polygon(${B.shape})`,
            backgroundImage: `url(${art.src})`,
            backgroundSize: `${10000 / B.w}% ${10000 / B.h}%`,
            backgroundPosition: `${B.l / (100 - B.w) * 100}% ${B.t / (100 - B.h) * 100}%`
          }} />
        </div>
      ))}
    </div>
  );
}

// ============================================================
// MEIODEMIM — the two spiral eyes he drew swirl, out of step with each other
// ============================================================
// Eye discs measured on the crayon half, as % of the image width; height follows
// the image aspect so each disc is round.
const MEIODEMIM_EYES = [
  { cx: 15.6, cy: 44.0, r: 3.3, cls: "md-eye-l" },
  { cx: 27.6, cy: 45.1, r: 3.3, cls: "md-eye-r" }
];

function MeioDeMimAnimation({ art }) {
  return (
    <div className="anim-layer meiodemim-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {MEIODEMIM_EYES.map((E) => {
        const w = E.r * 2, h = w * art.w / art.h;
        const l = E.cx - E.r, t = E.cy - h / 2;
        return (
          <div key={E.cls} className="md-eye" style={{
            left: l + "%", top: t + "%", width: w + "%", height: h + "%"
          }}>
            <div className={"md-spin " + E.cls} style={{
              backgroundImage: `url(${art.src})`,
              backgroundSize: `${10000 / w}% ${10000 / h}%`,
              backgroundPosition: `${l / (100 - w) * 100}% ${t / (100 - h) * 100}%`
            }} />
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
// MAEMARGARIDA — the real photo eye glances left and right inside its own frame
// ============================================================
// Photo-eye rectangle measured on Miguel's collage, as % of the image.
const MARGARIDA_EYE = { l: 58.3, t: 35.3, w: 16.2, h: 9.0 };

function MaeMargaridaAnimation({ art }) {
  const B = MARGARIDA_EYE;
  return (
    <div className="anim-layer maemargarida-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <div className="mm-eye" style={{
        left: B.l + "%", top: B.t + "%", width: B.w + "%", height: B.h + "%"
      }}>
        <div className="mm-glance" style={{
          backgroundImage: `url(${art.src})`,
          backgroundSize: `${10000 / B.w}% ${10000 / B.h}%`,
          backgroundPosition: `${B.l / (100 - B.w) * 100}% ${B.t / (100 - B.h) * 100}%`
        }} />
      </div>
    </div>
  );
}

// ============================================================
// AGENTESECRETO — the cardboard magnifier goes over the red scribbles and back
// ============================================================
// Lens as % of the image width; the lens starts on the cardboard glass (right) and
// visits the scribbles (centre). Points are centres, as % of the image.
const AGENTE_LENS = { r: 7, zoom: 1.7 };
const AGENTE_PATH = [
  { x: 84.5, y: 27 },
  { x: 62,   y: 36 },
  { x: 50,   y: 52 },
  { x: 58,   y: 66 }
];

function AgenteSecretoAnimation({ art }) {
  const R = AGENTE_LENS.r, Z = AGENTE_LENS.zoom;
  const bw = R * 2, bh = bw * art.w / art.h;
  const S = AGENTE_PATH[0];
  const T = { x: S.x - bw / 2, y: S.y - bh / 2 };
  // Each waypoint: how far the lens box moves (as % of the box), and the opposite shift
  // of the magnified photo inside it (as % of the photo) so the glass keeps showing
  // whatever is under it.
  const vars = {};
  AGENTE_PATH.forEach((P, k) => {
    const dx = P.x - S.x, dy = P.y - S.y;
    vars["--ox" + k] = (dx / bw * 100) + "%";
    vars["--oy" + k] = (dy / bh * 100) + "%";
    vars["--ix" + k] = ((1 - Z) * S.x - Z * dx) + "%";
    vars["--iy" + k] = ((1 - Z) * S.y - Z * dy) + "%";
  });
  return (
    <div className="anim-layer agente-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <div className="ag-lens" style={{
        left: T.x + "%", top: T.y + "%", width: bw + "%", height: bh + "%",
        "--rim": art.palette[1], ...vars
      }}>
        <div className="ag-photo" style={{
          left: (-T.x / bw * 100) + "%", top: (-T.y / bh * 100) + "%",
          width: (100 / bw * 100) + "%", height: (100 / bh * 100) + "%",
          backgroundImage: `url(${art.src})`
        }} />
      </div>
    </div>
  );
}

// ============================================================
// OUTONO — green leaves are born on the leafy tree; brown ones let go of the bare tree
// ============================================================
// Everything is in pixels of Muna's photo (2000 x 1428); the SVG layer uses the image's own
// viewBox, so it scales with the frame. Buds: where a leaf unfurls on the crown's edge
// (x, y = its base; r = pointing angle). Falls: a twig tip, where the leaf drifts to.
const OUTONO_BUDS = [
  { x: 170, y: 110, r: -145, d: 0 },
  { x: 400, y: 62,  r: -95,  d: 1.6 },
  { x: 800, y: 55,  r: -75,  d: 3.4 },
  { x: 990, y: 300, r: 15,   d: 5 },
  { x: 135, y: 260, r: 180,  d: 6.6 }
];
const OUTONO_FALLS = [
  { x: 1470, y: 290, dx: -110, dy: 840, d: -1.5 },
  { x: 1830, y: 335, dx: 80,   dy: 800, d: -8 },
  { x: 1470, y: 290, dx: -170, dy: 860, d: -14.5 }
];

function OutonoLeaf({ fill, vein }) {
  return (
    <g transform="scale(1.5)">
      <path d="M0 0 C14 -26 58 -26 84 0 C58 26 14 26 0 0 Z" fill={fill} stroke={vein} strokeWidth="3" />
      <path d="M6 0 L74 0" stroke={vein} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  );
}

function OutonoAnimation({ art }) {
  const [brown, green, vein] = [art.palette[0], art.palette[1], art.palette[2]];
  return (
    <div className="anim-layer outono-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <svg className="ou-svg" viewBox={`0 0 ${art.w} ${art.h}`} preserveAspectRatio="none">
        {OUTONO_BUDS.map((B, i) => (
          <g key={"b" + i} transform={`translate(${B.x} ${B.y}) rotate(${B.r})`}>
            <g className="ou-bud" style={{ animationDelay: B.d + "s" }}>
              <OutonoLeaf fill={green} vein={vein} />
            </g>
          </g>
        ))}
        {OUTONO_FALLS.map((F, i) => (
          <g key={"f" + i} transform={`translate(${F.x} ${F.y})`}>
            <g className="ou-drop" style={{ "--dx": F.dx + "px", "--dy": F.dy + "px", animationDelay: F.d + "s" }}>
              <g className="ou-sway" style={{ animationDelay: (F.d * 0.4) + "s" }}>
                <g transform="rotate(90)">
                  <OutonoLeaf fill={green} vein={vein} />
                  <g className="ou-brown" style={{ animationDelay: F.d + "s" }}>
                    <OutonoLeaf fill={brown} vein={vein} />
                  </g>
                </g>
              </g>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

// ============================================================
// PISCADELA — O Senhor Vermelho blinks both eyes ("Um olho que pisca")
// ============================================================
// Each eye, as % of the image; its lid is a clean patch of the same blue paper, cut from
// the photo (top right) at the eye's size, and clipped to an ellipse.
const PISCADELA_EYES = [
  { name: "amarelo",  l: 23.2, t: 19.7, w: 16.0, h: 13.6 },
  { name: "vermelho", l: 47.5, t: 20.0, w: 13.0, h: 10.0 }
];
const PISCADELA_LID = { l: 83.3, t: 4.2 };

function PiscadelaAnimation({ art }) {
  const S = PISCADELA_LID;
  return (
    <div className="anim-layer piscadela-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {PISCADELA_EYES.map((E) => (
        <div key={E.name} className="pisc-eye" style={{
          left: E.l + "%", top: E.t + "%", width: E.w + "%", height: E.h + "%"
        }}>
          <div className="pisc-lid" style={{
            backgroundImage: `url(${art.src})`,
            backgroundSize: `${10000 / E.w}% ${10000 / E.h}%`,
            backgroundPosition: `${S.l / (100 - E.w) * 100}% ${S.t / (100 - E.h) * 100}%`
          }} />
        </div>
      ))}
    </div>
  );
}

// ============================================================
// PENDULO — Forma Azul (pendículo): only the cut-out swings, from the knot of its string
// ============================================================
// parts/forma.png is the blue shape cut from the photo; parts/fundo.jpeg is the same box
// with the cardboard filled in from the corrugation below it, seen only at the edges as
// the shape swings. Box as % of the image; pivot (the string's hole) as % of the box.
const PENDULO_PART = { l: 20.58, t: 3.76, w: 53.24, h: 63.42, pivot: "50.5% 9.6%" };

function PenduloAnimation({ art }) {
  const P = PENDULO_PART;
  const part = (n) => art.src.replace(/[^/]+$/, "parts/" + n);
  const box = { left: P.l + "%", top: P.t + "%", width: P.w + "%", height: P.h + "%" };
  return (
    <div className="anim-layer pendulo-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <img src={part("fundo.jpeg")} alt="" className="pendulo-fundo" style={box} />
      <img src={part("forma.png")} alt="" className="pendulo-forma"
        style={{ ...box, transformOrigin: P.pivot }} />
    </div>
  );
}

// ============================================================
// LUAR — LUNA: the yellow halo Manuel drew round the moon lights up and fades
// ============================================================
// Halo centre as % of the image, radius as % of the image width. The glow is a ring:
// clear over the moon itself (inner 48%), in the halo's own yellow from the palette.
const LUAR = { cx: 39.1, cy: 6.0, r: 62, colour: 2 };

function LuarAnimation({ art }) {
  const L = LUAR;
  const hr = L.r * art.w / art.h; // the same radius as % of the image height
  const hex = art.palette[L.colour];
  const rgba = (a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  };
  return (
    <div className="anim-layer luar-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <div className="luar-glow" style={{
        left: L.cx - L.r + "%", top: L.cy - hr + "%", width: 2 * L.r + "%", height: 2 * hr + "%",
        background: `radial-gradient(closest-side, ${rgba(0)} 46%, ${rgba(0.95)} 54%, ${rgba(0.7)} 68%, ${rgba(0.3)} 84%, ${rgba(0)} 100%)`
      }} />
    </div>
  );
}

// ============================================================
// PINTINHAS — the empty pencil circles Miguel drew under the pumpkins fill with black dots
// ============================================================
// Six circles along the bottom of the sheet are only pencil. One by one, smallest to biggest,
// each fills with the palette's black, like the dots on the big pumpkin; they hold, fade and
// start again. Multiplied over the photo, so the pencil line stays visible. The seventh, tiny
// circle was already filled in by the child and is left alone.
// cx, cy, rx, ry in image pixels (PINTINHAS_SIZE), rot in degrees; listed in filling order.
const PINTINHAS_SIZE = { w: 2109, h: 3000 };
const PINTINHAS_CIRCLES = [
  { cx: 1177, cy: 2628, rx: 36,  ry: 58, rot: 28 },
  { cx: 948,  cy: 2448, rx: 43,  ry: 61, rot: 22 },
  { cx: 1026, cy: 2819, rx: 84,  ry: 60, rot: -42 },
  { cx: 1600, cy: 2702, rx: 92,  ry: 74, rot: -28 },
  { cx: 1304, cy: 2759, rx: 108, ry: 68, rot: -36 },
  { cx: 1824, cy: 2725, rx: 116, ry: 85, rot: -30 }
];

function PintinhasAnimation({ art }) {
  const ink = art.palette[art.palette.length - 1];
  return (
    <div className="anim-layer pintinhas-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <svg className="pintinhas-svg" viewBox={`0 0 ${PINTINHAS_SIZE.w} ${PINTINHAS_SIZE.h}`} preserveAspectRatio="none">
        {PINTINHAS_CIRCLES.map((c, i) => (
          <g key={i} transform={`translate(${c.cx} ${c.cy}) rotate(${c.rot})`}>
            <ellipse className="pintinhas-dot" rx={c.rx} ry={c.ry} fill={ink}
              style={{ animationDelay: `${1 + i * 1.3}s` }} />
          </g>
        ))}
      </svg>
    </div>
  );
}

// ============================================================
// Parts shared by the routines below: a box in % of the image
// ============================================================
const partSrc = (art, file) => art.src.replace(/[^/]+$/, "parts/" + file);
const partBox = (b) => ({ left: b.l + "%", top: b.t + "%", width: b.w + "%", height: b.h + "%" });

// ============================================================
// BRINCAR — the five people of Manuel's family hop one after another, as in a game
// ============================================================
// Cut from the photo (parts/), over a clean copy of their sheet (parts/folha.jpeg).
// Left to right: Miguel, Eu, Mãe, Pai, Mano. The written names stay where they are.
const BRINCAR_FOLHA = { l: 15.93, t: 23.5, w: 72.98, h: 46.14 };
const BRINCAR_FAMILIA = [
  { file: "miguel.png", l: 16.35, t: 38.09, w: 19.35, h: 29.5, tilt: -4 },
  { file: "eu.png",     l: 27.69, t: 35.8, w: 27.69, h: 30.05, tilt: 4 },
  { file: "mae.png",    l: 38.78, t: 36.04, w: 20.68, h: 29.18, tilt: -4 },
  { file: "pai.png",    l: 50.96, t: 35.88, w: 22.27, h: 26.66, tilt: 4 },
  { file: "mano.png",   l: 71.14, t: 23.9, w: 17.35, h: 45.35, tilt: -4 }
];

function BrincarAnimation({ art }) {
  return (
    <div className="anim-layer brincar-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      <img src={partSrc(art, "folha.jpeg")} alt="" className="brincar-folha" style={partBox(BRINCAR_FOLHA)} />
      {BRINCAR_FAMILIA.map((f, i) => (
        <img key={f.file} src={partSrc(art, f.file)} alt="" className="brincar-fig"
          style={{ ...partBox(f), "--tilt": f.tilt + "deg", animationDelay: i * 1.5 + "s" }} />
      ))}
    </div>
  );
}

// ============================================================
// PIRUETAS — one shape at a time lifts off the page, spins once and settles back
// ============================================================
// Corners and spin centre in image pixels (PIRUETAS_SIZE). Each shape is the photo itself,
// clipped; `hole` is the palette colour of the field around it, shown while it is in the air.
const PIRUETAS_SIZE = { w: 778, h: 1111 };
const PIRUETAS_FORMAS = [
  { pts: [[583,727],[688,731],[625,836]], c: [632,765], hole: 0 },
  { pts: [[377,562],[477,618],[398,649]], c: [417,610], hole: 1 },
  { pts: [[121,924],[261,931],[270,1092],[120,1090]], c: [193,1009], hole: 0 },
  { pts: [[510,662],[564,724],[497,778],[505,720]], c: [524,721], hole: 1 },
  { pts: [[440,933],[525,937],[525,940],[604,946],[598,1006],[590,1088],[515,1086],[434,1078]], c: [520,1012], hole: 0 }
];

function PiruetasAnimation({ art }) {
  const pc = ([x, y]) => `${(x / PIRUETAS_SIZE.w) * 100}% ${(y / PIRUETAS_SIZE.h) * 100}%`;
  return (
    <div className="anim-layer piruetas-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {PIRUETAS_FORMAS.map((f, i) => {
        const clip = `polygon(${f.pts.map(pc).join(", ")})`;
        const delay = i * 3 + "s";
        return (
          <React.Fragment key={i}>
            <div className="piruetas-hole" style={{ clipPath: clip, background: art.palette[f.hole], animationDelay: delay }} />
            <div className="piruetas-shape" style={{
              clipPath: clip, backgroundImage: `url("${art.src}")`,
              transformOrigin: pc(f.c), animationDelay: delay
            }} />
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ============================================================
// CHAPÉUS — the three hats in Maninhos are tipped, one after another, as a hello
// ============================================================
// Crown, red hat and horns: each cut from the photo, over a patch of the squared paper.
const CHAPEUS = [
  { name: "coroa",  paper: { l: 12.25, t: 17.91, w: 19.88, h: 23.58 },  hat: { l: 12.5, t: 18.2, w: 19.38, h: 22.99 },  origin: "80% 95%", tilt: -12 },
  { name: "chapeu", paper: { l: 41.88, t: 15.55, w: 27.31, h: 24.25 }, hat: { l: 42.13, t: 15.84, w: 26.81, h: 23.66 }, origin: "85% 90%", tilt: -10 },
  { name: "cornos", paper: { l: 69.13, t: 21.44, w: 12, h: 14.44 }, hat: { l: 69.38, t: 21.74, w: 11.5, h: 13.85 }, origin: "85% 95%", tilt: -12 }
];

function ChapeusAnimation({ art }) {
  return (
    <div className="anim-layer chapeus-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {CHAPEUS.map((c) => (
        <img key={c.name} src={partSrc(art, c.name + "-papel.jpeg")} alt="" className="chapeus-paper" style={partBox(c.paper)} />
      ))}
      {CHAPEUS.map((c, i) => (
        <img key={c.name} src={partSrc(art, c.name + ".png")} alt="" className="chapeus-hat"
          style={{ ...partBox(c.hat), transformOrigin: c.origin, "--tilt": c.tilt + "deg", animationDelay: i * 2.5 + "s" }} />
      ))}
    </div>
  );
}

// ============================================================
// TROCA — the four Manuels cut out of the Pop-Art sheet trade places, clockwise
// ============================================================
// `at` is where each one stands (bottom centre, image pixels, TROCA_SIZE), listed clockwise
// from the top left. Each cut-out visits the other three places and comes home.
const TROCA_SIZE = { w: 1600, h: 1128 };
const TROCA = [
  { name: "ninja",   at: [515, 535],   paper: { l: 19, t: 4.17, w: 26.31, h: 45.03 },   fig: { l: 19.69, t: 5.14, w: 24.94, h: 43.09 } },
  { name: "roxo",    at: [1205, 525],  paper: { l: 63.19, t: 6.21, w: 24.5, h: 41.58 },    fig: { l: 63.88, t: 7.18, w: 23.13, h: 39.63 } },
  { name: "pirata",  at: [1250, 1055], paper: { l: 65.56, t: 50.27, w: 25.25, h: 43.79 },  fig: { l: 66.25, t: 51.24, w: 23.81, h: 41.84 } },
  { name: "amarelo", at: [495, 1087],  paper: { l: 17.13, t: 50.44, w: 27.81, h: 47.16 }, fig: { l: 17.81, t: 51.42, w: 26.44, h: 45.21 } }
];

function TrocaAnimation({ art }) {
  // Moves are % of the whole image, because each cut-out sits in a full-size wrapper.
  const move = (i) => {
    const vars = {};
    [1, 2, 3].forEach((step) => {
      const to = TROCA[(i + step) % TROCA.length].at;
      vars["--x" + step] = ((to[0] - TROCA[i].at[0]) / TROCA_SIZE.w) * 100 + "%";
      vars["--y" + step] = ((to[1] - TROCA[i].at[1]) / TROCA_SIZE.h) * 100 + "%";
    });
    return vars;
  };
  return (
    <div className="anim-layer troca-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {TROCA.map((c) => (
        <img key={c.name} src={partSrc(art, c.name + "-papel.jpeg")} alt="" className="troca-paper" style={partBox(c.paper)} />
      ))}
      {TROCA.map((c, i) => (
        <div key={c.name} className="troca-wrap" style={move(i)}>
          <img src={partSrc(art, c.name + ".png")} alt="" className="troca-fig" style={partBox(c.fig)} />
        </div>
      ))}
    </div>
  );
}

// ============================================================
// CORAÇÕES — the sixteen hearts around the manger beat one after another, going round
// ============================================================
// [centre, outline] of each heart in % of the image, clockwise from the top left. Each is the
// photo clipped to its outline and only ever grows, so it always covers the one underneath.
const CORACOES = [
  ["10.9% 13.9%", "7.1% 10.2%, 7.3% 8.7%, 7.8% 6.6%, 11% 3.4%, 14.2% 5%, 14.6% 8.6%, 14.3% 14.8%, 13.5% 20.1%, 13% 23.4%, 12.3% 24.4%, 11.2% 23.3%, 9.4% 21%, 8.7% 19.7%, 7.3% 14.8%, 7.1% 10.3%"],
  ["21% 11.5%", "17% 12.7%, 17.5% 5.5%, 18.5% 3.1%, 19.8% 2.3%, 23.4% 2.7%, 24.4% 4.2%, 24.8% 5.6%, 24.8% 8.5%, 24% 12.4%, 23.4% 14.5%, 22.9% 16%, 22% 18.2%, 19.6% 20.6%, 17.7% 18.1%, 17.1% 15.6%"],
  ["39.3% 13.4%", "35% 10%, 36.4% 3.4%, 40.2% 2.6%, 41.8% 4.5%, 43.5% 8.6%, 41.2% 18%, 40.1% 21.1%, 38.4% 23.1%, 36.8% 24.1%, 35.6% 18.6%, 35.1% 15.6%, 34.9% 13.1%"],
  ["54.4% 8.9%", "49.3% 9.1%, 49.9% 4.6%, 50.5% 1.5%, 52.6% 0%, 59.4% 0%, 59.3% 2.3%, 58.2% 11.8%, 57.5% 15.2%, 55% 18.4%, 52.2% 18.5%, 51.1% 18.1%, 49.4% 10.2%"],
  ["70.5% 13.4%", "63.6% 20.8%, 63.9% 13.2%, 64.8% 9.3%, 65.3% 7.8%, 68.6% 0.4%, 75.7% 0%, 77.2% 0.2%, 77.3% 1.7%, 76.8% 3.2%, 76.2% 5.1%, 72.4% 14.6%, 66.2% 27.4%, 65.3% 26.9%, 63.6% 21.1%"],
  ["82.3% 18.6%", "74.2% 29.2%, 75% 25%, 75.8% 20.9%, 76.5% 18.2%, 81.5% 5.4%, 87.1% 3.9%, 88% 4.2%, 90.5% 15.6%, 90.5% 17%, 89.6% 19.6%, 88.4% 22%, 87.3% 24.2%, 82.2% 31.2%, 78.1% 31.8%, 77% 31.1%, 76.3% 29.6%, 75.1% 29.2%"],
  ["87.6% 42.1%", "82.4% 51.9%, 82.7% 46.2%, 83.8% 41.8%, 84.5% 40%, 85.2% 38.5%, 86.9% 35.8%, 88% 34.1%, 89.5% 32.3%, 90.8% 31.9%, 92.8% 36.1%, 92.4% 38.6%, 91.5% 41.2%, 90.7% 43%, 89.5% 45%, 84.7% 50.3%, 82.9% 51.9%"],
  ["88.6% 69.1%", "82.3% 67.2%, 84.1% 62.9%, 86.4% 59.7%, 87.3% 60.4%, 89% 62%, 90.3% 63.5%, 91.7% 65.7%, 93.1% 69.7%, 94.2% 73.7%, 94.5% 75%, 94.9% 77.7%, 93.9% 78.4%, 91.2% 77.9%, 88.1% 77%, 87.1% 76.5%, 85.9% 75.6%, 84.5% 73.8%, 83.8% 72.6%, 83% 70.8%, 82.4% 69.3%, 82.2% 67.8%"],
  ["87.6% 89.1%", "84.2% 85.9%, 84.5% 83.6%, 84.9% 81%, 89.3% 80.4%, 90.3% 80.7%, 90.9% 83%, 90.9% 86.1%, 88.9% 97.4%, 86.6% 97.9%, 85.3% 95.1%, 84.3% 89.7%"],
  ["75% 90.3%", "71.2% 92.5%, 71.5% 87.6%, 71.7% 84.9%, 72.3% 82.7%, 73% 81.2%, 74% 80.3%, 78.3% 82.2%, 78.7% 83.6%, 78.7% 85.3%, 78.6% 87.7%, 75.8% 100%, 73.2% 100%, 71.7% 96.1%, 71.3% 94%"],
  ["59.8% 89.6%", "54.9% 100%, 55.5% 95.2%, 55.7% 93.5%, 59.1% 78.8%, 61.5% 78.8%, 64% 79.3%, 64.6% 80.7%, 64.5% 84.2%, 63.7% 86.9%, 61.1% 92.2%, 60.3% 93.4%, 58.6% 95.9%, 55.9% 99.7%, 55% 100%"],
  ["42.7% 88.8%", "36.7% 98.8%, 38.2% 91.9%, 38.6% 89.7%, 39.1% 88.1%, 40.7% 84.7%, 42.7% 81.9%, 43.7% 80.4%, 46.1% 78.4%, 47.9% 80.1%, 48.6% 81.5%, 48.6% 83%, 48% 85.6%, 46.9% 88.1%, 44.9% 91.7%, 43.7% 93.4%, 42.9% 94.3%, 40.1% 97.3%, 37.3% 99.2%"],
  ["29.6% 84.6%", "23.9% 94.3%, 24.6% 90%, 25.4% 86.3%, 26.4% 82.9%, 27.1% 81%, 28.3% 78.5%, 29.1% 77.5%, 30.3% 75.8%, 32.1% 74.6%, 35.2% 75.7%, 34.8% 78.6%, 33.9% 81.3%, 33.5% 82.5%, 32.3% 84.8%, 30.2% 88.2%, 28% 90.9%, 25.1% 94%, 24.2% 94.5%"],
  ["16.8% 74.9%", "12.2% 84.5%, 12.4% 78.5%, 13.5% 70.5%, 14.1% 67.3%, 14.5% 65.4%, 15.1% 63%, 20.7% 64.5%, 21.4% 67.4%, 21.4% 69.2%, 21.2% 70.7%, 20.9% 72.6%, 20.4% 75%, 19.7% 77.2%, 18.5% 79.8%, 15.9% 84.8%, 13.7% 87%, 12.5% 86.8%, 12.2% 85.2%"],
  ["4.8% 62.3%", "0% 60.3%, 0.2% 58.7%, 3.9% 53.4%, 5.3% 54.2%, 6.5% 56%, 7.5% 57.9%, 8.1% 60.2%, 9.1% 65.3%, 9.5% 68.5%, 9.2% 69.9%, 7.6% 71.1%, 0.9% 64.6%, 0.3% 62.7%"],
  ["7% 35%", "3.1% 29.8%, 3.5% 28%, 4.6% 27.1%, 9.3% 25.5%, 10.3% 27.8%, 11% 34.3%, 10.9% 40%, 10.7% 43.8%, 9.3% 44.3%, 7.9% 44.1%, 6% 39.9%"]
];

function CoracoesAnimation({ art }) {
  return (
    <div className="anim-layer coracoes-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {CORACOES.map(([centre, outline], i) => (
        <div key={i} className="coracoes-heart" style={{
          clipPath: `polygon(${outline})`, backgroundImage: `url("${art.src}")`,
          transformOrigin: centre, animationDelay: i * 0.5 + "s"
        }} />
      ))}
    </div>
  );
}

// ============================================================
// SPINJITZU — one ninja at a time spins round inside rings of their own colour
// ============================================================
// Each ninja is cut from the photo, over a patch of clean paper. `ring` is the index of
// the ninja's own colour in the palette.
const SPINJITZU = [
  { name: "preto", ring: 4, paper: { l: 2.46, t: 47.06, w: 18.2, h: 44.21 }, fig: { l: 2.87, t: 47.78, w: 17.38, h: 42.78 } },
  { name: "branco", ring: 5, paper: { l: 20.9, t: 58.65, w: 19.51, h: 36.62 }, fig: { l: 21.31, t: 59.37, w: 18.69, h: 35.19 } },
  { name: "verde", ring: 1, paper: { l: 34.67, t: 47.5, w: 25, h: 52.5 }, fig: { l: 35.08, t: 48.21, w: 24.18, h: 51.79 } },
  { name: "azul", ring: 3, paper: { l: 60.33, t: 45.21, w: 18.44, h: 52.22 }, fig: { l: 60.74, t: 45.93, w: 17.62, h: 50.78 } },
  { name: "vermelho", ring: 2, paper: { l: 79.92, t: 47.78, w: 20.08, h: 44.21 }, fig: { l: 80.33, t: 48.5, w: 19.67, h: 42.78 } }
];

function SpinjitzuAnimation({ art }) {
  return (
    <div className="anim-layer spinjitzu-stage" aria-hidden>
      <img src={art.src} alt="" className="anim-img" />
      {SPINJITZU.map((n) => (
        <img key={n.name} src={partSrc(art, n.name + "-papel.jpeg")} alt="" className="spinjitzu-paper" style={partBox(n.paper)} />
      ))}
      {SPINJITZU.map((n, i) => {
        const delay = i * 2 + "s";
        return (
          <div key={n.name} className="spinjitzu-ninja" style={partBox(n.fig)}>
            <img src={partSrc(art, n.name + ".png")} alt="" className="spinjitzu-fig" style={{ animationDelay: delay }} />
            {[30, 55, 80].map((top) => (
              <div key={top} className="spinjitzu-ring" style={{ top: top + "%" }}>
                <div style={{ borderTopColor: art.palette[n.ring], borderBottomColor: art.palette[n.ring], animationDelay: delay }} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
// Export to window
// ============================================================
window.ANIMS = {
  miro: MiroAnimation,
  sunflowers: SunflowersAnimation,
  warhol: WarholAnimation,
  portrait: PortraitAnimation,
  matisse: MatisseAnimation,
  mbappe: MbappeAnimation,
  maestro: MaestroAnimation,
  jogador: JogadorAnimation,
  story: StoryAnimation,
  sculpture: SculptureAnimation,
  luna: LunaAnimation,
  rainbow: RainbowAnimation,
  portal: PortalAnimation,
  teia: TeiaAnimation,
  palitos: PalitosAnimation,
  relogio: RelogioAnimation,
  rasgacola: RasgaColaAnimation,
  meiodemim: MeioDeMimAnimation,
  maemargarida: MaeMargaridaAnimation,
  agentesecreto: AgenteSecretoAnimation,
  outono: OutonoAnimation,
  floresta: FlorestaAnimation,
  crescer: CrescerAnimation,
  enfeites: EnfeitesAnimation,
  passaro: PassaroAnimation,
  risco: RiscoAnimation,
  piscadela: PiscadelaAnimation,
  pendulo: PenduloAnimation,
  luar: LuarAnimation,
  pintinhas: PintinhasAnimation,
  brincar: BrincarAnimation,
  piruetas: PiruetasAnimation,
  chapeus: ChapeusAnimation,
  troca: TrocaAnimation,
  coracoes: CoracoesAnimation,
  spinjitzu: SpinjitzuAnimation
};

Object.assign(window, {
  MiroAnimation, SunflowersAnimation, WarholAnimation, PortraitAnimation,
  MatisseAnimation, MbappeAnimation, MaestroAnimation, JogadorAnimation,
  StoryAnimation, SculptureAnimation, LunaAnimation, RainbowAnimation,
  PortalAnimation, TeiaAnimation, PalitosAnimation, RelogioAnimation,
  RasgaColaAnimation, MeioDeMimAnimation, MaeMargaridaAnimation, AgenteSecretoAnimation, OutonoAnimation,
  FlorestaAnimation, CrescerAnimation, EnfeitesAnimation, PassaroAnimation, RiscoAnimation,
  PiscadelaAnimation, PenduloAnimation, LuarAnimation, PintinhasAnimation,
  BrincarAnimation, PiruetasAnimation, ChapeusAnimation, TrocaAnimation, CoracoesAnimation, SpinjitzuAnimation
});
