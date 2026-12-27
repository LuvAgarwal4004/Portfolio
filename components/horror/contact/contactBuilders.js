import * as THREE from "three";

export const CONTACT_ENTRIES = [
  {
    key: "whatsapp",
    code: "1001",
    label: "WhatsApp No.",
    value: "xxx",
    href: null,
  },
  {
    key: "phone",
    code: "1002",
    label: "Phone No.",
    value: "xxx",
    href: null,
  },
  {
    key: "github",
    code: "1003",
    label: "GitHub",
    value: "https://github.com/LuvAgarwal4004",
    href: "https://github.com/LuvAgarwal4004",
  },
  {
    key: "linkedin",
    code: "1004",
    label: "LinkedIn",
    value: "xxx",
    href: null,
  },
];

export function getClickedNotebookContact(uv) {
  if (!uv) return null;
  const canvasX = uv.x * 1440;
  const canvasY = (1 - uv.y) * 980;
  if (canvasX < 80 || canvasX > 716) return null;

  for (let idx = 0; idx < CONTACT_ENTRIES.length; idx++) {
    const baseY = 278 + idx * 162;
    if (canvasY >= baseY - 48 && canvasY <= baseY + 112) {
      return { index: idx, entry: CONTACT_ENTRIES[idx] };
    }
  }
  return null;
}

// Rotary dial geometry constants (angles in dial XY plane, clockwise = negative Z rotation).
export const DIAL_RADIUS = 0.54;
export const HOLE_RING_R = 0.375;
export const HOLE_RADIUS = 0.082;
export const STOP_ANGLE = -0.58; // Brass finger-stop position (~4 o'clock)
export const DIAL_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

export function getDigitBaseAngle(digitIndex) {
  return 0.18 + digitIndex * 0.44;
}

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

function roundRectShape(w, h, r) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const rad = Math.min(r, hw, hh);
  const s = new THREE.Shape();
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

export function makeStudyEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const w = 128;
  const h = 64;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  // Dark gloomy haunted study reflection box with a single warm classical lamp glare.
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#241d17");
  grad.addColorStop(0.5, "#15100c");
  grad.addColorStop(1, "#090705");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const lampHot = ctx.createRadialGradient(96, 20, 2, 96, 20, 24);
  lampHot.addColorStop(0, "rgba(255, 224, 168, 0.95)");
  lampHot.addColorStop(1, "rgba(255, 185, 108, 0)");
  ctx.fillStyle = lampHot;
  ctx.fillRect(66, 0, 62, 46);

  const eq = new THREE.CanvasTexture(c);
  eq.mapping = THREE.EquirectangularReflectionMapping;
  eq.colorSpace = THREE.SRGBColorSpace;
  const rt = pmrem.fromEquirectangular(eq);
  eq.dispose();
  pmrem.dispose();
  return rt;
}

export function makeDeskWoodTextures(maxAniso = 4) {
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

  const rand = seededRand(2841);

  // Dull gloomy antique dark-walnut desk wood (natural oak gloom, not neon orange).
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, "#352216");
  g.addColorStop(0.5, "#3f291b");
  g.addColorStop(1, "#27180f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#989898";
  rCtx.fillRect(0, 0, size, size);

  const plankCount = 6;
  const plankH = size / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const py = p * plankH;
    ctx.fillStyle =
      p % 2 === 0 ? "rgba(74, 48, 30, 0.16)" : "rgba(18, 10, 6, 0.18)";
    ctx.fillRect(0, py, size, plankH);

    for (let i = 0; i < 380; i++) {
      const gy = py + 4 + rand() * (plankH - 8);
      const dark = rand() > 0.42;
      ctx.strokeStyle = dark
        ? `rgba(12, 6, 3, ${0.22 + rand() * 0.28})`
        : `rgba(116, 82, 52, ${0.08 + rand() * 0.12})`;
      ctx.lineWidth = 0.8 + rand() * 2;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const amp = 2.4 + rand() * 5.2;
      const freq = 0.005 + rand() * 0.011;
      const ph = rand() * 10;
      for (let x = 32; x <= size; x += 32) {
        ctx.lineTo(x, gy + Math.sin(x * freq + ph) * amp);
      }
      ctx.stroke();

      bCtx.strokeStyle = dark ? "rgba(86,86,86,0.32)" : "rgba(164,164,164,0.2)";
      bCtx.lineWidth = 1.2;
      bCtx.beginPath();
      bCtx.moveTo(0, gy);
      for (let x = 32; x <= size; x += 32) {
        bCtx.lineTo(x, gy + Math.sin(x * freq + ph) * amp);
      }
      bCtx.stroke();
    }

    if (p > 0) {
      ctx.fillStyle = "rgba(9, 5, 3, 0.92)";
      ctx.fillRect(0, py - 2.5, size, 4);
      bCtx.fillStyle = "#1a1a1a";
      bCtx.fillRect(0, py - 2.5, size, 5);
      rCtx.fillStyle = "#dedede";
      rCtx.fillRect(0, py - 2.5, size, 5);
    }
  }

  // Deep moody edge vignette around study table perimeter.
  const vig = ctx.createRadialGradient(
    size * 0.56,
    size * 0.48,
    size * 0.14,
    size * 0.5,
    size * 0.5,
    size * 0.7
  );
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(8,5,3,0.68)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.anisotropy = maxAniso;
  });
  return { map, bumpMap, roughnessMap };
}

export function makeBakelitePhoneTextures(maxAniso = 4) {
  const s = 512;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");

  const r = document.createElement("canvas");
  r.width = s;
  r.height = s;
  const rCtx = r.getContext("2d");

  const rand = seededRand(9317);

  // Authentic marbled royal mahogany Bakelite swirl (rich deep brown, NOT flat plastic orange!).
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, "#462011");
  g.addColorStop(0.5, "#38180c");
  g.addColorStop(1, "#260f06");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  rCtx.fillStyle = "#484848"; // Glossy vintage Bakelite base
  rCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 420; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rad = 18 + rand() * 55;
    const mg = ctx.createRadialGradient(x, y, 2, x, y, rad);
    mg.addColorStop(
      0,
      rand() > 0.5 ? "rgba(96, 46, 22, 0.14)" : "rgba(22, 8, 4, 0.22)"
    );
    mg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(x, y, rad, rad * 0.45, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine antique surface micro-scratches for realistic patina.
  for (let i = 0; i < 180; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const l = 6 + rand() * 28;
    const a = rand() * Math.PI * 2;
    ctx.strokeStyle = "rgba(18, 8, 4, 0.24)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();

    rCtx.strokeStyle = "rgba(145, 145, 145, 0.35)";
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    rCtx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  const roughnessMap = new THREE.CanvasTexture(r);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  roughnessMap.anisotropy = maxAniso;
  return { map, roughnessMap };
}

export function makeDialScrollPlateTexture(displayFont, maxAniso = 4) {
  const s = 768;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  let currentFont = displayFont;
  let loadedLogo = null;
  let disposed = false;

  const paint = (fontFam, logoImg = loadedLogo) => {
    const ctx = c.getContext("2d");
    const cx = s * 0.5;
    const cy = s * 0.5;

    // Aged off-white porcelain enamel scroll disc.
    const base = ctx.createRadialGradient(cx, cy, 40, cx, cy, s * 0.5);
    base.addColorStop(0, "#f2ead6");
    base.addColorStop(0.68, "#e6d8b9");
    base.addColorStop(1, "#ccb994");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);

    // Delicate inner/outer hairline rings.
    ctx.strokeStyle = "rgba(68, 46, 24, 0.45)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.46, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(104, 74, 38, 0.38)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.25, 0, Math.PI * 2);
    ctx.stroke();

    const canvasHoleRadius = (HOLE_RADIUS / DIAL_RADIUS) * (s * 0.49);
    const canvasRingR = (HOLE_RING_R / DIAL_RADIUS) * (s * 0.49);

    DIAL_DIGITS.forEach((digit, idx) => {
      const a = getDigitBaseAngle(idx);
      const hx = cx + Math.cos(a) * canvasRingR;
      const hy = cy - Math.sin(a) * canvasRingR;

      // Crisp off-white circular recess under each open hole.
      ctx.fillStyle = "#faf3e3";
      ctx.beginPath();
      ctx.arc(hx, hy, canvasHoleRadius * 0.94, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(64, 42, 22, 0.36)";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Deep dark stamped serif digit visible cleanly through each wheel hole.
      ctx.fillStyle = "#120d0a";
      ctx.font = `700 ${Math.round(canvasHoleRadius * 1.18)}px ${fontFam}, Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(digit, hx, hy + 2);
    });

    if (logoImg && logoImg.naturalWidth > 0) {
      const ls = 132;
      ctx.drawImage(logoImg, cx - ls * 0.5, cy - ls * 0.68, ls, ls);
    }

    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "center";
    ctx.fillStyle = "#5c4022";
    ctx.font = `600 16px Georgia, serif`;
    ctx.fillText("EXCHANGE", cx, cy + 48);
    ctx.font = `600 13px Georgia, serif`;
    ctx.fillText("SCROLL CLOCKWISE", cx, cy + 72);
  };

  paint(displayFont, null);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;

  const img = new window.Image();
  img.onload = () => {
    if (disposed) return;
    loadedLogo = img;
    paint(currentFont, loadedLogo);
    tex.needsUpdate = true;
  };
  img.src = "/logo.png";

  return {
    map: tex,
    redraw(nextFont) {
      currentFont = nextFont;
      paint(nextFont, loadedLogo);
      tex.needsUpdate = true;
    },
    dispose() {
      disposed = true;
      tex.dispose();
    },
  };
}

function makeDialCenterCrestTexture(maxAniso = 4) {
  const s = 384;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const cx = s * 0.5;
  const cy = s * 0.5;
  let disposed = false;

  const paintCenter = (logoImg = null) => {
    const ctx = c.getContext("2d");
    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, s * 0.5);
    grad.addColorStop(0, "#f5edd8");
    grad.addColorStop(0.75, "#e6d7b4");
    grad.addColorStop(1, "#c9b388");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

    ctx.strokeStyle = "rgba(68, 46, 24, 0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    if (logoImg && logoImg.naturalWidth > 0) {
      const ls = Math.round(s * 0.62);
      ctx.drawImage(logoImg, cx - ls * 0.5, cy - ls * 0.5, ls, ls);
    }
  };

  paintCenter(null);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;

  const img = new window.Image();
  img.onload = () => {
    if (disposed) return;
    paintCenter(img);
    tex.needsUpdate = true;
  };
  img.src = "/logo.png";

  return {
    map: tex,
    dispose() {
      disposed = true;
      tex.dispose();
    },
  };
}

export function buildRoyalRotaryTelephone(displayFont, maxAniso = 4) {
  const phoneGroup = new THREE.Group();

  const bakeliteTex = makeBakelitePhoneTextures(maxAniso);
  const royalBrownMat = new THREE.MeshStandardMaterial({
    map: bakeliteTex.map,
    roughnessMap: bakeliteTex.roughnessMap,
    roughness: 0.34,
    metalness: 0.12,
  });
  const deepCreviceMat = new THREE.MeshStandardMaterial({
    color: 0x261008,
    roughness: 0.45,
    metalness: 0.18,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb69148,
    roughness: 0.3,
    metalness: 0.88,
  });
  const dialWheelMat = new THREE.MeshStandardMaterial({
    color: 0x5c4627,
    roughness: 0.28,
    metalness: 0.82,
  });
  const cordMat = new THREE.MeshStandardMaterial({
    color: 0x1b100b,
    roughness: 0.88,
    metalness: 0.06,
  });

  // 1. Contoured Sculpted Stepped Mahogany Plinth Base (rounded vintage silhouette).
  const baseShape = roundRectShape(1.74, 1.88, 0.28);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.045,
    bevelSegments: 4,
    curveSegments: 16,
  });
  baseGeo.rotateX(Math.PI * 0.5);
  const baseMesh = new THREE.Mesh(baseGeo, deepCreviceMat);
  baseMesh.position.y = 0.17;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  phoneGroup.add(baseMesh);

  // Turned brass perimeter inlay molding around upper skirt.
  const skirtShape = roundRectShape(1.66, 1.8, 0.24);
  const skirtGeo = new THREE.ExtrudeGeometry(skirtShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 16,
  });
  skirtGeo.rotateX(Math.PI * 0.5);
  const brassSkirt = new THREE.Mesh(skirtGeo, brassMat);
  brassSkirt.position.y = 0.23;
  phoneGroup.add(brassSkirt);

  // Sculpted Upper Rounded Turret Body sitting cleanly on skirt (y = 0.22 .. 0.86).
  const midShape = roundRectShape(1.44, 1.54, 0.34);
  const midGeo = new THREE.ExtrudeGeometry(midShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 5,
    curveSegments: 18,
  });
  midGeo.rotateX(Math.PI * 0.5);
  const midBody = new THREE.Mesh(midGeo, royalBrownMat);
  midBody.position.set(0, 0.56, -0.02);
  midBody.castShadow = true;
  midBody.receiveShadow = true;
  phoneGroup.add(midBody);

  // Sculpted Upper Saddle Dome at Rear supporting the Brass Handset Cradle.
  const saddleShape = roundRectShape(1.18, 0.72, 0.26);
  const saddleGeo = new THREE.ExtrudeGeometry(saddleShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.07,
    bevelSegments: 4,
    curveSegments: 16,
  });
  saddleGeo.rotateX(Math.PI * 0.5);
  const saddleMesh = new THREE.Mesh(saddleGeo, royalBrownMat);
  saddleMesh.position.set(0, 0.88, -0.34);
  saddleMesh.castShadow = true;
  phoneGroup.add(saddleMesh);

  // 2. Sculpted Antique Brass Cradle Forks + Ivory Switch Plungers.
  const cradleY = 0.96;
  const cradleZ = -0.34;
  for (const sx of [-0.42, 0.42]) {
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.09, 0.22, 16),
      brassMat
    );
    neck.position.set(sx, cradleY + 0.07, cradleZ);
    neck.castShadow = true;
    phoneGroup.add(neck);

    // Gracefully curved brass U-cradle arc.
    const forkArc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, cradleY + 0.24, cradleZ - 0.14),
      new THREE.Vector3(sx, cradleY + 0.14, cradleZ),
      new THREE.Vector3(sx, cradleY + 0.24, cradleZ + 0.14),
    ]);
    const forkMesh = new THREE.Mesh(
      new THREE.TubeGeometry(forkArc, 14, 0.026, 8, false),
      brassMat
    );
    forkMesh.castShadow = true;
    phoneGroup.add(forkMesh);

    const plunger = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.1, 10),
      new THREE.MeshStandardMaterial({ color: 0xe6dac0, roughness: 0.35 })
    );
    plunger.position.set(sx * 0.68, cradleY + 0.01, cradleZ + 0.04);
    phoneGroup.add(plunger);
  }

  // 3. Museum-Real Sculpted Lathe Ear & Mouthpiece Cups + Ergonomic Bridge Handset.
  const handsetGroup = new THREE.Group();
  handsetGroup.position.set(0, cradleY + 0.22, cradleZ);

  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.68, -0.02, 0.01),
    new THREE.Vector3(-0.34, 0.13, -0.02),
    new THREE.Vector3(0.34, 0.13, -0.02),
    new THREE.Vector3(0.68, -0.02, 0.01),
  ]);
  const bridgeMesh = new THREE.Mesh(
    new THREE.TubeGeometry(archCurve, 28, 0.068, 14, false),
    royalBrownMat
  );
  bridgeMesh.castShadow = true;
  handsetGroup.add(bridgeMesh);

  // Turned Lathe profile for authentic curved antique bell ear/mouth cup!
  const cupProfile = [
    new THREE.Vector2(0.04, 0.08),
    new THREE.Vector2(0.085, 0.04),
    new THREE.Vector2(0.11, -0.02),
    new THREE.Vector2(0.185, -0.14),
    new THREE.Vector2(0.215, -0.22),
    new THREE.Vector2(0.20, -0.24),
    new THREE.Vector2(0.12, -0.21),
    new THREE.Vector2(0.01, -0.20),
  ];
  const cupGeo = new THREE.LatheGeometry(cupProfile, 28);
  const grilleMat = new THREE.MeshStandardMaterial({
    color: 0x160e0b,
    roughness: 0.72,
    metalness: 0.2,
  });

  for (const hx of [-0.71, 0.71]) {
    const bellGroup = new THREE.Group();
    bellGroup.position.set(hx, -0.05, 0.01);
    bellGroup.rotation.z = hx < 0 ? -0.32 : 0.32;

    const cup = new THREE.Mesh(cupGeo, royalBrownMat);
    cup.castShadow = true;
    bellGroup.add(cup);

    const brassTrimRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.205, 0.018, 10, 28),
      brassMat
    );
    brassTrimRing.rotation.x = Math.PI * 0.5;
    brassTrimRing.position.y = -0.225;
    bellGroup.add(brassTrimRing);

    const acousticGrille = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 20),
      grilleMat
    );
    acousticGrille.rotation.x = Math.PI * 0.5;
    acousticGrille.position.y = -0.205;
    bellGroup.add(acousticGrille);

    handsetGroup.add(bellGroup);
  }
  phoneGroup.add(handsetGroup);

  // Braided dark helical cord curving down cleanly along left oak surface.
  const cordPts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const x = -0.78 - Math.sin(t * Math.PI) * 0.26 + Math.cos(t * 36) * 0.048;
    const y = THREE.MathUtils.lerp(1.02, 0.16, t) + (1 - Math.sin(t * Math.PI)) * 0.01;
    const z = THREE.MathUtils.lerp(-0.34, 0.36, t) + Math.sin(t * 36) * 0.048;
    cordPts.push(new THREE.Vector3(x, y, z));
  }
  const cordMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 72, 0.021, 6, false),
    cordMat
  );
  cordMesh.castShadow = true;
  phoneGroup.add(cordMesh);

  // 4. Elevated Sculpted Rotary Dial Turret Proud of Body — Facing Top-Down Lens!
  const dialMount = new THREE.Group();
  dialMount.position.set(0, 0.68, 0.82);
  dialMount.rotation.x = -0.92; // Steep upward face (~53 deg) completely clear of bodyMesh!

  // Deep turned brass & brown housing cup mounting dial cleanly above bodyMesh (never buried inside!).
  const dialCupBase = new THREE.Mesh(
    new THREE.CylinderGeometry(DIAL_RADIUS + 0.055, DIAL_RADIUS + 0.11, 0.22, 40),
    royalBrownMat
  );
  dialCupBase.rotation.x = Math.PI * 0.5;
  dialCupBase.position.z = 0.02;
  dialCupBase.castShadow = true;
  dialMount.add(dialCupBase);

  const outerBezel = new THREE.Mesh(
    new THREE.TorusGeometry(DIAL_RADIUS + 0.042, 0.044, 14, 48),
    brassMat
  );
  outerBezel.position.z = 0.13;
  outerBezel.castShadow = true;
  dialMount.add(outerBezel);

  // Off-White Vintage Porcelain Enamel Scroll Panel sitting crisply at z = 0.132!
  const dialPlateTex = makeDialScrollPlateTexture(displayFont, maxAniso);
  const plateMat = new THREE.MeshStandardMaterial({
    map: dialPlateTex.map,
    roughness: 0.38,
    metalness: 0.05,
  });
  const plateMesh = new THREE.Mesh(new THREE.CircleGeometry(DIAL_RADIUS + 0.008, 48), plateMat);
  plateMesh.position.z = 0.132;
  plateMesh.receiveShadow = true;
  dialMount.add(plateMesh);

  // Solid OPAQUE Brushed Bronze-Brass Finger Wheel sitting proudly at z = 0.145 with 10 open holes!
  const wheelShape = new THREE.Shape();
  wheelShape.absarc(0, 0, DIAL_RADIUS - 0.01, 0, Math.PI * 2, false);
  for (let k = 0; k < DIAL_DIGITS.length; k++) {
    const a = getDigitBaseAngle(k);
    const hx = Math.cos(a) * HOLE_RING_R;
    const hy = Math.sin(a) * HOLE_RING_R;
    const hole = new THREE.Path();
    hole.absarc(hx, hy, HOLE_RADIUS, 0, Math.PI * 2, true);
    wheelShape.holes.push(hole);
  }

  const wheelGeo = new THREE.ExtrudeGeometry(wheelShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 2,
    curveSegments: 32,
  });

  const fingerWheelGroup = new THREE.Group();
  fingerWheelGroup.position.z = 0.144;
  const wheelMesh = new THREE.Mesh(wheelGeo, dialWheelMat);
  wheelMesh.castShadow = true;
  wheelMesh.receiveShadow = true;
  fingerWheelGroup.add(wheelMesh);

  // Recessed central royal hub leaving center crest crisp inside brass bevel ring.
  const hubRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.016, 10, 28),
    brassMat
  );
  hubRing.position.z = 0.024;
  fingerWheelGroup.add(hubRing);

  const hubCrestTex = makeDialCenterCrestTexture(maxAniso);
  const hubCrestMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.142, 32),
    new THREE.MeshStandardMaterial({
      map: hubCrestTex.map,
      roughness: 0.42,
      metalness: 0.06,
    })
  );
  hubCrestMesh.position.z = 0.032;
  fingerWheelGroup.add(hubCrestMesh);

  // 10 Polished Brass Eyelet Collars framing every open finger hole + hit targets!
  const holeHitMeshes = [];
  const collarGeo = new THREE.TorusGeometry(HOLE_RADIUS + 0.003, 0.011, 8, 24);
  const hitDiscGeo = new THREE.CircleGeometry(HOLE_RADIUS * 1.15, 16);
  const hitDiscMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  DIAL_DIGITS.forEach((digit, idx) => {
    const a = getDigitBaseAngle(idx);
    const hx = Math.cos(a) * HOLE_RING_R;
    const hy = Math.sin(a) * HOLE_RING_R;

    const rim = new THREE.Mesh(collarGeo, brassMat);
    rim.position.set(hx, hy, 0.026);
    fingerWheelGroup.add(rim);

    const hitDisc = new THREE.Mesh(hitDiscGeo, hitDiscMat);
    hitDisc.position.set(hx, hy, 0.036);
    hitDisc.userData = { dialDigit: digit, dialIndex: idx };
    fingerWheelGroup.add(hitDisc);
    holeHitMeshes.push(hitDisc);
  });

  dialMount.add(fingerWheelGroup);

  // Curved Brass Finger-Stop Hook mounted cleanly on outer rim at STOP_ANGLE (~4 o'clock).
  const stopX = Math.cos(STOP_ANGLE) * (DIAL_RADIUS + 0.02);
  const stopY = Math.sin(STOP_ANGLE) * (DIAL_RADIUS + 0.02);
  const stopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(stopX, stopY, 0.135),
    new THREE.Vector3(stopX * 0.84, stopY * 0.84, 0.215),
    new THREE.Vector3(Math.cos(STOP_ANGLE + 0.12) * 0.34, Math.sin(STOP_ANGLE + 0.12) * 0.34, 0.18),
  ]);
  const stopMesh = new THREE.Mesh(
    new THREE.TubeGeometry(stopCurve, 14, 0.022, 8, false),
    brassMat
  );
  stopMesh.castShadow = true;
  dialMount.add(stopMesh);

  phoneGroup.add(dialMount);

  return {
    phoneGroup,
    dialMount,
    fingerWheelGroup,
    handsetGroup,
    holeHitMeshes,
    dialPlateTex,
    hubCrestTex,
    bakeliteTex,
  };
}

export function makeNotebookPagesTextures(displayFont, maxAniso = 4) {
  const w = 1440;
  const h = 980;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = w;
  cCanvas.height = h;
  const ctx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext("2d");

  let currentFont = displayFont;
  let highlightedIdx = -1;

  const drawPages = (dispFont) => {
    currentFont = dispFont;
    const rand = seededRand(4109);

    // Aged antique parchment-tan notebook with warm darker rusty outer vignette so ink pops effortlessly.
    const bg = ctx.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, "#bfa782");
    bg.addColorStop(0.08, "#e6d5b2");
    bg.addColorStop(0.45, "#dfd0ac");
    bg.addColorStop(0.5, "#6b5438"); // Deep central gutter shadow!
    bg.addColorStop(0.55, "#dfd0ac");
    bg.addColorStop(0.92, "#e8d7b5");
    bg.addColorStop(1, "#baa27c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    bCtx.fillStyle = "#848484";
    bCtx.fillRect(0, 0, w, h);

    // Aged patina specks & oxidized iron rust mottling along edges.
    for (let i = 0; i < 2200; i++) {
      const px = rand() * w;
      const py = rand() * h;
      const inText = px > 770 && px < 1370 && py > 180 && py < 835;
      const alpha = inText ? 0.025 : 0.07 + rand() * 0.12;
      ctx.fillStyle =
        rand() > 0.35
          ? `rgba(104, 56, 22, ${alpha})`
          : `rgba(42, 28, 16, ${alpha * 0.85})`;
      ctx.fillRect(px, py, 2 + rand() * 6, 1.5 + rand() * 4);
    }

    // Coffee ring stain on upper-left page & heavy rust corners!
    ctx.save();
    ctx.strokeStyle = "rgba(86, 44, 18, 0.24)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(245, 725, 68, 0.2, Math.PI * 1.75);
    ctx.stroke();
    ctx.restore();

    for (const [rx, ry, rr, a] of [
      [70, 85, 130, 0.38],
      [60, h - 75, 145, 0.42],
      [w - 75, 80, 130, 0.36],
      [w - 80, h - 80, 150, 0.42],
      [w * 0.5, 160, 85, 0.28],
      [w * 0.5, h - 180, 95, 0.3],
    ]) {
      const rg = ctx.createRadialGradient(rx, ry, 6, rx, ry, rr);
      rg.addColorStop(0, `rgba(88, 38, 14, ${a})`);
      rg.addColorStop(0.65, `rgba(116, 62, 26, ${a * 0.45})`);
      rg.addColorStop(1, "rgba(116, 62, 26, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vintage ledger horizontal rules + vertical margin lines.
    ctx.strokeStyle = "rgba(74, 82, 98, 0.28)";
    ctx.lineWidth = 1.6;
    for (let y = 178; y <= h - 76; y += 54) {
      ctx.beginPath();
      ctx.moveTo(64, y);
      ctx.lineTo(w * 0.5 - 38, y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(w * 0.5 + 38, y);
      ctx.lineTo(w - 64, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(128, 34, 30, 0.38)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(130, 64);
    ctx.lineTo(130, h - 54);
    ctx.moveTo(w * 0.5 + 94, 64);
    ctx.lineTo(w * 0.5 + 94, h - 54);
    ctx.stroke();

    // ---------------- LEFT PAGE: READABLE INK CONTACTS ----------------
    const leftStartX = 150;
    ctx.textAlign = "left";
    ctx.fillStyle = "#661816";
    ctx.font = `700 22px ${dispFont}, Georgia, serif`;
    ctx.fillText("VERIFIED CHANNELS · LUV AGARWAL", leftStartX, 118);

    ctx.fillStyle = "#120d0a";
    ctx.font = `700 44px ${dispFont}, Georgia, serif`;
    ctx.fillText("MY CONTACTS", leftStartX, 168);

    CONTACT_ENTRIES.forEach((entry, idx) => {
      const baseY = 278 + idx * 162;
      const isLink = Boolean(entry.href);
      const isHighlighted = idx === highlightedIdx;

      if (isHighlighted) {
        ctx.save();
        ctx.fillStyle = "rgba(156, 36, 22, 0.14)";
        ctx.fillRect(136, baseY - 40, 542, isLink ? 142 : 116);
        ctx.strokeStyle = "rgba(138, 22, 18, 0.85)";
        ctx.lineWidth = 3.2;
        ctx.strokeRect(136, baseY - 40, 542, isLink ? 142 : 116);
        ctx.restore();
      }

      ctx.textAlign = "left";
      ctx.fillStyle = isHighlighted ? "#7a1410" : "#4d2817";
      ctx.font = `700 28px ${dispFont}, Georgia, serif`;
      ctx.fillText(`${entry.label} —`, leftStartX, baseY);

      // Stamped 4-digit rotary dial code badge beside every channel.
      const badgeW = 136;
      const badgeH = 34;
      const badgeX = 668 - badgeW;
      const badgeY = baseY - 26;
      ctx.save();
      ctx.fillStyle = isHighlighted ? "rgba(128, 20, 18, 0.94)" : "rgba(38, 22, 14, 0.88)";
      ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
      ctx.strokeStyle = isHighlighted ? "#f0c975" : "rgba(132, 46, 28, 0.88)";
      ctx.lineWidth = isHighlighted ? 2.4 : 1.6;
      ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);
      ctx.fillStyle = isHighlighted ? "#fff1d0" : "#ecd5ac";
      ctx.font = `700 20px "Courier New", monospace`;
      ctx.textAlign = "center";
      ctx.fillText(`DIAL ${entry.code}`, badgeX + badgeW * 0.5, badgeY + 23);
      ctx.restore();

      ctx.textAlign = "left";
      ctx.fillStyle = isLink ? "#102046" : "#0b0806";
      const valFont =
        entry.value.length > 26
          ? `700 25px "Courier New", monospace`
          : `700 42px "Courier New", monospace`;
      ctx.font = valFont;
      ctx.fillText(entry.value, leftStartX, baseY + 52);

      if (isLink) {
        const uw = ctx.measureText(entry.value).width;
        ctx.strokeStyle = "#142a5c";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(leftStartX, baseY + 60);
        ctx.lineTo(leftStartX + uw, baseY + 60);
        ctx.stroke();

        ctx.fillStyle = "#6e1c1c";
        ctx.font = `700 17px "Courier New", monospace`;
        ctx.fillText(`[CLICK OR DIAL ${entry.code} TO OPEN]`, leftStartX, baseY + 86);
      }
    });

    ctx.fillStyle = "rgba(28, 18, 12, 0.82)";
    ctx.font = `italic 600 26px Georgia, serif`;
    ctx.fillText("— Luv Agarwal, Kolkata", leftStartX + 120, h - 72);

    // ---------------- RIGHT PAGE ----------------
    const rightStartX = w * 0.5 + 114;
    ctx.textAlign = "left";
    ctx.fillStyle = "#4d1d12";
    ctx.font = `700 22px ${dispFont}, Georgia, serif`;
    ctx.fillText("ARCHIVE FILE · 005", rightStartX, 118);

    ctx.fillStyle = "#16110d";
    ctx.font = `700 44px ${dispFont}, Georgia, serif`;
    ctx.fillText("FIELD LEDGER", rightStartX, 168);

    ctx.fillStyle = "#221a14";
    ctx.font = `600 26px Georgia, serif`;
    [
      "Direct transmission channels",
      "recorded inside this rust-bound",
      "notebook.",
      "",
      "Dial any 4-digit code beside",
      "a channel on the rotary wheel",
      "(or press 0-9) to zoom straight",
      "to it & launch linked channels.",
    ].forEach((line, idx) => {
      if (line) ctx.fillText(line, rightStartX, 274 + idx * 54);
    });

    // Subtle crimson wax seal mark bottom right.
    ctx.save();
    ctx.translate(rightStartX + 305, 795);
    ctx.strokeStyle = "rgba(104, 24, 20, 0.55)";
    ctx.lineWidth = 3;
    ctx.strokeRect(-110, -28, 220, 56);
    ctx.fillStyle = "rgba(104, 24, 20, 0.65)";
    ctx.font = `700 20px "Courier New", monospace`;
    ctx.textAlign = "center";
    ctx.fillText("LINE LOG // 26", 0, 7);
    ctx.restore();
  };

  drawPages(displayFont);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  bumpMap.anisotropy = maxAniso;

  return {
    map,
    bumpMap,
    redraw(nextFont) {
      drawPages(nextFont);
      map.needsUpdate = true;
    },
    setHighlightedIndex(nextIndex) {
      const normalized = typeof nextIndex === "number" ? nextIndex : -1;
      if (normalized === highlightedIdx) return;
      highlightedIdx = normalized;
      drawPages(currentFont);
      map.needsUpdate = true;
    },
  };
}

export function buildRustyNotebook(displayFont, maxAniso = 4) {
  const nbGroup = new THREE.Group();

  const rustCoverMat = new THREE.MeshStandardMaterial({
    color: 0x2c1910,
    roughness: 0.84,
    metalness: 0.2,
  });
  const rustMetalMat = new THREE.MeshStandardMaterial({
    color: 0x5c2f18,
    roughness: 0.68,
    metalness: 0.78,
  });

  const bookW = 3.24;
  const bookD = 2.28;

  // Hard leather outer covers + brass/iron strap buckle.
  const coverMesh = new THREE.Mesh(
    new THREE.BoxGeometry(bookW + 0.16, 0.055, bookD + 0.14),
    rustCoverMat
  );
  coverMesh.position.y = 0.028;
  coverMesh.castShadow = true;
  coverMesh.receiveShadow = true;
  nbGroup.add(coverMesh);

  // Sculpted oxidized iron corner clasps.
  const cornerGeo = new THREE.BoxGeometry(0.22, 0.074, 0.22);
  for (const [cx, cz] of [
    [-bookW * 0.5 - 0.01, -bookD * 0.5],
    [bookW * 0.5 + 0.01, -bookD * 0.5],
    [-bookW * 0.5 - 0.01, bookD * 0.5],
    [bookW * 0.5 + 0.01, bookD * 0.5],
  ]) {
    const cg = new THREE.Mesh(cornerGeo, rustMetalMat);
    cg.position.set(cx, 0.038, cz);
    cg.castShadow = true;
    nbGroup.add(cg);
  }

  // Multi-layered aged page thickness underneath (gives fanned stacked edges!).
  const pageEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xc2af8c,
    roughness: 0.92,
  });
  for (let layer = 0; layer < 3; layer++) {
    const shrink = layer * 0.035;
    for (const side of [-1, 1]) {
      const stackSheet = new THREE.Mesh(
        new THREE.BoxGeometry(bookW * 0.485 - shrink, 0.032, bookD - 0.04 - shrink * 0.5),
        pageEdgeMat
      );
      stackSheet.position.set(side * (bookW * 0.248), 0.068 + layer * 0.026, 0);
      stackSheet.castShadow = true;
      stackSheet.receiveShadow = true;
      nbGroup.add(stackSheet);
    }
  }

  // Gently arched top open page spread (flatter slightly in center right so top-down text reads cleanly!).
  const pageGeo = new THREE.PlaneGeometry(bookW, bookD, 44, 18);
  pageGeo.rotateX(-Math.PI * 0.5);
  const pPos = pageGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const x = pPos.getX(i);
    const z = pPos.getZ(i);
    const normX = Math.abs(x) / (bookW * 0.5);
    const archY = Math.sin(normX * Math.PI) * 0.075 + (1 - Math.exp(-normX * 8)) * 0.045;
    let cornerLift = 0;
    if (x > 0.72 && z > 0.55) {
      cornerLift = (x - 0.72) * (z - 0.55) * 0.14;
    }
    pPos.setY(i, 0.135 + archY + cornerLift);
  }
  pageGeo.computeVertexNormals();

  const pagesTex = makeNotebookPagesTextures(displayFont, maxAniso);
  const pageMat = new THREE.MeshStandardMaterial({
    map: pagesTex.map,
    bumpMap: pagesTex.bumpMap,
    bumpScale: 0.008,
    roughness: 0.88,
    metalness: 0.02,
  });
  const pagesMesh = new THREE.Mesh(pageGeo, pageMat);
  pagesMesh.castShadow = true;
  pagesMesh.receiveShadow = true;
  pagesMesh.userData = { isNotebook: true };
  nbGroup.add(pagesMesh);

  // Twin rusted iron binding coils down the center spine crease.
  const ringGeo = new THREE.TorusGeometry(0.066, 0.013, 8, 16, Math.PI * 1.45);
  for (let z = -bookD * 0.4; z <= bookD * 0.41; z += 0.25) {
    const ring = new THREE.Mesh(ringGeo, rustMetalMat);
    ring.position.set(0, 0.142, z);
    ring.rotation.y = Math.PI * 0.5;
    ring.rotation.z = -0.3;
    ring.castShadow = true;
    nbGroup.add(ring);
  }

  // Frayed crimson bookmark ribbon trailing off lower edge.
  const ribbonMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.008, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x561614, roughness: 0.94 })
  );
  ribbonMesh.position.set(0.28, 0.075, bookD * 0.5 + 0.12);
  ribbonMesh.rotation.y = 0.18;
  nbGroup.add(ribbonMesh);

  const getContactWorldPoint = (index) => {
    const safeIdx = Math.max(0, Math.min(CONTACT_ENTRIES.length - 1, index));
    const canvasX = 408;
    const canvasY = 278 + safeIdx * 162 + 30;
    const localX = (canvasX / 1440 - 0.5) * bookW;
    const localZ = (canvasY / 980 - 0.5) * bookD;
    const normX = Math.abs(localX) / (bookW * 0.5);
    const localY = 0.135 + Math.sin(normX * Math.PI) * 0.075 + (1 - Math.exp(-normX * 8)) * 0.045;
    nbGroup.updateMatrixWorld(true);
    return nbGroup.localToWorld(new THREE.Vector3(localX, localY, localZ));
  };

  return {
    nbGroup,
    pagesMesh,
    coverMesh,
    pagesTex,
    getContactWorldPoint,
  };
}

export function buildClassicalLamp() {
  const lampGroup = new THREE.Group();

  const agedBrassMat = new THREE.MeshStandardMaterial({
    color: 0xa27e3d,
    roughness: 0.34,
    metalness: 0.88,
  });
  const darkBaseMat = new THREE.MeshStandardMaterial({
    color: 0x2f2012,
    roughness: 0.48,
    metalness: 0.72,
  });

  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.7, 0.16, 24),
    darkBaseMat
  );
  baseDisc.position.y = 0.08;
  baseDisc.castShadow = true;
  lampGroup.add(baseDisc);

  const neckCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.32, 0.24, 18),
    agedBrassMat
  );
  neckCollar.position.y = 0.28;
  lampGroup.add(neckCollar);

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.36, 0),
    new THREE.Vector3(0.08, 1.55, 0.05),
    new THREE.Vector3(-0.35, 2.52, 0.24),
    new THREE.Vector3(-0.92, 2.26, 0.46),
  ]);
  const stemMesh = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 24, 0.055, 10, false),
    agedBrassMat
  );
  stemMesh.castShadow = true;
  lampGroup.add(stemMesh);

  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(-0.92, 2.04, 0.46);
  shadeGroup.rotation.z = 0.16;
  shadeGroup.rotation.x = 0.1;

  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xd6ba88,
    emissive: new THREE.Color(0xffae4a),
    emissiveIntensity: 0.85,
    roughness: 0.88,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.96, 0.72, 24, 1, true),
    shadeMat
  );
  shadeGroup.add(shade);

  const shadeTopRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.024, 8, 24),
    agedBrassMat
  );
  shadeTopRim.rotation.x = Math.PI * 0.5;
  shadeTopRim.position.y = 0.36;
  shadeGroup.add(shadeTopRim);

  const shadeBotRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.026, 8, 28),
    agedBrassMat
  );
  shadeBotRim.rotation.x = Math.PI * 0.5;
  shadeBotRim.position.y = -0.36;
  shadeGroup.add(shadeBotRim);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 12), agedBrassMat);
  finial.position.y = 0.44;
  shadeGroup.add(finial);

  const bulbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xffdf9a })
  );
  bulbMesh.position.y = -0.08;
  shadeGroup.add(bulbMesh);

  lampGroup.add(shadeGroup);

  return {
    lampGroup,
    shadeLocalBulbWorld: new THREE.Vector3(-0.92, 1.96, 0.46),
  };
}
