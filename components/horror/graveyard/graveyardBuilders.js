import * as THREE from "three";

export const SLAB_W = 2.28;
export const SLAB_H = 0.18;
export const SLAB_D = 3.22;

export const PROJECTS = [
  {
    id: "nutrifit",
    numeral: "I",
    code: "TOMB / 01",
    name: "NUTRIFIT",
    nameLines: ["NUTRIFIT"],
    subtitle: "AI-CONTROLLED FITNESS & NUTRITION",
    badges: ["AI WORKOUT & DIET", "LIVE PLAN ADAPTATION", "STOREFRONT", "REWARD GAMES"],
    slabSummary:
      "An AI-controlled fitness & nutrition platform featuring mini-game rewards and a full supplement store (proteins, healthy snacks, dumbbells & gear). After guided onboarding builds your personalized workout and meal plan around your schedule, its built-in AI chatbox dynamically adapts plans in real time—such as replacing all jumping and knee exercises if you mention a knee injury or downstairs neighbors.",
    gitUrl: "https://github.com/LuvAgarwal4004/NutriFit",
    liveUrl: "https://nutrifit-wheat.vercel.app/",
  },
  {
    id: "hitk-stationary",
    numeral: "II",
    code: "TOMB / 02",
    name: "HITK STATIONARY",
    nameLines: ["HITK", "STATIONARY"],
    subtitle: "CAMPUS BUY, SELL, BORROW & RENT",
    badges: ["COLLEGE NETWORK", "BOUNTY RENTALS", "INSTANT ALERTS", "WHATSAPP CONNECT"],
    slabSummary:
      "A campus marketplace built for college students to seamlessly buy, sell, borrow, or rent lab and academic supplies instead of asking around randomly. Forgot your lab coat right before class? Post an urgent timed rental request with a custom reward bounty—peers receive alerts and helpers can message you instantly on WhatsApp directly from the site.",
    gitUrl: "https://github.com/LuvAgarwal4004/HITK-Stationary",
    liveUrl: "https://hitk-stationary.vercel.app/",
  },
  {
    id: "sr-creations",
    numeral: "III",
    code: "TOMB / 03",
    name: "SR CREATIONS",
    nameLines: ["SR", "CREATIONS"],
    subtitle: "PRODUCTION FULL-STACK E-COMMERCE",
    badges: ["ADMIN CONSOLE", "CART & CHECKOUT", "ORDER TRACKING", "GST + DELIVERY"],
    slabSummary:
      "A full production-grade e-commerce storefront engineered with separate admin and customer workflows. Admins add new products, launch curated collections, manage pricing and discounts, and inspect incoming orders—while signed-in customers shop carts, complete full checkout with GST and delivery calculation, track active orders, view history, and cancel smoothly.",
    gitUrl: "https://github.com/LuvAgarwal4004/sr-creations",
    liveUrl: "https://sr-creations-opal.vercel.app/",
  },
  {
    id: "multi-shop",
    numeral: "IV",
    code: "TOMB / 04",
    name: "MULTI SHOP",
    nameLines: ["MULTI", "SHOP"],
    subtitle: "SUPERADMIN MULTI-VENDOR COMMERCE",
    badges: ["SUPERADMIN + VENDORS", "SPLIT BILLING", "MULTI-SHOP CART", "GST + DELIVERY"],
    slabSummary:
      "A scalable multi-vendor production e-commerce architecture uniting one Super Admin with multiple shopkeepers (sub-admins). Each shopkeeper manages their own inventory while the Super Admin oversees all store catalogs and vendor accounts. Customers combine items across multiple shops into one cart, with checkout automatically splitting invoices by vendor alongside GST and delivery charges.",
    gitUrl: "https://github.com/LuvAgarwal4004/multi-shop-web",
    liveUrl: null,
  },
  {
    id: "ai-assistant",
    numeral: "V",
    code: "TOMB / 05",
    name: "AI ASSISTANT",
    nameLines: ["AI", "ASSISTANT"],
    subtitle: "CROSS-PLATFORM PERSONAL AI APP",
    badges: ["MOBILE APP", "GMAIL 60-DAY TRIAGE", "GOOGLE CALENDAR", "PDF AI CHAT"],
    slabSummary:
      "A cross-platform mobile personal assistant that ingests the last two months of Gmail to filter spam, prioritize urgent threads, set reminders, and track schedules. It scans Google Calendar to auto-schedule new events and assignment deadlines straight from emails, paired with an AI chatbox capable of reading uploaded yearly holiday PDFs to answer deadline or break questions.",
    gitUrl: "https://github.com/LuvAgarwal4004/ai-assistant",
    liveUrl: null,
  },
];

export function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawWrappedText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "";
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineH;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineH;
  }
  return curY;
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function makeMoonlightEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const w = 128;
  const h = 64;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#1c2638");
  sky.addColorStop(0.45, "#111622");
  sky.addColorStop(0.55, "#0b0d10");
  sky.addColorStop(1, "#060708");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const moonSpot = ctx.createRadialGradient(84, 18, 2, 84, 18, 24);
  moonSpot.addColorStop(0, "rgba(216, 232, 255, 0.92)");
  moonSpot.addColorStop(1, "rgba(180, 206, 240, 0)");
  ctx.fillStyle = moonSpot;
  ctx.fillRect(54, 0, 60, 44);

  const lanternTint = ctx.createRadialGradient(26, 34, 2, 26, 34, 22);
  lanternTint.addColorStop(0, "rgba(255, 190, 102, 0.68)");
  lanternTint.addColorStop(1, "rgba(255, 160, 72, 0)");
  ctx.fillStyle = lanternTint;
  ctx.fillRect(0, 12, 52, 46);

  const equirect = new THREE.CanvasTexture(c);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;
  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envRT;
}

export function makeGraveyardGroundTextures(maxAniso = 4) {
  const size = 1024;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext("2d");

  const rand = seededRand(1307);

  // Dark damp cemetery earth & cool night moss.
  const base = ctx.createRadialGradient(
    size * 0.5,
    size * 0.45,
    80,
    size * 0.5,
    size * 0.5,
    size * 0.65
  );
  base.addColorStop(0, "#1c2119");
  base.addColorStop(0.55, "#151914");
  base.addColorStop(1, "#0b0d0b");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Soil speckles, damp moss patches, & gravel tufts.
  for (let i = 0; i < 4800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.5 + rand() * 7;
    const kind = rand();
    if (kind > 0.66) {
      ctx.fillStyle = `rgba(38, 52, 34, ${0.14 + rand() * 0.16})`;
      bCtx.fillStyle = `rgba(165, 165, 165, 0.25)`;
    } else if (kind > 0.32) {
      ctx.fillStyle = `rgba(26, 22, 18, ${0.22 + rand() * 0.22})`;
      bCtx.fillStyle = `rgba(88, 88, 88, 0.28)`;
    } else {
      ctx.fillStyle = `rgba(54, 58, 52, ${0.1 + rand() * 0.16})`;
      bCtx.fillStyle = `rgba(190, 190, 190, 0.22)`;
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Flagstone walkway running horizontally across the front cemetery lane.
  const pathY = size * 0.67;
  for (let sx = 40; sx < size - 40; sx += 58) {
    for (const rowOff of [0, 34]) {
      const rx = sx + (rowOff ? 22 : 0) + (rand() - 0.5) * 8;
      const ry = pathY + rowOff + (rand() - 0.5) * 8;
      const rw = 44 + rand() * 12;
      const rh = 24 + rand() * 8;
      ctx.fillStyle = `rgba(48, 52, 56, ${0.42 + rand() * 0.24})`;
      roundRect(ctx, rx, ry, rw, rh, 5);
      ctx.fill();
      ctx.strokeStyle = "rgba(10, 12, 10, 0.72)";
      ctx.lineWidth = 2;
      ctx.stroke();

      bCtx.fillStyle = "#b8b8b8";
      roundRect(bCtx, rx, ry, rw, rh, 5);
      bCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  bumpMap.anisotropy = maxAniso;
  return { map, bumpMap };
}

export function makeGraniteTextures(seed = 501, maxAniso = 4) {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = size;
  b.height = size;
  const bCtx = b.getContext("2d");

  const rand = seededRand(seed);

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, "#3b3f47");
  grad.addColorStop(0.5, "#2f333a");
  grad.addColorStop(1, "#23262c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 3.5;
    const light = rand() > 0.5;
    ctx.fillStyle = light
      ? `rgba(110, 118, 128, ${0.08 + rand() * 0.16})`
      : `rgba(14, 16, 20, ${0.12 + rand() * 0.2})`;
    ctx.fillRect(x, y, s, s);
    bCtx.fillStyle = light ? "rgba(175,175,175,0.22)" : "rgba(75,75,75,0.25)";
    bCtx.fillRect(x, y, s, s);
  }

  // Moss creep from bottom edge.
  const moss = ctx.createLinearGradient(0, size * 0.65, 0, size);
  moss.addColorStop(0, "rgba(28, 42, 24, 0)");
  moss.addColorStop(1, "rgba(26, 40, 22, 0.55)");
  ctx.fillStyle = moss;
  ctx.fillRect(0, size * 0.65, size, size * 0.35);

  const map = new THREE.CanvasTexture(c);
  const bumpMap = new THREE.CanvasTexture(b);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  bumpMap.anisotropy = maxAniso;
  return { map, bumpMap };
}

function drawChiseledText(ctx, bCtx, text, x, y, depthBoost = 1) {
  // Subtle upper-left granite lip catchlight.
  ctx.fillStyle = "rgba(208, 215, 226, 0.56)";
  ctx.fillText(text, x - 1.6, y - 1.6);
  // Deep sunken shadow inside bottom-right wall of carved trench.
  ctx.fillStyle = "rgba(6, 7, 10, 0.96)";
  ctx.fillText(text, x + 2.2, y + 2.8);
  // Recessed dark weathered stone floor of the dug-in groove.
  ctx.fillStyle = "#12151a";
  ctx.fillText(text, x, y);

  if (bCtx) {
    bCtx.fillStyle = depthBoost > 1 ? "#121212" : "#1c1c1c";
    bCtx.fillText(text, x, y);
  }
}

export function makeHeadstoneTextures(project, displayFont, maxAniso = 4) {
  const w = 768;
  const h = 840;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = w;
  cCanvas.height = h;
  const ctx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext("2d");

  const drawFace = (dispFont) => {
    const rand = seededRand(880 + project.numeral.length * 91);

    // Medium weathered moonlit granite so dark chiseled letters read naturally & sharply without glow.
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#626874");
    g.addColorStop(0.55, "#4c515c");
    g.addColorStop(1, "#32363e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    bCtx.fillStyle = "#8a8a8a";
    bCtx.fillRect(0, 0, w, h);

    // Pitted weathered granite speckle & rain-wash patina.
    for (let i = 0; i < 3600; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const s = 1 + rand() * 3.8;
      ctx.fillStyle =
        rand() > 0.48
          ? `rgba(155, 164, 176, ${0.08 + rand() * 0.14})`
          : `rgba(14, 16, 20, ${0.12 + rand() * 0.18})`;
      ctx.fillRect(x, y, s, s);
      bCtx.fillStyle = rand() > 0.5 ? "rgba(185,185,185,0.22)" : "rgba(65,65,65,0.25)";
      bCtx.fillRect(x, y, s, s);
    }

    // Carved inner arch outline groove.
    const drawArchBorder = (tCtx, col, lw, ox = 0, oy = 0) => {
      tCtx.strokeStyle = col;
      tCtx.lineWidth = lw;
      tCtx.beginPath();
      tCtx.moveTo(64 + ox, h - 54 + oy);
      tCtx.lineTo(64 + ox, 290 + oy);
      tCtx.quadraticCurveTo(64 + ox, 72 + oy, w * 0.5 + ox, 72 + oy);
      tCtx.quadraticCurveTo(w - 64 + ox, 72 + oy, w - 64 + ox, 290 + oy);
      tCtx.lineTo(w - 64 + ox, h - 54 + oy);
      tCtx.closePath();
      tCtx.stroke();
    };
    drawArchBorder(ctx, "rgba(205, 212, 224, 0.45)", 3, -1.5, -1.5);
    drawArchBorder(ctx, "rgba(10, 12, 16, 0.9)", 8, 1.5, 1.5);
    drawArchBorder(bCtx, "#181818", 9);

    // Chiseled gothic cross crest near arch apex (pure carved stone, no glow).
    const drawCrest = (tCtx, stroke, ox = 0, oy = 0) => {
      tCtx.strokeStyle = stroke;
      tCtx.lineWidth = 4.5;
      tCtx.beginPath();
      tCtx.moveTo(w * 0.5 + ox, 122 + oy);
      tCtx.lineTo(w * 0.5 + ox, 224 + oy);
      tCtx.moveTo(w * 0.5 - 38 + ox, 158 + oy);
      tCtx.lineTo(w * 0.5 + 38 + ox, 158 + oy);
      tCtx.stroke();
      tCtx.beginPath();
      tCtx.arc(w * 0.5 + ox, 158 + oy, 18, 0, Math.PI * 2);
      tCtx.stroke();
    };
    drawCrest(ctx, "rgba(206, 214, 224, 0.45)", -1.5, -1.5);
    drawCrest(ctx, "rgba(10, 12, 15, 0.92)", 1.5, 1.5);
    drawCrest(bCtx, "#1c1c1c");

    ctx.textAlign = "center";
    bCtx.textAlign = "center";

    ctx.font = `700 32px ${dispFont}, Georgia, serif`;
    bCtx.font = ctx.font;
    drawChiseledText(ctx, bCtx, `◆  ${project.code}  ◆`, w * 0.5, 286, 1);

    // Bold deeply dug-in upright Project Name — crisp chiseled stone readable in moonlight!
    const twoLine = project.nameLines.length > 1;
    const titleSize = twoLine ? 72 : 84;
    const titleFont = `700 ${titleSize}px ${dispFont}, Georgia, serif`;
    ctx.font = titleFont;
    bCtx.font = titleFont;

    const startY = twoLine ? 415 : 465;
    const stepY = 92;

    project.nameLines.forEach((line, li) => {
      const ly = startY + li * stepY;
      drawChiseledText(ctx, bCtx, line, w * 0.5, ly, 2);
    });

    // Chiseled divider & subtitle.
    const subY = twoLine ? 590 : 560;
    ctx.strokeStyle = "rgba(10, 12, 15, 0.85)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(150, subY - 36);
    ctx.lineTo(w - 150, subY - 36);
    ctx.stroke();

    ctx.font = `700 22px ${dispFont}, Georgia, serif`;
    bCtx.font = ctx.font;
    drawChiseledText(ctx, bCtx, project.subtitle, w * 0.5, subY + 12, 1);

    // Moss patina creeping up from tombstone base.
    const baseMoss = ctx.createLinearGradient(0, h - 180, 0, h);
    baseMoss.addColorStop(0, "rgba(22, 34, 20, 0)");
    baseMoss.addColorStop(1, "rgba(18, 28, 16, 0.72)");
    ctx.fillStyle = baseMoss;
    ctx.fillRect(0, h - 180, w, 180);
  };

  drawFace(displayFont);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap].forEach((t) => {
    t.anisotropy = maxAniso;
  });

  return {
    map,
    bumpMap,
    redrawWithFont(nextFont) {
      drawFace(nextFont);
      map.needsUpdate = true;
      bumpMap.needsUpdate = true;
    },
  };
}

function drawWrappedChiseled(ctx, bCtx, text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "";
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      drawChiseledText(ctx, bCtx, line, x, curY, 1);
      line = words[i];
      curY += lineH;
    } else {
      line = test;
    }
  }
  if (line) {
    drawChiseledText(ctx, bCtx, line, x, curY, 1);
    curY += lineH;
  }
  return curY;
}

export function makeLedgerSlabTextures(project, displayFont, maxAniso = 4) {
  const w = 1140;
  const h = 1610;

  const cCanvas = document.createElement("canvas");
  cCanvas.width = w;
  cCanvas.height = h;
  const ctx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext("2d");

  const eCanvas = document.createElement("canvas");
  eCanvas.width = w;
  eCanvas.height = h;
  const eCtx = eCanvas.getContext("2d");

  const drawLedger = (dispFont) => {
    const rand = seededRand(1904 + project.numeral.length * 73);

    // Weathered granite slab matching upright tombstones; dug-in letters read cleanly even unlit.
    const stoneBg = ctx.createRadialGradient(w * 0.5, h * 0.45, 80, w * 0.5, h * 0.5, h * 0.65);
    stoneBg.addColorStop(0, "#5c626e");
    stoneBg.addColorStop(0.65, "#444953");
    stoneBg.addColorStop(1, "#2a2d34");
    ctx.fillStyle = stoneBg;
    ctx.fillRect(0, 0, w, h);

    bCtx.fillStyle = "#8a8a8a";
    bCtx.fillRect(0, 0, w, h);

    // Pure black emissive background so ONLY dug-in inscriptions glow once tomb is clicked!
    eCtx.fillStyle = "#000000";
    eCtx.fillRect(0, 0, w, h);

    // Weathered stone texture grain.
    for (let i = 0; i < 4500; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const s = 1 + rand() * 3.5;
      ctx.fillStyle =
        rand() > 0.5
          ? `rgba(148, 156, 168, ${0.07 + rand() * 0.12})`
          : `rgba(12, 14, 18, ${0.12 + rand() * 0.18})`;
      ctx.fillRect(x, y, s, s);
      bCtx.fillStyle = rand() > 0.5 ? "rgba(175,175,175,0.22)" : "rgba(65,65,65,0.24)";
      bCtx.fillRect(x, y, s, s);
    }

    // Subtle hairline cracks & moss tinting near outer stone edge.
    ctx.strokeStyle = "rgba(10, 12, 15, 0.68)";
    ctx.lineWidth = 2.4;
    for (let c = 0; c < 6; c++) {
      let cx = rand() > 0.5 ? rand() * 140 : w - rand() * 140;
      let cy = rand() * h;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += (rand() - 0.5) * 70;
        cy += (rand() - 0.2) * 75;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    // Double chiseled outer border groove (stone highlight lip + deep cut + emissive rune groove).
    const drawBorders = (tCtx, col1, col2, ox = 0, oy = 0) => {
      tCtx.strokeStyle = col1;
      tCtx.lineWidth = 5;
      roundRect(tCtx, 42 + ox, 42 + oy, w - 84, h - 84, 18);
      tCtx.stroke();

      tCtx.strokeStyle = col2;
      tCtx.lineWidth = 2.5;
      roundRect(tCtx, 62 + ox, 62 + oy, w - 124, h - 124, 12);
      tCtx.stroke();
    };
    drawBorders(ctx, "rgba(204, 212, 224, 0.35)", "rgba(204, 212, 224, 0.28)", -1.5, -1.5);
    drawBorders(ctx, "rgba(10, 12, 15, 0.9)", "rgba(12, 14, 18, 0.85)", 1.5, 1.5);
    drawBorders(bCtx, "#1c1c1c", "#2e2e2e");
    drawBorders(eCtx, "rgba(255, 208, 124, 0.42)", "rgba(255, 224, 154, 0.62)");

    // Carved corner stone rosettes.
    for (const [rx, ry] of [
      [82, 82],
      [w - 82, 82],
      [82, h - 82],
      [w - 82, h - 82],
    ]) {
      ctx.fillStyle = "rgba(12, 14, 18, 0.88)";
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0, Math.PI * 2);
      ctx.fill();
      bCtx.fillStyle = "#1a1a1a";
      bCtx.beginPath();
      bCtx.arc(rx, ry, 10, 0, Math.PI * 2);
      bCtx.fill();
      eCtx.fillStyle = "rgba(255, 216, 138, 0.65)";
      eCtx.beginPath();
      eCtx.arc(rx, ry, 9, 0, Math.PI * 2);
      eCtx.fill();
    }

    // 1. Project Header deeply carved into stone (glows when tomb clicked).
    ctx.textAlign = "center";
    eCtx.textAlign = "center";
    bCtx.textAlign = "center";

    const tagText = `◆  ARCHIVE ${project.code}  ◆`;
    ctx.font = `700 22px ${dispFont}, Georgia, serif`;
    bCtx.font = ctx.font;
    eCtx.font = ctx.font;
    drawChiseledText(ctx, bCtx, tagText, w * 0.5, 118, 1);
    eCtx.fillStyle = "rgba(255, 218, 142, 0.78)";
    eCtx.fillText(tagText, w * 0.5, 118);

    // Big sculpted Title carved into slab.
    const titleFont = `700 62px ${dispFont}, Georgia, serif`;
    ctx.font = titleFont;
    eCtx.font = titleFont;
    bCtx.font = titleFont;
    drawChiseledText(ctx, bCtx, project.name, w * 0.5, 193, 2);
    eCtx.fillStyle = "#fff1cf";
    eCtx.fillText(project.name, w * 0.5, 193);

    const subFont = `700 22px ${dispFont}, Georgia, serif`;
    ctx.font = subFont;
    bCtx.font = subFont;
    eCtx.font = subFont;
    drawChiseledText(ctx, bCtx, project.subtitle, w * 0.5, 238, 1);
    eCtx.fillStyle = "rgba(255, 226, 162, 0.8)";
    eCtx.fillText(project.subtitle, w * 0.5, 238);

    // 2. Dug-in Highlight Feature Plaques wrapped cleanly.
    const chipFont = `700 22px ${dispFont}, Arial, sans-serif`;
    ctx.font = chipFont;
    const chipH = 44;
    const padX = 20;
    const gapX = 14;
    const gapY = 12;
    const maxRowW = w - 180;

    const rows = [];
    let row = [];
    let rowW = 0;
    for (const badge of project.badges) {
      const cw = Math.ceil(ctx.measureText(badge).width) + padX * 2;
      const needed = row.length === 0 ? cw : rowW + gapX + cw;
      if (needed > maxRowW && row.length > 0) {
        rows.push({ items: row, totalW: rowW });
        row = [{ label: badge, width: cw }];
        rowW = cw;
      } else {
        row.push({ label: badge, width: cw });
        rowW = needed;
      }
    }
    if (row.length > 0) rows.push({ items: row, totalW: rowW });

    let chipY = 274;
    for (const r of rows) {
      let curX = w * 0.5 - r.totalW * 0.5;
      for (const item of r.items) {
        ctx.fillStyle = "rgba(34, 38, 46, 0.55)";
        roundRect(ctx, curX, chipY, item.width, chipH, 7);
        ctx.fill();
        ctx.strokeStyle = "rgba(10, 12, 16, 0.9)";
        ctx.lineWidth = 2.6;
        ctx.stroke();

        bCtx.strokeStyle = "#222222";
        bCtx.lineWidth = 3;
        roundRect(bCtx, curX, chipY, item.width, chipH, 7);
        bCtx.stroke();

        eCtx.strokeStyle = "rgba(255, 212, 130, 0.78)";
        eCtx.lineWidth = 2.4;
        roundRect(eCtx, curX, chipY, item.width, chipH, 7);
        eCtx.stroke();

        ctx.font = chipFont;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        bCtx.font = chipFont;
        bCtx.textAlign = "center";
        bCtx.textBaseline = "middle";
        drawChiseledText(ctx, bCtx, item.label, curX + item.width * 0.5, chipY + chipH * 0.53, 1);

        eCtx.fillStyle = "#ffe3a2";
        eCtx.font = chipFont;
        eCtx.textAlign = "center";
        eCtx.textBaseline = "middle";
        eCtx.fillText(item.label, curX + item.width * 0.5, chipY + chipH * 0.53);

        ctx.textBaseline = "alphabetic";
        bCtx.textBaseline = "alphabetic";
        eCtx.textBaseline = "alphabetic";
        curX += item.width + gapX;
      }
      chipY += chipH + gapY;
    }

    // Carved divider bar below highlights.
    const divY = chipY + 14;
    for (const [tCtx, col] of [
      [ctx, "rgba(10, 12, 15, 0.85)"],
      [bCtx, "#202020"],
      [eCtx, "rgba(255, 214, 132, 0.72)"],
    ]) {
      tCtx.strokeStyle = col;
      tCtx.lineWidth = 2.5;
      tCtx.beginPath();
      tCtx.moveTo(106, divY);
      tCtx.lineTo(w * 0.5 - 30, divY);
      tCtx.moveTo(w * 0.5 + 30, divY);
      tCtx.lineTo(w - 106, divY);
      tCtx.stroke();
    }

    // 3. Recessed carved stone ledger tablet & dug-in description (glows softly when clicked!).
    const textX = 110;
    const textMaxW = w - 220;
    const textStartY = divY + 64;
    const bodyFont = `700 37px Georgia, "Times New Roman", serif`;

    // Shallow chiselled stone recess panel.
    ctx.fillStyle = "rgba(74, 80, 90, 0.25)";
    roundRect(ctx, 88, divY + 18, w - 176, 1445 - (divY + 18), 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(10, 12, 16, 0.82)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.font = bodyFont;
    bCtx.textAlign = "left";
    bCtx.font = bodyFont;
    drawWrappedChiseled(ctx, bCtx, project.slabSummary, textX, textStartY, textMaxW, 54);

    // Emissive glow mask for clicked slab illumination (0 intensity when dormant!).
    eCtx.textAlign = "left";
    eCtx.font = bodyFont;
    eCtx.shadowColor = "rgba(255, 204, 110, 0.45)";
    eCtx.shadowBlur = 9;
    eCtx.fillStyle = "#fff2d2";
    drawWrappedText(eCtx, project.slabSummary, textX, textStartY, textMaxW, 54);
    eCtx.shadowBlur = 0;

    // 4. Bottom dug-in action prompt (glows when tomb clicked!).
    const footFont = `700 22px ${dispFont}, Georgia, serif`;
    const promptTxt = "◆  CLICK THIS STONE SLAB AGAIN TO OPEN THE CASKET  ◆";
    ctx.textAlign = "center";
    ctx.font = footFont;
    bCtx.textAlign = "center";
    bCtx.font = footFont;
    drawChiseledText(ctx, bCtx, promptTxt, w * 0.5, h - 102, 1);

    eCtx.textAlign = "center";
    eCtx.fillStyle = "#ffdf92";
    eCtx.font = footFont;
    eCtx.fillText(promptTxt, w * 0.5, h - 102);
  };

  drawLedger(displayFont);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  const emissiveMap = new THREE.CanvasTexture(eCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, emissiveMap].forEach((t) => {
    t.anisotropy = maxAniso;
  });

  return {
    map,
    bumpMap,
    emissiveMap,
    redrawWithFont(nextFont) {
      drawLedger(nextFont);
      map.needsUpdate = true;
      bumpMap.needsUpdate = true;
      emissiveMap.needsUpdate = true;
    },
  };
}

export function makeLeafTexture(maxAniso = 4) {
  const s = 128;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, s, s);

  // Pointed crinkled dead autumn oak/maple silhouette (white-tinted base for InstancedMesh tinting).
  ctx.save();
  ctx.translate(s * 0.5, s * 0.52);
  ctx.fillStyle = "#c8c2b8";
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.quadraticCurveTo(18, -32, 34, -22);
  ctx.quadraticCurveTo(22, -8, 42, 4);
  ctx.quadraticCurveTo(24, 16, 30, 32);
  ctx.quadraticCurveTo(10, 26, 2, 40);
  ctx.lineTo(0, 56);
  ctx.lineTo(-2, 40);
  ctx.quadraticCurveTo(-10, 26, -30, 32);
  ctx.quadraticCurveTo(-24, 16, -42, 4);
  ctx.quadraticCurveTo(-22, -8, -34, -22);
  ctx.quadraticCurveTo(-18, -32, 0, -52);
  ctx.closePath();
  ctx.fill();

  // Central stem & lateral veins.
  ctx.strokeStyle = "rgba(38, 24, 16, 0.72)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(0, 54);
  for (const [vx, vy] of [
    [22, -16],
    [-22, -16],
    [26, 8],
    [-26, 8],
    [16, 26],
    [-16, 26],
  ]) {
    ctx.moveTo(0, vy - 10);
    ctx.lineTo(vx, vy);
  }
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function makeGlowSpriteTexture() {
  const s = 128;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
  g.addColorStop(0, "rgba(255, 232, 178, 1)");
  g.addColorStop(0.32, "rgba(255, 184, 88, 0.55)");
  g.addColorStop(0.7, "rgba(200, 110, 42, 0.16)");
  g.addColorStop(1, "rgba(120, 60, 20, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCreepyTree(seed, barkMat) {
  const rand = seededRand(seed);
  const tree = new THREE.Group();

  const addLimb = (startVec, dirVec, length, radiusBottom, depth) => {
    const mid = startVec
      .clone()
      .addScaledVector(dirVec, length * 0.52)
      .add(new THREE.Vector3((rand() - 0.5) * length * 0.25, 0, (rand() - 0.5) * length * 0.25));
    const end = startVec
      .clone()
      .addScaledVector(dirVec, length)
      .add(new THREE.Vector3((rand() - 0.5) * length * 0.35, 0, (rand() - 0.5) * length * 0.35));

    const curve = new THREE.CatmullRomCurve3([startVec, mid, end]);
    const radiusTop = radiusBottom * 0.56;
    const segs = depth === 0 ? 10 : 6;
    const radSegs = depth === 0 ? 8 : 5;
    const tubeGeo = new THREE.TubeGeometry(curve, segs, radiusBottom, radSegs, false);

    // Taper radii cleanly along the spline.
    const pos = tubeGeo.attributes.position;
    const tmp = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const segIdx = Math.min(segs, Math.floor(i / (radSegs + 1)));
      const t = segIdx / segs;
      const center = curve.getPointAt(t);
      tmp.fromBufferAttribute(pos, i).sub(center);
      const scaleF = THREE.MathUtils.lerp(1.0, radiusTop / radiusBottom, t);
      tmp.multiplyScalar(scaleF).add(center);
      pos.setXYZ(i, tmp.x, tmp.y, tmp.z);
    }
    tubeGeo.computeVertexNormals();

    const mesh = new THREE.Mesh(tubeGeo, barkMat);
    mesh.castShadow = depth <= 1;
    tree.add(mesh);

    if (depth < 2) {
      const childCount = depth === 0 ? 3 : 2;
      for (let c = 0; c < childCount; c++) {
        const yaw = (c / childCount) * Math.PI * 2 + (rand() - 0.5) * 0.9;
        const spread = 0.45 + rand() * 0.45;
        const nextDir = new THREE.Vector3(
          Math.cos(yaw) * spread,
          0.62 + rand() * 0.35,
          Math.sin(yaw) * spread
        ).normalize();
        const origin = c === 0 && depth === 0 ? curve.getPointAt(0.75) : end;
        addLimb(
          origin,
          nextDir,
          length * (0.58 + rand() * 0.14),
          radiusTop * 0.88,
          depth + 1
        );
      }
    }
  };

  addLimb(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3((rand() - 0.5) * 0.16, 1, (rand() - 0.5) * 0.14).normalize(),
    4.0 + rand() * 1.1,
    0.34 + rand() * 0.08,
    0
  );

  // Twisted surface roots.
  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + rand() * 0.6;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.12, 0.55, Math.sin(a) * 0.12),
      new THREE.Vector3(Math.cos(a) * 0.55, 0.16, Math.sin(a) * 0.55),
      new THREE.Vector3(Math.cos(a) * 1.05, -0.05, Math.sin(a) * 1.05),
    ]);
    const rootMesh = new THREE.Mesh(
      new THREE.TubeGeometry(rootCurve, 5, 0.085, 5, false),
      barkMat
    );
    tree.add(rootMesh);
  }

  return tree;
}

export function buildHauntedMansion() {
  const mansion = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x191b22,
    roughness: 0.92,
    metalness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x262932,
    roughness: 0.85,
    metalness: 0.14,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x101218,
    roughness: 0.88,
    metalness: 0.18,
  });
  const windowGlowWarm = new THREE.MeshBasicMaterial({ color: 0xffb85c });
  const windowGlowGhost = new THREE.MeshBasicMaterial({ color: 0x8fb4d8 });

  // Central Victorian Manor Main Block.
  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.4, 4.2), wallMat);
  mainHall.position.set(0, 2.2, 0);
  mansion.add(mainHall);

  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.8, 4), roofMat);
  mainRoof.position.set(0, 5.75, 0);
  mainRoof.rotation.y = Math.PI * 0.25;
  mansion.add(mainRoof);

  // Left Wing + Pitched Gable.
  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 3.6), wallMat);
  leftWing.position.set(-4.8, 1.8, 0.4);
  mansion.add(leftWing);

  const leftRoof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.4, 4), roofMat);
  leftRoof.position.set(-4.8, 4.75, 0.4);
  leftRoof.rotation.y = Math.PI * 0.25;
  mansion.add(leftRoof);

  // Right Tall Belfry Clocktower + Witches-Cap Spire!
  const tower = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.2, 2.8), wallMat);
  tower.position.set(4.3, 3.6, -0.2);
  mansion.add(tower);

  const towerCornice = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.26, 3.15), trimMat);
  towerCornice.position.set(4.3, 7.2, -0.2);
  mansion.add(towerCornice);

  const towerSpire = new THREE.Mesh(new THREE.ConeGeometry(2.25, 4.2, 4), roofMat);
  towerSpire.position.set(4.3, 9.3, -0.2);
  towerSpire.rotation.y = Math.PI * 0.25;
  mansion.add(towerSpire);

  // Front Portico Gables & Gothic Pillars.
  const porch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 1.4), trimMat);
  porch.position.set(-0.2, 1.2, 2.35);
  mansion.add(porch);
  const porchRoof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.5, 4), roofMat);
  porchRoof.position.set(-0.2, 3.1, 2.35);
  porchRoof.rotation.y = Math.PI * 0.25;
  mansion.add(porchRoof);

  // Chimneys.
  for (const cx of [-5.8, -1.6, 1.8]) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.1, 0.5), trimMat);
    ch.position.set(cx, 5.2, -0.8);
    mansion.add(ch);
  }

  // Tall Gothic Lit & Dormant Windows (returned so animate can subtly flicker two!).
  const flickeringWindows = [];
  const winPositions = [
    [-2.1, 2.9, 2.12, true],
    [1.8, 2.9, 2.12, false],
    [-2.1, 1.35, 2.12, false],
    [1.8, 1.35, 2.12, true],
    [-5.4, 2.2, 2.22, true],
    [-4.1, 2.2, 2.22, false],
    [4.3, 5.6, 1.22, true],
    [4.3, 3.4, 1.22, false],
  ];

  for (let i = 0; i < winPositions.length; i++) {
    const [wx, wy, wz, warm] = winPositions[i];
    const mat = (warm ? windowGlowWarm : windowGlowGhost).clone();
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.12), mat);
    pane.position.set(wx, wy, wz);
    mansion.add(pane);

    // Dark vertical/horizontal mullion bars across glass.
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.14, 0.04), wallMat);
    vBar.position.set(wx, wy, wz + 0.02);
    mansion.add(vBar);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.04), wallMat);
    hBar.position.set(wx, wy + 0.12, wz + 0.02);
    mansion.add(hBar);

    flickeringWindows.push({ mat, warm, seed: i * 1.7 + 0.4 });
  }

  return { group: mansion, flickeringWindows };
}

export function buildGraveyardFence(ironMat, stoneMat) {
  const fenceGroup = new THREE.Group();
  const postGeo = new THREE.BoxGeometry(0.45, 2.1, 0.45);
  const capGeo = new THREE.ConeGeometry(0.36, 0.42, 4);
  const picketGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.35, 6);
  const tipGeo = new THREE.ConeGeometry(0.055, 0.16, 4);
  const railGeo = new THREE.BoxGeometry(4.2, 0.06, 0.05);

  const pillars = [-11.5, -7.4, 7.4, 11.5];
  for (let p = 0; p < pillars.length; p++) {
    const px = pillars[p];
    const pz = -3.8;
    const post = new THREE.Mesh(postGeo, stoneMat);
    post.position.set(px, 1.05, pz);
    post.castShadow = true;
    fenceGroup.add(post);

    const cap = new THREE.Mesh(capGeo, stoneMat);
    cap.position.set(px, 2.31, pz);
    cap.rotation.y = Math.PI * 0.25;
    fenceGroup.add(cap);
  }

  // Two spans of wrought-iron spikes flanking left & right rear edges.
  for (const [xStart, xEnd] of [
    [-11.3, -7.6],
    [7.6, 11.3],
  ]) {
    const spanCenter = (xStart + xEnd) * 0.5;
    for (const ry of [0.38, 1.25]) {
      const rail = new THREE.Mesh(railGeo, ironMat);
      rail.position.set(spanCenter, ry, -3.8);
      fenceGroup.add(rail);
    }
    for (let x = xStart + 0.25; x <= xEnd - 0.25; x += 0.34) {
      const bar = new THREE.Mesh(picketGeo, ironMat);
      bar.position.set(x, 0.84, -3.8);
      fenceGroup.add(bar);
      const tip = new THREE.Mesh(tipGeo, ironMat);
      tip.position.set(x, 1.59, -3.8);
      tip.rotation.y = Math.PI * 0.25;
      fenceGroup.add(tip);
    }
  }

  return fenceGroup;
}

export function createBatGeometriesAndMats() {
  const bodyGeo = new THREE.SphereGeometry(0.11, 10, 8);
  const headGeo = new THREE.SphereGeometry(0.08, 10, 8);
  const earGeo = new THREE.ConeGeometry(0.042, 0.15, 5);
  const eyeGeo = new THREE.SphereGeometry(0.012, 6, 6);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.lineTo(0.18, 0.12);
  wingShape.lineTo(0.38, 0.31);
  wingShape.quadraticCurveTo(0.48, 0.34, 0.62, 0.2);
  wingShape.quadraticCurveTo(0.55, 0.12, 0.49, 0.03);
  wingShape.quadraticCurveTo(0.41, 0.14, 0.34, -0.08);
  wingShape.quadraticCurveTo(0.25, 0.06, 0.17, -0.13);
  wingShape.quadraticCurveTo(0.09, -0.02, 0, 0);
  const wingGeo = new THREE.ShapeGeometry(wingShape, 8);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0b0b10,
    roughness: 0.9,
    metalness: 0.06,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x13121a,
    roughness: 0.94,
    side: THREE.DoubleSide,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xa11722 });

  return { bodyGeo, headGeo, earGeo, eyeGeo, wingGeo, bodyMat, wingMat, eyeMat };
}

export function spawnGraveyardBat(shared, orbit) {
  const root = new THREE.Group();

  const body = new THREE.Mesh(shared.bodyGeo, shared.bodyMat);
  body.scale.set(0.76, 1.25, 0.76);
  root.add(body);

  const head = new THREE.Mesh(shared.headGeo, shared.bodyMat);
  head.position.set(0, 0.11, 0.032);
  root.add(head);

  const earL = new THREE.Mesh(shared.earGeo, shared.bodyMat);
  earL.position.set(-0.052, 0.22, 0.02);
  earL.rotation.z = 0.22;
  root.add(earL);

  const earR = new THREE.Mesh(shared.earGeo, shared.bodyMat);
  earR.position.set(0.052, 0.22, 0.02);
  earR.rotation.z = -0.22;
  root.add(earR);

  for (const ex of [-0.032, 0.032]) {
    const eye = new THREE.Mesh(shared.eyeGeo, shared.eyeMat);
    eye.position.set(ex, 0.125, 0.098);
    root.add(eye);
  }

  const leftWing = new THREE.Group();
  leftWing.position.x = -0.05;
  const leftMesh = new THREE.Mesh(shared.wingGeo, shared.wingMat);
  leftMesh.scale.x = -1;
  leftWing.add(leftMesh);
  root.add(leftWing);

  const rightWing = new THREE.Group();
  rightWing.position.x = 0.05;
  const rightMesh = new THREE.Mesh(shared.wingGeo, shared.wingMat);
  rightWing.add(rightMesh);
  root.add(rightWing);

  root.scale.setScalar(orbit.scale);

  return {
    root,
    leftWing,
    rightWing,
    orbit,
  };
}

function createArchShape(w, h) {
  const hw = w * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(hw, 0);
  s.lineTo(hw, h * 0.64);
  s.quadraticCurveTo(hw, h, 0, h);
  s.quadraticCurveTo(-hw, h, -hw, h * 0.64);
  s.closePath();
  return s;
}

function normalizeArchUVs(geo, w, h) {
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = pos.getX(i) / w + 0.5;
    uvs[i * 2 + 1] = pos.getY(i) / h;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

export function buildTombUnit(project, index, total, shared) {
  const spreadSpacing = 3.72;
  const centeredOffset = index - (total - 1) * 0.5;
  const tx = centeredOffset * spreadSpacing;
  // Gentle semicircular cemetery curve facing center camera.
  const tz = Math.abs(centeredOffset) * 0.36;
  const ty = 0;

  const tombGroup = new THREE.Group();
  tombGroup.position.set(tx, ty, tz);
  tombGroup.rotation.y = -centeredOffset * 0.055;

  const graniteMat = new THREE.MeshStandardMaterial({
    map: shared.graniteTextures.map,
    bumpMap: shared.graniteTextures.bumpMap,
    bumpScale: 0.025,
    roughness: 0.88,
    metalness: 0.08,
  });

  const tagMesh = (mesh) => {
    mesh.userData = { tombIndex: index };
    return mesh;
  };

  // 1. Stepped Granite Tomb Plinth Base.
  const plinth = tagMesh(new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.22, 3.85), graniteMat));
  plinth.position.set(0, 0.11, -0.05);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  tombGroup.add(plinth);

  // 2. Sculpted Hollow Casket Vault Chamber Walls (y = 0.22 .. 0.58).
  const vaultCenterZ = 0.22;
  const wallH = 0.36;
  const wallY = 0.22 + wallH * 0.5;

  const wallL = tagMesh(new THREE.Mesh(new THREE.BoxGeometry(0.19, wallH, 3.16), graniteMat));
  wallL.position.set(-1.01, wallY, vaultCenterZ);
  wallL.castShadow = true;
  wallL.receiveShadow = true;
  tombGroup.add(wallL);

  const wallR = tagMesh(new THREE.Mesh(new THREE.BoxGeometry(0.19, wallH, 3.16), graniteMat));
  wallR.position.set(1.01, wallY, vaultCenterZ);
  wallR.castShadow = true;
  wallR.receiveShadow = true;
  tombGroup.add(wallR);

  const wallFront = tagMesh(new THREE.Mesh(new THREE.BoxGeometry(2.2, wallH, 0.22), graniteMat));
  wallFront.position.set(0, wallY, vaultCenterZ + 1.47);
  wallFront.castShadow = true;
  wallFront.receiveShadow = true;
  tombGroup.add(wallFront);

  const wallBack = tagMesh(new THREE.Mesh(new THREE.BoxGeometry(2.2, wallH, 0.22), graniteMat));
  wallBack.position.set(0, wallY, vaultCenterZ - 1.47);
  wallBack.castShadow = true;
  wallBack.receiveShadow = true;
  tombGroup.add(wallBack);

  // Interior Crypt Velvet Hearth + Glowing Seal Inside Casket (revealed when lid opens!).
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x26080d,
    roughness: 0.96,
    metalness: 0.04,
  });
  const chamberFloor = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.06, 2.7), velvetMat);
  chamberFloor.position.set(0, 0.24, vaultCenterZ);
  chamberFloor.receiveShadow = true;
  tombGroup.add(chamberFloor);

  // Inner brass/crimson archive sigil plaque resting deep inside the open casket.
  const sealMat = new THREE.MeshStandardMaterial({
    color: 0x6f5832,
    metalness: 0.85,
    roughness: 0.34,
    emissive: 0xd98a2e,
    emissiveIntensity: 0.12,
  });
  const innerSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.04, 24), sealMat);
  innerSeal.position.set(0, 0.29, vaultCenterZ);
  tombGroup.add(innerSeal);

  // 3. Upright Carved Gothic Headstone Slab at Rear (z = -1.56).
  const headW = 2.02;
  const headH = 2.18;
  const headShape = createArchShape(headW, headH);
  const headStoneGeo = new THREE.ExtrudeGeometry(headShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 14,
  });
  headStoneGeo.translate(0, 0, -0.13);

  const headstoneBody = tagMesh(new THREE.Mesh(headStoneGeo, graniteMat));
  headstoneBody.position.set(0, 0.22, -1.62);
  headstoneBody.castShadow = true;
  headstoneBody.receiveShadow = true;
  tombGroup.add(headstoneBody);

  const headFaceGeo = new THREE.ShapeGeometry(headShape, 14);
  normalizeArchUVs(headFaceGeo, headW, headH);
  const headTex = makeHeadstoneTextures(project, shared.displayFont, shared.maxAniso);
  const headFaceMat = new THREE.MeshStandardMaterial({
    map: headTex.map,
    bumpMap: headTex.bumpMap,
    bumpScale: 0.044,
    roughness: 0.86,
    metalness: 0.06,
  });
  const headFaceMesh = tagMesh(new THREE.Mesh(headFaceGeo, headFaceMat));
  headFaceMesh.position.set(0, 0.22, -1.455);
  headFaceMesh.receiveShadow = false;
  tombGroup.add(headFaceMesh);

  // 4. Heavy Horizontal Ledger Casket Lid Group (slides & tilts open on 2nd click!).
  const lidGroup = new THREE.Group();
  const lidRestY = 0.58 + SLAB_H * 0.5;
  lidGroup.position.set(0, lidRestY, vaultCenterZ);

  const lidSlabMesh = tagMesh(
    new THREE.Mesh(new THREE.BoxGeometry(SLAB_W, SLAB_H, SLAB_D), graniteMat)
  );
  lidSlabMesh.castShadow = true;
  lidSlabMesh.receiveShadow = true;
  lidGroup.add(lidSlabMesh);

  const ledgerTex = makeLedgerSlabTextures(project, shared.displayFont, shared.maxAniso);
  const ledgerTopMat = new THREE.MeshStandardMaterial({
    map: ledgerTex.map,
    bumpMap: ledgerTex.bumpMap,
    bumpScale: 0.04,
    emissiveMap: ledgerTex.emissiveMap,
    emissive: new THREE.Color(0xffe19c),
    emissiveIntensity: 0,
    roughness: 0.84,
    metalness: 0.08,
  });
  const ledgerTopGeo = new THREE.PlaneGeometry(SLAB_W - 0.08, SLAB_D - 0.08);
  const ledgerTopMesh = tagMesh(new THREE.Mesh(ledgerTopGeo, ledgerTopMat));
  ledgerTopMesh.rotation.x = -Math.PI * 0.5;
  ledgerTopMesh.position.y = SLAB_H * 0.5 + 0.004;
  ledgerTopMesh.userData = { tombIndex: index, isLedgerSlab: true };
  lidSlabMesh.userData = { tombIndex: index, isLedgerSlab: true };
  lidGroup.add(ledgerTopMesh);

  tombGroup.add(lidGroup);

  // 5. Wrought-Iron Lantern Pole beside Right Shoulder of Tomb (OFF initially!).
  const lanternPoleGroup = new THREE.Group();
  lanternPoleGroup.position.set(1.42, 0, -0.78);

  const basePed = tagMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.24, 8), shared.ironMat)
  );
  basePed.position.y = 0.12;
  basePed.castShadow = true;
  lanternPoleGroup.add(basePed);

  const shaft = tagMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.052, 2.55, 8), shared.ironMat)
  );
  shaft.position.y = 1.48;
  shaft.castShadow = true;
  lanternPoleGroup.add(shaft);

  const collar = tagMesh(
    new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), shared.ironMat)
  );
  collar.position.y = 2.68;
  lanternPoleGroup.add(collar);

  // Curved gooseneck arm hanging inward toward tomb slab.
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.66, 0),
    new THREE.Vector3(-0.18, 2.94, 0.16),
    new THREE.Vector3(-0.46, 2.74, 0.34),
  ]);
  const armMesh = tagMesh(
    new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.028, 6, false), shared.ironMat)
  );
  armMesh.castShadow = true;
  lanternPoleGroup.add(armMesh);

  // Hanging hexagonal lantern head at end of arm (-0.46, 2.52, 0.34).
  const headX = -0.46;
  const headY = 2.48;
  const headZ = 0.34;

  const cap = tagMesh(new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 6), shared.ironMat));
  cap.position.set(headX, headY + 0.19, headZ);
  lanternPoleGroup.add(cap);

  const lanternRimB = tagMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.06, 6), shared.ironMat)
  );
  lanternRimB.position.set(headX, headY - 0.15, headZ);
  lanternPoleGroup.add(lanternRimB);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0x26282e,
    roughness: 0.38,
    metalness: 0.15,
    emissive: new THREE.Color(0xffb44c),
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.88,
  });
  const bulbMesh = tagMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.28, 6), bulbMat)
  );
  bulbMesh.position.set(headX, headY + 0.01, headZ);
  lanternPoleGroup.add(bulbMesh);

  // Subtle vertical iron cage bars around glass.
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2 + 0.3;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.32, 4), shared.ironMat);
    bar.position.set(headX + Math.cos(a) * 0.125, headY + 0.01, headZ + Math.sin(a) * 0.125);
    lanternPoleGroup.add(bar);
  }

  const haloMat = new THREE.SpriteMaterial({
    map: shared.glowSprite,
    color: 0xffc46b,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const haloSprite = new THREE.Sprite(haloMat);
  haloSprite.position.set(headX, headY + 0.02, headZ);
  haloSprite.scale.set(1.25, 1.25, 1);
  lanternPoleGroup.add(haloSprite);

  tombGroup.add(lanternPoleGroup);

  const lanternLocalPos = new THREE.Vector3(1.42 + headX, headY, -0.78 + headZ);

  return {
    project,
    index,
    tombGroup,
    lidGroup,
    lidRestY,
    vaultCenterZ,
    ledgerTopMesh,
    ledgerTopMat,
    headFaceMat,
    sealMat,
    bulbMat,
    haloMat,
    lanternLocalPos,
    headTex,
    ledgerTex,
    hitTargets: [plinth, wallL, wallR, wallFront, wallBack, headstoneBody, headFaceMesh, lidSlabMesh, ledgerTopMesh, shaft],
  };
}
