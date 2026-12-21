/* ═══════════════════════════════════════════════════════
   Pour Lucile — Joyeux Noël ❤
   Particules · rose multilingue · enveloppe · ascii
   ═══════════════════════════════════════════════════════ */
(() => {
  "use strict";

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  /* ── Utilitaires ───────────────────────────────────── */
  const rand = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = Math.PI * 2;

  function fitCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    if (canvas.width !== w * DPR || canvas.height !== h * DPR) {
      canvas.width = w * DPR;
      canvas.height = h * DPR;
    }
    return { w, h, ctx: canvas.getContext("2d") };
  }

  /* ═══════════ ÉTOILES (fond) ═══════════ */
  const starsCanvas = document.getElementById("stars-canvas");
  let stars = [];

  function initStars() {
    const { w, h } = fitCanvas(starsCanvas);
    const count = Math.floor((w * h) / 5500);
    stars = Array.from({ length: count }, () => ({
      x: rand(0, w),
      y: rand(0, h),
      r: rand(0.3, 1.6),
      base: rand(0.25, 0.9),
      phase: rand(0, TAU),
      speed: rand(0.4, 1.4),
      gold: Math.random() < 0.18,
    }));
    return { w, h };
  }

  let starSize = fitCanvas(starsCanvas);
  starSize = initStars();

  function drawStars(t) {
    const { ctx, w, h } = { ...starSize, ctx: starsCanvas.getContext("2d") };
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const tw = s.base * (0.55 + 0.45 * Math.sin(t * 0.001 * s.speed + s.phase));
      ctx.globalAlpha = tw;
      ctx.fillStyle = s.gold ? "#efc77e" : "#ffd9ea";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
      if (s.gold && s.r > 1.1 && tw > 0.7) {
        ctx.globalAlpha = tw * 0.35;
        ctx.strokeStyle = "#efc77e";
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(s.x - s.r * 3, s.y);
        ctx.lineTo(s.x + s.r * 3, s.y);
        ctx.moveTo(s.x, s.y - s.r * 3);
        ctx.lineTo(s.x, s.y + s.r * 3);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ═══════════ PÉTALES + NEIGE (fond) ═══════════ */
  const petalsCanvas = document.getElementById("petals-canvas");
  let petals = [];
  let petalSize = { w: 0, h: 0 };

  function makePetal(w, h, spawnTop) {
    const isSnow = Math.random() < 0.35;
    return {
      x: rand(-20, w + 20),
      y: spawnTop ? rand(-40, -10) : rand(-h * 0.2, h),
      size: isSnow ? rand(1.5, 3.5) : rand(5, 11),
      vy: isSnow ? rand(0.35, 0.9) : rand(0.5, 1.4),
      vx: rand(-0.35, 0.35),
      rot: rand(0, TAU),
      vr: rand(-0.012, 0.012),
      sway: rand(0.4, 1.4),
      swayPhase: rand(0, TAU),
      alpha: isSnow ? rand(0.35, 0.8) : rand(0.25, 0.7),
      isSnow,
      hue: rand(330, 350),
    };
  }

  function initPetals() {
    const { w, h } = fitCanvas(petalsCanvas);
    petalSize = { w, h };
    const count = REDUCED ? 12 : Math.floor(clamp((w * h) / 22000, 18, 55));
    petals = Array.from({ length: count }, () => makePetal(w, h, false));
  }
  initPetals();

  function drawPetal(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    if (p.isSnow) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, TAU);
      ctx.fill();
    } else {
      const grad = ctx.createLinearGradient(-p.size, 0, p.size, 0);
      grad.addColorStop(0, `hsla(${p.hue}, 90%, 78%, 1)`);
      grad.addColorStop(1, `hsla(${p.hue - 10}, 85%, 62%, 1)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function updatePetals(dt) {
    const { ctx, w, h } = { ...petalSize, ctx: petalsCanvas.getContext("2d") };
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const p of petals) {
      p.swayPhase += 0.016 * p.sway;
      p.x += (p.vx + Math.sin(p.swayPhase) * 0.45) * dt * 0.06;
      p.y += p.vy * dt * 0.06;
      p.rot += p.vr * dt * 0.06;
      if (p.y > h + 30) Object.assign(p, makePetal(w, h, true));
      if (p.x < -30) p.x = w + 20;
      if (p.x > w + 30) p.x = -20;
      drawPetal(ctx, p);
    }
    ctx.globalAlpha = 1;
  }

  /* ═══════════ CŒUR EN PARTICULES (héros) ═══════════ */
  const heartCanvas = document.getElementById("heart-canvas");
  let heartParticles = [];
  let heartSize = { w: 0, h: 0 };
  const mouse = { x: 0, y: 0, active: false };

  function heartPathPoint(t) {
    // Courbe de cœur paramétrique
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );
    return { x, y };
  }

  function initHeart() {
    const { w, h } = fitCanvas(heartCanvas);
    heartSize = { w, h };
    const isMobile = w < 640;
    const count = REDUCED ? 60 : isMobile ? 160 : 320;
    const scale = Math.min(w, h) * (isMobile ? 0.028 : 0.034);
    const cx = w / 2;
    const cy = h * 0.46;

    heartParticles = Array.from({ length: count }, (_, i) => {
      const filled = i < count * 0.72;
      let tx, ty;
      if (filled) {
        // Intérieur : points aléatoires dans la forme
        const t = rand(0, TAU);
        const edge = heartPathPoint(t);
        const rr = Math.sqrt(Math.random()) * 0.92;
        tx = cx + edge.x * scale * rr;
        ty = cy + edge.y * scale * rr;
      } else {
        // Contour
        const t = (i / count) * TAU * 4;
        const edge = heartPathPoint(t);
        tx = cx + edge.x * scale;
        ty = cy + edge.y * scale;
      }
      return {
        x: rand(0, w),
        y: rand(0, h),
        tx, ty,
        vx: 0, vy: 0,
        size: filled ? rand(1.1, 2.6) : rand(1.4, 3.2),
        hue: rand(330, 352),
        light: rand(62, 78),
        phase: rand(0, TAU),
        depth: rand(0.5, 1),
        twinkle: rand(0.5, 1.6),
      };
    });
  }
  initHeart();

  function drawHeart(t, dt) {
    const { ctx, w, h } = { ...heartSize, ctx: heartCanvas.getContext("2d") };
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const breathe = 1 + Math.sin(t * 0.0016) * 0.045;
    const cx = w / 2;
    const cy = h * 0.46;
    const mx = mouse.active ? (mouse.x - w / 2) * 0.02 : 0;
    const my = mouse.active ? (mouse.y - h / 2) * 0.02 : 0;

    for (const p of heartParticles) {
      // Cible avec respiration + parallaxe souris
      const dxT = (p.tx - cx) * breathe + cx + mx * p.depth;
      const dyT = (p.ty - cy) * breathe + cy + my * p.depth;

      // Aimantation élastique
      p.vx += (dxT - p.x) * 0.045;
      p.vy += (dyT - p.y) * 0.045;

      // Répulsion souris
      if (mouse.active) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        const R = 110;
        if (d2 < R * R && d2 > 0.1) {
          const d = Math.sqrt(d2);
          const f = ((R - d) / R) * 2.4;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
      }

      p.vx *= 0.86;
      p.vy *= 0.86;
      p.x += p.vx;
      p.y += p.vy;

      const tw = 0.55 + 0.45 * Math.sin(t * 0.002 * p.twinkle + p.phase);
      const r = p.size * (0.85 + tw * 0.35) * breathe;

      ctx.globalAlpha = 0.5 + tw * 0.5;
      ctx.fillStyle = `hsl(${p.hue}, 92%, ${p.light}%)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.fill();

      if (p.size > 2.2 && tw > 0.75) {
        ctx.globalAlpha = tw * 0.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 3, 0, TAU);
        ctx.fill();
      }
    }

    // Halo central
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.35);
    halo.addColorStop(0, "rgba(255,45,135,0.14)");
    halo.addColorStop(1, "rgba(255,45,135,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
  }

  heartCanvas.parentElement.addEventListener("pointermove", (e) => {
    const rect = heartCanvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  });
  heartCanvas.parentElement.addEventListener("pointerleave", () => {
    mouse.active = false;
  });

  /* ═══════════ ROSE FAITE DE MOTS ═══════════ */
  const roseCanvas = document.getElementById("rose-canvas");
  let roseParticles = [];
  let roseLangs = [];
  let roseSize = { w: 0, h: 0, visible: false };

  function rosePathPoint(t) {
    // Rose : spirale + pétales (r = cos(k·θ) en couches)
    const layers = [
      { k: 5, r: 0.55, squash: 0.9 },
      { k: 5, r: 0.8, squash: 0.85, rot: 0.35 },
      { k: 6, r: 1.0, squash: 0.78, rot: 0.15 },
    ];
    const layer = layers[Math.floor(t / TAU) % layers.length];
    const lt = t % TAU;
    const rr = layer.r * (0.55 + 0.45 * Math.cos(layer.k * (lt + (layer.rot || 0))));
    return {
      x: Math.cos(lt) * rr,
      y: Math.sin(lt) * rr * layer.squash - 0.08,
    };
  }

  function sampleRosePoints(w, h) {
    // Dessiner la rose hors-écran et échantillonner
    const off = document.createElement("canvas");
    const sw = Math.floor(w * 0.6);
    const sh = Math.floor(h * 0.75);
    off.width = sw;
    off.height = sh;
    const c = off.getContext("2d");
    const cx = sw / 2;
    const cy = sh * 0.44;
    const scale = Math.min(sw, sh) * 0.42;

    // Pétales remplis (ellipses empilées)
    c.fillStyle = "#fff";
    const petalRings = [
      { n: 7, rr: 0.95, pr: 0.42 },
      { n: 6, rr: 0.62, pr: 0.36 },
      { n: 5, rr: 0.34, pr: 0.28 },
      { n: 1, rr: 0, pr: 0.22 },
    ];
    for (const ring of petalRings) {
      for (let i = 0; i < ring.n; i++) {
        const a = (i / ring.n) * TAU + (ring.rr > 0.5 ? 0.3 : 0);
        const px = cx + Math.cos(a) * ring.rr * scale;
        const py = cy + Math.sin(a) * ring.rr * scale * 0.85;
        c.beginPath();
        c.ellipse(px, py, ring.pr * scale, ring.pr * scale * 0.9, a, 0, TAU);
        c.fill();
      }
    }
    // Tige
    c.fillRect(cx - 3, cy + scale * 0.3, 6, sh - cy - scale * 0.25);
    // Feuilles
    c.beginPath();
    c.ellipse(cx - scale * 0.28, cy + scale * 0.75, scale * 0.28, scale * 0.1, -0.5, 0, TAU);
    c.fill();
    c.beginPath();
    c.ellipse(cx + scale * 0.3, cy + scale * 0.95, scale * 0.26, scale * 0.09, 0.45, 0, TAU);
    c.fill();

    const data = c.getImageData(0, 0, sw, sh).data;
    const pts = [];
    const gap = Math.max(4, Math.floor(Math.min(sw, sh) / 70));
    for (let y = 0; y < sh; y += gap) {
      for (let x = 0; x < sw; x += gap) {
        const i = (y * sw + x) * 4;
        if (data[i + 3] > 140) {
          pts.push({
            x: (x / sw - 0.5) * w * 0.85,
            y: (y / sh - 0.5) * h * 0.9,
            isLeaf: y / sh > 0.62 || (Math.abs(x / sw - 0.5) < 0.04 && y / sh > 0.45),
          });
        }
      }
    }
    return pts;
  }

  function initRose() {
    const { w, h } = fitCanvas(roseCanvas);
    if (w < 10 || h < 10) return;
    roseSize = { w, h, visible: roseSize.visible };
    const pts = sampleRosePoints(w, h);
    roseParticles = pts.map((pt) => ({
      x: w / 2 + rand(-w * 0.4, w * 0.4),
      y: h / 2 + rand(-h * 0.4, h * 0.4),
      tx: w / 2 + pt.x,
      ty: h / 2 + pt.y,
      vx: 0, vy: 0,
      size: rand(1.2, 2.8),
      phase: rand(0, TAU),
      twinkle: rand(0.6, 1.5),
      isLeaf: pt.isLeaf,
    }));

    roseLangs = [
      "Je t'aime", "I love you", "Te amo", "Ich liebe dich", "Ti amo",
      "Eu te amo", "Ik hou van jou", "Я люблю тебя", "愛してる", "사랑해",
      "我爱你", "أحبك", "Seni seviyorum", "Σ' αγαπώ", "Jag älskar dig",
      "Jeg elsker deg", "Minä rakastan sinua", "Kocham cię", "Te iubesc",
      "Szeretlek", "אני אוהב אותך", "Mahal kita", "Aku cinta kamu",
      "ฉันรักเธอ", "Anh yêu em", "Я тебе кохаю", "Volim te", "T'estimo",
    ];
  }
  initRose();

  function drawRose(t) {
    if (!roseSize.visible && !REDUCED) {
      // Tant que pas visible, ne rien faire de coûteux
    }
    const { ctx, w, h } = { ...roseSize, ctx: roseCanvas.getContext("2d") };
    if (w < 10) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Rayons dorés discrets
    const beam = ctx.createLinearGradient(0, 0, w, h);
    beam.addColorStop(0, "rgba(239,199,126,0.05)");
    beam.addColorStop(0.5, "rgba(239,199,126,0)");
    beam.addColorStop(1, "rgba(255,92,157,0.05)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);

    const breathe = 1 + Math.sin(t * 0.0012) * 0.025;
    const cx = w / 2;
    const cy = h / 2;

    for (const p of roseParticles) {
      const dxT = (p.tx - cx) * breathe + cx;
      const dyT = (p.ty - cy) * breathe + cy;
      p.vx += (dxT - p.x) * 0.055;
      p.vy += (dyT - p.y) * 0.055;
      p.vx *= 0.84;
      p.vy *= 0.84;
      p.x += p.vx;
      p.y += p.vy;

      const tw = 0.5 + 0.5 * Math.sin(t * 0.0022 * p.twinkle + p.phase);
      ctx.globalAlpha = 0.45 + tw * 0.55;
      if (p.isLeaf) {
        ctx.fillStyle = `hsl(${150 + tw * 20}, 70%, ${52 + tw * 14}%)`;
      } else {
        const hue = 334 + tw * 12;
        ctx.fillStyle = `hsl(${hue}, 90%, ${58 + tw * 18}%)`;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.8 + tw * 0.4), 0, TAU);
      ctx.fill();
    }

    // Textes multilingues en orbite
    ctx.globalAlpha = 1;
    const orbitR = Math.min(w, h) * 0.46;
    ctx.font = `italic 600 ${clamp(w * 0.02, 12, 18)}px "Cormorant Garamond", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    roseLangs.forEach((phrase, i) => {
      const a = (i / roseLangs.length) * TAU + t * 0.00018;
      const x = cx + Math.cos(a) * orbitR * 1.35;
      const y = cy + Math.sin(a) * orbitR * 0.62;
      const depth = (Math.sin(a) + 1) / 2; // avant/après
      const alpha = 0.25 + depth * 0.65;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = depth > 0.5 ? "#ff8fbc" : "#b06a8e";
      const scale = 0.75 + depth * 0.45;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.shadowColor = "rgba(255,45,135,0.8)";
      ctx.shadowBlur = depth * 14;
      ctx.fillText(phrase, 0, 0);
      ctx.restore();
    });
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  /* ═══════════ MARQUEE + GRILLE DES LANGUES ═══════════ */
  const LANGS = [
    { n: "Je t'aime", t: "Français" },
    { n: "I love you", t: "Anglais" },
    { n: "Te amo", t: "Espagnol" },
    { n: "Ich liebe dich", t: "Allemand" },
    { n: "Ti amo", t: "Italien" },
    { n: "Eu te amo", t: "Portugais" },
    { n: "Ik hou van jou", t: "Néerlandais" },
    { n: "Я люблю тебя", t: "Russe" },
    { n: "愛してる", t: "Japonais" },
    { n: "사랑해", t: "Coréen" },
    { n: "我爱你", t: "Chinois" },
    { n: "أحبك", t: "Arabe" },
    { n: "Seni seviyorum", t: "Turc" },
    { n: "Σ' αγαπώ", t: "Grec" },
    { n: "Jag älskar dig", t: "Suédois" },
    { n: "Jeg elsker deg", t: "Norvégien" },
    { n: "Minä rakastan sinua", t: "Finnois" },
    { n: "Kocham cię", t: "Polonais" },
    { n: "Te iubesc", t: "Roumain" },
    { n: "Szeretlek", t: "Hongrois" },
    { n: "אני אוהב אותך", t: "Hébreu" },
    { n: "Mahal kita", t: "Filipino" },
    { n: "Aku cinta kamu", t: "Indonésien" },
    { n: "ฉันรักเธอ", t: "Thaï" },
    { n: "Anh yêu em", t: "Vietnamien" },
    { n: "Я тебе кохаю", t: "Ukrainien" },
    { n: "Volim te", t: "Serbe" },
    { n: "T'estimo", t: "Catalan" },
    { n: "Te du", t: "Albanais" },
    { n: "Ek is lief vir jou", t: "Afrikaans" },
    { n: "Aami tomake bhalobashi", t: "Bengali" },
    { n: "Nakupenda", t: "Swahili" },
    { n: "Mo ai ni", t: "Taïwanais" },
    { n: "Mi amas vin", t: "Esperanto" },
    { n: "Rwy'n dy garu di", t: "Gallois" },
    { n: "Ég elska þig", t: "Islandais" },
    { n: "Ma armastan sind", t: "Estonien" },
    { n: "Es tevi mīlu", t: "Letton" },
    { n: "Aš tave myliu", t: "Lituanien" },
    { n: "Gostu tebe", t: "Tchèque" },
  ];

  function buildLangUI() {
    const grid = document.getElementById("lang-grid");
    const track = document.getElementById("marquee-track");
    if (!grid || !track) return;

    grid.innerHTML = LANGS.map(
      (l, i) =>
        `<li style="animation-delay:${(i % 12) * 0.05}s"><span class="native">${l.n}</span><span class="translit">${l.t}</span></li>`
    ).join("");

    const seq = LANGS.map((l) => `<span>${l.n}</span><span class="sep">♥</span>`).join("");
    track.innerHTML = seq + seq; // double pour boucle
  }
  buildLangUI();

  function animateCounter(el, target, duration = 1800, suffix = "") {
    if (!el) return;
    const start = performance.now();
    const step = (now) => {
      const p = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(target * eased).toLocaleString("fr-FR") + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ═══════════ CŒUR ASCII (terminal) ═══════════ */
  function buildAsciiHeart() {
    const el = document.getElementById("ascii-heart");
    if (!el) return;

    const cols = 64;
    const rows = 30;
    const loveChars = ["♥", "·", "*", "+", "je", "t'aime", "amor", "liebe", "爱"];
    const lines = [];

    for (let y = 0; y < rows; y++) {
      let line = "";
      for (let x = 0; x < cols; x++) {
        // Équation de cœur centrée
        const nx = (x - cols / 2) / (cols * 0.055);
        const ny = -(y - rows * 0.42) / (rows * 0.052);
        const eq =
          Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * Math.pow(ny, 3);
        if (eq <= 0) {
          const dist = Math.sqrt(nx * nx + ny * ny);
          if (Math.random() < 0.12) {
            const w = loveChars[Math.floor(Math.random() * loveChars.length)];
            if (w.length === 1) line += w;
            else line += w === "t'aime" ? "" : w[0];
          } else if (dist < 0.55) {
            line += Math.random() < 0.5 ? "█" : "▓";
          } else {
            line += Math.random() < 0.35 ? "▒" : "░";
          }
        } else if (Math.random() < 0.015 && eq < 1.2) {
          line += "·";
        } else {
          line += " ";
        }
      }
      lines.push(line);
    }

    // Message au cœur
    const mid = Math.floor(rows * 0.45);
    const put = (rowIdx, text) => {
      const arr = [...lines[rowIdx]];
      const start = Math.floor((cols - text.length) / 2);
      for (let i = 0; i < text.length; i++) {
        if (start + i >= 0 && start + i < cols) arr[start + i] = text[i];
      }
      lines[rowIdx] = arr.join("");
    };
    put(mid - 2, "J E   T ' A I M E ,");
    put(mid, "L U C I L E");
    put(mid + 2, "♥  P O U R   T O U J O U R S  ♥");

    el.innerHTML = lines
      .map((l, i) => {
        const safe = l
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
        const cls = i === mid || i === mid - 2 || i === mid + 2 ? "hot" : "dim";
        return `<span class="${cls}">${safe}</span>`;
      })
      .join("\n");
  }
  buildAsciiHeart();

  /* ═══════════ REVEAL AU SCROLL ═══════════ */
  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (REDUCED || !("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
            // Déclencheurs spéciaux
            if (en.target.id === "rose" || en.target.querySelector?.("#rose-canvas")) {
              roseSize.visible = true;
            }
            if (en.target.classList.contains("langues-section") || en.target.querySelector?.("#lang-grid")) {
              animateCounter(document.getElementById("lang-counter"), 117, 2200);
              animateCounter(document.getElementById("word-counter"), 22186, 2600);
            }
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((e) => io.observe(e));

    // Observer la section rose séparément (canvas)
    const roseSec = document.getElementById("rose");
    if (roseSec) {
      const io2 = new IntersectionObserver(
        (en) => {
          if (en[0].isIntersecting) {
            roseSize.visible = true;
            io2.disconnect();
          }
        },
        { threshold: 0.1 }
      );
      io2.observe(roseSec);
    }

    // Counters terminal
    const term = document.querySelector(".terminal");
    if (term) {
      const io3 = new IntersectionObserver(
        (en) => {
          if (en[0].isIntersecting) {
            animateCounter(document.getElementById("t-hearts"), 2041, 2000);
            animateCounter(document.getElementById("t-letters"), 4836, 2400);
            io3.disconnect();
          }
        },
        { threshold: 0.3 }
      );
      io3.observe(term);
    }
  }

  /* ═══════════ PRELOADER ═══════════ */
  const preloader = document.getElementById("preloader");
  const openBtn = document.getElementById("open-btn");
  const site = document.getElementById("site");
  const miniEnv = document.getElementById("mini-envelope");

  function openSite() {
    if (!preloader || preloader.classList.contains("is-done")) return;
    miniEnv?.classList.add("is-open");
    openBtn?.setAttribute("disabled", "");
    setTimeout(() => {
      preloader.classList.add("is-done");
      preloader.setAttribute("aria-hidden", "true");
      site?.classList.remove("is-hidden");
      document.body.style.overflow = "";
      initReveal();
      // Petit battement de bienvenue sur les stats
      animateCounter(document.getElementById("stat-hearts"), 1, 600);
    }, REDUCED ? 100 : 700);
  }

  openBtn?.addEventListener("click", openSite);
  miniEnv?.addEventListener("click", openSite);

  /* ═══════════ ENVELOPPE FINALE → LETTRE ═══════════ */
  const envelope = document.getElementById("envelope");
  const letter = document.getElementById("letter");

  envelope?.addEventListener("click", () => {
    const stage = document.querySelector(".letter-stage");
    stage?.classList.add("is-letter-open");
    envelope.classList.add("is-open");
    envelope.setAttribute("aria-hidden", "true");
    letter?.classList.add("is-open");
    letter?.setAttribute("aria-hidden", "false");
    // Déclenche la pluie de pétales un peu plus dense
    burstPetals(18);
    // Délicatesse : petit scroll vers la lettre
    setTimeout(() => {
      letter?.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "center" });
    }, 650);
  });

  function burstPetals(n) {
    if (!petalSize.w) return;
    for (let i = 0; i < n; i++) {
      petals.push(makePetal(petalSize.w, petalSize.h, true));
    }
  }

  /* ═══════════ CŒUR DE LA LETTRE ═══════════ */
  const letterHeart = document.getElementById("letter-heart");
  letterHeart?.addEventListener("click", (e) => {
    letterHeart.classList.remove("beat");
    void letterHeart.offsetWidth;
    letterHeart.classList.add("beat");
    // Petits cœurs flottants
    for (let i = 0; i < 6; i++) {
      const h = document.createElement("span");
      h.className = "letter-heart pop";
      h.textContent = "♥";
      h.style.left = `${e.clientX + rand(-30, 30)}px`;
      h.style.top = `${e.clientY + rand(-20, 10)}px`;
      h.style.color = i % 2 ? "#ff5c9d" : "#efc77e";
      h.style.setProperty("--dx", `${rand(-50, 50)}px`);
      h.style.animationDelay = `${i * 0.07}s`;
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 2000);
    }
  });

  /* ═══════════ FPS LIVE ═══════════ */
  const fpsEl = document.getElementById("stat-fps");
  let frames = 0;
  let lastFps = performance.now();

  /* ═══════════ BOUCLE PRINCIPALE ═══════════ */
  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(32, now - lastT);
    lastT = now;

    drawStars(now);
    if (!REDUCED) updatePetals(dt);
    else updatePetals(dt * 0.3);

    // Cœur : toujours (c'est le héros)
    drawHeart(now, dt);

    // Rose : seulement si visible (perf)
    if (roseSize.visible || REDUCED) drawRose(now);

    frames++;
    if (now - lastFps > 1000) {
      const fps = Math.round((frames * 1000) / (now - lastFps));
      if (fpsEl) fpsEl.textContent = String(clamp(fps, 1, 60));
      frames = 0;
      lastFps = now;
    }

    requestAnimationFrame(loop);
  }

  /* ═══════════ RESIZE ═══════════ */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      starSize = initStars();
      initPetals();
      initHeart();
      initRose();
      buildAsciiHeart();
    }, 200);
  });

  /* ═══════════ START ═══════════ */
  document.body.style.overflow = "hidden";
  // Auto-open si revient de hash
  if (location.hash && location.hash !== "#") {
    setTimeout(openSite, 400);
  }
  requestAnimationFrame(loop);
})();
