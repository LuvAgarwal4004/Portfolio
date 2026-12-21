import * as THREE from "three";

export const CONTACT_ENTRIES = [
  {
    key: "whatsapp",
    label: "WhatsApp No.",
    value: "xxx",
    href: null,
  },
  {
    key: "phone",
    label: "Phone No.",
    value: "xxx",
    href: null,
  },
  {
    key: "github",
    label: "GitHub",
    value: "https://github.com/LuvAgarwal4004",
    href: "https://github.com/LuvAgarwal4004",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    value: "xxx",
    href: null,
  },
];

// Rotary dial geometry constants (angles in dial XY plane, clockwise = negative Z rotation).
export const DIAL_RADIUS = 0.56;
export const HOLE_RING_R = 0.385;
export const HOLE_RADIUS = 0.084;
export const STOP_ANGLE = -0.58; // Brass finger-stop position (~4 o'clock)
export const DIAL_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

export function getDigitBaseAngle(digitIndex) {
  // Digit 1 starts above finger stop (+0.18 rad), wrapping counter-clockwise to 0 at +4.14 rad.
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

export function makeStudyEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const w = 128;
  const h = 64;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#68553f");
  grad.addColorStop(0.45, "#423326");
  grad.addColorStop(0.58, "#2b1f16");
  grad.addColorStop(1, "#18110c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Warm classical lamp reflection hotspot in upper-right.
  const lampHot = ctx.createRadialGradient(94, 22, 2, 94, 22, 28);
  lampHot.addColorStop(0, "rgba(255, 232, 186, 0.96)");
  lampHot.addColorStop(1, "rgba(255, 200, 128, 0)");
  ctx.fillStyle = lampHot;
  ctx.fillRect(62, 0, 66, 52);

  // Soft cloudy daylight / gloomy parlor fill on left.
  const leftWindow = ctx.createRadialGradient(26, 20, 2, 26, 20, 26);
  leftWindow.addColorStop(0, "rgba(220, 214, 202, 0.52)");
  leftWindow.addColorStop(1, "rgba(180, 174, 162, 0)");
  ctx.fillStyle = leftWindow;
  ctx.fillRect(0, 0, 56, 48);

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

  // Rich bright-yet-weathered walnut oak desk top.
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, "#6d482d");
  g.addColorStop(0.5, "#7d5336");
  g.addColorStop(1, "#593821");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#969696";
  rCtx.fillRect(0, 0, size, size);

  const plankCount = 5;
  const plankH = size / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const py = p * plankH;
    ctx.fillStyle =
      p % 2 === 0 ? "rgba(132, 92, 60, 0.16)" : "rgba(46, 26, 14, 0.16)";
    ctx.fillRect(0, py, size, plankH);

    // Sweeping organic wood grain lines.
    for (let i = 0; i < 360; i++) {
      const gy = py + 5 + rand() * (plankH - 10);
      const dark = rand() > 0.42;
      ctx.strokeStyle = dark
        ? `rgba(34, 18, 9, ${0.14 + rand() * 0.22})`
        : `rgba(176, 128, 86, ${0.09 + rand() * 0.14})`;
      ctx.lineWidth = 0.8 + rand() * 2;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const amp = 2.5 + rand() * 5.5;
      const freq = 0.005 + rand() * 0.011;
      const ph = rand() * 10;
      for (let x = 32; x <= size; x += 32) {
        ctx.lineTo(x, gy + Math.sin(x * freq + ph) * amp);
      }
      ctx.stroke();

      bCtx.strokeStyle = dark ? "rgba(92,92,92,0.28)" : "rgba(162,162,162,0.18)";
      bCtx.lineWidth = 1.2;
      bCtx.beginPath();
      bCtx.moveTo(0, gy);
      for (let x = 32; x <= size; x += 32) {
        bCtx.lineTo(x, gy + Math.sin(x * freq + ph) * amp);
      }
      bCtx.stroke();
    }

    if (p > 0) {
      ctx.fillStyle = "rgba(24, 13, 7, 0.86)";
      ctx.fillRect(0, py - 2.5, size, 4);
      bCtx.fillStyle = "#1d1d1d";
      bCtx.fillRect(0, py - 2.5, size, 5);
      rCtx.fillStyle = "#dcdcdc";
      rCtx.fillRect(0, py - 2.5, size, 5);
    }
  }

  // Aged desk blotches & subtle edge vignette keeping center nicely lit.
  const vig = ctx.createRadialGradient(
    size * 0.52,
    size * 0.48,
    size * 0.18,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(24,14,8,0.42)");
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

export function makePlasterWallTextures(maxAniso = 4) {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  const rand = seededRand(6122);

  // Warm lit yet gloomy aged parchment-gray parlor wallpaper.
  const bg = ctx.createRadialGradient(
    size * 0.62,
    size * 0.36,
    60,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  bg.addColorStop(0, "#7f725d");
  bg.addColorStop(0.55, "#5c5142");
  bg.addColorStop(1, "#362e26");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle vertical Victorian wallpaper stripes & damp gloom smudges.
  for (let x = 0; x < size; x += 48) {
    ctx.fillStyle = x % 96 === 0 ? "rgba(32, 24, 18, 0.08)" : "rgba(255, 242, 218, 0.04)";
    ctx.fillRect(x, 0, 22, size);
  }
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(28, 22, 16, ${0.03 + rand() * 0.06})`
        : `rgba(220, 204, 178, ${0.03 + rand() * 0.05})`;
    ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 10, 2 + rand() * 10);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  return { map };
}

export function makeDialScrollPlateTexture(displayFont, maxAniso = 4) {
  const s = 768;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");

  const cx = s * 0.5;
  const cy = s * 0.5;

  // Vintage off-white porcelain enamel dial plate.
  const base = ctx.createRadialGradient(cx, cy, 40, cx, cy, s * 0.5);
  base.addColorStop(0, "#f5edd9");
  base.addColorStop(0.68, "#ede2c8");
  base.addColorStop(1, "#d8c7a4");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, s, s);

  // Subtle brass & sepia ring rules matching off-white antique dials.
  ctx.strokeStyle = "rgba(88, 62, 34, 0.42)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.45, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(128, 96, 52, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.24, 0, Math.PI * 2);
  ctx.stroke();

  // Map 3D dial local (x = cos a, y = sin a) -> canvas coords (cx + r*cos, cy - r*sin)!
  const canvasHoleRadius = (HOLE_RADIUS / DIAL_RADIUS) * (s * 0.48);
  const canvasRingR = (HOLE_RING_R / DIAL_RADIUS) * (s * 0.48);

  DIAL_DIGITS.forEach((digit, idx) => {
    const a = getDigitBaseAngle(idx);
    const hx = cx + Math.cos(a) * canvasRingR;
    const hy = cy - Math.sin(a) * canvasRingR;

    // Subtle off-white sunken seat ring beneath each finger hole.
    ctx.fillStyle = "#faf4e4";
    ctx.beginPath();
    ctx.arc(hx, hy, canvasHoleRadius * 0.92, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(74, 52, 28, 0.32)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Bold black vintage serif digit clearly centered inside hole.
    ctx.fillStyle = "#17120e";
    ctx.font = `700 ${Math.round(canvasHoleRadius * 1.15)}px ${displayFont}, Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(digit, hx, hy + 2);
  });

  // Central Royal Exchange Crest Label.
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  ctx.fillStyle = "#4d351d";
  ctx.font = `700 26px ${displayFont}, Georgia, serif`;
  ctx.fillText("L. A.", cx, cy - 12);
  ctx.fillStyle = "#6c5032";
  ctx.font = `600 16px Georgia, serif`;
  ctx.fillText("EXCHANGE", cx, cy + 16);
  ctx.font = `600 13px Georgia, serif`;
  ctx.fillText("CLOCKWISE", cx, cy + 40);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return {
    map: tex,
    redraw(nextFont) {
      const nCtx = c.getContext("2d");
      // Clear & repaint crisp off-white dial plate cleanly.
      nCtx.clearRect(0, 0, s, s);
      nCtx.fillStyle = base;
      nCtx.fillRect(0, 0, s, s);
      nCtx.strokeStyle = "rgba(88, 62, 34, 0.42)";
      nCtx.lineWidth = 4;
      nCtx.beginPath();
      nCtx.arc(cx, cy, s * 0.45, 0, Math.PI * 2);
      nCtx.stroke();
      nCtx.strokeStyle = "rgba(128, 96, 52, 0.35)";
      nCtx.lineWidth = 2;
      nCtx.beginPath();
      nCtx.arc(cx, cy, s * 0.24, 0, Math.PI * 2);
      nCtx.stroke();

      DIAL_DIGITS.forEach((digit, idx) => {
        const a = getDigitBaseAngle(idx);
        const hx = cx + Math.cos(a) * canvasRingR;
        const hy = cy - Math.sin(a) * canvasRingR;
        nCtx.fillStyle = "#faf4e4";
        nCtx.beginPath();
        nCtx.arc(hx, hy, canvasHoleRadius * 0.92, 0, Math.PI * 2);
        nCtx.fill();
        nCtx.strokeStyle = "rgba(74, 52, 28, 0.32)";
        nCtx.lineWidth = 2.5;
        nCtx.stroke();
        nCtx.fillStyle = "#17120e";
        nCtx.font = `700 ${Math.round(canvasHoleRadius * 1.15)}px ${nextFont}, Georgia, serif`;
        nCtx.textAlign = "center";
        nCtx.textBaseline = "middle";
        nCtx.fillText(digit, hx, hy + 2);
      });
      nCtx.textBaseline = "alphabetic";
      nCtx.textAlign = "center";
      nCtx.fillStyle = "#4d351d";
      nCtx.font = `700 26px ${nextFont}, Georgia, serif`;
      nCtx.fillText("L. A.", cx, cy - 12);
      nCtx.fillStyle = "#6c5032";
      nCtx.font = `600 16px Georgia, serif`;
      nCtx.fillText("EXCHANGE", cx, cy + 16);
      nCtx.font = `600 13px Georgia, serif`;
      nCtx.fillText("CLOCKWISE", cx, cy + 40);
      tex.needsUpdate = true;
    },
  };
}

export function buildRoyalRotaryTelephone(displayFont, maxAniso = 4) {
  const phoneGroup = new THREE.Group();

  const royalBrownMat = new THREE.MeshStandardMaterial({
    color: 0x5c2b16,
    roughness: 0.28,
    metalness: 0.14,
  });
  const darkMahoganyMat = new THREE.MeshStandardMaterial({
    color: 0x3b1a0c,
    roughness: 0.38,
    metalness: 0.16,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc29e58,
    roughness: 0.32,
    metalness: 0.88,
  });
  const cordMat = new THREE.MeshStandardMaterial({
    color: 0x241610,
    roughness: 0.85,
    metalness: 0.08,
  });

  // 1. Stepped Royal Base Plinth + Tapered Turret Housing.
  const footBase = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.14, 1.98), darkMahoganyMat);
  footBase.position.y = 0.07;
  footBase.castShadow = true;
  footBase.receiveShadow = true;
  phoneGroup.add(footBase);

  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.035, 2.02), brassMat);
  brassTrim.position.y = 0.14;
  phoneGroup.add(brassTrim);

  // Corner brass ball feet.
  for (const [fx, fz] of [
    [-0.82, -0.88],
    [0.82, -0.88],
    [-0.82, 0.88],
    [0.82, 0.88],
  ]) {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), brassMat);
    foot.position.set(fx, 0.04, fz);
    phoneGroup.add(foot);
  }

  // Sculpted side profile for sloped royal Bakelite body.
  const bodyProfile = new THREE.Shape();
  bodyProfile.moveTo(-0.88, 0.14);
  bodyProfile.lineTo(0.88, 0.14);
  bodyProfile.quadraticCurveTo(0.86, 0.38, 0.42, 0.92);
  bodyProfile.lineTo(-0.28, 1.06);
  bodyProfile.quadraticCurveTo(-0.78, 1.02, -0.88, 0.14);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyProfile, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 16,
  });
  bodyGeo.translate(0, 0, -0.78);
  // Rotate so profile front (+X in shape) faces +Z toward user!
  bodyGeo.rotateY(-Math.PI * 0.5);

  const bodyMesh = new THREE.Mesh(bodyGeo, royalBrownMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  phoneGroup.add(bodyMesh);

  // 2. Crown Brass Cradle Forks + Spring Plungers at Top.
  const cradleY = 1.06;
  const cradleZ = -0.34;
  for (const sx of [-0.46, 0.46]) {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.24, 12),
      brassMat
    );
    pillar.position.set(sx, cradleY + 0.08, cradleZ);
    pillar.castShadow = true;
    phoneGroup.add(pillar);

    // U-fork arms.
    for (const fzOff of [-0.11, 0.11]) {
      const prong = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.032, 0.22, 8),
        brassMat
      );
      prong.position.set(sx, cradleY + 0.22, cradleZ + fzOff);
      prong.rotation.x = fzOff * 1.4;
      phoneGroup.add(prong);
    }

    const plunger = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: 0xefe6d4, roughness: 0.3 })
    );
    plunger.position.set(sx * 0.72, cradleY + 0.04, cradleZ + 0.06);
    phoneGroup.add(plunger);
  }

  // 3. Sculpted Brown & Brass Handset Group (vibrates gently when ringing!).
  const handsetGroup = new THREE.Group();
  handsetGroup.position.set(0, cradleY + 0.26, cradleZ);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.74, -0.02, 0),
    new THREE.Vector3(-0.36, 0.16, -0.02),
    new THREE.Vector3(0.36, 0.16, -0.02),
    new THREE.Vector3(0.74, -0.02, 0),
  ]);
  const gripGeo = new THREE.TubeGeometry(handleCurve, 24, 0.082, 12, false);
  const gripMesh = new THREE.Mesh(gripGeo, royalBrownMat);
  gripMesh.castShadow = true;
  handsetGroup.add(gripMesh);

  for (const hx of [-0.78, 0.78]) {
    const bellCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.21, 0.24, 18),
      royalBrownMat
    );
    bellCone.position.set(hx, -0.1, 0);
    bellCone.rotation.z = hx < 0 ? -0.35 : 0.35;
    bellCone.castShadow = true;
    handsetGroup.add(bellCone);

    const brassCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.05, 18),
      brassMat
    );
    brassCap.position.set(hx + (hx < 0 ? -0.04 : 0.04), -0.21, 0);
    brassCap.rotation.z = hx < 0 ? -0.35 : 0.35;
    handsetGroup.add(brassCap);
  }
  phoneGroup.add(handsetGroup);

  // Coiled vintage braided cord connecting left handset bell down to desk side!
  const cordPts = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const x = -0.84 - Math.sin(t * Math.PI) * 0.28 + Math.cos(t * 28) * 0.055;
    const y = THREE.MathUtils.lerp(1.12, 0.18, t) + (1 - Math.sin(t * Math.PI)) * 0.02;
    const z = THREE.MathUtils.lerp(-0.34, 0.48, t) + Math.sin(t * 28) * 0.055;
    cordPts.push(new THREE.Vector3(x, y, z));
  }
  const cordGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 64, 0.024, 6, false);
  const cordMesh = new THREE.Mesh(cordGeo, cordMat);
  cordMesh.castShadow = true;
  phoneGroup.add(cordMesh);

  // 4. Angled Rotary Dial Mount facing the viewer comfortably!
  const dialMount = new THREE.Group();
  dialMount.position.set(0, 0.62, 0.46);
  dialMount.rotation.x = -0.78; // Tilts dial ~45 deg upward toward camera & eyes!

  // Heavy Outer Brass Dial Bezel.
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(DIAL_RADIUS + 0.045, 0.048, 14, 42),
    brassMat
  );
  dialMount.add(bezel);

  // Stationary Off-White Vintage Scroll Panel showing numbers 1..9, 0.
  const dialPlateTex = makeDialScrollPlateTexture(displayFont, maxAniso);
  const plateMat = new THREE.MeshStandardMaterial({
    map: dialPlateTex.map,
    roughness: 0.42,
    metalness: 0.04,
  });
  const plateMesh = new THREE.Mesh(new THREE.CircleGeometry(DIAL_RADIUS + 0.01, 48), plateMat);
  plateMesh.position.z = 0.008;
  plateMesh.receiveShadow = true;
  dialMount.add(plateMesh);

  // Stationary Curved Brass Finger Stop Hook at STOP_ANGLE (~4 o'clock).
  const stopX = Math.cos(STOP_ANGLE) * (DIAL_RADIUS + 0.01);
  const stopY = Math.sin(STOP_ANGLE) * (DIAL_RADIUS + 0.01);
  const stopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(stopX, stopY, 0.02),
    new THREE.Vector3(stopX * 0.82, stopY * 0.82, 0.09),
    new THREE.Vector3(Math.cos(STOP_ANGLE + 0.14) * 0.34, Math.sin(STOP_ANGLE + 0.14) * 0.34, 0.055),
  ]);
  const stopMesh = new THREE.Mesh(
    new THREE.TubeGeometry(stopCurve, 12, 0.022, 8, false),
    brassMat
  );
  stopMesh.castShadow = true;
  dialMount.add(stopMesh);

  // Rotating Smoked-Chrome & Brass Finger Wheel with 10 REAL Extruded Circular Holes!
  const wheelShape = new THREE.Shape();
  wheelShape.absarc(0, 0, DIAL_RADIUS, 0, Math.PI * 2, false);
  for (let k = 0; k < DIAL_DIGITS.length; k++) {
    const a = getDigitBaseAngle(k);
    const hx = Math.cos(a) * HOLE_RING_R;
    const hy = Math.sin(a) * HOLE_RING_R;
    const hole = new THREE.Path();
    hole.absarc(hx, hy, HOLE_RADIUS, 0, Math.PI * 2, true);
    wheelShape.holes.push(hole);
  }

  const wheelGeo = new THREE.ExtrudeGeometry(wheelShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 32,
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0xd9cdb6,
    roughness: 0.26,
    metalness: 0.42,
    transparent: true,
    opacity: 0.64,
  });
  const fingerWheelGroup = new THREE.Group();
  fingerWheelGroup.position.z = 0.026;
  const wheelMesh = new THREE.Mesh(wheelGeo, wheelMat);
  wheelMesh.castShadow = true;
  fingerWheelGroup.add(wheelMesh);

  // Ornate brass center dial cap sitting inside rotating wheel.
  const centerHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.165, 0.04, 24),
    brassMat
  );
  centerHub.rotation.x = Math.PI * 0.5;
  centerHub.position.z = 0.02;
  fingerWheelGroup.add(centerHub);

  // 10 subtle brass eyelet collars + invisible click/drag hit cylinders per digit hole.
  const holeHitMeshes = [];
  const collarGeo = new THREE.TorusGeometry(HOLE_RADIUS, 0.011, 8, 22);
  const hitDiscGeo = new THREE.CircleGeometry(HOLE_RADIUS * 1.12, 16);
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
    rim.position.set(hx, hy, 0.028);
    fingerWheelGroup.add(rim);

    const hitDisc = new THREE.Mesh(hitDiscGeo, hitDiscMat);
    hitDisc.position.set(hx, hy, 0.036);
    hitDisc.userData = { dialDigit: digit, dialIndex: idx };
    fingerWheelGroup.add(hitDisc);
    holeHitMeshes.push(hitDisc);
  });

  dialMount.add(fingerWheelGroup);
  phoneGroup.add(dialMount);

  return {
    phoneGroup,
    dialMount,
    fingerWheelGroup,
    handsetGroup,
    holeHitMeshes,
    dialPlateTex,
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

  const drawPages = (dispFont) => {
    const rand = seededRand(4109);

    // Bright aged off-white / antique cream parchment spread so contacts read clearly!
    const bg = ctx.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, "#dfceb0");
    bg.addColorStop(0.08, "#f3e8cf");
    bg.addColorStop(0.46, "#ecdfc2");
    bg.addColorStop(0.5, "#9c8563"); // Central spine crease shadow!
    bg.addColorStop(0.54, "#ecdfc2");
    bg.addColorStop(0.92, "#f4ead4");
    bg.addColorStop(1, "#dcc9a7");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    bCtx.fillStyle = "#848484";
    bCtx.fillRect(0, 0, w, h);

    // Rusty iron speckles, sepia foxing & water rings confined safely near margins!
    for (let i = 0; i < 1600; i++) {
      const px = rand() * w;
      const py = rand() * h;
      const inCenterRight = px > 780 && px < 1360 && py > 180 && py < 820;
      const alpha = inCenterRight ? 0.025 : 0.06 + rand() * 0.1;
      ctx.fillStyle =
        rand() > 0.35
          ? `rgba(116, 68, 34, ${alpha})`
          : `rgba(54, 38, 26, ${alpha * 0.8})`;
      ctx.fillRect(px, py, 2 + rand() * 6, 1.5 + rand() * 4);
    }

    // Rust stains along outer corners & binding spine.
    for (const [rx, ry, rr, a] of [
      [85, 95, 110, 0.28],
      [60, h - 75, 130, 0.32],
      [w - 75, 85, 115, 0.28],
      [w - 85, h - 85, 135, 0.32],
      [w * 0.5, 160, 75, 0.22],
      [w * 0.5, h - 180, 90, 0.25],
    ]) {
      const rg = ctx.createRadialGradient(rx, ry, 6, rx, ry, rr);
      rg.addColorStop(0, `rgba(98, 46, 20, ${a})`);
      rg.addColorStop(0.6, `rgba(122, 68, 32, ${a * 0.45})`);
      rg.addColorStop(1, "rgba(122, 68, 32, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vintage ruled notebook lines on BOTH pages.
    ctx.strokeStyle = "rgba(86, 98, 120, 0.26)";
    ctx.lineWidth = 1.6;
    for (let y = 178; y <= h - 76; y += 54) {
      // Left page rule
      ctx.beginPath();
      ctx.moveTo(64, y);
      ctx.lineTo(w * 0.5 - 38, y);
      ctx.stroke();
      // Right page rule
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + 38, y);
      ctx.lineTo(w - 64, y);
      ctx.stroke();
    }

    // Vertical crimson margin lines.
    ctx.strokeStyle = "rgba(148, 48, 44, 0.34)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(130, 64);
    ctx.lineTo(130, h - 54);
    ctx.moveTo(w * 0.5 + 94, 64);
    ctx.lineTo(w * 0.5 + 94, h - 54);
    ctx.stroke();

    // ---------------- LEFT PAGE: DOSSIER HEADER & ROTARY DIAL NOTE ----------------
    ctx.textAlign = "left";
    ctx.fillStyle = "#4d2318";
    ctx.font = `700 22px ${dispFont}, Georgia, serif`;
    ctx.fillText("ARCHIVE FILE · 005", 150, 118);

    ctx.fillStyle = "#1c1511";
    ctx.font = `700 44px ${dispFont}, Georgia, serif`;
    ctx.fillText("FIELD LEDGER", 150, 168);

    ctx.fillStyle = "#2b211a";
    ctx.font = `600 27px Georgia, serif`;
    const introLines = [
      "Direct transmission channels",
      "recorded inside this rust-bound",
      "notebook.",
      "",
      "Place a finger inside any digit",
      "on the brown rotary dial to",
      "scroll clockwise & ring, or",
      "read my contacts on the right.",
    ];
    introLines.forEach((line, idx) => {
      if (line) ctx.fillText(line, 150, 274 + idx * 54);
    });

    // Small vintage rotary crest sketch bottom-left page.
    ctx.save();
    ctx.translate(395, 792);
    ctx.strokeStyle = "rgba(74, 46, 26, 0.45)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 10; k++) {
      const a = getDigitBaseAngle(k);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 45, -Math.sin(a) * 45, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // ---------------- RIGHT PAGE: LUV'S CONTACTS (ULTRA CLEAR & PROMINENT) ----------------
    const rightStartX = w * 0.5 + 114;
    ctx.textAlign = "left";
    ctx.fillStyle = "#6e1c1c";
    ctx.font = `700 22px ${dispFont}, Georgia, serif`;
    ctx.fillText("VERIFIED CHANNELS · LUV AGARWAL", rightStartX, 118);

    ctx.fillStyle = "#16110e";
    ctx.font = `700 44px ${dispFont}, Georgia, serif`;
    ctx.fillText("MY CONTACTS", rightStartX, 168);

    // Contact blocks spaced generously along ledger rules so every character pops clearly!
    const entries = [
      { label: "WhatsApp No. —", value: CONTACT_ENTRIES[0].value, isLink: false },
      { label: "Phone No. —", value: CONTACT_ENTRIES[1].value, isLink: false },
      { label: "GitHub —", value: CONTACT_ENTRIES[2].value, isLink: true },
      { label: "LinkedIn —", value: CONTACT_ENTRIES[3].value, isLink: false },
    ];

    entries.forEach((entry, idx) => {
      const baseY = 278 + idx * 162;

      // Label stamp
      ctx.fillStyle = "#5a321f";
      ctx.font = `700 27px ${dispFont}, Georgia, serif`;
      ctx.fillText(entry.label, rightStartX, baseY);

      // Value written clearly right beneath in crisp bold fountain ink!
      ctx.fillStyle = entry.isLink ? "#17254a" : "#110d0b";
      const valFont = entry.value.length > 26
        ? `700 27px "Courier New", monospace`
        : `700 40px "Courier New", monospace`;
      ctx.font = valFont;
      ctx.fillText(entry.value, rightStartX, baseY + 52);

      // Underline for URL link + rust divider mark
      if (entry.isLink) {
        const uw = ctx.measureText(entry.value).width;
        ctx.strokeStyle = "#1d3163";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(rightStartX, baseY + 60);
        ctx.lineTo(rightStartX + uw, baseY + 60);
        ctx.stroke();

        ctx.fillStyle = "#6e1c1c";
        ctx.font = `700 18px "Courier New", monospace`;
        ctx.fillText("[CLICK LINE TO OPEN]", rightStartX, baseY + 86);
      }
    });

    // Subtle handwritten signature at bottom-right.
    ctx.fillStyle = "rgba(38, 26, 18, 0.72)";
    ctx.font = `italic 600 26px Georgia, serif`;
    ctx.fillText("— Luv Agarwal, Kolkata", rightStartX + 120, h - 72);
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
  };
}

export function buildRustyNotebook(displayFont, maxAniso = 4) {
  const nbGroup = new THREE.Group();

  const rustCoverMat = new THREE.MeshStandardMaterial({
    color: 0x3b2318,
    roughness: 0.78,
    metalness: 0.24,
  });
  const rustMetalMat = new THREE.MeshStandardMaterial({
    color: 0x6b3a22,
    roughness: 0.65,
    metalness: 0.78,
  });

  const bookW = 3.24;
  const bookD = 2.22;

  // Hard leather outer covers underneath left & right page blocks.
  const coverMesh = new THREE.Mesh(
    new THREE.BoxGeometry(bookW + 0.14, 0.055, bookD + 0.12),
    rustCoverMat
  );
  coverMesh.position.y = 0.028;
  coverMesh.castShadow = true;
  coverMesh.receiveShadow = true;
  nbGroup.add(coverMesh);

  // Rusted metallic corner guards on all 4 cover corners.
  const cornerGeo = new THREE.BoxGeometry(0.18, 0.072, 0.18);
  for (const [cx, cz] of [
    [-bookW * 0.5 - 0.01, -bookD * 0.5],
    [bookW * 0.5 + 0.01, -bookD * 0.5],
    [-bookW * 0.5 - 0.01, bookD * 0.5],
    [bookW * 0.5 + 0.01, bookD * 0.5],
  ]) {
    const cg = new THREE.Mesh(cornerGeo, rustMetalMat);
    cg.position.set(cx, 0.036, cz);
    nbGroup.add(cg);
  }

  // Sculpted Parabolic Open Double-Page Surface so spine dips & pages curve smoothly up!
  const pageGeo = new THREE.PlaneGeometry(bookW, bookD, 42, 18);
  pageGeo.rotateX(-Math.PI * 0.5);
  const pPos = pageGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const x = pPos.getX(i);
    const z = pPos.getZ(i);
    const halfSpan = bookW * 0.5;
    const normX = Math.abs(x) / halfSpan; // 0 at spine crease, 1 at outer page edge
    // Smooth arch lifting nicely in middle of each open page, dipping sharply at central gutter!
    const archY = Math.sin(normX * Math.PI) * 0.115 + (1 - Math.exp(-normX * 7)) * 0.055;
    // Slight aged dog-ear curl on bottom-right page corner.
    let cornerLift = 0;
    if (x > 0.7 && z > 0.5) {
      cornerLift = (x - 0.7) * (z - 0.5) * 0.14;
    }
    pPos.setY(i, 0.13 + archY + cornerLift);
  }
  pageGeo.computeVertexNormals();

  // Solid thick cream-edge paper block underneath left & right curved pages.
  const paperEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xd9c7a6,
    roughness: 0.9,
  });
  for (const side of [-1, 1]) {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(bookW * 0.48, 0.095, bookD - 0.04),
      paperEdgeMat
    );
    block.position.set(side * (bookW * 0.25), 0.105, 0);
    block.castShadow = true;
    block.receiveShadow = true;
    nbGroup.add(block);
  }

  const pagesTex = makeNotebookPagesTextures(displayFont, maxAniso);
  const pageMat = new THREE.MeshStandardMaterial({
    map: pagesTex.map,
    bumpMap: pagesTex.bumpMap,
    bumpScale: 0.008,
    roughness: 0.86,
    metalness: 0.02,
  });
  const pagesMesh = new THREE.Mesh(pageGeo, pageMat);
  pagesMesh.castShadow = true;
  pagesMesh.receiveShadow = true;
  pagesMesh.userData = { isNotebook: true };
  nbGroup.add(pagesMesh);

  // Rusted Twin Iron Wire Binding Rings along central spine crease!
  const ringGeo = new THREE.TorusGeometry(0.068, 0.013, 8, 16, Math.PI * 1.45);
  for (let z = -bookD * 0.4; z <= bookD * 0.41; z += 0.26) {
    const ring = new THREE.Mesh(ringGeo, rustMetalMat);
    ring.position.set(0, 0.138, z);
    ring.rotation.y = Math.PI * 0.5;
    ring.rotation.z = -0.3;
    ring.castShadow = true;
    nbGroup.add(ring);
  }

  // Frayed crimson-rust bookmark ribbon peeking off bottom-right page edge.
  const ribbonMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.008, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x6b1d1b, roughness: 0.92 })
  );
  ribbonMesh.position.set(0.28, 0.08, bookD * 0.5 + 0.14);
  ribbonMesh.rotation.y = 0.18;
  nbGroup.add(ribbonMesh);

  return {
    nbGroup,
    pagesMesh,
    coverMesh,
    pagesTex,
  };
}

export function buildClassicalLamp() {
  const lampGroup = new THREE.Group();

  const agedBrassMat = new THREE.MeshStandardMaterial({
    color: 0xb6914c,
    roughness: 0.34,
    metalness: 0.88,
  });
  const darkBaseMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a19,
    roughness: 0.46,
    metalness: 0.72,
  });

  // Stepped heavy round antique brass base.
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.72, 0.16, 24),
    darkBaseMat
  );
  baseDisc.position.y = 0.08;
  baseDisc.castShadow = true;
  lampGroup.add(baseDisc);

  const neckCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.34, 0.24, 18),
    agedBrassMat
  );
  neckCollar.position.y = 0.28;
  lampGroup.add(neckCollar);

  // Curved gooseneck brass stem sweeping left-forward toward desk center.
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.36, 0),
    new THREE.Vector3(0.08, 1.55, 0.05),
    new THREE.Vector3(-0.35, 2.55, 0.24),
    new THREE.Vector3(-0.92, 2.28, 0.46),
  ]);
  const stemMesh = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 24, 0.055, 10, false),
    agedBrassMat
  );
  stemMesh.castShadow = true;
  lampGroup.add(stemMesh);

  // Classical scalloped vintage pleated silk/parchment lampshade at arm tip (-0.92, 2.08, 0.46).
  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(-0.92, 2.06, 0.46);
  shadeGroup.rotation.z = 0.16;
  shadeGroup.rotation.x = 0.1;

  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xe6cfa4,
    emissive: new THREE.Color(0xffb85c),
    emissiveIntensity: 0.95,
    roughness: 0.85,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.98, 0.72, 24, 1, true),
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
    new THREE.TorusGeometry(0.98, 0.026, 8, 28),
    agedBrassMat
  );
  shadeBotRim.rotation.x = Math.PI * 0.5;
  shadeBotRim.position.y = -0.36;
  shadeGroup.add(shadeBotRim);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 12), agedBrassMat);
  finial.position.y = 0.44;
  shadeGroup.add(finial);

  const bulbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe4ad })
  );
  bulbMesh.position.y = -0.08;
  shadeGroup.add(bulbMesh);

  lampGroup.add(shadeGroup);

  return {
    lampGroup,
    shadeLocalBulbWorld: new THREE.Vector3(-0.92, 1.98, 0.46),
  };
}
