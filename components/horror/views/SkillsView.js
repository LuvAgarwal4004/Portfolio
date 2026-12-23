"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import * as THREE from "three";
import { PortfolioModeSwitch, usePortfolioMode } from "@/components/portfolio/PortfolioModeContext";
import { createSafeWebGLRenderer, disposeSafeRenderer } from "@/components/horror/safeWebGL";

const CARD_W = 2.18;
const CARD_H = 3.52;
const CARD_R = 0.12;
const CARD_THICK = 0.022;

const TEX_W = 1090;
const TEX_H = 1760;

const NAV_LINKS = [
  { href: "/about", code: "001", label: "ABOUT" },
  { href: "/projects", code: "002", label: "PROJECTS" },
  { href: "/skills", code: "003", label: "SKILLS", active: true },
  { href: "/experience", code: "004", label: "EXPERIENCE" },
  { href: "/contact", code: "005", label: "CONTACT" },
];

const SKILLS_CARDS = [
  {
    id: "fullstack",
    numeral: "I",
    code: "01 / 03",
    arcana: "ARCANA I · THE SOVEREIGN LOOM",
    titleLines: ["FULLSTACK WEB", "DEVELOPER"],
    tools: [
      "REACT JS",
      "NODE JS",
      "MONGODB",
      "NEXT JS",
      "MERN STACK",
      "AI INTEGRATION",
      "GOOGLE ANALYTICS",
    ],
    body: "For a year now, I have been building and deploying production-level, fully secure, and custom-crafted websites. My experience spans designing complete interfaces, bringing customers' web designs to life, integrating AI features, patching bugs and security leaks common in vibe-coded apps, dealing with real-life clients, managing Google Analytics, and verifying sites with Google.",
    sigil: "web",
  },
  {
    id: "mobile",
    numeral: "II",
    code: "02 / 03",
    arcana: "ARCANA II · THE TWIN MIRROR",
    titleLines: ["CROSS-PLATFORM", "APP DEVELOPER"],
    tools: ["REACT NATIVE", "EXPO", "EXPO GO", "CLERK", "NODE JS"],
    body: "Having spent enough time mastering web development, transitioning from React to React Native came effortlessly—followed smoothly by learning Expo Go and Clerk. I built several apps, including an AI assistant that tracks my emails and Google Calendar and prioritizes emails around my pattern-recognition behavior. Many more apps lie ahead, because the stream of ideas never runs dry.",
    sigil: "mobile",
  },
  {
    id: "cybersecurity",
    numeral: "III",
    code: "03 / 03",
    arcana: "ARCANA III · THE SHADOW CIPHER",
    titleLines: ["CYBERSECURITY"],
    tools: ["OSINT", "NETWORKING", "EXIF METADATA", "GOOGLE DORKING"],
    body: "I have been growing a fierce fascination for this vast discipline. Even though the scale of it still leaves me overwhelmed, lost, and confused at times, my passion only flows deeper into this endless tunnel of knowledge. I have been studying cybersecurity independently for months—and while learning it free across the web is tough, I have grasped solid foundations and will not stop until my struggles pay off.",
    sigil: "cyber",
  },
];

function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function seededRand(seed) {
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

function makeChromeGrad(ctx, x0, y0, x1, y1, warm = false) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  if (warm) {
    g.addColorStop(0, "#756b58");
    g.addColorStop(0.28, "#b9ad94");
    g.addColorStop(0.54, "#857a64");
    g.addColorStop(0.78, "#cbc0a7");
    g.addColorStop(1, "#625949");
  } else {
    g.addColorStop(0, "#686d76");
    g.addColorStop(0.26, "#b2b8c2");
    g.addColorStop(0.5, "#7b8089");
    g.addColorStop(0.76, "#c2c7d0");
    g.addColorStop(1, "#5c6068");
  }
  return g;
}

function makeWoodTableTextures(maxAniso = 4) {
  const size = 1024;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext("2d");

  const rCanvas = document.createElement("canvas");
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext("2d");

  const rand = seededRand(4409);

  // Rich weathered dark oak / walnut base.
  const baseGrad = ctx.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, "#2f1e13");
  baseGrad.addColorStop(0.5, "#3b2618");
  baseGrad.addColorStop(1, "#24160d");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = "#a8a8a8";
  rCtx.fillRect(0, 0, size, size);

  // Horizontal planks with alternating tones and deep chamfered joints.
  const plankCount = 5;
  const plankH = size / plankCount;
  const plankTints = [
    "rgba(72, 46, 28, 0.28)",
    "rgba(32, 18, 10, 0.30)",
    "rgba(88, 56, 34, 0.22)",
    "rgba(42, 26, 16, 0.25)",
    "rgba(66, 42, 24, 0.26)",
  ];

  for (let p = 0; p < plankCount; p++) {
    const py = p * plankH;
    ctx.fillStyle = plankTints[p % plankTints.length];
    ctx.fillRect(0, py, size, plankH);

    // Subtle sheen differences per board.
    rCtx.fillStyle = p % 2 === 0 ? "#9e9e9e" : "#b4b4b4";
    rCtx.fillRect(0, py, size, plankH);

    // Fine wood grain fibers running along plank length.
    for (let i = 0; i < 420; i++) {
      const gy = py + 6 + rand() * (plankH - 12);
      const thickness = 0.7 + rand() * 2.1;
      const dark = rand() > 0.45;
      ctx.strokeStyle = dark
        ? `rgba(18, 10, 6, ${0.14 + rand() * 0.24})`
        : `rgba(128, 86, 52, ${0.08 + rand() * 0.14})`;
      ctx.lineWidth = thickness;
      ctx.beginPath();
      let curX = 0;
      ctx.moveTo(0, gy);
      const waveAmp = 2.5 + rand() * 6;
      const waveFreq = 0.005 + rand() * 0.012;
      const wavePhase = rand() * 12;
      while (curX <= size) {
        curX += 32;
        ctx.lineTo(curX, gy + Math.sin(curX * waveFreq + wavePhase) * waveAmp);
      }
      ctx.stroke();

      bCtx.strokeStyle = dark
        ? `rgba(92, 92, 92, ${0.22 + rand() * 0.2})`
        : `rgba(155, 155, 155, 0.16)`;
      bCtx.lineWidth = thickness * 0.9;
      bCtx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 32; x <= size; x += 32) {
        bCtx.lineTo(x, gy + Math.sin(x * waveFreq + wavePhase) * waveAmp);
      }
      bCtx.stroke();
    }

    // Organic dark wood knots.
    if (rand() > 0.25) {
      const kx = 120 + rand() * (size - 240);
      const ky = py + plankH * (0.28 + rand() * 0.44);
      const krx = 24 + rand() * 28;
      const kry = 10 + rand() * 12;
      const kg = ctx.createRadialGradient(kx, ky, 2, kx, ky, krx);
      kg.addColorStop(0, "rgba(18, 9, 4, 0.75)");
      kg.addColorStop(0.65, "rgba(42, 23, 12, 0.35)");
      kg.addColorStop(1, "rgba(42, 23, 12, 0)");
      ctx.save();
      ctx.translate(kx, ky);
      ctx.scale(1, kry / krx);
      ctx.translate(-kx, -ky);
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.arc(kx, ky, krx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Deep plank seam groove.
    if (p > 0) {
      ctx.fillStyle = "rgba(8, 5, 3, 0.92)";
      ctx.fillRect(0, py - 3, size, 5);
      ctx.fillStyle = "rgba(126, 86, 54, 0.22)";
      ctx.fillRect(0, py + 2, size, 2);

      bCtx.fillStyle = "#161616";
      bCtx.fillRect(0, py - 3, size, 6);
      rCtx.fillStyle = "#ededed";
      rCtx.fillRect(0, py - 3, size, 6);
    }
  }

  // Aged table scratches, candle ash smudges, and faint gouges.
  for (let s = 0; s < 55; s++) {
    const sx = rand() * size;
    const sy = rand() * size;
    const len = 18 + rand() * 90;
    const ang = (rand() - 0.5) * 0.5;
    ctx.strokeStyle =
      rand() > 0.35 ? "rgba(12, 7, 4, 0.35)" : "rgba(155, 118, 82, 0.14)";
    ctx.lineWidth = 0.8 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    ctx.stroke();

    bCtx.strokeStyle = "rgba(38, 38, 38, 0.45)";
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(sx, sy);
    bCtx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    bCtx.stroke();
  }

  // Soft outer oak vignette.
  const vig = ctx.createRadialGradient(
    size * 0.5,
    size * 0.52,
    size * 0.18,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(5,3,2,0.52)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  bumpMap.anisotropy = maxAniso;
  roughnessMap.anisotropy = maxAniso;
  return { map, bumpMap, roughnessMap };
}

function drawRoyalCorners(ctx, mCtx, bCtx, x, y, w, h, strokeColor) {
  const corners = [
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    const drawCornerOn = (targetCtx, color, lw) => {
      targetCtx.save();
      targetCtx.translate(cx, cy);
      targetCtx.scale(dx, dy);
      targetCtx.strokeStyle = color;
      targetCtx.lineWidth = lw;
      targetCtx.beginPath();
      targetCtx.moveTo(0, 84);
      targetCtx.lineTo(0, 14);
      targetCtx.quadraticCurveTo(0, 0, 14, 0);
      targetCtx.lineTo(84, 0);
      targetCtx.stroke();

      targetCtx.beginPath();
      targetCtx.moveTo(16, 62);
      targetCtx.lineTo(16, 16);
      targetCtx.lineTo(62, 16);
      targetCtx.stroke();

      // Ornate royal diamond rosette at corner intersection.
      targetCtx.fillStyle = color;
      targetCtx.beginPath();
      targetCtx.moveTo(16, 4);
      targetCtx.lineTo(28, 16);
      targetCtx.lineTo(16, 28);
      targetCtx.lineTo(4, 16);
      targetCtx.closePath();
      targetCtx.fill();

      // Regal crescent tick inside corner.
      targetCtx.beginPath();
      targetCtx.arc(34, 34, 10, Math.PI * 0.9, Math.PI * 2.1);
      targetCtx.stroke();
      targetCtx.restore();
    };

    drawCornerOn(ctx, strokeColor, 3.2);
    if (mCtx) drawCornerOn(mCtx, "#e6e6e6", 3.5);
    if (bCtx) drawCornerOn(bCtx, "#e2e2e2", 3.4);
  }
}

function drawCrownCrest(ctx, mCtx, bCtx, cx, cy, scale = 1, chromeGrad) {
  const drawTo = (target, strokeCol, fillCol) => {
    target.save();
    target.translate(cx, cy);
    target.scale(scale, scale);
    target.strokeStyle = strokeCol;
    target.fillStyle = fillCol;
    target.lineWidth = 3;
    target.beginPath();
    target.moveTo(-46, 18);
    target.lineTo(-56, -14);
    target.lineTo(-22, 2);
    target.lineTo(0, -26);
    target.lineTo(22, 2);
    target.lineTo(56, -14);
    target.lineTo(46, 18);
    target.closePath();
    target.fill();
    target.stroke();

    // Base band & three royal jewels.
    target.fillRect(-48, 22, 96, 8);
    for (const jx of [-56, 0, 56]) {
      const jy = jx === 0 ? -32 : -19;
      target.beginPath();
      target.arc(jx, jy, 4.5, 0, Math.PI * 2);
      target.fill();
    }
    target.restore();
  };

  drawTo(ctx, chromeGrad, "rgba(180, 172, 152, 0.25)");
  if (mCtx) drawTo(mCtx, "#ededed", "#c6c6c6");
  if (bCtx) drawTo(bCtx, "#eaeaea", "#d4d4d4");
}

function drawSkillSigil(ctx, mCtx, bCtx, sigilType, cx, cy, scale = 1) {
  const chrome = makeChromeGrad(ctx, cx - 180, cy - 160, cx + 180, cy + 160, false);
  const warmChrome = makeChromeGrad(ctx, cx - 160, cy - 140, cx + 160, cy + 140, true);

  const renderArtwork = (tCtx, silverCol, goldCol, faintCol) => {
    tCtx.save();
    tCtx.translate(cx, cy);
    tCtx.scale(scale, scale);

    // Subtle cosmic halo ring common to all three Royal Arcana cards.
    tCtx.strokeStyle = faintCol;
    tCtx.lineWidth = 1.8;
    tCtx.beginPath();
    tCtx.arc(0, 0, 168, 0, Math.PI * 2);
    tCtx.stroke();

    tCtx.setLineDash([7, 9]);
    tCtx.strokeStyle = silverCol;
    tCtx.lineWidth = 1.6;
    tCtx.beginPath();
    tCtx.arc(0, 0, 146, 0, Math.PI * 2);
    tCtx.stroke();
    tCtx.setLineDash([]);

    // 12 zodiacal hour ticks.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      tCtx.strokeStyle = i % 3 === 0 ? goldCol : faintCol;
      tCtx.lineWidth = i % 3 === 0 ? 3 : 1.5;
      tCtx.beginPath();
      tCtx.moveTo(Math.cos(a) * 150, Math.sin(a) * 150);
      tCtx.lineTo(Math.cos(a) * (i % 3 === 0 ? 174 : 164), Math.sin(a) * (i % 3 === 0 ? 174 : 164));
      tCtx.stroke();
    }

    if (sigilType === "web") {
      // ARCANA I: Astrolabe Globe + Sovereign Code Rune.
      tCtx.strokeStyle = silverCol;
      tCtx.lineWidth = 3.2;
      tCtx.beginPath();
      tCtx.arc(0, 8, 96, 0, Math.PI * 2);
      tCtx.stroke();

      // Tilted orbital longitude rings.
      for (const tilt of [-0.55, 0.55]) {
        tCtx.save();
        tCtx.rotate(tilt);
        tCtx.strokeStyle = goldCol;
        tCtx.lineWidth = 2.4;
        tCtx.beginPath();
        tCtx.ellipse(0, 8, 128, 42, 0, 0, Math.PI * 2);
        tCtx.stroke();
        tCtx.restore();
      }

      // Latitude chords & geometric core diamond.
      tCtx.strokeStyle = faintCol;
      tCtx.lineWidth = 2;
      tCtx.beginPath();
      tCtx.ellipse(0, 8, 96, 36, 0, 0, Math.PI * 2);
      tCtx.stroke();

      // Crisp etched `< / >` filigree rune inside central diamond.
      tCtx.strokeStyle = silverCol;
      tCtx.lineWidth = 5;
      tCtx.lineCap = "round";
      tCtx.lineJoin = "round";
      // `<`
      tCtx.beginPath();
      tCtx.moveTo(-26, -12);
      tCtx.lineTo(-48, 8);
      tCtx.lineTo(-26, 28);
      tCtx.stroke();
      // `>`
      tCtx.beginPath();
      tCtx.moveTo(26, -12);
      tCtx.lineTo(48, 8);
      tCtx.lineTo(26, 28);
      tCtx.stroke();
      // `/`
      tCtx.strokeStyle = goldCol;
      tCtx.beginPath();
      tCtx.moveTo(11, -18);
      tCtx.lineTo(-11, 34);
      tCtx.stroke();

      // Royal node stars.
      for (const [nx, ny] of [
        [0, -90],
        [-96, 8],
        [96, 8],
        [0, 104],
      ]) {
        tCtx.fillStyle = goldCol;
        tCtx.beginPath();
        tCtx.arc(nx, ny, 5.5, 0, Math.PI * 2);
        tCtx.fill();
      }
    } else if (sigilType === "mobile") {
      // ARCANA II: Twin Obsidian Mirrors + AI Pattern Winged Compass.
      // Mirror frames (two offset royal portable tablets).
      tCtx.strokeStyle = faintCol;
      tCtx.lineWidth = 2.6;
      roundRectPath(tCtx, -82, -88, 96, 158, 12);
      tCtx.stroke();

      tCtx.strokeStyle = silverCol;
      tCtx.lineWidth = 3.6;
      roundRectPath(tCtx, -14, -68, 96, 158, 12);
      tCtx.stroke();

      // Inner AI pattern constellation linking the two frames.
      tCtx.strokeStyle = goldCol;
      tCtx.lineWidth = 2.6;
      const pts = [
        [-48, -32],
        [34, -22],
        [-22, 12],
        [52, 22],
        [-36, 48],
        [24, 58],
      ];
      tCtx.beginPath();
      tCtx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        tCtx.lineTo(pts[i][0], pts[i][1]);
      }
      tCtx.stroke();

      for (const [px, py] of pts) {
        tCtx.fillStyle = silverCol;
        tCtx.beginPath();
        tCtx.arc(px, py, 5.5, 0, Math.PI * 2);
        tCtx.fill();
      }

      // Winged arc symmetry outside frames.
      for (const sx of [-1, 1]) {
        tCtx.strokeStyle = goldCol;
        tCtx.lineWidth = 2.2;
        tCtx.beginPath();
        tCtx.moveTo(sx * 92, -16);
        tCtx.quadraticCurveTo(sx * 142, -52, sx * 124, -4);
        tCtx.quadraticCurveTo(sx * 142, 16, sx * 92, 24);
        tCtx.stroke();
      }
    } else {
      // ARCANA III: The Shadow Cipher — Veiled Eye inside Encrypted Keyhole Escutcheon.
      // Ornate Keyhole silhouette outer shield.
      tCtx.strokeStyle = goldCol;
      tCtx.lineWidth = 3.4;
      tCtx.beginPath();
      tCtx.arc(0, -18, 62, Math.PI * 0.72, Math.PI * 2.28);
      tCtx.lineTo(38, 102);
      tCtx.lineTo(-38, 102);
      tCtx.closePath();
      tCtx.stroke();

      // All-seeing Silver Eye inside top ring.
      tCtx.strokeStyle = silverCol;
      tCtx.lineWidth = 3.4;
      tCtx.beginPath();
      tCtx.moveTo(-48, -18);
      tCtx.quadraticCurveTo(0, -54, 48, -18);
      tCtx.quadraticCurveTo(0, 18, -48, -18);
      tCtx.stroke();

      tCtx.strokeStyle = goldCol;
      tCtx.lineWidth = 2.6;
      tCtx.beginPath();
      tCtx.arc(0, -18, 16, 0, Math.PI * 2);
      tCtx.stroke();

      tCtx.fillStyle = silverCol;
      tCtx.beginPath();
      tCtx.arc(0, -18, 6, 0, Math.PI * 2);
      tCtx.fill();

      // Crossed cipher keys behind keyhole.
      for (const s of [-1, 1]) {
        tCtx.save();
        tCtx.rotate(s * 0.62);
        tCtx.strokeStyle = faintCol;
        tCtx.lineWidth = 2.6;
        tCtx.beginPath();
        tCtx.moveTo(0, -124);
        tCtx.lineTo(0, 122);
        tCtx.stroke();
        tCtx.beginPath();
        tCtx.arc(0, -134, 12, 0, Math.PI * 2);
        tCtx.stroke();
        tCtx.beginPath();
        tCtx.moveTo(0, 96);
        tCtx.lineTo(14, 96);
        tCtx.moveTo(0, 110);
        tCtx.lineTo(18, 110);
        tCtx.stroke();
        tCtx.restore();
      }
    }

    tCtx.restore();
  };

  renderArtwork(ctx, chrome, warmChrome, "rgba(176, 182, 192, 0.36)");
  if (mCtx) renderArtwork(mCtx, "#f0f0f0", "#dedede", "#828282");
  if (bCtx) renderArtwork(bCtx, "#e6e6e6", "#d8d8d8", "#a4a4a4");
}

function drawWrappedLines(ctx, text, x, y, maxW, lineH) {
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

function makeTarotBackTextures(maxAniso = 4) {
  const w = TEX_W;
  const h = TEX_H;

  const cCanvas = document.createElement("canvas");
  cCanvas.width = w;
  cCanvas.height = h;
  const ctx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext("2d");

  const rCanvas = document.createElement("canvas");
  rCanvas.width = w;
  rCanvas.height = h;
  const rCtx = rCanvas.getContext("2d");

  const mCanvas = document.createElement("canvas");
  mCanvas.width = w;
  mCanvas.height = h;
  const mCtx = mCanvas.getContext("2d");

  const rand = seededRand(7719);

  const paintBack = (logoImg = null) => {
    // Dark obsidian-chrome enamel card back base.
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, h * 0.62);
    bg.addColorStop(0, "#242730");
    bg.addColorStop(0.55, "#171920");
    bg.addColorStop(1, "#0d0e13");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    bCtx.fillStyle = "#767676";
    bCtx.fillRect(0, 0, w, h);

    rCtx.fillStyle = "#b8b8b8";
    rCtx.fillRect(0, 0, w, h);

    mCtx.fillStyle = "#202020";
    mCtx.fillRect(0, 0, w, h);

    // Subtle smoked metallic cross-hatch engraving inside back field.
    ctx.save();
    roundRectPath(ctx, 84, 84, w - 168, h - 168, 22);
    ctx.clip();
    ctx.strokeStyle = "rgba(162, 168, 180, 0.08)";
    ctx.lineWidth = 1.2;
    for (let d = -h; d < w + h; d += 34) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + h, h);
      ctx.moveTo(d + h, 0);
      ctx.lineTo(d, h);
      ctx.stroke();
    }
    ctx.restore();

    const silverChrome = makeChromeGrad(ctx, 60, 60, w - 60, h - 60, false);
    const antiqueGoldChrome = makeChromeGrad(ctx, 140, 180, w - 140, h - 180, true);

    // Nested dull-chromic borders.
    const drawFrame = (tCtx, cOuter, cInner, lw1, lw2) => {
      tCtx.strokeStyle = cOuter;
      tCtx.lineWidth = lw1;
      roundRectPath(tCtx, 46, 46, w - 92, h - 92, 34);
      tCtx.stroke();

      tCtx.strokeStyle = cInner;
      tCtx.lineWidth = lw2;
      roundRectPath(tCtx, 74, 74, w - 148, h - 148, 24);
      tCtx.stroke();

      tCtx.strokeStyle = cOuter;
      tCtx.lineWidth = 2.2;
      roundRectPath(tCtx, 102, 102, w - 204, h - 204, 16);
      tCtx.stroke();
    };
    drawFrame(ctx, silverChrome, antiqueGoldChrome, 5, 3);
    drawFrame(mCtx, "#ececec", "#e2e2e2", 5.5, 3.5);
    drawFrame(bCtx, "#e6e6e6", "#d8d8d8", 5, 3);
    drawFrame(rCtx, "#555555", "#606060", 5.5, 3.5);

    drawRoyalCorners(ctx, mCtx, bCtx, 114, 114, w - 228, h - 228, silverChrome);

    // Symmetric top and bottom royal crowns (reversible tarot back).
    drawCrownCrest(ctx, mCtx, bCtx, w * 0.5, 255, 1.35, antiqueGoldChrome);
    ctx.save();
    ctx.translate(w * 0.5, h - 255);
    ctx.rotate(Math.PI);
    ctx.translate(-w * 0.5, -(h - 255));
    drawCrownCrest(ctx, null, null, w * 0.5, h - 255, 1.35, antiqueGoldChrome);
    ctx.restore();

    mCtx.save();
    mCtx.translate(w * 0.5, h - 255);
    mCtx.rotate(Math.PI);
    mCtx.translate(-w * 0.5, -(h - 255));
    drawCrownCrest(mCtx, null, null, w * 0.5, h - 255, 1.35, "#ececec");
    mCtx.restore();

    bCtx.save();
    bCtx.translate(w * 0.5, h - 255);
    bCtx.rotate(Math.PI);
    bCtx.translate(-w * 0.5, -(h - 255));
    drawCrownCrest(bCtx, null, null, w * 0.5, h - 255, 1.35, "#e6e6e6");
    bCtx.restore();

    // Central Haunted Royal Compass Star & Obsidian Logo Medallion.
    const drawMandala = (tCtx, cMain, cAccent, cSoft, medFill, medInnerFill) => {
      tCtx.save();
      tCtx.translate(w * 0.5, h * 0.5);

      for (const r of [316, 272]) {
        tCtx.strokeStyle = r === 272 ? cAccent : cMain;
        tCtx.lineWidth = r === 316 ? 4 : 2.6;
        tCtx.beginPath();
        tCtx.arc(0, 0, r, 0, Math.PI * 2);
        tCtx.stroke();
      }

      // 16-ray outer compass star framing the central medallion.
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const major = i % 2 === 0;
        const outer = major ? 310 : 246;
        tCtx.strokeStyle = major ? cMain : cAccent;
        tCtx.lineWidth = major ? 3.2 : 1.8;
        tCtx.beginPath();
        tCtx.moveTo(Math.cos(ang) * 184, Math.sin(ang) * 184);
        tCtx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
        tCtx.stroke();
      }

      // Interlocking royal diamond lattice outside medallion.
      for (const rot of [0, Math.PI / 4]) {
        tCtx.save();
        tCtx.rotate(rot);
        tCtx.strokeStyle = cSoft;
        tCtx.lineWidth = 2.6;
        tCtx.strokeRect(-182, -182, 364, 364);
        tCtx.restore();
      }

      // Vertical spine filigree lines.
      tCtx.strokeStyle = cAccent;
      tCtx.lineWidth = 2.5;
      tCtx.beginPath();
      tCtx.moveTo(0, -324);
      tCtx.lineTo(0, -520);
      tCtx.moveTo(0, 324);
      tCtx.lineTo(0, 520);
      tCtx.stroke();

      // Solid obsidian-enamel centerpiece disc so the crest reads cleanly.
      tCtx.fillStyle = medFill;
      tCtx.beginPath();
      tCtx.arc(0, 0, 184, 0, Math.PI * 2);
      tCtx.fill();

      tCtx.fillStyle = medInnerFill;
      tCtx.beginPath();
      tCtx.arc(0, 0, 168, 0, Math.PI * 2);
      tCtx.fill();

      for (const [r, lw, col] of [
        [184, 4.5, cMain],
        [168, 2.4, cAccent],
      ]) {
        tCtx.strokeStyle = col;
        tCtx.lineWidth = lw;
        tCtx.beginPath();
        tCtx.arc(0, 0, r, 0, Math.PI * 2);
        tCtx.stroke();
      }

      tCtx.restore();
    };

    const medGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, 184);
    medGrad.addColorStop(0, "#1c1f27");
    medGrad.addColorStop(0.75, "#111319");
    medGrad.addColorStop(1, "#090a0e");
    drawMandala(ctx, silverChrome, antiqueGoldChrome, "rgba(188, 194, 204, 0.52)", "#0b0c10", medGrad);
    drawMandala(mCtx, "#ececec", "#e2e2e2", "#b8b8b8", "#1c1c1c", "#181818");
    drawMandala(bCtx, "#e6e6e6", "#d8d8d8", "#c2c2c2", "#727272", "#6e6e6e");
    drawMandala(rCtx, "#545454", "#626262", "#787878", "#b2b2b2", "#bcbcbc");

    // Stamp user's gothic chrome crest cleanly into the central medallion (diffuse, bump, roughness, metalness).
    if (logoImg && logoImg.naturalWidth > 0) {
      const logoSize = 258;
      const lx = w * 0.5 - logoSize * 0.5;
      const ly = h * 0.5 - logoSize * 0.5;

      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.88)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.drawImage(logoImg, lx, ly, logoSize, logoSize);
      ctx.restore();

      const stampSilhouette = (targetCtx, tintHex) => {
        const sc = document.createElement("canvas");
        sc.width = logoSize;
        sc.height = logoSize;
        const sctx = sc.getContext("2d");
        sctx.drawImage(logoImg, 0, 0, logoSize, logoSize);
        sctx.globalCompositeOperation = "source-in";
        sctx.fillStyle = tintHex;
        sctx.fillRect(0, 0, logoSize, logoSize);
        targetCtx.drawImage(sc, lx, ly);
      };

      stampSilhouette(mCtx, "#f0f0f0");
      stampSilhouette(bCtx, "#eaeaea");
      stampSilhouette(rCtx, "#4c4c4c");
    }

    // Fine tarnished patina & micro-scratches so chrome reads antique, not plastic.
    const rSeed = seededRand(7719);
    for (let i = 0; i < 480; i++) {
      const px = rSeed() * w;
      const py = rSeed() * h;
      ctx.fillStyle = `rgba(10, 11, 14, ${0.06 + rSeed() * 0.16})`;
      ctx.fillRect(px, py, 2 + rSeed() * 5, 1 + rSeed() * 3);
      rCtx.fillStyle = `rgba(210, 210, 210, ${0.18 + rSeed() * 0.2})`;
      rCtx.fillRect(px, py, 3 + rSeed() * 5, 2 + rSeed() * 3);
    }
  };

  paintBack(null);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  const metalnessMap = new THREE.CanvasTexture(mCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap, metalnessMap].forEach((t) => {
    t.anisotropy = maxAniso;
  });
  return {
    map,
    bumpMap,
    roughnessMap,
    metalnessMap,
    applyLogo(logoImg) {
      paintBack(logoImg);
      map.needsUpdate = true;
      bumpMap.needsUpdate = true;
      roughnessMap.needsUpdate = true;
      metalnessMap.needsUpdate = true;
    },
  };
}

function makeTarotFrontTextures(skill, displayFont, bodyFont, maxAniso = 4) {
  const w = TEX_W;
  const h = TEX_H;

  const cCanvas = document.createElement("canvas");
  cCanvas.width = w;
  cCanvas.height = h;
  const ctx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext("2d");

  const rCanvas = document.createElement("canvas");
  rCanvas.width = w;
  rCanvas.height = h;
  const rCtx = rCanvas.getContext("2d");

  const mCanvas = document.createElement("canvas");
  mCanvas.width = w;
  mCanvas.height = h;
  const mCtx = mCanvas.getContext("2d");

  const drawCardFace = (dispFont, txtFont) => {
    const rand = seededRand(901 + skill.numeral.length * 131);

    // 1. Dark smoked-obsidian / pewter outer border shell.
    const outerBg = ctx.createLinearGradient(0, 0, w, h);
    outerBg.addColorStop(0, "#15171d");
    outerBg.addColorStop(0.5, "#1b1e26");
    outerBg.addColorStop(1, "#101217");
    ctx.fillStyle = outerBg;
    ctx.fillRect(0, 0, w, h);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, w, h);

    // Non-glare velvet-paper roughness default; chrome filigree gets lower roughness.
    rCtx.fillStyle = "#c8c8c8";
    rCtx.fillRect(0, 0, w, h);

    mCtx.fillStyle = "#181818";
    mCtx.fillRect(0, 0, w, h);

    const silverChrome = makeChromeGrad(ctx, 40, 40, w - 40, h - 40, false);
    const warmChrome = makeChromeGrad(ctx, 80, 100, w - 80, h - 100, true);

    // Outer double beveled metallic card rims.
    ctx.strokeStyle = silverChrome;
    ctx.lineWidth = 4.5;
    roundRectPath(ctx, 38, 38, w - 76, h - 76, 32);
    ctx.stroke();

    ctx.strokeStyle = warmChrome;
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, 58, 58, w - 116, h - 116, 24);
    ctx.stroke();

    mCtx.strokeStyle = "#e8e8e8";
    mCtx.lineWidth = 5;
    roundRectPath(mCtx, 38, 38, w - 76, h - 76, 32);
    mCtx.stroke();
    roundRectPath(mCtx, 58, 58, w - 116, h - 116, 24);
    mCtx.stroke();

    bCtx.strokeStyle = "#dedede";
    bCtx.lineWidth = 4.5;
    roundRectPath(bCtx, 38, 38, w - 76, h - 76, 32);
    bCtx.stroke();

    rCtx.strokeStyle = "#525252";
    rCtx.lineWidth = 5;
    roundRectPath(rCtx, 38, 38, w - 76, h - 76, 32);
    rCtx.stroke();

    drawRoyalCorners(ctx, mCtx, bCtx, 62, 62, w - 124, h - 124, silverChrome);

    // 2. Top Arcana numeral & subtitle strip.
    ctx.fillStyle = "#efe6d3";
    ctx.font = `700 26px ${dispFont}, Georgia, serif`;
    ctx.textAlign = "left";
    ctx.fillText(`TAROT · ${skill.numeral}`, 96, 98);

    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(232, 220, 196, 0.88)";
    ctx.font = `600 22px ${dispFont}, Georgia, serif`;
    ctx.fillText(skill.code, w - 96, 98);

    ctx.textAlign = "center";
    ctx.fillStyle = "#d4c39e";
    ctx.font = `600 21px ${dispFont}, Georgia, serif`;
    ctx.fillText(skill.arcana, w * 0.5, 98);

    // 3. Top Gothic Occult Illustration Sanctuary Arch (compact so typography stays commanding).
    const archX = 68;
    const archY = 114;
    const archW = w - 136;
    const archH = 266;

    ctx.save();
    roundRectPath(ctx, archX, archY, archW, archH, 16);
    const archGrad = ctx.createRadialGradient(
      w * 0.5,
      archY + archH * 0.5,
      16,
      w * 0.5,
      archY + archH * 0.5,
      archW * 0.58
    );
    archGrad.addColorStop(0, "#232838");
    archGrad.addColorStop(0.65, "#151822");
    archGrad.addColorStop(1, "#0b0d13");
    ctx.fillStyle = archGrad;
    ctx.fill();
    ctx.clip();

    // Subtle engraved geometric sunbeams inside dark sanctuary.
    ctx.strokeStyle = "rgba(196, 204, 218, 0.12)";
    ctx.lineWidth = 1.5;
    for (let r = 0; r < 18; r++) {
      const ang = (r / 18) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, archY + archH * 0.52);
      ctx.lineTo(
        w * 0.5 + Math.cos(ang) * 440,
        archY + archH * 0.52 + Math.sin(ang) * 440
      );
      ctx.stroke();
    }

    drawCrownCrest(ctx, mCtx, bCtx, w * 0.5, archY + 34, 0.58, warmChrome);
    drawSkillSigil(ctx, mCtx, bCtx, skill.sigil, w * 0.5, archY + archH * 0.58, 0.66);
    ctx.restore();

    // Arch metallic frame border.
    ctx.strokeStyle = warmChrome;
    ctx.lineWidth = 3.2;
    roundRectPath(ctx, archX, archY, archW, archH, 16);
    ctx.stroke();

    mCtx.strokeStyle = "#e6e6e6";
    mCtx.lineWidth = 3.2;
    roundRectPath(mCtx, archX, archY, archW, archH, 16);
    mCtx.stroke();

    rCtx.strokeStyle = "#525252";
    rCtx.lineWidth = 3.4;
    roundRectPath(rCtx, archX, archY, archW, archH, 16);
    rCtx.stroke();

    // 4. Engraved Royal Nameplate for Tarot Skill Heading (below illustration).
    const headX = 68;
    const headY = 396;
    const headW = w - 136;
    const headH = 142;

    const plateGrad = ctx.createLinearGradient(headX, headY, headX + headW, headY + headH);
    plateGrad.addColorStop(0, "#141720");
    plateGrad.addColorStop(0.5, "#1f2330");
    plateGrad.addColorStop(1, "#12141c");
    ctx.fillStyle = plateGrad;
    roundRectPath(ctx, headX, headY, headW, headH, 14);
    ctx.fill();

    ctx.strokeStyle = silverChrome;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = "rgba(210, 192, 150, 0.65)";
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, headX + 8, headY + 8, headW - 16, headH - 16, 10);
    ctx.stroke();

    mCtx.strokeStyle = "#eaeaea";
    mCtx.lineWidth = 3.5;
    roundRectPath(mCtx, headX, headY, headW, headH, 14);
    mCtx.stroke();

    // Large authentic Cinzel Tarot Heading in crisp bright ivory-platinum.
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const isTwoLines = skill.titleLines.length > 1;
    const titleFontSize = isTwoLines ? 50 : 62;
    ctx.font = `700 ${titleFontSize}px ${dispFont}, Georgia, serif`;

    const drawTitleLine = (txt, ty) => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
      ctx.fillText(txt, w * 0.5 + 2, ty + 3);
      ctx.fillStyle = "#fff8ea";
      ctx.fillText(txt, w * 0.5, ty);
    };

    if (isTwoLines) {
      drawTitleLine(skill.titleLines[0], headY + 47);
      drawTitleLine(skill.titleLines[1], headY + 99);
    } else {
      drawTitleLine(skill.titleLines[0], headY + headH * 0.51);
    }
    ctx.textBaseline = "alphabetic";

    for (const rx of [headX + 34, headX + headW - 34]) {
      ctx.fillStyle = warmChrome;
      ctx.beginPath();
      ctx.arc(rx, headY + headH * 0.5, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. High-Contrast Bright Bone-Parchment Reading Tablet below Heading.
    const bodyBoxX = 68;
    const bodyBoxY = 556;
    const bodyBoxW = w - 136;
    const bodyBoxH = 1116;

    const vellum = ctx.createRadialGradient(
      w * 0.5,
      bodyBoxY + bodyBoxH * 0.45,
      60,
      w * 0.5,
      bodyBoxY + bodyBoxH * 0.5,
      bodyBoxH * 0.72
    );
    vellum.addColorStop(0, "#faf5e8");
    vellum.addColorStop(0.7, "#efe6d3");
    vellum.addColorStop(1, "#ddd0b8");
    ctx.fillStyle = vellum;
    roundRectPath(ctx, bodyBoxX, bodyBoxY, bodyBoxW, bodyBoxH, 16);
    ctx.fill();

    // Very light tactile grain so edges feel artisanal while text contrast stays ultra sharp.
    ctx.save();
    roundRectPath(ctx, bodyBoxX, bodyBoxY, bodyBoxW, bodyBoxH, 16);
    ctx.clip();
    for (let f = 0; f < 650; f++) {
      const fx = bodyBoxX + rand() * bodyBoxW;
      const fy = bodyBoxY + rand() * bodyBoxH;
      ctx.fillStyle = `rgba(92, 74, 48, ${0.02 + rand() * 0.03})`;
      ctx.fillRect(fx, fy, 1 + rand() * 4, 1 + rand() * 2);
    }
    ctx.restore();

    // Completely matte, non-metallic surface on reading tablet so lighting never glares out ink.
    rCtx.fillStyle = "#ececec";
    roundRectPath(rCtx, bodyBoxX, bodyBoxY, bodyBoxW, bodyBoxH, 16);
    rCtx.fill();
    mCtx.fillStyle = "#000000";
    roundRectPath(mCtx, bodyBoxX, bodyBoxY, bodyBoxW, bodyBoxH, 16);
    mCtx.fill();

    ctx.strokeStyle = warmChrome;
    ctx.lineWidth = 3.4;
    roundRectPath(ctx, bodyBoxX, bodyBoxY, bodyBoxW, bodyBoxH, 16);
    ctx.stroke();

    ctx.strokeStyle = "rgba(42, 30, 18, 0.34)";
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, bodyBoxX + 12, bodyBoxY + 12, bodyBoxW - 24, bodyBoxH - 24, 10);
    ctx.stroke();

    // 6. Highlighted Technologies / Tools Plaques.
    ctx.textAlign = "center";
    ctx.fillStyle = "#3a2612";
    ctx.font = `700 23px ${dispFont}, Georgia, serif`;
    ctx.fillText("◆  CONFIDENT ARSENAL & CORE TOOLS  ◆", w * 0.5, bodyBoxY + 46);

    const pillFont = `700 28px ${dispFont}, Arial, sans-serif`;
    ctx.font = pillFont;
    const chipPadX = 22;
    const chipH = 54;
    const chipGapX = 14;
    const chipGapY = 14;
    const maxRowW = bodyBoxW - 60;

    const rows = [];
    let currentRow = [];
    let currentW = 0;

    for (const tool of skill.tools) {
      const chipW = Math.ceil(ctx.measureText(tool).width) + chipPadX * 2;
      const needed = currentRow.length === 0 ? chipW : currentW + chipGapX + chipW;
      if (needed > maxRowW && currentRow.length > 0) {
        rows.push({ items: currentRow, totalW: currentW });
        currentRow = [{ label: tool, width: chipW }];
        currentW = chipW;
      } else {
        currentRow.push({ label: tool, width: chipW });
        currentW = needed;
      }
    }
    if (currentRow.length > 0) {
      rows.push({ items: currentRow, totalW: currentW });
    }

    let chipY = bodyBoxY + 68;
    for (const row of rows) {
      let curX = w * 0.5 - row.totalW * 0.5;
      for (const item of row.items) {
        const cg = ctx.createLinearGradient(curX, chipY, curX, chipY + chipH);
        cg.addColorStop(0, "#1d202a");
        cg.addColorStop(1, "#0e1015");
        ctx.fillStyle = cg;
        roundRectPath(ctx, curX, chipY, item.width, chipH, 8);
        ctx.fill();

        ctx.strokeStyle = "#b8a57a";
        ctx.lineWidth = 2.4;
        ctx.stroke();

        mCtx.strokeStyle = "#dcdcdc";
        mCtx.lineWidth = 2.4;
        roundRectPath(mCtx, curX, chipY, item.width, chipH, 8);
        mCtx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = pillFont;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.label, curX + item.width * 0.5, chipY + chipH * 0.52);
        ctx.textBaseline = "alphabetic";

        curX += item.width + chipGapX;
      }
      chipY += chipH + chipGapY;
    }

    const divY = chipY + 12;
    ctx.strokeStyle = "rgba(44, 30, 16, 0.36)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bodyBoxX + 42, divY);
    ctx.lineTo(w * 0.5 - 28, divY);
    ctx.moveTo(w * 0.5 + 28, divY);
    ctx.lineTo(bodyBoxX + bodyBoxW - 42, divY);
    ctx.stroke();

    ctx.fillStyle = "#4d3419";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, divY - 8);
    ctx.lineTo(w * 0.5 + 10, divY);
    ctx.lineTo(w * 0.5, divY + 8);
    ctx.lineTo(w * 0.5 - 10, divY);
    ctx.closePath();
    ctx.fill();

    // 7. Crisp High-Contrast Body Copy (large strong Georgia serif stems, pure dark ink).
    const bodyStartX = bodyBoxX + 42;
    const bodyMaxW = bodyBoxW - 84;
    const bodyStartY = divY + 58;
    ctx.textAlign = "left";
    ctx.fillStyle = "#0b0a09";
    ctx.font = `600 42px Georgia, ${txtFont}, serif`;
    drawWrappedLines(ctx, skill.body, bodyStartX, bodyStartY, bodyMaxW, 58);

    // Subtle footer seal inside bottom border margin.
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(230, 218, 194, 0.84)";
    ctx.font = `600 18px ${dispFont}, Georgia, serif`;
    ctx.fillText("◆  LUV AGARWAL · HAND-FORGED SKILL ARCANA  ◆", w * 0.5, h - 54);
  };

  drawCardFace(displayFont, bodyFont);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  const metalnessMap = new THREE.CanvasTexture(mCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap, metalnessMap].forEach((t) => {
    t.anisotropy = maxAniso;
  });

  return {
    map,
    bumpMap,
    roughnessMap,
    metalnessMap,
    redrawWithFonts(newDispFont, newBodyFont) {
      drawCardFace(newDispFont, newBodyFont);
      map.needsUpdate = true;
      bumpMap.needsUpdate = true;
      roughnessMap.needsUpdate = true;
      metalnessMap.needsUpdate = true;
    },
  };
}

function createRoundedCardShape(w, h, r) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function normalizeShapeUVs(geo, w, h) {
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = x / w + 0.5;
    uvs[i * 2 + 1] = y / h + 0.5;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

function makeDustSprite() {
  const s = 64;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
  g.addColorStop(0, "rgba(255, 240, 210, 0.92)");
  g.addColorStop(0.4, "rgba(255, 224, 175, 0.35)");
  g.addColorStop(1, "rgba(255, 224, 175, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStudioChromeEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const w = 128;
  const h = 64;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#3b4252");
  grad.addColorStop(0.45, "#23252d");
  grad.addColorStop(0.55, "#18130f");
  grad.addColorStop(1, "#0b0908");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const warmGlow = ctx.createRadialGradient(28, 22, 2, 28, 22, 26);
  warmGlow.addColorStop(0, "rgba(255, 224, 174, 0.92)");
  warmGlow.addColorStop(1, "rgba(255, 210, 140, 0)");
  ctx.fillStyle = warmGlow;
  ctx.fillRect(0, 0, 64, 52);

  const silverStrip = ctx.createLinearGradient(58, 8, 114, 28);
  silverStrip.addColorStop(0, "rgba(195, 210, 232, 0)");
  silverStrip.addColorStop(0.5, "rgba(218, 230, 248, 0.78)");
  silverStrip.addColorStop(1, "rgba(195, 210, 232, 0)");
  ctx.fillStyle = silverStrip;
  ctx.fillRect(58, 6, 56, 20);

  const equirect = new THREE.CanvasTexture(canvas);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envRT;
}

export default function SkillsView({
  displayFontFamily = "Cinzel, Georgia, serif",
  bodyFontFamily = "Cormorant, Georgia, serif",
}) {
  const mountRef = useRef(null);
  const cursorRef = useRef(null);
  const veilRef = useRef(null);

  const controlsRef = useRef({
    setZoom: () => {},
    toggleMacroZoom: () => {},
  });

  const [zoomed, setZoomed] = useState(false);
  const [macroZoomed, setMacroZoomed] = useState(false);
  const [cursorHovered, setCursorHovered] = useState(false);
  const { fallbackToLite } = usePortfolioMode();

  useEffect(() => {
    const mount = mountRef.current;
    const veil = veilRef.current;
    if (!mount) return;

    let disposed = false;

    if (veil) {
      veil.style.opacity = "1";
      requestAnimationFrame(() => {
        if (veil) veil.style.opacity = "0";
      });
    }

    const renderer = createSafeWebGLRenderer(
      mount,
      {
        antialias: true,
        powerPreference: "high-performance",
      },
      fallbackToLite
    );
    if (!renderer) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060505);
    scene.fog = new THREE.FogExp2(0x070505, 0.012);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.15, 50);
    const lookTarget = new THREE.Vector3(0, 0.08, 0.16);
    const camAnchor = new THREE.Vector3(0, 5.8, 1.05);
    camera.position.copy(camAnchor);
    camera.lookAt(lookTarget);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.className = "skills-three-canvas";
    mount.appendChild(renderer.domElement);

    const envRT = makeStudioChromeEnv(renderer);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);

    // Bright, crisp study lighting so wood grain, dull chrome, and card ink stay effortlessly legible.
    const ambient = new THREE.AmbientLight(0xf6ecda, 0.82);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xfff0d4, 0x24180f, 0.64);
    scene.add(hemi);

    const keyLight = new THREE.SpotLight(0xffe4bd, 64, 28, 0.96, 0.85, 1.05);
    keyLight.position.set(-4.0, 8.2, 4.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1.5;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.004;
    keyLight.target.position.set(0, 0, 0.12);
    scene.add(keyLight);
    scene.add(keyLight.target);

    // Cool moonlight steel rim so the dull-chromic silver bevels and filigree glint delicately.
    const chromeRim = new THREE.DirectionalLight(0xa8bdd8, 0.92);
    chromeRim.position.set(4.5, 5.2, -3.5);
    scene.add(chromeRim);

    // Interactive warm lantern light tracking cursor.
    const lantern = new THREE.SpotLight(0xffdfad, 36, 18, 0.48, 0.92, 1.1);
    lantern.position.set(0.6, 5.6, 2.2);
    lantern.target.position.set(0, 0.2, 0.2);
    scene.add(lantern);
    scene.add(lantern.target);

    // Warm antique candle glow from upper-left desk corner.
    const candleGlow = new THREE.PointLight(0xff8e42, 4.4, 11, 1.4);
    candleGlow.position.set(-4.5, 0.82, -2.0);
    scene.add(candleGlow);

    // 1. Realistic Wooden Table on XZ plane (y = 0).
    const woodTextures = makeWoodTableTextures(maxAniso);
    const tableGeo = new THREE.BoxGeometry(19.5, 0.26, 14.5);
    const tableMat = new THREE.MeshStandardMaterial({
      map: woodTextures.map,
      bumpMap: woodTextures.bumpMap,
      bumpScale: 0.025,
      roughnessMap: woodTextures.roughnessMap,
      roughness: 0.84,
      metalness: 0.08,
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.set(0, -0.13, 0);
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    // Subtle brass & wax candle prop resting cleanly in upper-left background.
    const propGroup = new THREE.Group();
    const dishMat = new THREE.MeshStandardMaterial({
      color: 0x5c4f3d,
      metalness: 0.84,
      roughness: 0.36,
    });
    const waxMat = new THREE.MeshStandardMaterial({
      color: 0xd9cbb0,
      roughness: 0.72,
      metalness: 0.04,
      emissive: 0x3b1f09,
      emissiveIntensity: 0.28,
    });
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.06, 24), dishMat);
    dish.position.set(-4.5, 0.03, -2.0);
    dish.castShadow = true;
    dish.receiveShadow = true;
    propGroup.add(dish);

    const candleBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.23, 0.56, 20),
      waxMat
    );
    candleBody.position.set(-4.5, 0.34, -2.0);
    candleBody.castShadow = true;
    candleBody.receiveShadow = true;
    propGroup.add(candleBody);

    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc670 });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 12), flameMat);
    flame.position.set(-4.5, 0.69, -2.0);
    propGroup.add(flame);

    // Small tarnished silver occult coin in upper-right distance.
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 24), dishMat);
    coin.position.set(4.15, 0.015, -1.75);
    coin.castShadow = true;
    coin.receiveShadow = true;
    propGroup.add(coin);
    scene.add(propGroup);

    // 2. Shared Rounded Tarot Geometry & Card Back Texture.
    const cardShape = createRoundedCardShape(CARD_W, CARD_H, CARD_R);
    const frontGeo = new THREE.ShapeGeometry(cardShape, 10);
    normalizeShapeUVs(frontGeo, CARD_W, CARD_H);

    const backGeo = frontGeo.clone();
    const coreGeo = new THREE.ExtrudeGeometry(cardShape, {
      depth: CARD_THICK - 0.006,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 10,
    });
    coreGeo.translate(0, 0, -(CARD_THICK - 0.006) * 0.5);

    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x8e9198,
      metalness: 0.88,
      roughness: 0.28,
    });

    const backTextures = makeTarotBackTextures(maxAniso);
    const backLogo = new window.Image();
    backLogo.onload = () => {
      if (!disposed) {
        backTextures.applyLogo(backLogo);
      }
    };
    backLogo.src = "/logo-chrome.png";

    const backMat = new THREE.MeshStandardMaterial({
      map: backTextures.map,
      bumpMap: backTextures.bumpMap,
      bumpScale: 0.014,
      roughnessMap: backTextures.roughnessMap,
      roughness: 0.72,
      metalnessMap: backTextures.metalnessMap,
      metalness: 0.84,
    });

    // 3. Build 3D Tarot Card Rigs with 3 nested groups for clean Euler-free flips.
    const frontTextureSets = [];
    const cardHitMeshes = [];
    const cards = SKILLS_CARDS.map((skill, idx) => {
      const frontTex = makeTarotFrontTextures(
        skill,
        displayFontFamily,
        bodyFontFamily,
        maxAniso
      );
      frontTextureSets.push(frontTex);

      const frontMat = new THREE.MeshStandardMaterial({
        map: frontTex.map,
        bumpMap: frontTex.bumpMap,
        bumpScale: 0.008,
        roughnessMap: frontTex.roughnessMap,
        roughness: 0.9,
        metalnessMap: frontTex.metalnessMap,
        metalness: 0.74,
        emissiveMap: frontTex.map,
        emissive: new THREE.Color(0xfbf2df),
        emissiveIntensity: 0.36,
      });

      const outerGroup = new THREE.Group();
      const pitchGroup = new THREE.Group();
      const flipGroup = new THREE.Group();

      const rimMesh = new THREE.Mesh(coreGeo, rimMat);
      rimMesh.castShadow = true;
      rimMesh.receiveShadow = true;
      rimMesh.userData = { cardIndex: idx };

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      frontMesh.position.z = CARD_THICK * 0.5 + 0.0008;
      frontMesh.castShadow = false;
      frontMesh.receiveShadow = false;
      frontMesh.userData = { cardIndex: idx };

      const backMesh = new THREE.Mesh(backGeo, backMat);
      backMesh.rotation.y = Math.PI;
      backMesh.position.z = -(CARD_THICK * 0.5 + 0.0008);
      backMesh.castShadow = false;
      backMesh.receiveShadow = true;
      backMesh.userData = { cardIndex: idx };

      flipGroup.add(rimMesh, frontMesh, backMesh);
      pitchGroup.add(flipGroup);
      outerGroup.add(pitchGroup);
      scene.add(outerGroup);

      cardHitMeshes.push(frontMesh, backMesh);

      return {
        index: idx,
        outerGroup,
        pitchGroup,
        flipGroup,
        springBounce: 0,
        springVel: 0,
      };
    });

    // Redraw card canvases once Google Fonts finish resolving.
    if (document.fonts && document.fonts.ready) {
      Promise.all([
        document.fonts.load(`700 50px ${displayFontFamily}`).catch(() => null),
        document.fonts.load(`600 42px ${bodyFontFamily}`).catch(() => null),
        document.fonts.ready,
      ]).then(() => {
        if (disposed) return;
        frontTextureSets.forEach((ft) =>
          ft.redrawWithFonts(displayFontFamily, bodyFontFamily)
        );
      });
    }

    // 4. Floating Ambient Dust Motes in Study Air.
    const dustCount = 85;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSpd = new Float32Array(dustCount);
    const dRand = seededRand(8123);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (dRand() - 0.5) * 9.5;
      dustPos[i * 3 + 1] = 0.25 + dRand() * 3.8;
      dustPos[i * 3 + 2] = (dRand() - 0.5) * 6.5;
      dustSpd[i] = 0.06 + dRand() * 0.14;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustSprite = makeDustSprite();
    const dustMat = new THREE.PointsMaterial({
      map: dustSprite,
      size: 0.065,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));

    // 5. Framing, Table Resting Slots, & Physical Switch/Zoom State.
    let activeIdx = 0;
    let isZoomed = false;
    let zoomProgress = 0;
    let macroTarget = 0;
    let macroProgress = 0;

    let tableCamDist = 6.2;
    let baseInspectDist = 4.9;
    let camPitch = -1.39; // Crisp top-to-bottom study perspective looking flat down onto the table.

    const camForward = new THREE.Vector3();
    const camRight = new THREE.Vector3();
    const camUp = new THREE.Vector3();

    const getRestSlot = (cardIdx, curActive) => {
      const n = cards.length;
      const offset = (cardIdx - curActive + n) % n;
      if (offset === 0) {
        // Active hero card rests ON TOP of the lower cards (higher elevation above oak table), face UP!
        return {
          x: 0,
          y: 0.18,
          z: 0.18,
          yaw: 0.01,
          pitch: -Math.PI * 0.5 + 0.08,
          flipY: 0,
        };
      }
      if (offset === 1) {
        // Right card underneath, face DOWN!
        return {
          x: 1.66,
          y: 0.052,
          z: 0.16,
          yaw: -0.17,
          pitch: -Math.PI * 0.5,
          flipY: Math.PI,
        };
      }
      if (offset === n - 1) {
        // Left card underneath, face DOWN!
        return {
          x: -1.66,
          y: 0.024,
          z: 0.15,
          yaw: 0.17,
          pitch: -Math.PI * 0.5,
          flipY: -Math.PI,
        };
      }
      // Supports >3 skills cleanly tucked beneath wings.
      const wingSide = offset <= n * 0.5 ? 1 : -1;
      return {
        x: wingSide * 2.15,
        y: 0.018,
        z: 0.14,
        yaw: -wingSide * 0.24,
        pitch: -Math.PI * 0.5,
        flipY: wingSide * Math.PI,
      };
    };

    // Place initial resting cards cleanly.
    const currentPose = cards.map((_, idx) => ({ ...getRestSlot(idx, 0) }));

    // Track switch flip animation between active cards using live snapshots so zoomed/unzoomed transitions never pop.
    const switchAnim = {
      active: false,
      t: 1,
      dir: 1,
      oldIdx: 0,
      newIdx: 0,
      fromSlots: [],
      toSlots: [],
    };

    const normalizeFlipNear = (angle, ref) => {
      let a = angle;
      while (a - ref > Math.PI) a -= Math.PI * 2;
      while (a - ref < -Math.PI) a += Math.PI * 2;
      return a;
    };

    const startSwitch = (dir) => {
      const n = cards.length;
      const prevActive = activeIdx;
      const nextActive = (activeIdx + dir + n) % n;
      activeIdx = nextActive;

      const fromSlots = cards.map((card, idx) => ({
        x: card.outerGroup.position.x,
        y: card.outerGroup.position.y,
        z: card.outerGroup.position.z,
        yaw: card.outerGroup.rotation.y,
        pitch: card.pitchGroup.rotation.x,
        flipY: card.flipGroup.rotation.y,
        idx,
      }));
      const toSlots = cards.map((_, idx) => ({ ...getRestSlot(idx, nextActive) }));

      // Outgoing card turns face-down cleanly (-dir * PI); incoming unrolls to 0 (face-up).
      fromSlots[prevActive].flipY = normalizeFlipNear(fromSlots[prevActive].flipY, 0);
      toSlots[prevActive].flipY = -dir * Math.PI;

      const incomingTargetBias = dir * Math.PI;
      fromSlots[nextActive].flipY = normalizeFlipNear(
        fromSlots[nextActive].flipY,
        incomingTargetBias
      );
      if (Math.abs(fromSlots[nextActive].flipY) < 0.15) {
        fromSlots[nextActive].flipY = incomingTargetBias;
      }
      toSlots[nextActive].flipY = 0;

      cards.forEach((_, idx) => {
        if (idx !== prevActive && idx !== nextActive) {
          fromSlots[idx].flipY = normalizeFlipNear(fromSlots[idx].flipY, dir * Math.PI);
          toSlots[idx].flipY = dir * Math.PI;
        }
      });

      switchAnim.active = true;
      switchAnim.t = 0;
      switchAnim.dir = dir;
      switchAnim.oldIdx = prevActive;
      switchAnim.newIdx = nextActive;
      switchAnim.fromSlots = fromSlots;
      switchAnim.toSlots = toSlots;
    };

    const setZoomState = (nextZoom) => {
      isZoomed = nextZoom;
      setZoomed(nextZoom);
      if (!nextZoom) {
        macroTarget = 0;
        setMacroZoomed(false);
      }
      cards[activeIdx].springVel += nextZoom ? 1.8 : -2.6;
    };

    controlsRef.current = {
      setZoom: setZoomState,
      toggleMacroZoom: () => {
        if (!isZoomed) {
          setZoomState(true);
          macroTarget = 0.72;
          setMacroZoomed(true);
          return;
        }
        const nextMacro = macroTarget > 0.25 ? 0 : 0.75;
        macroTarget = nextMacro;
        setMacroZoomed(nextMacro > 0.25);
      },
    };

    // Raycaster & pre-allocated temporary vectors for zero per-frame allocations.
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    const clickNdcVec = new THREE.Vector2(0, 0);
    const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const tableDirNorm = new THREE.Vector3(0, 5.8, 1.05).normalize();
    const camBaseTemp = new THREE.Vector3();
    const rayHit = new THREE.Vector3();
    const springSpot = new THREE.Vector3(0, 0.2, 0.2);
    const desiredSpot = new THREE.Vector3(0, 0.2, 0.2);
    const spotVel = new THREE.Vector3();

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      const aspect = width / height;
      camera.aspect = aspect;
      camera.fov = aspect < 0.9 ? 46 : 40;
      camera.updateProjectionMatrix();

      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      // Top-to-bottom framing: make the front tarot card large and readable right on table overview without clicking.
      const distH = 2.08 / tanHalfFov;
      const distW = 2.75 / (tanHalfFov * Math.max(aspect, 0.42));
      tableCamDist = Math.max(distH, distW);

      // First-click inspection pulls card right up to comfortable close-reading distance.
      const inspectH = 1.66 / tanHalfFov;
      const inspectW = 1.18 / (tanHalfFov * Math.max(aspect, 0.42));
      baseInspectDist = Math.max(inspectH, inspectW);

      // Update camera base orientation vector along normalized top-down angle (0, 5.8, 1.05).
      camAnchor.copy(lookTarget).addScaledVector(tableDirNorm, tableCamDist);
      camera.position.copy(camAnchor);
      camera.lookAt(lookTarget);

      camera.updateMatrixWorld();
      camPitch = camera.rotation.x;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85));
      renderer.setSize(width, height);
    };

    const handlePointerMove = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointerNdc.y = clamp(-((event.clientY - rect.top) / rect.height) * 2 + 1, -1, 1);

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      }

      raycaster.setFromCamera(pointerNdc, camera);
      const cardHits = raycaster.intersectObjects(cardHitMeshes, false);

      if (raycaster.ray.intersectPlane(tablePlane, rayHit)) {
        desiredSpot.set(clamp(rayHit.x, -4.5, 4.5), 0.18, clamp(rayHit.z, -3.5, 3.5));
      }

      const targetEl = event.target instanceof Element ? event.target : null;
      const domInteractive = Boolean(targetEl?.closest("a, button"));
      const sideEdge = Math.abs(pointerNdc.x) > (isZoomed ? 0.27 : 0.25);
      setCursorHovered(domInteractive || cardHits.length > 0 || sideEdge);
    };

    const handlePointerDown = (event) => {
      if (event.button !== 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const clickNdcX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const clickNdcY = clamp(-((event.clientY - rect.top) / rect.height) * 2 + 1, -1, 1);
      clickNdcVec.set(clickNdcX, clickNdcY);
      raycaster.setFromCamera(clickNdcVec, camera);

      const cardHits = raycaster.intersectObjects(cardHitMeshes, false);

      if (isZoomed) {
        const onOuterEdge = Math.abs(clickNdcX) > 0.42;
        if (onOuterEdge) {
          startSwitch(clickNdcX > 0 ? 1 : -1);
          return;
        }
        if (cardHits.length > 0 && cardHits[0].object.userData.cardIndex === activeIdx) {
          // Clicking the centered zoomed card lays it gently back down on the wooden table.
          setZoomState(false);
          return;
        }
        if (Math.abs(clickNdcX) > 0.18) {
          startSwitch(clickNdcX > 0 ? 1 : -1);
          return;
        }
        setZoomState(false);
        return;
      }

      // Tabletop Overview clicks:
      if (cardHits.length > 0) {
        const hitIdx = cardHits[0].object.userData.cardIndex;
        if (hitIdx === activeIdx) {
          setZoomState(true);
          return;
        }
        const n = cards.length;
        const isRight = hitIdx === (activeIdx + 1) % n;
        startSwitch(isRight ? 1 : -1);
        return;
      }

      if (clickNdcX > 0.22) {
        startSwitch(1);
      } else if (clickNdcX < -0.22) {
        startSwitch(-1);
      }
    };

    const handleWheel = (event) => {
      event.preventDefault();
      if (!isZoomed && event.deltaY < 0) {
        setZoomState(true);
        return;
      }
      if (isZoomed) {
        const next = clamp(macroTarget - event.deltaY * 0.0014, 0, 1);
        macroTarget = next;
        setMacroZoomed(next > 0.25);
        if (next <= 0.001 && event.deltaY > 18) {
          setZoomState(false);
        }
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "ArrowRight") startSwitch(1);
      else if (event.key === "ArrowLeft") startSwitch(-1);
      else if (event.key === "Escape" && isZoomed) setZoomState(false);
      else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setZoomState(!isZoomed);
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    renderer.domElement.addEventListener("pointerdown", handlePointerDown, { passive: true });
    renderer.domElement.addEventListener("wheel", handleWheel, { passive: false });
    resize();

    let frameId = 0;
    let prevTime = performance.now();
    let entryProgress = 0;

    const inspectWorld = new THREE.Vector3();
    const restWorld = new THREE.Vector3();

    const enforceTableClearance = (card, minClearance = 0.014) => {
      card.outerGroup.updateMatrixWorld(true);
      const e = card.flipGroup.matrixWorld.elements;
      const downReach =
        Math.abs(e[1]) * (CARD_W * 0.5) +
        Math.abs(e[5]) * (CARD_H * 0.5) +
        Math.abs(e[9]) * (CARD_THICK * 0.5);
      const minY = downReach + minClearance;
      if (card.outerGroup.position.y < minY) {
        card.outerGroup.position.y = minY;
      }
    };

    const animate = (now) => {
      const dt = Math.min((now - prevTime) / 1000, 0.032);
      prevTime = now;
      const elapsed = now / 1000;

      entryProgress = Math.min(1, entryProgress + dt * 1.55);
      const entryEase = 1 - Math.pow(1 - entryProgress, 3);

      // Smooth cursor lantern spring.
      const sx = 120 * (desiredSpot.x - springSpot.x) - 17 * spotVel.x;
      const sy = 120 * (desiredSpot.z - springSpot.z) - 17 * spotVel.y;
      spotVel.x += sx * dt;
      spotVel.y += sy * dt;
      springSpot.x += spotVel.x * dt;
      springSpot.z += spotVel.y * dt;

      // Candle subtle warm flicker.
      candleGlow.intensity =
        4.3 + Math.sin(elapsed * 7.2) * 0.35 + Math.sin(elapsed * 23) * 0.14;
      flame.scale.set(
        1 + Math.sin(elapsed * 16) * 0.08,
        1 + Math.sin(elapsed * 19) * 0.14,
        1
      );

      // Smooth zoom and macro-inspection transitions.
      const zoomGoal = isZoomed ? 1 : 0;
      zoomProgress += (zoomGoal - zoomProgress) * Math.min(1, dt * 6.8);
      macroProgress += (macroTarget - macroProgress) * Math.min(1, dt * 6.5);

      // Keep camera high enough above table during inspection so zoomed card floats far above oak planks.
      const dynamicCamDist =
        tableCamDist * (1 - zoomProgress * 0.02) + (1 - entryEase) * 1.35;
      camBaseTemp.copy(lookTarget).addScaledVector(tableDirNorm, dynamicCamDist);
      camera.position.x = camBaseTemp.x + pointerNdc.x * 0.24;
      camera.position.y = camBaseTemp.y + pointerNdc.y * 0.14;
      camera.position.z = camBaseTemp.z;
      camera.lookAt(lookTarget);
      camera.updateMatrixWorld();

      camForward.set(0, 0, -1).applyQuaternion(camera.quaternion);
      camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
      camUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
      camPitch = camera.rotation.x;

      lantern.position.set(
        springSpot.x * 0.35,
        4.9 + zoomProgress * 0.8,
        2.1 + springSpot.z * 0.25
      );
      lantern.target.position.set(
        springSpot.x * (1 - zoomProgress * 0.72),
        0.18 + zoomProgress * 1.6,
        springSpot.z * (1 - zoomProgress * 0.72)
      );
      lantern.target.updateMatrixWorld();

      // Advance active 3D flip switch choreography.
      let arcLiftOld = 0;
      let arcLiftNew = 0;
      let flipSwell = 0;
      let switchEaseT = 1;
      if (switchAnim.active) {
        switchAnim.t = Math.min(1, switchAnim.t + dt * 1.48);
        const rawT = switchAnim.t;
        // Quintic ease in-out for physical weight & snap.
        switchEaseT =
          rawT < 0.5
            ? 16 * rawT * rawT * rawT * rawT * rawT
            : 1 - Math.pow(-2 * rawT + 2, 5) * 0.5;

        for (let i = 0; i < cards.length; i++) {
          const from = switchAnim.fromSlots[i];
          const to = switchAnim.toSlots[i];
          currentPose[i].x = THREE.MathUtils.lerp(from.x, to.x, switchEaseT);
          currentPose[i].y = THREE.MathUtils.lerp(from.y, to.y, switchEaseT);
          currentPose[i].z = THREE.MathUtils.lerp(from.z, to.z, switchEaseT);
          currentPose[i].yaw = THREE.MathUtils.lerp(from.yaw, to.yaw, switchEaseT);
          currentPose[i].pitch = THREE.MathUtils.lerp(from.pitch, to.pitch, switchEaseT);
          currentPose[i].flipY = THREE.MathUtils.lerp(from.flipY, to.flipY, switchEaseT);
        }

        const bell = Math.sin(rawT * Math.PI);
        arcLiftOld = bell * 0.68;
        arcLiftNew = bell * 1.24;
        flipSwell = bell * Math.exp(-rawT * 0.8) * 0.14;

        if (switchAnim.t >= 1) {
          switchAnim.active = false;
          cards[switchAnim.newIdx].springVel += 2.6;
          cards[switchAnim.oldIdx].springVel -= 2.2;
        }
      }

      // Compute close-up inspection perch hovering cleanly near viewer and well above tabletop.
      const activeDist = baseInspectDist * (1 - macroProgress * 0.28);
      const panScale = 0.22 + macroProgress * 0.78;
      inspectWorld
        .copy(camera.position)
        .addScaledVector(camForward, activeDist)
        .addScaledVector(camRight, -pointerNdc.x * (0.05 + macroProgress * 0.42))
        .addScaledVector(camUp, -0.02 - pointerNdc.y * (0.12 + macroProgress * 0.65));

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const pose = currentPose[i];

        // Spring rebound physics on landing/clicking.
        const springF = -135 * card.springBounce - 11.5 * card.springVel;
        card.springVel += springF * dt;
        card.springBounce += card.springVel * dt;

        const isActiveCard = i === activeIdx;
        const isOutgoingCard = switchAnim.active && i === switchAnim.oldIdx;
        const isIncomingCard = switchAnim.active && i === switchAnim.newIdx;

        let worldX = pose.x;
        let worldY = pose.y + card.springBounce * 0.03;
        let worldZ = pose.z;
        const pitchX = pose.pitch;
        const yawY = pose.yaw;
        const flipY = pose.flipY;

        if (isOutgoingCard) {
          const bell = switchAnim.active ? Math.sin(switchAnim.t * Math.PI) : 0;
          if (zoomProgress > 0.04) {
            worldX = THREE.MathUtils.lerp(pose.x, worldX - switchAnim.dir * 0.32, bell * 0.5);
            worldY += arcLiftOld * 0.85;
            worldZ += bell * 0.36;
          } else {
            worldY += arcLiftOld;
            worldZ += arcLiftOld * 0.28;
          }
        } else if (isIncomingCard) {
          worldY += arcLiftNew * (1 - zoomProgress * 0.45);
        }

        if (isActiveCard && zoomProgress > 0.001) {
          restWorld.set(worldX, worldY, worldZ);
          // Lead lift height before upright tilt so card clears above stack & never clips tabletop.
          const zEase = zoomProgress * zoomProgress * (3 - 2 * zoomProgress);
          const flightMix = zEase * (isIncomingCard ? switchEaseT : 1);
          const liftPosMix = 1 - Math.pow(1 - flightMix, 2.15);
          const liftRotMix = flightMix * flightMix * (3 - 2 * flightMix);
          const liftBumpY = Math.sin(flightMix * Math.PI) * 0.44;
          const arcOut = isIncomingCard ? Math.sin(switchAnim.t * Math.PI) * 0.42 : 0;

          card.outerGroup.position.lerpVectors(restWorld, inspectWorld, liftPosMix);
          card.outerGroup.position.y += liftBumpY;
          card.outerGroup.position.addScaledVector(camForward, -arcOut);
          card.outerGroup.rotation.y = THREE.MathUtils.lerp(yawY, 0, liftRotMix);

          const handTiltX = pointerNdc.y * (0.045 * panScale) * flightMix;
          const handTiltY = pointerNdc.x * (0.065 * panScale) * flightMix;
          card.pitchGroup.rotation.x = THREE.MathUtils.lerp(
            pitchX,
            camPitch + handTiltX,
            liftRotMix
          );
          card.flipGroup.rotation.y = flipY + handTiltY;
          card.flipGroup.rotation.x =
            Math.sin(elapsed * 1.4 + i) * 0.012 * flightMix + flipSwell;
        } else {
          // Subtle living hover on resting top card vs weighted calm on lower cards.
          const topBreath = isActiveCard ? Math.sin(elapsed * 1.6) * 0.008 : 0;
          card.outerGroup.position.set(worldX, worldY + topBreath, worldZ);
          card.outerGroup.rotation.y = yawY;
          card.pitchGroup.rotation.x = pitchX + (isIncomingCard ? flipSwell : 0);
          card.flipGroup.rotation.y = flipY;
          card.flipGroup.rotation.x = 0;
        }

        // Physical tabletop floor guard so no card edge ever passes through wooden desk (y = 0).
        enforceTableClearance(card, isActiveCard && zoomProgress < 0.15 ? 0.055 : 0.014);
      }

      // Drift ambient dust specks softly through candlelit air.
      const dAttr = dustGeo.attributes.position.array;
      for (let i = 0; i < dustCount; i++) {
        const idx = i * 3;
        dAttr[idx + 1] += dustSpd[i] * dt;
        dAttr[idx] += Math.sin(elapsed * 0.55 + i) * 0.0014;
        if (dAttr[idx + 1] > 4.2) dAttr[idx + 1] = 0.25;
      }
      dustGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("keydown", handleKeyDown);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("wheel", handleWheel);

      scene.traverse((obj) => {
        if (obj.isMesh || obj.isPoints) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });

      woodTextures.map.dispose();
      woodTextures.bumpMap.dispose();
      woodTextures.roughnessMap.dispose();
      backTextures.map.dispose();
      backTextures.bumpMap.dispose();
      backTextures.roughnessMap.dispose();
      backTextures.metalnessMap.dispose();
      frontTextureSets.forEach((ft) => {
        ft.map.dispose();
        ft.bumpMap.dispose();
        ft.roughnessMap.dispose();
        ft.metalnessMap.dispose();
      });
      dustSprite.dispose();
      envRT.dispose();
      scene.environment = null;

      disposeSafeRenderer(renderer);
    };
  }, [displayFontFamily, bodyFontFamily, fallbackToLite]);

  return (
    <main className="skills-room">
      <div ref={mountRef} className="skills-three-mount" />

      {/* Hidden font preloader nodes ensure WebFonts download eagerly for HTML Canvas card rendering. */}
      <div className="font-preloader" aria-hidden="true">
        <span style={{ fontFamily: displayFontFamily, fontWeight: 700 }}>ARCANA I FULLSTACK</span>
        <span style={{ fontFamily: bodyFontFamily, fontWeight: 600 }}>Cybersecurity MERN</span>
      </div>

      <div
        ref={cursorRef}
        className={`skills-cursor ${cursorHovered ? "is-target" : ""}`}
        aria-hidden="true"
      >
        <span />
      </div>

      <header className="skills-hud-top">
        <Link href="/" className="brand-mark">
          <span className="brand-symbol">
            <Image
              src="/logo-chrome.png"
              alt="Luv Agarwal Crest"
              width={26}
              height={26}
              className="brand-logo-img"
            />
          </span>
          <span className="brand-stack">
            <span className="brand-name">THE UNKNOWN ROOM</span>
            <span className="brand-sub">← RETURN TO WALL</span>
          </span>
        </Link>

        <nav className="hud-nav" aria-label="Archive Sections">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`hud-link ${item.active ? "is-active" : ""}`}
            >
              <span>{item.code}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="hud-status">
          <PortfolioModeSwitch variant="immersive" />
        </div>
      </header>

      <div className="skills-hud-bottom">
        <div className="hud-actions-row">
          <span className="hud-hint">
            {zoomed
              ? "CLICK LEFT / RIGHT TO FLIP CARD · CLICK CARD FOR TABLE · SCROLL TO ZOOM"
              : "CLICK CARD TO ZOOM · CLICK LEFT / RIGHT SIDE TO FLIP CARDS"}
          </span>

          <div className="hud-btn-group">
            <button
              type="button"
              className="hud-ctrl-btn"
              onClick={() => controlsRef.current.setZoom(!zoomed)}
            >
              {zoomed ? "[- RETURN TO TABLE]" : "[+ ZOOM CARD]"}
            </button>
            {zoomed && (
              <button
                type="button"
                className="hud-ctrl-btn"
                onClick={() => controlsRef.current.toggleMacroZoom()}
              >
                {macroZoomed ? "[- FIT CARD]" : "[+ READ CLOSER]"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div ref={veilRef} className="entry-veil" aria-hidden="true" />

      <style jsx global>{`
        html,
        body {
          margin: 0;
          padding: 0;
          background: #040303;
          overflow: hidden;
        }
        .skills-room {
          position: relative;
          width: 100%;
          height: 100svh;
          min-height: 580px;
          overflow: hidden;
          background: #050404;
          color: #e7dcc7;
          font-family: var(--font-geist-sans), Arial, Helvetica, sans-serif;
          user-select: none;
        }
        .font-preloader {
          position: fixed;
          opacity: 0;
          pointer-events: none;
          top: -9999px;
          left: -9999px;
        }
        @media (hover: hover) and (pointer: fine) {
          .skills-room,
          .skills-room a,
          .skills-room button {
            cursor: none;
          }
        }
        .skills-three-mount {
          position: absolute;
          inset: 0;
          z-index: 1;
        }
        .skills-three-canvas {
          display: block;
          width: 100%;
          height: 100%;
          outline: none;
        }
        .skills-cursor {
          display: none;
        }
        @media (hover: hover) and (pointer: fine) {
          .skills-cursor {
            display: block;
            position: fixed;
            top: 0;
            left: 0;
            z-index: 40;
            width: 28px;
            height: 28px;
            margin: -14px 0 0 -14px;
            pointer-events: none;
            will-change: transform, width, height;
            border: 1px solid rgba(255, 232, 194, 0.72);
            border-radius: 50%;
            box-shadow: 0 0 12px rgba(255, 210, 148, 0.25);
            transition: width 0.16s ease, height 0.16s ease, margin 0.16s ease,
              border-color 0.16s ease;
          }
          .skills-cursor.is-target {
            width: 38px;
            height: 38px;
            margin: -19px 0 0 -19px;
            border-color: rgba(212, 165, 102, 0.95);
          }
          .skills-cursor::before,
          .skills-cursor::after {
            content: "";
            position: absolute;
            background: rgba(255, 232, 194, 0.72);
          }
          .skills-cursor::before {
            width: 40px;
            height: 1px;
            left: -7px;
            top: 50%;
          }
          .skills-cursor::after {
            height: 40px;
            width: 1px;
            top: -7px;
            left: 50%;
          }
          .skills-cursor span {
            position: absolute;
            width: 3px;
            height: 3px;
            border-radius: 50%;
            background: #ffe8c4;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
          }
        }
        .skills-hud-top {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          z-index: 25;
          padding: 20px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          pointer-events: none;
        }
        .brand-mark {
          pointer-events: auto;
          display: flex;
          align-items: center;
          gap: 11px;
          color: #d9c9ad;
          text-decoration: none;
        }
        .brand-symbol {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          padding: 4px;
          border: 1px solid rgba(220, 198, 160, 0.5);
          background: rgba(12, 10, 9, 0.74);
        }
        .brand-symbol :global(.brand-logo-img) {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .brand-stack {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .brand-name {
          font: 9px var(--font-geist-mono), monospace;
          letter-spacing: 2px;
        }
        .brand-sub {
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.5px;
          color: rgba(212, 185, 138, 0.7);
        }
        .hud-nav {
          pointer-events: auto;
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .hud-link {
          display: inline-flex;
          gap: 5px;
          padding: 5px 10px;
          border: 1px solid rgba(212, 192, 156, 0.16);
          background: rgba(10, 9, 8, 0.65);
          color: rgba(223, 212, 192, 0.62);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.4px;
          text-decoration: none;
          transition: border-color 0.2s ease, color 0.2s ease;
        }
        .hud-link:hover {
          border-color: rgba(212, 185, 138, 0.52);
          color: #f3e6d0;
        }
        .hud-link.is-active {
          border-color: rgba(168, 42, 48, 0.72);
          color: #f3e4cb;
        }
        .hud-status {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(223, 212, 192, 0.56);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.6px;
        }
        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #9f262e;
          box-shadow: 0 0 9px #b92a33;
        }
        .skills-hud-bottom {
          position: absolute;
          left: 50%;
          bottom: 16px;
          transform: translateX(-50%);
          z-index: 25;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          width: max-content;
          max-width: 94%;
          pointer-events: none;
        }
        .hud-actions-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .hud-hint {
          color: rgba(226, 212, 186, 0.72);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.4px;
          text-shadow: 0 2px 10px #000;
          text-align: center;
        }
        .hud-btn-group {
          display: flex;
          gap: 8px;
          pointer-events: auto;
        }
        .hud-ctrl-btn {
          background: rgba(16, 13, 10, 0.78);
          border: 1px solid rgba(190, 162, 114, 0.48);
          border-radius: 3px;
          padding: 4px 10px;
          color: rgba(244, 230, 204, 0.92);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.3px;
          transition: border-color 0.16s ease, background 0.16s ease;
        }
        .hud-ctrl-btn:hover {
          border-color: rgba(224, 186, 128, 0.9);
          background: rgba(36, 26, 18, 0.88);
          color: #fff6e2;
        }
        .entry-veil {
          position: fixed;
          inset: 0;
          z-index: 60;
          background: #020103;
          opacity: 1;
          pointer-events: none;
          transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (max-width: 820px) {
          .skills-hud-top {
            padding: 14px 16px;
            flex-wrap: wrap;
          }
          .hud-nav {
            order: 3;
            width: 100%;
          }
          .hud-hint {
            font-size: 7px;
          }
          .hud-ctrl-btn {
            font-size: 7px;
            padding: 3px 8px;
          }
        }
      `}</style>
    </main>
  );
}
