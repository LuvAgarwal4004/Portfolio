import * as THREE from "three";

export const DOSSIER_W = 1.56;
export const DOSSIER_H = 2.16;

export const EXPERIENCE_DOSSIERS = [
  {
    id: "production-web",
    numeral: "I",
    code: "CASE 01",
    spanLabel: "1.5 YEARS",
    coverTitle: "Full stack Web Development",
    coverSub: "1.5 years of experience; dozens of production websites",
    stamp: "1.5+ YRS LIVE",
    stampColor: "#6e2918",
    roleHeadline: "Full stack Web Development",
    roleSub: "1.5 years of experience; dozens of production websites",
    summary:
      "For the past 1.5 years, I have been designing, engineering, and deploying dozens of production-level websites end to end—handling frontend architecture, backend APIs, authentication, and live production performance.",
    bullets: [
      "Built and shipped dozens of live websites using React, Next.js, Node.js, and MongoDB.",
      "Integrated custom UI/UX systems, AI capabilities, and security/bug hardening.",
      "Managed domain deployments, Google Analytics tracking, and search verification.",
    ],
    tags: ["1.5+ YEARS", "NEXT.JS", "REACT", "NODE.JS", "MONGODB"],
    metrics: [
      ["TRACK RECORD", "1.5 Years Experience"],
      ["DEPLOYMENTS", "Dozens of Live Sites"],
      ["CORE STACK", "MERN & Next.js"],
    ],
    slotX: -2.82,
  },
  {
    id: "freelance",
    numeral: "II",
    code: "CASE 02",
    spanLabel: "FREELANCE",
    coverTitle: "Freelance Web Developer",
    coverSub: "Dealing with real life client",
    stamp: "CLIENT VERIFIED",
    stampColor: "#5e3315",
    roleHeadline: "Freelance Web Developer",
    roleSub: "Dealing with real life client",
    summary:
      "Created a freelancing account and worked hands-on with real-life clients—translating business requirements and custom design visions into deployed, reliable websites.",
    bullets: [
      "Created a dedicated freelancing account and partnered directly with real-life clients.",
      "Scoped project requirements, built custom responsive interfaces, and delivered live domains.",
      "Handled client feedback iterations, bug fixes, SEO verification, and post-launch care.",
    ],
    tags: ["FREELANCING", "REAL CLIENTS", "CUSTOM UI", "PRODUCTION"],
    metrics: [
      ["CHANNEL", "Freelance Account"],
      ["ENGAGEMENT", "Dealing with Real Clients"],
      ["DELIVERY", "Brief to Live Launch"],
    ],
    slotX: -0.94,
  },
  {
    id: "collegebuddies",
    numeral: "III",
    code: "CASE 03",
    spanLabel: "STARTUP",
    coverTitle: "CollegeBuddies",
    coverSub: "Junior Software Developer",
    stamp: "STARTUP LOG",
    stampColor: "#483326",
    roleHeadline: "CollegeBuddies",
    roleSub: "Junior Software Developer · Startup",
    summary:
      "Worked as a Junior Software Developer at the startup CollegeBuddies, contributing production features, frontend components, and full-stack integrations in a fast-moving product team.",
    bullets: [
      "Worked as a Junior Software Developer inside the startup CollegeBuddies.",
      "Built interactive UI workflows, integrated backend endpoints, and refined live modules.",
      "Adapted quickly to startup release cycles, debugging edge cases and shipping reliably.",
    ],
    tags: ["COLLEGEBUDDIES", "JUNIOR DEV", "STARTUP", "FULL-STACK"],
    metrics: [
      ["COMPANY", "CollegeBuddies"],
      ["ROLE", "Junior Software Developer"],
      ["ENVIRONMENT", "Fast-Paced Startup"],
    ],
    slotX: 0.94,
  },
  {
    id: "statutide",
    numeral: "IV",
    code: "CASE 04",
    spanLabel: "CURRENT",
    coverTitle: "Statutide",
    coverSub: "Software Engineering Intern",
    stamp: "ACTIVE // PRESENT",
    stampColor: "#8a1618",
    roleHeadline: "Statutide",
    roleSub: "Software Engineering Intern · Currently Working",
    summary:
      "Currently working as an Intern at Statutide—applying full-stack engineering skills across live company deliverables, structured repositories, and collaborative software development.",
    bullets: [
      "Currently working as an Intern at Statutide across real engineering tasks and codebases.",
      "Contributing clean modular code, debugging production flows, and supporting active releases.",
      "Growing system design and team workflow discipline alongside 2nd-year studies.",
    ],
    tags: ["STATUTIDE", "CURRENT INTERN", "PRODUCTION CODE", "ACTIVE"],
    metrics: [
      ["COMPANY", "Statutide"],
      ["STATUS", "Currently Working (Intern)"],
      ["FOCUS", "Production Engineering"],
    ],
    slotX: 2.82,
  },
];

export function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

export function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function roundRectPath(ctx, x, y, w, h, r) {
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

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function makeArchiveEnv(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0a09);

  const warmGlow = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 16, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb469).multiplyScalar(2.4) })
  );
  warmGlow.position.set(-4.5, 3.2, -1.8);
  envScene.add(warmGlow);

  const coldSliver = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0x7c97b8).multiplyScalar(1.35) })
  );
  coldSliver.position.set(5.5, 3.8, 3.2);
  coldSliver.lookAt(0, 0.5, 0);
  envScene.add(coldSliver);

  const rimGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 2.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9b2d24).multiplyScalar(1.1) })
  );
  rimGlow.position.set(0, 5.2, -5.0);
  rimGlow.lookAt(0, 0, 0);
  envScene.add(rimGlow);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(envScene, 0.045);
  pmrem.dispose();
  envScene.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry.dispose();
      obj.material.dispose();
    }
  });
  return rt;
}

export function makeAgedDeskTextures(maxAniso = 4) {
  const s = 1024;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = s;
  cCanvas.height = s;
  const ctx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = s;
  bCanvas.height = s;
  const bCtx = bCanvas.getContext("2d");

  const rCanvas = document.createElement("canvas");
  rCanvas.width = s;
  rCanvas.height = s;
  const rCtx = rCanvas.getContext("2d");

  const rand = seededRand(8402);

  ctx.fillStyle = "#1d140e";
  ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = "#7c7c7c";
  bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = "#b8b8b8";
  rCtx.fillRect(0, 0, s, s);

  const plankH = 128;
  for (let p = 0; p < 8; p++) {
    const y0 = p * plankH;
    const tone = 18 + rand() * 14;
    ctx.fillStyle = `rgb(${Math.round(tone * 1.48)}, ${Math.round(tone * 0.96)}, ${Math.round(tone * 0.65)})`;
    ctx.fillRect(0, y0, s, plankH);

    // Rich dark oak fiber grain.
    for (let g = 0; g < 62; g++) {
      const gy = y0 + rand() * plankH;
      const dark = rand() > 0.35;
      ctx.strokeStyle = dark
        ? `rgba(10, 6, 4, ${0.14 + rand() * 0.25})`
        : `rgba(74, 48, 28, ${0.08 + rand() * 0.14})`;
      ctx.lineWidth = 0.8 + rand() * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 32; x <= s; x += 32) {
        ctx.lineTo(x, gy + Math.sin(x * 0.015 + g) * 2.2 + (rand() - 0.5) * 1.5);
      }
      ctx.stroke();

      bCtx.strokeStyle = dark ? "rgba(54,54,54,0.34)" : "rgba(155,155,155,0.22)";
      bCtx.lineWidth = 1.2;
      bCtx.stroke();
    }

    // Plank seam.
    ctx.fillStyle = "rgba(5, 3, 2, 0.85)";
    ctx.fillRect(0, y0, s, 3);
    bCtx.fillStyle = "#222222";
    bCtx.fillRect(0, y0, s, 4);
  }

  // Aged table scratches & soot blotches.
  for (let i = 0; i < 60; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rad = 28 + rand() * 90;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, rad);
    grad.addColorStop(0, `rgba(6, 4, 3, ${0.08 + rand() * 0.15})`);
    grad.addColorStop(1, "rgba(6, 4, 3, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.2, 1.6);
    t.anisotropy = maxAniso;
  });
  return { map, bumpMap, roughnessMap };
}

export function makeDarkWallTextures(maxAniso = 4) {
  const s = 512;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = s;
  b.height = s;
  const bCtx = b.getContext("2d");

  const rand = seededRand(1972);
  ctx.fillStyle = "#0e0c0b";
  ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = "#626262";
  bCtx.fillRect(0, 0, s, s);

  const rows = 8;
  const cols = 4;
  const bh = s / rows;
  const bw = s / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const bx = col * bw + offset;
      const by = r * bh;
      const v = 13 + rand() * 14;
      ctx.fillStyle = `rgb(${Math.round(v * 1.15)}, ${Math.round(v)}, ${Math.round(v * 0.94)})`;
      ctx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
      bCtx.fillStyle = `rgb(${Math.round(135 + rand() * 45)}, ${Math.round(135 + rand() * 45)}, ${Math.round(135 + rand() * 45)})`;
      bCtx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
    }
  }

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = `rgba(0, 0, 0, ${0.15 + rand() * 0.3})`;
    ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 6, 2 + rand() * 5);
  }

  const map = new THREE.CanvasTexture(c);
  const bumpMap = new THREE.CanvasTexture(b);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4.5, 2.2);
    t.anisotropy = maxAniso;
  });
  return { map, bumpMap };
}

export function makeDossierCoverTextures(entry, displayFont, maxAniso = 4) {
  const w = 1024;
  const h = 1420;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = w;
  cCanvas.height = h;

  const bCanvas = document.createElement("canvas");
  bCanvas.width = w;
  bCanvas.height = h;

  const paint = (dispFont) => {
    const ctx = cCanvas.getContext("2d");
    const bCtx = bCanvas.getContext("2d");
    const rand = seededRand(510 + entry.numeral.length * 73);

    // Rich aged dark charcoal-oxblood archival leatherette/manila cover so brass & pale lettering pop crisply!
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, 60, w * 0.5, h * 0.5, h * 0.72);
    grad.addColorStop(0, "#31241c");
    grad.addColorStop(0.65, "#231914");
    grad.addColorStop(1, "#140e0b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    bCtx.fillStyle = "#7e7e7e";
    bCtx.fillRect(0, 0, w, h);

    // Fine stitched paper/buckram weave texture.
    for (let i = 0; i < 1800; i++) {
      const px = rand() * w;
      const py = rand() * h;
      ctx.fillStyle =
        rand() > 0.45
          ? `rgba(10, 6, 4, ${0.08 + rand() * 0.16})`
          : `rgba(165, 128, 92, ${0.04 + rand() * 0.08})`;
      ctx.fillRect(px, py, 2 + rand() * 5, 1.5 + rand() * 3);
    }

    // Embossed double brass-gold outer framing border.
    ctx.strokeStyle = "rgba(196, 162, 108, 0.72)";
    ctx.lineWidth = 4;
    roundRectPath(ctx, 48, 48, w - 96, h - 96, 18);
    ctx.stroke();

    ctx.strokeStyle = "rgba(196, 162, 108, 0.35)";
    ctx.lineWidth = 2;
    roundRectPath(ctx, 72, 72, w - 144, h - 144, 12);
    ctx.stroke();

    bCtx.strokeStyle = "#cfcfcf";
    bCtx.lineWidth = 5;
    roundRectPath(bCtx, 48, 48, w - 96, h - 96, 18);
    bCtx.stroke();

    // Left stitched spine binding bar.
    ctx.fillStyle = "#16100d";
    ctx.fillRect(0, 0, 58, h);
    ctx.strokeStyle = "rgba(176, 144, 96, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(58, 0);
    ctx.lineTo(58, h);
    ctx.stroke();

    // Top archival number plate.
    ctx.textAlign = "center";
    ctx.fillStyle = "#c9a874";
    ctx.font = `700 32px "Courier New", monospace`;
    ctx.fillText(`${entry.code} // MILESTONE ${entry.numeral}`, w * 0.52, 185);

    // Big bold antique-linen pasted title card mounted neatly in upper-middle cover (matte non-glare finish).
    const plateX = 124;
    const plateY = 265;
    const plateW = w - 204;
    const plateH = 525;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    const labelGrad = ctx.createLinearGradient(plateX, plateY, plateX, plateY + plateH);
    labelGrad.addColorStop(0, "#cbb48d");
    labelGrad.addColorStop(1, "#ae946a");
    ctx.fillStyle = labelGrad;
    roundRectPath(ctx, plateX, plateY, plateW, plateH, 10);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "#4d3620";
    ctx.lineWidth = 3.5;
    roundRectPath(ctx, plateX + 16, plateY + 16, plateW - 32, plateH - 32, 6);
    ctx.stroke();

    ctx.fillStyle = "#621614";
    ctx.font = `700 28px "Courier New", monospace`;
    ctx.fillText(entry.spanLabel, w * 0.5 + 22, plateY + 86);

    ctx.fillStyle = "#120c08";
    ctx.font = `700 46px ${dispFont}, Georgia, serif`;
    const titleLines = wrapLines(ctx, entry.coverTitle, plateW - 76);
    const startTY = titleLines.length > 1 ? plateY + 188 : plateY + 236;
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, w * 0.5 + 22, startTY + idx * 60);
    });

    ctx.fillStyle = "#332214";
    ctx.font = `700 25px "Courier New", monospace`;
    const subLines = wrapLines(ctx, entry.coverSub, plateW - 84);
    subLines.forEach((line, idx) => {
      ctx.fillText(line, w * 0.5 + 22, plateY + 346 + idx * 34);
    });

    bCtx.fillStyle = "#cacaca";
    roundRectPath(bCtx, plateX, plateY, plateW, plateH, 10);
    bCtx.fill();

    // Tilted crimson/ochre rubber stamp across lower half of cover.
    ctx.save();
    ctx.translate(w * 0.53, 1010);
    ctx.rotate(-0.08);
    ctx.strokeStyle = entry.id === "statutide" ? "#cf3a38" : "#c48448";
    ctx.lineWidth = 6;
    roundRectPath(ctx, -230, -52, 460, 104, 10);
    ctx.stroke();
    ctx.fillStyle = entry.id === "statutide" ? "rgba(145, 22, 24, 0.25)" : "rgba(160, 104, 48, 0.16)";
    roundRectPath(ctx, -230, -52, 460, 104, 10);
    ctx.fill();
    ctx.fillStyle = entry.id === "statutide" ? "#eb5652" : "#dfb176";
    ctx.font = `700 34px "Courier New", monospace`;
    ctx.fillText(entry.stamp, 0, 12);
    ctx.restore();

    // Bottom click cue engraved cleanly in pale gold.
    ctx.fillStyle = "rgba(218, 194, 150, 0.72)";
    ctx.font = `600 24px "Courier New", monospace`;
    ctx.fillText("CLICK FILE TO UNSEAL RECORD", w * 0.53, h - 125);
  };

  paint(displayFont);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  bumpMap.anisotropy = maxAniso;

  return {
    map,
    bumpMap,
    redraw(nextFont) {
      paint(nextFont);
      map.needsUpdate = true;
    },
  };
}

export function makeDossierInsideTextures(entry, displayFont, bodyFont, maxAniso = 4) {
  // Creates both inside-left folder card & inside-right full record parchment textures.
  const w = 1200;
  const h = 1660;

  const leftCanvas = document.createElement("canvas");
  leftCanvas.width = w;
  leftCanvas.height = h;

  const rightCanvas = document.createElement("canvas");
  rightCanvas.width = w;
  rightCanvas.height = h;

  const paintBoth = (dispFont, bFont) => {
    const rand = seededRand(881 + entry.numeral.length * 41);

    // ----- 1. INSIDE LEFT FLAP (dark manila backing + pinned metrics/seal index card) -----
    const lCtx = leftCanvas.getContext("2d");
    const lBg = lCtx.createLinearGradient(0, 0, w, h);
    lBg.addColorStop(0, "#241b15");
    lBg.addColorStop(1, "#17110d");
    lCtx.fillStyle = lBg;
    lCtx.fillRect(0, 0, w, h);

    lCtx.strokeStyle = "rgba(196, 162, 108, 0.25)";
    lCtx.lineWidth = 3;
    roundRectPath(lCtx, 42, 42, w - 84, h - 84, 14);
    lCtx.stroke();

    // Pinned Aged Cream Index Summary Sheet inside left cover!
    const cardX = 96;
    const cardY = 124;
    const cardW = w - 192;
    const cardH = h - 248;

    lCtx.save();
    lCtx.shadowColor = "rgba(0,0,0,0.65)";
    lCtx.shadowBlur = 24;
    lCtx.shadowOffsetY = 10;
    const cGrad = lCtx.createRadialGradient(w * 0.5, h * 0.45, 50, w * 0.5, h * 0.5, h * 0.6);
    cGrad.addColorStop(0, "#c4ad86");
    cGrad.addColorStop(0.75, "#af966d");
    cGrad.addColorStop(1, "#8c724b");
    lCtx.fillStyle = cGrad;
    roundRectPath(lCtx, cardX, cardY, cardW, cardH, 8);
    lCtx.fill();
    lCtx.restore();

    // Aged specks & burned vignette edges on left index card.
    for (let i = 0; i < 900; i++) {
      const px = cardX + rand() * cardW;
      const py = cardY + rand() * cardH;
      lCtx.fillStyle = `rgba(98, 56, 24, ${0.025 + rand() * 0.06})`;
      lCtx.fillRect(px, py, 2 + rand() * 4, 1.5 + rand() * 3);
    }

    lCtx.strokeStyle = "rgba(64, 40, 18, 0.55)";
    lCtx.lineWidth = 2.5;
    roundRectPath(lCtx, cardX + 26, cardY + 26, cardW - 52, cardH - 52, 4);
    lCtx.stroke();

    lCtx.textAlign = "left";
    lCtx.fillStyle = "#5f1312";
    lCtx.font = `700 28px "Courier New", monospace`;
    lCtx.fillText(`ARCHIVE RECORD · ${entry.code}`, cardX + 64, cardY + 112);

    lCtx.fillStyle = "#100a06";
    lCtx.font = `700 52px ${dispFont}, Georgia, serif`;
    lCtx.fillText("SUMMARY LEDGER", cardX + 64, cardY + 188);

    lCtx.strokeStyle = "rgba(56, 34, 16, 0.5)";
    lCtx.lineWidth = 2;
    lCtx.beginPath();
    lCtx.moveTo(cardX + 64, cardY + 216);
    lCtx.lineTo(cardX + cardW - 64, cardY + 216);
    lCtx.stroke();

    // 3 structured key-value metrics on left card!
    entry.metrics.forEach(([kLabel, kVal], idx) => {
      const by = cardY + 302 + idx * 185;
      lCtx.fillStyle = "rgba(60, 38, 18, 0.1)";
      roundRectPath(lCtx, cardX + 60, by - 46, cardW - 120, 146, 8);
      lCtx.fill();
      lCtx.strokeStyle = "rgba(64, 40, 18, 0.42)";
      lCtx.lineWidth = 2;
      lCtx.stroke();

      lCtx.fillStyle = "#5f1912";
      lCtx.font = `700 24px "Courier New", monospace`;
      lCtx.fillText(kLabel, cardX + 88, by + 4);

      lCtx.fillStyle = "#100a06";
      lCtx.font = `700 35px ${dispFont}, Georgia, serif`;
      lCtx.fillText(kVal, cardX + 88, by + 64);
    });

    // Stacks / Verified Tags block on lower left sheet.
    lCtx.fillStyle = "#3e2a16";
    lCtx.font = `700 24px "Courier New", monospace`;
    lCtx.fillText("TECHNOLOGIES & DOMAIN TAGS", cardX + 64, cardY + 906);

    let tx = cardX + 64;
    let ty = cardY + 962;
    const maxTagX = cardX + cardW - 64;
    for (const tag of entry.tags) {
      lCtx.font = `700 25px "Courier New", monospace`;
      const tw = lCtx.measureText(tag).width + 44;
      if (tx + tw > maxTagX) {
        tx = cardX + 64;
        ty += 66;
      }
      lCtx.fillStyle = "rgba(32, 20, 12, 0.94)";
      roundRectPath(lCtx, tx, ty - 34, tw, 48, 6);
      lCtx.fill();
      lCtx.strokeStyle = "rgba(182, 146, 94, 0.7)";
      lCtx.lineWidth = 2;
      lCtx.stroke();

      lCtx.fillStyle = "#ebd9b4";
      lCtx.fillText(tag, tx + 22, ty);
      tx += tw + 16;
    }

    // Crimson Wax Seal Stamp bottom-right of left ledger card.
    const sealX = cardX + cardW - 154;
    const sealY = cardY + cardH - 150;
    const sealGrad = lCtx.createRadialGradient(sealX - 10, sealY - 12, 8, sealX, sealY, 68);
    sealGrad.addColorStop(0, entry.id === "statutide" ? "#ad2224" : "#8b4b28");
    sealGrad.addColorStop(1, entry.id === "statutide" ? "#4f0b0d" : "#44200f");
    lCtx.fillStyle = sealGrad;
    lCtx.beginPath();
    lCtx.arc(sealX, sealY, 66, 0, Math.PI * 2);
    lCtx.fill();
    lCtx.strokeStyle = "rgba(255, 224, 185, 0.4)";
    lCtx.lineWidth = 3;
    lCtx.beginPath();
    lCtx.arc(sealX, sealY, 52, 0, Math.PI * 2);
    lCtx.stroke();

    lCtx.fillStyle = "#f4dfc4";
    lCtx.font = `700 22px "Courier New", monospace`;
    lCtx.textAlign = "center";
    lCtx.fillText(entry.numeral, sealX, sealY + 7);

    // ----- 2. INSIDE RIGHT SHEET (Warm Matte Aged Parchment — Anti-Glare & Ultra-Readable!) -----
    const rCtx = rightCanvas.getContext("2d");
    const rBg = rCtx.createRadialGradient(w * 0.52, h * 0.42, 60, w * 0.5, h * 0.5, h * 0.72);
    rBg.addColorStop(0, "#c5af88");
    rBg.addColorStop(0.68, "#b29970");
    rBg.addColorStop(1, "#8b7049");
    rCtx.fillStyle = rBg;
    rCtx.fillRect(0, 0, w, h);

    // Ruled ledger lines faintly visible behind copy.
    rCtx.strokeStyle = "rgba(62, 42, 22, 0.16)";
    rCtx.lineWidth = 1.6;
    for (let y = 315; y < h - 90; y += 54) {
      rCtx.beginPath();
      rCtx.moveTo(76, y);
      rCtx.lineTo(w - 76, y);
      rCtx.stroke();
    }

    // Rust & ink stain patina kept super light inside text reading area.
    for (let i = 0; i < 1100; i++) {
      const px = rand() * w;
      const py = rand() * h;
      const inRead = px > 90 && px < w - 90 && py > 180 && py < h - 120;
      rCtx.fillStyle = `rgba(88, 46, 18, ${inRead ? 0.02 : 0.065 + rand() * 0.1})`;
      rCtx.fillRect(px, py, 2 + rand() * 5, 1.5 + rand() * 3.5);
    }

    // Outer frame border.
    rCtx.strokeStyle = "rgba(58, 36, 16, 0.58)";
    rCtx.lineWidth = 3;
    roundRectPath(rCtx, 48, 48, w - 96, h - 96, 8);
    rCtx.stroke();

    // Header badge.
    rCtx.textAlign = "left";
    rCtx.fillStyle = "#621311";
    rCtx.font = `700 28px "Courier New", monospace`;
    rCtx.fillText(`FIELD CHRONICLE · ${entry.code} // ${entry.spanLabel}`, 92, 128);

    // Main Company / Milestone Headline.
    rCtx.fillStyle = "#100a06";
    rCtx.font = `700 54px ${dispFont}, Georgia, serif`;
    const rTitleLines = wrapLines(rCtx, entry.roleHeadline, w - 184);
    let cursorY = 204;
    rTitleLines.forEach((line) => {
      rCtx.fillText(line, 92, cursorY);
      cursorY += 64;
    });

    // Subtitle.
    rCtx.fillStyle = "#3f1c0d";
    rCtx.font = `italic 700 32px ${bFont}, Georgia, serif`;
    const rSubLines = wrapLines(rCtx, entry.roleSub, w - 184);
    rSubLines.forEach((line) => {
      rCtx.fillText(line, 92, cursorY + 4);
      cursorY += 40;
    });
    cursorY += 16;

    // Divider line.
    rCtx.strokeStyle = "#3d2612";
    rCtx.lineWidth = 3;
    rCtx.beginPath();
    rCtx.moveTo(92, cursorY);
    rCtx.lineTo(w - 92, cursorY);
    rCtx.stroke();
    cursorY += 68;

    // Narrative Overview Paragraph.
    rCtx.fillStyle = "#120c07";
    rCtx.font = `700 35px ${bFont}, Georgia, serif`;
    const sumLines = wrapLines(rCtx, entry.summary, w - 188);
    sumLines.forEach((line) => {
      rCtx.fillText(line, 92, cursorY);
      cursorY += 50;
    });

    cursorY += 42;

    // Sub-section title.
    rCtx.fillStyle = "#5f1412";
    rCtx.font = `700 26px "Courier New", monospace`;
    rCtx.fillText("KEY FIELD NOTES & DELIVERABLES", 92, cursorY);
    cursorY += 54;

    // Bulleted notes cleanly wrapped with generous line-height & crisp contrast!
    entry.bullets.forEach((bullet) => {
      rCtx.fillStyle = "#621412";
      rCtx.beginPath();
      rCtx.arc(106, cursorY - 12, 7, 0, Math.PI * 2);
      rCtx.fill();

      rCtx.fillStyle = "#110b07";
      rCtx.font = `700 32px ${bFont}, Georgia, serif`;
      const bLines = wrapLines(rCtx, bullet, w - 230);
      bLines.forEach((line) => {
        rCtx.fillText(line, 134, cursorY);
        cursorY += 44;
      });
      cursorY += 24;
    });

    // Bottom handwritten signoff.
    rCtx.fillStyle = "rgba(32, 18, 9, 0.9)";
    rCtx.font = `italic 700 30px ${bFont}, Georgia, serif`;
    rCtx.fillText("Verified Record — Luv Agarwal", 92, h - 98);
  };

  paintBoth(displayFont, bodyFont);

  const leftMap = new THREE.CanvasTexture(leftCanvas);
  const rightMap = new THREE.CanvasTexture(rightCanvas);
  leftMap.colorSpace = THREE.SRGBColorSpace;
  rightMap.colorSpace = THREE.SRGBColorSpace;
  leftMap.anisotropy = maxAniso;
  rightMap.anisotropy = maxAniso;

  return {
    leftMap,
    rightMap,
    redraw(nextDisp, nextBody) {
      paintBoth(nextDisp, nextBody);
      leftMap.needsUpdate = true;
      rightMap.needsUpdate = true;
    },
  };
}

function makeGearGeometry(teeth, outerRadius, innerRadius, depth = 0.036) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;

    const p0x = Math.cos(a0) * innerRadius;
    const p0y = Math.sin(a0) * innerRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * innerRadius, Math.sin(a1) * innerRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * innerRadius, Math.sin(a4) * innerRadius);
  }
  shape.closePath();

  // Center axle bore hole.
  const bore = new THREE.Path();
  bore.absarc(0, 0, innerRadius * 0.24, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // Decorative skeleton spokes cutouts inside larger wheels.
  if (innerRadius > 0.16) {
    const numSpokes = 4;
    for (let s = 0; s < numSpokes; s++) {
      const ang = (s / numSpokes) * Math.PI * 2;
      const hole = new THREE.Path();
      const holeDist = innerRadius * 0.57;
      hole.absarc(
        Math.cos(ang) * holeDist,
        Math.sin(ang) * holeDist,
        innerRadius * 0.2,
        0,
        Math.PI * 2,
        true
      );
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function makeChronometerFaceTexture(displayFont, maxAniso = 4) {
  const s = 640;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const cx = s * 0.5;
  const cy = s * 0.5;
  let curFont = displayFont;
  let loadedLogo = null;
  let disposed = false;

  const paint = (fontFam, logoImg = loadedLogo) => {
    const ctx = c.getContext("2d");
    const dialGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, s * 0.5);
    dialGrad.addColorStop(0, "#f0e3c6");
    dialGrad.addColorStop(0.7, "#d9c298");
    dialGrad.addColorStop(1, "#9d7f54");
    ctx.fillStyle = dialGrad;
    ctx.fillRect(0, 0, s, s);

    // Chapter rings & minute tick marks.
    ctx.strokeStyle = "#2b1c12";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.34, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI * 0.5;
      const major = i % 5 === 0;
      const r0 = major ? s * 0.4 : s * 0.42;
      const r1 = s * 0.44;
      ctx.lineWidth = major ? 3.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }

    const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    ctx.fillStyle = "#18100a";
    ctx.font = `700 32px ${fontFam}, Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    numerals.forEach((n, idx) => {
      const a = (idx / 12) * Math.PI * 2 - Math.PI * 0.5;
      ctx.fillText(n, cx + Math.cos(a) * s * 0.37, cy + Math.sin(a) * s * 0.37);
    });

    if (logoImg && logoImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.drawImage(logoImg, cx - 54, cy - 116, 108, 108);
      ctx.restore();
    }

    ctx.fillStyle = "#5a1b18";
    ctx.font = `700 20px "Courier New", monospace`;
    ctx.fillText("1.5+ YRS LIVE", cx, cy + 72);
    ctx.fillStyle = "#2b1c12";
    ctx.font = `700 17px "Courier New", monospace`;
    ctx.fillText("STATUTIDE // ACTIVE", cx, cy + 104);
  };

  paint(displayFont, null);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;

  const img = new window.Image();
  img.onload = () => {
    if (disposed) return;
    loadedLogo = img;
    paint(curFont, loadedLogo);
    tex.needsUpdate = true;
  };
  img.src = "/logo.png";

  return {
    map: tex,
    redraw(nextFont) {
      curFont = nextFont;
      paint(nextFont, loadedLogo);
      tex.needsUpdate = true;
    },
    dispose() {
      disposed = true;
      tex.dispose();
    },
  };
}

export function buildChronometerClockwork(displayFont, maxAniso = 4) {
  const group = new THREE.Group();

  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x22150e,
    roughness: 0.72,
    metalness: 0.08,
  });
  const agedBrassMat = new THREE.MeshStandardMaterial({
    color: 0xa6834e,
    roughness: 0.36,
    metalness: 0.84,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x1d1c1d,
    roughness: 0.52,
    metalness: 0.8,
  });

  // Tiered walnut mantle plinth resting on y = 0.
  const plinthBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.72), walnutMat);
  plinthBase.position.y = 0.07;
  plinthBase.castShadow = true;
  plinthBase.receiveShadow = true;
  group.add(plinthBase);

  const plinthStep = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.58), walnutMat);
  plinthStep.position.y = 0.19;
  plinthStep.castShadow = true;
  group.add(plinthStep);

  // Twin side walnut columns framing the open skeleton pendulum cavity!
  const colGeo = new THREE.BoxGeometry(0.18, 1.56, 0.38);
  const colL = new THREE.Mesh(colGeo, walnutMat);
  colL.position.set(-0.62, 1.0, 0);
  colL.castShadow = true;
  const colR = new THREE.Mesh(colGeo, walnutMat);
  colR.position.set(0.62, 1.0, 0);
  colR.castShadow = true;
  group.add(colL, colR);

  // Back obsidian panel behind gears & pendulum.
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.6, 0.08), darkIronMat);
  backPanel.position.set(0, 1.02, -0.14);
  group.add(backPanel);

  // Upper Arch Housing around Dial.
  const crownArch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 0.42, 32, 1, false, 0, Math.PI),
    walnutMat
  );
  crownArch.rotation.z = Math.PI * 0.5;
  crownArch.rotation.y = Math.PI * 0.5;
  crownArch.position.set(0, 1.72, 0);
  crownArch.castShadow = true;
  group.add(crownArch);

  // Brass bezel + Aged Chronometer Clock Face at y = 1.78, z = 0.22.
  const dialFaceTex = makeChronometerFaceTexture(displayFont, maxAniso);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.036, 12, 36), agedBrassMat);
  bezel.position.set(0, 1.78, 0.21);
  group.add(bezel);

  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.48, 36),
    new THREE.MeshStandardMaterial({
      map: dialFaceTex.map,
      roughness: 0.44,
      metalness: 0.08,
    })
  );
  face.position.set(0, 1.78, 0.215);
  group.add(face);

  // Clock hands pivoted smoothly from center.
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.22, 0.012), darkIronMat);
  hourHand.geometry.translate(0, 0.09, 0);
  hourHand.position.set(0, 1.78, 0.225);

  const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.34, 0.012), darkIronMat);
  minuteHand.geometry.translate(0, 0.14, 0);
  minuteHand.position.set(0, 1.78, 0.232);

  const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 16), agedBrassMat);
  centerCap.rotation.x = Math.PI * 0.5;
  centerCap.position.set(0, 1.78, 0.236);
  group.add(hourHand, minuteHand, centerCap);

  // 3 Interlocking Meshed Brass Clockwork Gears inside open lower chamber!
  const gear1 = new THREE.Mesh(makeGearGeometry(16, 0.24, 0.195), agedBrassMat);
  gear1.position.set(-0.2, 1.02, 0.02);

  const gear2 = new THREE.Mesh(makeGearGeometry(12, 0.185, 0.145), agedBrassMat);
  gear2.position.set(0.18, 0.92, 0.02);
  gear2.rotation.z = Math.PI / 12;

  const gear3 = new THREE.Mesh(makeGearGeometry(20, 0.28, 0.235), agedBrassMat);
  gear3.position.set(-0.04, 0.62, -0.032);

  group.add(gear1, gear2, gear3);

  // Swinging Brass Pendulum pivoted cleanly above cavity (bob stops well clear above plinthStep!).
  const pendulumPivot = new THREE.Group();
  pendulumPivot.position.set(0, 1.24, 0.11);

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 10), agedBrassMat);
  rod.position.y = -0.36;
  const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.048, 24), agedBrassMat);
  bob.rotation.x = Math.PI * 0.5;
  bob.position.y = -0.74;
  pendulumPivot.add(rod, bob);
  group.add(pendulumPivot);

  return {
    group,
    gear1,
    gear2,
    gear3,
    hourHand,
    minuteHand,
    pendulumPivot,
    dialFaceTex,
  };
}

export function buildHurricaneLantern() {
  const lanternGroup = new THREE.Group();

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c1d,
    roughness: 0.48,
    metalness: 0.82,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe4be,
    transparent: true,
    opacity: 0.34,
    roughness: 0.14,
    metalness: 0.02,
    transmission: 0.45,
    depthWrite: false,
  });

  // Heavy fuel reservoir base.
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.39, 0.24, 24), bronzeMat);
  base.position.y = 0.12;
  base.castShadow = true;
  lanternGroup.add(base);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.31, 0.12, 24), bronzeMat);
  collar.position.y = 0.29;
  collar.castShadow = true;
  lanternGroup.add(collar);

  // Bulged hurricane glass globe.
  const globePoints = [
    new THREE.Vector2(0.18, 0.35),
    new THREE.Vector2(0.26, 0.56),
    new THREE.Vector2(0.25, 0.78),
    new THREE.Vector2(0.16, 0.96),
  ];
  const globe = new THREE.Mesh(new THREE.LatheGeometry(globePoints, 24), glassMat);
  lanternGroup.add(globe);

  // Wire cage guards (4 arched ribs).
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const pts = [
      new THREE.Vector3(Math.cos(ang) * 0.29, 0.28, Math.sin(ang) * 0.29),
      new THREE.Vector3(Math.cos(ang) * 0.32, 0.65, Math.sin(ang) * 0.32),
      new THREE.Vector3(Math.cos(ang) * 0.21, 1.0, Math.sin(ang) * 0.21),
    ];
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.011, 6, false),
      bronzeMat
    );
    wire.castShadow = true;
    lanternGroup.add(wire);
  }

  // Vent chimney hood & bail handle.
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.22, 24), bronzeMat);
  hood.position.y = 1.09;
  hood.castShadow = true;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.14, 18), bronzeMat);
  cap.position.y = 1.24;
  cap.castShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 8, 20), bronzeMat);
  ring.position.y = 1.36;
  lanternGroup.add(hood, cap, ring);

  // Inner animated flame mesh & amber aura sphere.
  const flameMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.17, 14),
    new THREE.MeshBasicMaterial({ color: 0xffd482 })
  );
  flameMesh.position.y = 0.56;
  const auraMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 14),
    new THREE.MeshBasicMaterial({
      color: 0xff8c2b,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  auraMesh.position.y = 0.56;
  lanternGroup.add(flameMesh, auraMesh);

  return { lanternGroup, flameMesh, auraMesh };
}

export function buildTimelineRail(dossiers) {
  const railGroup = new THREE.Group();

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b1c,
    roughness: 0.62,
    metalness: 0.78,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xab8852,
    roughness: 0.36,
    metalness: 0.85,
  });

  // Main oak-mounted wrought iron timeline bar running cleanly in front of all 4 flat-slanted slots.
  const bar = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.036, 0.12), ironMat);
  bar.position.set(0, 0.018, 1.48);
  bar.castShadow = true;
  bar.receiveShadow = true;
  railGroup.add(bar);

  const brassTrack = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 6.6, 12), brassMat);
  brassTrack.rotation.z = Math.PI * 0.5;
  brassTrack.position.set(0, 0.044, 1.48);
  railGroup.add(brassTrack);

  // Brass milestone pins & angled cast-iron blotter cradles supporting each resting dossier cleanly.
  const pinMats = [];
  dossiers.forEach((entry) => {
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xba9458,
      emissive: 0x241206,
      emissiveIntensity: 0.4,
      roughness: 0.34,
      metalness: 0.86,
    });
    pinMats.push(pinMat);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.06, 18), pinMat);
    pin.position.set(entry.slotX, 0.042, 1.48);
    pin.castShadow = true;
    railGroup.add(pin);

    // Subtle dark cast-iron book blotter cradle beneath resting flat-tilted dossier.
    const cradleBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.026, 2.04), ironMat);
    cradleBase.position.set(entry.slotX, 0.013, 0.12);
    cradleBase.receiveShadow = true;
    railGroup.add(cradleBase);

    const cradleLip = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.068, 0.05), brassMat);
    cradleLip.position.set(entry.slotX, 0.05, 1.24);
    cradleLip.castShadow = true;
    railGroup.add(cradleLip);
  });

  // Sliding Brass Timeline Indicator Needle that physically tracks inspected dossiers!
  const carriageGroup = new THREE.Group();
  carriageGroup.position.set(dossiers[dossiers.length - 1].slotX, 0.055, 1.48);

  const sliderBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.2), brassMat);
  sliderBody.castShadow = true;
  const pointer = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.16, 4),
    new THREE.MeshStandardMaterial({
      color: 0xd9a768,
      emissive: 0x7c2018,
      emissiveIntensity: 0.65,
      metalness: 0.72,
      roughness: 0.3,
    })
  );
  pointer.rotation.x = -Math.PI * 0.5;
  pointer.position.set(0, 0.015, -0.14);
  carriageGroup.add(sliderBody, pointer);
  railGroup.add(carriageGroup);

  return { railGroup, carriageGroup, pinMats };
}

export function buildCaseDossier(entry, index, displayFont, bodyFont, maxAniso = 4) {
  const rootGroup = new THREE.Group();
  const coverTex = makeDossierCoverTextures(entry, displayFont, maxAniso);
  const insideTex = makeDossierInsideTextures(entry, displayFont, bodyFont, maxAniso);

  const spineMat = new THREE.MeshStandardMaterial({
    color: 0x1a120e,
    roughness: 0.78,
    metalness: 0.18,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xaa864e,
    roughness: 0.35,
    metalness: 0.85,
  });

  // 1. Fixed Inner Backboard & Right Parchment Record Sheet.
  const backBoard = new THREE.Mesh(
    new THREE.BoxGeometry(DOSSIER_W, DOSSIER_H, 0.022),
    spineMat
  );
  backBoard.position.z = -0.011;
  backBoard.castShadow = true;
  backBoard.receiveShadow = true;
  backBoard.userData = { dossierIndex: index };
  rootGroup.add(backBoard);

  const rightSheetMat = new THREE.MeshStandardMaterial({
    map: insideTex.rightMap,
    roughness: 0.98,
    metalness: 0.0,
    envMapIntensity: 0.08,
    emissiveMap: insideTex.rightMap,
    emissive: new THREE.Color(0xc5af88),
    emissiveIntensity: 0.03,
  });
  const rightSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(DOSSIER_W - 0.05, DOSSIER_H - 0.07),
    rightSheetMat
  );
  rightSheet.position.z = 0.002;
  rightSheet.receiveShadow = true;
  rightSheet.userData = { dossierIndex: index };
  rootGroup.add(rightSheet);

  // Brass top clasp clip binding the parchment page cleanly!
  const clipBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.018), brassMat);
  clipBar.position.set(0.02, DOSSIER_H * 0.5 - 0.07, 0.012);
  clipBar.castShadow = true;
  rootGroup.add(clipBar);

  // 2. Articulated Front Cover Hinged Along the Left Spine (x = -DOSSIER_W / 2)!
  const coverPivot = new THREE.Group();
  coverPivot.position.set(-DOSSIER_W * 0.5, 0, 0.022);

  const coverBoard = new THREE.Mesh(
    new THREE.BoxGeometry(DOSSIER_W, DOSSIER_H, 0.016),
    spineMat
  );
  coverBoard.position.set(DOSSIER_W * 0.5, 0, 0);
  coverBoard.castShadow = true;
  coverBoard.receiveShadow = true;
  coverBoard.userData = { dossierIndex: index };

  const frontFaceMat = new THREE.MeshStandardMaterial({
    map: coverTex.map,
    bumpMap: coverTex.bumpMap,
    bumpScale: 0.012,
    roughness: 0.92,
    metalness: 0.04,
    envMapIntensity: 0.14,
    emissiveMap: coverTex.map,
    emissive: new THREE.Color(0xcab289),
    emissiveIntensity: 0.03,
  });
  const coverFront = new THREE.Mesh(
    new THREE.PlaneGeometry(DOSSIER_W, DOSSIER_H),
    frontFaceMat
  );
  coverFront.position.set(DOSSIER_W * 0.5, 0, 0.01);
  coverFront.userData = { dossierIndex: index };

  // Inside Left Panel (rotated Math.PI so it faces viewer cleanly when folder swings open!).
  const innerLeftMat = new THREE.MeshStandardMaterial({
    map: insideTex.leftMap,
    roughness: 0.98,
    metalness: 0.0,
    envMapIntensity: 0.08,
    emissiveMap: insideTex.leftMap,
    emissive: new THREE.Color(0xc5af88),
    emissiveIntensity: 0.03,
  });
  const coverInnerLeft = new THREE.Mesh(
    new THREE.PlaneGeometry(DOSSIER_W, DOSSIER_H),
    innerLeftMat
  );
  coverInnerLeft.rotation.y = Math.PI;
  coverInnerLeft.position.set(DOSSIER_W * 0.5, 0, -0.01);
  coverInnerLeft.userData = { dossierIndex: index };

  // Stepped brass index tab sticking from upper-right edge of cover.
  const tabMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.014), brassMat);
  tabMesh.position.set(DOSSIER_W + 0.04, 0.72 - index * 0.36, 0);
  tabMesh.castShadow = true;
  tabMesh.userData = { dossierIndex: index };

  // Metallic hinge barrel detailing along spine.
  for (const hy of [-0.68, 0.68]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 12), brassMat);
    hinge.position.set(0, hy, 0);
    coverPivot.add(hinge);
  }

  coverPivot.add(coverBoard, coverFront, coverInnerLeft, tabMesh);
  rootGroup.add(coverPivot);

  return {
    index,
    entry,
    rootGroup,
    coverPivot,
    rightSheetMat,
    innerLeftMat,
    frontFaceMat,
    coverTex,
    insideTex,
    liftVal: 0,
    liftVel: 0,
    openVal: 0,
    openVel: 0,
    hoverVal: 0,
    hoverVel: 0,
  };
}
