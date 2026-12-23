"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import * as THREE from "three";
import { PortfolioModeSwitch, usePortfolioMode } from "@/components/portfolio/PortfolioModeContext";
import { createSafeWebGLRenderer, disposeSafeRenderer } from "@/components/horror/safeWebGL";
import {
  PROJECTS,
  SLAB_W,
  SLAB_D,
  clamp,
  seededRand,
  makeMoonlightEnv,
  makeGraveyardGroundTextures,
  makeGraniteTextures,
  makeLeafTexture,
  makeGlowSpriteTexture,
  buildCreepyTree,
  buildHauntedMansion,
  buildGraveyardFence,
  createBatGeometriesAndMats,
  spawnGraveyardBat,
  buildTombUnit,
} from "@/components/horror/graveyard/graveyardBuilders";

const NAV_LINKS = [
  { href: "/about", code: "001", label: "ABOUT" },
  { href: "/projects", code: "002", label: "PROJECTS", active: true },
  { href: "/skills", code: "003", label: "SKILLS" },
  { href: "/experience", code: "004", label: "EXPERIENCE" },
  { href: "/contact", code: "005", label: "CONTACT" },
];

const CANOPY_LEAF_COUNT = 220;
const LEAVES_PER_TOMB = 26;

const LEAF_PALETTE = [
  new THREE.Color(0x6b3e24),
  new THREE.Color(0x824d26),
  new THREE.Color(0x5a2d22),
  new THREE.Color(0x76582a),
  new THREE.Color(0x473022),
];

function computeFlickerIntensity(t) {
  if (t <= 0) return 0;
  if (t < 0.11) return 0.9;
  if (t < 0.22) return 0.04;
  if (t < 0.34) return 1.15;
  if (t < 0.45) return 0.08;
  if (t < 0.56) return 1.05;
  if (t < 0.67) return 0.22;
  if (t < 0.85) return THREE.MathUtils.lerp(0.22, 1.0, (t - 0.67) / 0.18);
  return 1.0;
}

function makeFogMistTexture() {
  const s = 128;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
  g.addColorStop(0, "rgba(150, 170, 198, 0.36)");
  g.addColorStop(0.5, "rgba(95, 112, 138, 0.14)");
  g.addColorStop(1, "rgba(30, 38, 52, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function ProjectsView({ displayFontFamily = "Cinzel, Georgia, serif" }) {
  const mountRef = useRef(null);
  const cursorRef = useRef(null);
  const veilRef = useRef(null);

  const actionsRef = useRef({
    goToOverview: () => {},
    switchTomb: () => {},
    closeCasketOnly: () => {},
    openCasket: () => {},
  });

  const [selectedIndex, setSelectedIndex] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [phase, setPhase] = useState("overview"); // "overview" | "inspecting" | "open"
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
    scene.background = new THREE.Color(0x05070c);
    scene.fog = new THREE.FogExp2(0x070a10, 0.022);

    const camera = new THREE.PerspectiveCamera(44, 1, 0.18, 90);
    camera.position.set(0, 4.2, 12.2);
    camera.lookAt(0, 1.0, -1.0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.domElement.className = "graveyard-canvas";
    mount.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);

    const envRT = makeMoonlightEnv(renderer);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;

    // 1. Moonlight & Atmosphere Lighting.
    const ambient = new THREE.AmbientLight(0x6d80a0, 0.68);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0x88a4cc, 0x161a14, 0.56);
    scene.add(hemi);

    const moonLight = new THREE.DirectionalLight(0xaec6ec, 1.48);
    moonLight.position.set(-4.5, 13.5, -10.5);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(2048, 2048);
    moonLight.shadow.camera.left = -15;
    moonLight.shadow.camera.right = 15;
    moonLight.shadow.camera.top = 12;
    moonLight.shadow.camera.bottom = -10;
    moonLight.shadow.camera.near = 2;
    moonLight.shadow.camera.far = 36;
    moonLight.shadow.bias = -0.0004;
    moonLight.shadow.normalBias = 0.012;
    scene.add(moonLight);

    // Subtle front moon fill so upright engraved names read clearly even before lantern ignites.
    const frontRim = new THREE.DirectionalLight(0x6f84a8, 0.55);
    frontRim.position.set(3.5, 5.5, 11.5);
    scene.add(frontRim);

    // Single shared high-impact tomb lantern PointLight + SpotLight moved dynamically to active tomb.
    const tombLanternLight = new THREE.PointLight(0xffac44, 0, 12, 1.35);
    tombLanternLight.castShadow = true;
    tombLanternLight.shadow.mapSize.set(1024, 1024);
    tombLanternLight.shadow.bias = -0.0006;
    scene.add(tombLanternLight);

    const tombCasketGlow = new THREE.PointLight(0xff9c38, 0, 7, 1.4);
    scene.add(tombCasketGlow);

    // 2. Moon, Halo & Starry Night Sky.
    const glowSprite = makeGlowSpriteTexture();
    const moonMesh = new THREE.Mesh(
      new THREE.CircleGeometry(2.35, 32),
      new THREE.MeshBasicMaterial({ color: 0xdfe9ff, fog: false })
    );
    moonMesh.position.set(-4.8, 12.2, -32);
    scene.add(moonMesh);

    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowSprite,
        color: 0x9ab8e8,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    moonHalo.position.set(-4.8, 12.2, -32.2);
    moonHalo.scale.set(12, 12, 1);
    scene.add(moonHalo);

    const starCount = 340;
    const starPositions = new Float32Array(starCount * 3);
    const sRand = seededRand(9021);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (sRand() - 0.5) * 76;
      starPositions[i * 3 + 1] = 4.5 + sRand() * 26;
      starPositions[i * 3 + 2] = -22 - sRand() * 24;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xd4e2ff,
      size: 0.14,
      transparent: true,
      opacity: 0.68,
      fog: false,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // 3. Undulating Mossy Graveyard Ground & Manor Hill Mound.
    const groundTextures = makeGraveyardGroundTextures(maxAniso);
    const groundGeo = new THREE.PlaneGeometry(54, 44, 54, 44);
    groundGeo.rotateX(-Math.PI * 0.5);
    const gPos = groundGeo.attributes.position;
    for (let i = 0; i < gPos.count; i++) {
      const x = gPos.getX(i);
      const z = gPos.getZ(i);
      let y = Math.sin(x * 0.35) * Math.cos(z * 0.35) * 0.08;
      // Gently rise hill crest under haunted house in back!
      if (z < -6.5) {
        const rise = clamp((-z - 6.5) / 10, 0, 1);
        y += rise * rise * 1.45;
      }
      gPos.setY(i, y);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTextures.map,
      bumpMap: groundTextures.bumpMap,
      bumpScale: 0.06,
      roughness: 0.94,
      metalness: 0.04,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // 4. Haunted Victorian Mansion looming on the misty hill crest.
    const { group: mansionGroup, flickeringWindows } = buildHauntedMansion();
    mansionGroup.position.set(0.2, 0.85, -16.2);
    mansionGroup.scale.setScalar(1.22);
    scene.add(mansionGroup);

    // 5. Creepy Gnarled Dead Trees circling the graveyard borders.
    const barkMat = new THREE.MeshStandardMaterial({
      color: 0x1e1917,
      roughness: 0.95,
      metalness: 0.04,
    });
    const treePlacements = [
      [-13.4, 0, -2.4, 1.12, 101],
      [-11.2, 0.1, -8.2, 1.24, 202],
      [-6.2, 0.25, -10.2, 1.05, 303],
      [6.4, 0.25, -10.0, 1.08, 404],
      [11.4, 0.1, -7.8, 1.26, 505],
      [13.6, 0, -2.0, 1.14, 606],
      [-15.2, 0, 2.2, 0.95, 707],
      [15.4, 0, 2.2, 0.98, 808],
    ];
    treePlacements.forEach(([tx, ty, tz, sc, seed]) => {
      const tree = buildCreepyTree(seed, barkMat);
      tree.position.set(tx, ty, tz);
      tree.scale.setScalar(sc);
      scene.add(tree);
    });

    // 6. Wrought-Iron Fence Borders + Build All Tombs Dynamically from PROJECTS!
    const graniteTextures = makeGraniteTextures(619, maxAniso);
    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x1f2228,
      roughness: 0.42,
      metalness: 0.85,
    });
    const fenceStoneMat = new THREE.MeshStandardMaterial({
      map: graniteTextures.map,
      bumpMap: graniteTextures.bumpMap,
      bumpScale: 0.025,
      roughness: 0.88,
    });
    scene.add(buildGraveyardFence(ironMat, fenceStoneMat));

    const allHitMeshes = [];
    const tombs = PROJECTS.map((project, idx) => {
      const tomb = buildTombUnit(project, idx, PROJECTS.length, {
        displayFont: displayFontFamily,
        graniteTextures,
        ironMat,
        glowSprite,
        maxAniso,
      });
      scene.add(tomb.tombGroup);
      allHitMeshes.push(...tomb.hitTargets);
      return tomb;
    });

    // Refresh carved headstone & horizontal ledger textures once Google Cinzel font finishes resolving.
    if (document.fonts && document.fonts.ready) {
      Promise.all([
        document.fonts.load(`700 64px ${displayFontFamily}`).catch(() => null),
        document.fonts.ready,
      ]).then(() => {
        if (disposed) return;
        tombs.forEach((tomb) => {
          tomb.headTex.redrawWithFont(displayFontFamily);
          tomb.ledgerTex.redrawWithFont(displayFontFamily);
        });
      });
    }

    // 7. Flapping 3D Bats of Varied Sizes across Different Z-Depths.
    const batShared = createBatGeometriesAndMats();
    const bRand = seededRand(5512);
    const bats = [];
    const batLayerSpecs = [
      // Distant skyline bats circling mansion & moon
      { count: 6, zMin: -16, zMax: -9, scaleMin: 0.45, scaleMax: 0.68, yBase: 6.5 },
      // Midground bats gliding over gnarled trees & headstones
      { count: 6, zMin: -6.5, zMax: -1.5, scaleMin: 0.78, scaleMax: 1.08, yBase: 4.2 },
      // Closer dramatic silhouette bats (staying clear above inspection camera)
      { count: 4, zMin: 1.0, zMax: 4.8, scaleMin: 1.18, scaleMax: 1.45, yBase: 6.4 },
    ];
    for (const layer of batLayerSpecs) {
      for (let i = 0; i < layer.count; i++) {
        const orbit = {
          cx: (bRand() - 0.5) * 14,
          cy: layer.yBase + (bRand() - 0.5) * 1.8,
          cz: layer.zMin + bRand() * (layer.zMax - layer.zMin),
          rx: 3.5 + bRand() * 6.5,
          ry: 0.45 + bRand() * 0.9,
          rz: 1.2 + bRand() * 2.5,
          speed: 0.34 + bRand() * 0.42,
          phase: bRand() * Math.PI * 2,
          flapSpeed: 9.5 + bRand() * 4.5,
          scale: layer.scaleMin + bRand() * (layer.scaleMax - layer.scaleMin),
        };
        const bat = spawnGraveyardBat(batShared, orbit);
        scene.add(bat.root);
        bats.push(bat);
      }
    }

    // 8. Atmospheric Creeping Cemetery Ground Mist Billows.
    const mistTex = makeFogMistTexture();
    const mistPlanes = [];
    const mRand = seededRand(7431);
    const mistGeo = new THREE.PlaneGeometry(5.5, 5.5);
    for (let i = 0; i < 16; i++) {
      const mMat = new THREE.MeshBasicMaterial({
        map: mistTex,
        transparent: true,
        opacity: 0.16 + mRand() * 0.12,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(mistGeo, mMat);
      mesh.rotation.x = -Math.PI * 0.5;
      const baseX = (mRand() - 0.5) * 20;
      const baseZ = -4.5 + mRand() * 8.5;
      mesh.position.set(baseX, 0.08 + mRand() * 0.18, baseZ);
      scene.add(mesh);
      mistPlanes.push({
        mesh,
        baseX,
        speed: 0.22 + mRand() * 0.25,
        phase: mRand() * Math.PI * 2,
      });
    }

    // 9. Physics Wind Leaves: Airborne Falling Leaves + Resting Tomb-Top Leaves!
    const leafTex = makeLeafTexture(maxAniso);
    const leafGeo = new THREE.PlaneGeometry(0.24, 0.24);
    const leafMat = new THREE.MeshStandardMaterial({
      map: leafTex,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.86,
      metalness: 0.04,
    });

    const canopyInst = new THREE.InstancedMesh(leafGeo, leafMat, CANOPY_LEAF_COUNT);
    canopyInst.castShadow = true;
    scene.add(canopyInst);

    const lRand = seededRand(3319);
    const canopyLeaves = Array.from({ length: CANOPY_LEAF_COUNT }, (_, i) => {
      const tint = LEAF_PALETTE[i % LEAF_PALETTE.length];
      canopyInst.setColorAt(i, tint);
      return {
        x: (lRand() - 0.5) * 28,
        y: 0.2 + lRand() * 8.8,
        z: -10 + lRand() * 14,
        vx: 0,
        vy: -(0.55 + lRand() * 0.65),
        vz: 0,
        rx: lRand() * Math.PI * 2,
        ry: lRand() * Math.PI * 2,
        rz: lRand() * Math.PI * 2,
        vrx: (lRand() - 0.5) * 3.5,
        vry: (lRand() - 0.5) * 3.5,
        vrz: (lRand() - 0.5) * 3.5,
        scale: 0.72 + lRand() * 0.68,
        phase: lRand() * 10,
      };
    });
    if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;

    const totalSlabLeaves = tombs.length * LEAVES_PER_TOMB;
    const slabInst = new THREE.InstancedMesh(leafGeo, leafMat, totalSlabLeaves);
    slabInst.castShadow = true;
    scene.add(slabInst);

    const tombSlabWorldTemp = new THREE.Vector3();
    const slabLeaves = [];
    for (let tIdx = 0; tIdx < tombs.length; tIdx++) {
      const tomb = tombs[tIdx];
      tomb.tombGroup.updateMatrixWorld(true);
      for (let k = 0; k < LEAVES_PER_TOMB; k++) {
        const idx = tIdx * LEAVES_PER_TOMB + k;
        slabInst.setColorAt(idx, LEAF_PALETTE[(idx + 2) % LEAF_PALETTE.length]);

        // Place clusters over the horizontal ledger face so blowing them away clearly uncovers text!
        const lx = (lRand() - 0.5) * (SLAB_W - 0.36);
        const lz = tomb.vaultCenterZ + (lRand() - 0.5) * (SLAB_D - 0.42);
        const ly = tomb.lidRestY + 0.105;
        const homeWorld = new THREE.Vector3(lx, ly, lz);
        tomb.tombGroup.localToWorld(homeWorld);

        const homeRx = -Math.PI * 0.5 + (lRand() - 0.5) * 0.18;
        const homeRy = lRand() * Math.PI * 2;

        slabLeaves.push({
          tombIdx: tIdx,
          homeWorld,
          homeRx,
          homeRy,
          pos: homeWorld.clone(),
          vel: new THREE.Vector3(),
          rx: homeRx,
          ry: homeRy,
          rz: 0,
          vrx: 0,
          vry: 0,
          vrz: 0,
          scale: 0.78 + lRand() * 0.55,
          state: "resting", // "resting" | "blown" | "returning"
        });
      }
    }
    if (slabInst.instanceColor) slabInst.instanceColor.needsUpdate = true;

    // 10. Stone Dust Puff Particles when Casket Unseals!
    const dustBurstCount = 56;
    const dustPos = new Float32Array(dustBurstCount * 3);
    const dustVel = new Float32Array(dustBurstCount * 3);
    const dustLife = new Float32Array(dustBurstCount);
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: glowSprite,
      color: 0xd9cbb2,
      size: 0.42,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    let dustActiveTimer = 0;
    const triggerDustBurst = (tomb) => {
      tomb.tombGroup.updateMatrixWorld(true);
      tombSlabWorldTemp.set(0, tomb.lidRestY, tomb.vaultCenterZ);
      tomb.tombGroup.localToWorld(tombSlabWorldTemp);
      for (let i = 0; i < dustBurstCount; i++) {
        const ang = (i / dustBurstCount) * Math.PI * 2 + Math.random() * 0.4;
        const edgeX = (Math.random() - 0.5) * SLAB_W * 0.9;
        const edgeZ = (Math.random() - 0.5) * SLAB_D * 0.9;
        dustPos[i * 3] = tombSlabWorldTemp.x + edgeX;
        dustPos[i * 3 + 1] = tombSlabWorldTemp.y + 0.05;
        dustPos[i * 3 + 2] = tombSlabWorldTemp.z + edgeZ;

        dustVel[i * 3] = Math.cos(ang) * (0.4 + Math.random() * 0.9);
        dustVel[i * 3 + 1] = 0.65 + Math.random() * 1.1;
        dustVel[i * 3 + 2] = Math.sin(ang) * (0.4 + Math.random() * 0.9);
        dustLife[i] = 1.0;
      }
      dustGeo.attributes.position.needsUpdate = true;
      dustActiveTimer = 1.35;
    };

    // 11. Interactive Navigation & Per-Tomb Animation State Machine.
    let activeIdx = null; // null in overview; 0..N-1 when inspecting/open
    let currentPhase = "overview";
    let isCompactViewport = false;
    let overviewCamZ = 12.6;
    let topInspectDist = 5.4;

    const tombStates = tombs.map(() => ({
      lanternTimer: 0,
      ignited: false,
      blownFired: false,
      glowLevel: 0,
      lidOpenProgress: 0,
      shakeTimer: 0,
    }));

    const blastLeavesOffTomb = (tombIdx) => {
      const windPushX = 1.85;
      const windPushZ = 0.65;
      const origin = new THREE.Vector3();
      const tomb = tombs[tombIdx];
      tomb.tombGroup.updateMatrixWorld(true);
      origin.set(0, tomb.lidRestY, tomb.vaultCenterZ);
      tomb.tombGroup.localToWorld(origin);

      for (let i = 0; i < slabLeaves.length; i++) {
        const leaf = slabLeaves[i];
        if (leaf.tombIdx !== tombIdx) continue;
        leaf.state = "blown";
        const dx = leaf.pos.x - origin.x;
        const dz = leaf.pos.z - origin.z;
        leaf.vel.set(
          dx * 1.9 + windPushX + (Math.random() - 0.3) * 1.4,
          1.7 + Math.random() * 1.9,
          dz * 1.6 + windPushZ + (Math.random() - 0.5) * 1.2
        );
        leaf.vrx = (Math.random() - 0.5) * 9.5;
        leaf.vry = (Math.random() - 0.5) * 9.5;
        leaf.vrz = (Math.random() - 0.5) * 9.5;
      }
    };

    const returnLeavesToTomb = (tombIdx) => {
      for (let i = 0; i < slabLeaves.length; i++) {
        const leaf = slabLeaves[i];
        if (leaf.tombIdx !== tombIdx) continue;
        if (leaf.state === "blown") {
          leaf.state = "returning";
          leaf.pos.set(
            leaf.homeWorld.x - 1.2 + (Math.random() - 0.5) * 0.6,
            leaf.homeWorld.y + 2.1 + Math.random() * 1.8,
            leaf.homeWorld.z - 0.6 + (Math.random() - 0.5) * 0.6
          );
          leaf.vel.set(0.35, -0.8, 0.2);
        }
      }
    };

    const selectTomb = (idx) => {
      if (activeIdx !== null && activeIdx !== idx) {
        returnLeavesToTomb(activeIdx);
      }
      activeIdx = idx;
      currentPhase = "inspecting";
      setSelectedIndex(idx);
      setPhase("inspecting");

      const st = tombStates[idx];
      st.lanternTimer = 0.001;
      st.ignited = false;
      st.blownFired = false;
      st.lidOpenProgress = 0;
    };

    const openCurrentCasket = () => {
      if (activeIdx === null) return;
      currentPhase = "open";
      setPhase("open");
      tombStates[activeIdx].shakeTimer = 0.35;
      triggerDustBurst(tombs[activeIdx]);
    };

    const closeCasketOnly = () => {
      if (activeIdx === null) return;
      currentPhase = "inspecting";
      setPhase("inspecting");
    };

    const goToOverview = () => {
      if (activeIdx !== null) {
        returnLeavesToTomb(activeIdx);
      }
      activeIdx = null;
      currentPhase = "overview";
      setSelectedIndex(null);
      setPhase("overview");
    };

    const switchTomb = (dir) => {
      const n = tombs.length;
      if (activeIdx === null) {
        selectTomb(dir > 0 ? 0 : n - 1);
        return;
      }
      selectTomb((activeIdx + dir + n) % n);
    };

    actionsRef.current = {
      goToOverview,
      switchTomb,
      closeCasketOnly,
      openCasket: openCurrentCasket,
    };

    // 12. Resize Framing (both wide graveyard overview & top-down slab view).
    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      const aspect = width / height;
      isCompactViewport = aspect < 1.05;
      camera.aspect = aspect;
      camera.fov = aspect < 0.9 ? 48 : 42;
      camera.updateProjectionMatrix();

      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      // Overview frames all 5 tombs on desktop; slightly closer on portrait mobile with pointer pan.
      const totalSpanHalfW = (PROJECTS.length * 3.72) * 0.46;
      const distW = totalSpanHalfW / (tanHalfFov * Math.max(aspect, 0.52));
      overviewCamZ = isCompactViewport ? Math.min(distW, 17.2) : Math.max(distW, 11.4);

      // Top-down inspection distance sized cleanly so the entire horizontal ledger slab is super crisp!
      const topDistD = (SLAB_D * 0.5) / 0.78 / tanHalfFov;
      const topDistW = (SLAB_W * 0.5) / 0.86 / (tanHalfFov * Math.max(aspect, 0.42));
      topInspectDist = Math.max(topDistD, topDistW);

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
      renderer.setSize(width, height);
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    const clickNdc = new THREE.Vector2(0, 0);

    const handlePointerMove = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointerNdc.y = clamp(-((event.clientY - rect.top) / rect.height) * 2 + 1, -1, 1);

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      }

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(allHitMeshes, false);

      const targetEl = event.target instanceof Element ? event.target : null;
      const domInteractive = Boolean(targetEl?.closest("a, button"));
      const nextHover = hits.length > 0 ? hits[0].object.userData.tombIndex : null;
      setHoveredIndex((prev) => (prev === nextHover ? prev : nextHover));
      setCursorHovered(domInteractive || hits.length > 0);
    };

    const handlePointerDown = (event) => {
      if (event.button !== 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      clickNdc.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      clickNdc.y = clamp(-((event.clientY - rect.top) / rect.height) * 2 + 1, -1, 1);

      raycaster.setFromCamera(clickNdc, camera);
      const hits = raycaster.intersectObjects(allHitMeshes, false);

      if (currentPhase === "overview") {
        if (hits.length > 0) {
          selectTomb(hits[0].object.userData.tombIndex);
        }
        return;
      }

      if (currentPhase === "inspecting") {
        if (hits.length > 0) {
          const hit = hits[0].object;
          const hitIdx = hit.userData.tombIndex;
          if (hitIdx === activeIdx) {
            // Second click on active tomb's horizontal slab opens the casket lid!
            openCurrentCasket();
            return;
          }
          // Clicking another visible tomb switches straight over to it cleanly!
          selectTomb(hitIdx);
          return;
        }
        goToOverview();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "ArrowRight") switchTomb(1);
      else if (event.key === "ArrowLeft") switchTomb(-1);
      else if (event.key === "Escape") {
        if (currentPhase === "open") closeCasketOnly();
        else if (currentPhase === "inspecting") goToOverview();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    renderer.domElement.addEventListener("pointerdown", handlePointerDown, { passive: true });
    resize();

    // 13. Pre-allocated Loop Temporaries & Animation Loop.
    const camPosCurrent = new THREE.Vector3(0, 4.4, 13.5);
    const camLookCurrent = new THREE.Vector3(0, 1.1, -1.0);
    const camPosGoal = new THREE.Vector3();
    const camLookGoal = new THREE.Vector3();

    const slabWorldCenter = new THREE.Vector3();
    const tombForward = new THREE.Vector3();
    const tombRight = new THREE.Vector3();
    const lanternWorldPos = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);

    const dummyObj = new THREE.Object3D();

    let frameId = 0;
    let prevTime = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - prevTime) / 1000, 0.032);
      prevTime = now;
      const elapsed = now / 1000;

      // A. Compute Camera Goal (Graveyard Overview vs Overhead Top-Down Tomb Slab vs Open Vault).
      if (activeIdx === null) {
        const panSpanX = isCompactViewport ? 4.4 : 1.35;
        camPosGoal.set(
          pointerNdc.x * panSpanX,
          3.95 + pointerNdc.y * 0.48,
          overviewCamZ
        );
        camLookGoal.set(pointerNdc.x * (isCompactViewport ? 2.6 : 0.7), 1.08 + pointerNdc.y * 0.35, -1.2);
      } else {
        const activeTomb = tombs[activeIdx];
        activeTomb.tombGroup.updateMatrixWorld(true);

        slabWorldCenter.set(0, activeTomb.lidRestY, activeTomb.vaultCenterZ);
        activeTomb.tombGroup.localToWorld(slabWorldCenter);

        tombForward.set(0, 0, 1).transformDirection(activeTomb.tombGroup.matrixWorld).normalize();
        tombRight.set(1, 0, 0).transformDirection(activeTomb.tombGroup.matrixWorld).normalize();

        const isOpen = currentPhase === "open";
        const dist = isOpen ? topInspectDist * 1.15 : topInspectDist;
        const forwardTiltRatio = isOpen ? 0.42 : 0.19;

        camPosGoal
          .copy(slabWorldCenter)
          .addScaledVector(worldUp, dist * 0.96)
          .addScaledVector(tombForward, dist * forwardTiltRatio)
          .addScaledVector(tombRight, pointerNdc.x * 0.16)
          .addScaledVector(tombForward, -pointerNdc.y * 0.14);

        camLookGoal
          .copy(slabWorldCenter)
          .addScaledVector(tombForward, isOpen ? 0.14 : -0.05)
          .addScaledVector(tombRight, pointerNdc.x * 0.06);
      }

      const camFollow = 1 - Math.exp(-5.4 * dt);
      camPosCurrent.lerp(camPosGoal, camFollow);
      camLookCurrent.lerp(camLookGoal, camFollow);
      camera.position.copy(camPosCurrent);
      camera.lookAt(camLookCurrent);

      // B. Update Per-Tomb Lantern Ignition, Rune Glow & Casket Lid Opening Physics!
      let activeLanternIntensity = 0;
      let activeCasketIntensity = 0;

      for (let i = 0; i < tombs.length; i++) {
        const tomb = tombs[i];
        const st = tombStates[i];
        const isCurrent = i === activeIdx;

        let lanternLevel = 0;
        if (isCurrent) {
          st.lanternTimer += dt;
          lanternLevel = computeFlickerIntensity(st.lanternTimer);

          // Wind gust blasts leaves off slab right as lantern ignites!
          if (st.lanternTimer > 0.48 && !st.blownFired) {
            st.blownFired = true;
            blastLeavesOffTomb(i);
          }

          if (st.lanternTimer > 0.52) {
            st.ignited = true;
          }

          const flickerBreath = st.ignited
            ? 1 + Math.sin(elapsed * 5.8 + i) * 0.06 + Math.sin(elapsed * 19) * 0.025
            : 1;
          lanternLevel *= flickerBreath;

          // Position shared PointLight cleanly right at this tomb's lantern head!
          lanternWorldPos.copy(tomb.lanternLocalPos);
          tomb.tombGroup.localToWorld(lanternWorldPos);
          tombLanternLight.position.copy(lanternWorldPos);
          activeLanternIntensity = lanternLevel * 12.5;

          const glowGoal = st.ignited ? 1 : lanternLevel * 0.5;
          st.glowLevel += (glowGoal - st.glowLevel) * Math.min(1, dt * 4.5);
        } else {
          st.lanternTimer = 0;
          st.ignited = false;
          st.blownFired = false;
          st.glowLevel += (0 - st.glowLevel) * Math.min(1, dt * 3.8);
        }

        // Lamp glass & halo emissive visuals.
        tomb.bulbMat.emissiveIntensity = lanternLevel * 2.4;
        tomb.haloMat.opacity = clamp(lanternLevel * 0.65, 0, 0.85);

        // Dormant slabs read as plain dug-in stone; clicked slab ignites warm glow inside carved runes.
        tomb.ledgerTopMat.emissiveIntensity = st.glowLevel * 1.45;

        // Casket heavy stone lid opening/closing animation + tectonic tremor!
        const lidGoal = isCurrent && currentPhase === "open" ? 1 : 0;
        st.lidOpenProgress += (lidGoal - st.lidOpenProgress) * Math.min(1, dt * 3.6);
        const lidEase =
          st.lidOpenProgress * st.lidOpenProgress * (3 - 2 * st.lidOpenProgress);

        let jitterX = 0;
        let jitterZ = 0;
        if (st.shakeTimer > 0) {
          st.shakeTimer = Math.max(0, st.shakeTimer - dt);
          const mag = st.shakeTimer * 0.09;
          jitterX = Math.sin(elapsed * 65) * mag;
          jitterZ = Math.cos(elapsed * 58) * mag;
        }

        // Slide stone slab smoothly aside and tilt downward slightly like heavy unsealed lid.
        tomb.lidGroup.position.x = lidEase * 1.48 + jitterX;
        tomb.lidGroup.position.y = tomb.lidRestY + Math.sin(lidEase * Math.PI) * 0.24 + lidEase * 0.14;
        tomb.lidGroup.position.z = tomb.vaultCenterZ + lidEase * 0.12 + jitterZ;
        tomb.lidGroup.rotation.z = -lidEase * 0.34;
        tomb.lidGroup.rotation.y = -lidEase * 0.08;

        tomb.sealMat.emissiveIntensity = 0.12 + lidEase * 1.8;

        if (isCurrent) {
          slabWorldCenter.set(0, 0.52, tomb.vaultCenterZ);
          tomb.tombGroup.localToWorld(slabWorldCenter);
          tombCasketGlow.position.copy(slabWorldCenter);
          activeCasketIntensity = lidEase * 6.8;
        }
      }

      tombLanternLight.intensity = activeLanternIntensity;
      tombCasketGlow.intensity = activeCasketIntensity;

      // C. Haunted Mansion Candlelight Window Flicker.
      for (let i = 0; i < flickeringWindows.length; i++) {
        const fw = flickeringWindows[i];
        const pulse = 0.72 + Math.sin(elapsed * 3.8 + fw.seed) * 0.18 + Math.sin(elapsed * 14 + fw.seed) * 0.08;
        if (fw.warm) {
          fw.mat.color.setRGB(1.0 * pulse, 0.72 * pulse, 0.34 * pulse);
        } else {
          fw.mat.color.setRGB(0.45 * pulse, 0.62 * pulse, 0.85 * pulse);
        }
      }

      // D. Bats of Different Sizes Flying at Different Z-Depths.
      for (let i = 0; i < bats.length; i++) {
        const bat = bats[i];
        const o = bat.orbit;
        const a = elapsed * o.speed + o.phase;
        const x = o.cx + Math.cos(a) * o.rx;
        const z = o.cz + Math.sin(a * 2) * o.rz * 0.5;
        const y = o.cy + Math.sin(a * 1.7 + o.phase) * o.ry;

        const nextA = a + 0.04;
        const nx = o.cx + Math.cos(nextA) * o.rx;
        const nz = o.cz + Math.sin(nextA * 2) * o.rz * 0.5;
        const ny = o.cy + Math.sin(nextA * 1.7 + o.phase) * o.ry;

        bat.root.position.set(x, y, z);
        bat.root.lookAt(nx, ny, nz);

        const flap = Math.sin(elapsed * o.flapSpeed + o.phase) * 0.85;
        bat.leftWing.rotation.z = flap;
        bat.rightWing.rotation.z = -flap;
      }

      // E. Drifting Low Ground Fog Mist Planes.
      for (let i = 0; i < mistPlanes.length; i++) {
        const mp = mistPlanes[i];
        mp.mesh.position.x =
          ((mp.baseX + elapsed * mp.speed + 14) % 28) - 14;
        mp.mesh.rotation.z = Math.sin(elapsed * 0.25 + mp.phase) * 0.15;
      }

      // F. Wind-Directed Canopy Leaves Falling Continuously Across Graveyard.
      const windX = 1.65 + Math.sin(elapsed * 0.42) * 0.75 + Math.sin(elapsed * 1.6) * 0.35;
      const windZ = 0.45 + Math.cos(elapsed * 0.55) * 0.32;

      for (let i = 0; i < CANOPY_LEAF_COUNT; i++) {
        const lf = canopyLeaves[i];
        const swirl = Math.sin(elapsed * 2.1 + lf.phase) * 0.55;
        lf.x += (windX + swirl) * dt;
        lf.y += lf.vy * dt;
        lf.z += (windZ + Math.cos(elapsed * 1.8 + lf.phase) * 0.35) * dt;
        lf.rx += lf.vrx * dt;
        lf.ry += lf.vry * dt;
        lf.rz += lf.vrz * dt;

        if (lf.y < 0.04 || lf.x > 16 || lf.z > 9) {
          lf.x = -14 + Math.random() * 24;
          lf.y = 6.2 + Math.random() * 3.4;
          lf.z = -11 + Math.random() * 12;
        }

        dummyObj.position.set(lf.x, lf.y, lf.z);
        dummyObj.rotation.set(lf.rx, lf.ry, lf.rz);
        dummyObj.scale.setScalar(lf.scale);
        dummyObj.updateMatrix();
        canopyInst.setMatrixAt(i, dummyObj.matrix);
      }
      canopyInst.instanceMatrix.needsUpdate = true;

      // G. Tomb-Top Leaves: Resting on Slabs -> Scattering Dramatically Off when Tomb is Clicked!
      for (let i = 0; i < slabLeaves.length; i++) {
        const leaf = slabLeaves[i];
        if (leaf.state === "blown") {
          leaf.vel.y -= 3.6 * dt;
          leaf.vel.x += windX * 1.45 * dt;
          leaf.vel.z += windZ * 0.85 * dt;
          leaf.vel.multiplyScalar(Math.exp(-0.9 * dt));
          leaf.pos.addScaledVector(leaf.vel, dt);
          leaf.rx += leaf.vrx * dt;
          leaf.ry += leaf.vry * dt;
          leaf.rz += leaf.vrz * dt;

          if (leaf.pos.y < 0.03) {
            leaf.pos.y = 0.03;
            leaf.vel.y = 0;
            leaf.vel.x *= 0.82;
            leaf.vel.z *= 0.82;
            leaf.vrx *= 0.7;
            leaf.vry *= 0.7;
            leaf.vrz *= 0.7;
          }
        } else if (leaf.state === "returning") {
          leaf.pos.lerp(leaf.homeWorld, Math.min(1, dt * 1.65));
          leaf.rx = THREE.MathUtils.lerp(leaf.rx, leaf.homeRx, Math.min(1, dt * 2.2));
          leaf.ry = THREE.MathUtils.lerp(leaf.ry, leaf.homeRy, Math.min(1, dt * 2.2));
          leaf.rz = THREE.MathUtils.lerp(leaf.rz, 0, Math.min(1, dt * 2.2));
          if (leaf.pos.distanceToSquared(leaf.homeWorld) < 0.0025) {
            leaf.pos.copy(leaf.homeWorld);
            leaf.rx = leaf.homeRx;
            leaf.ry = leaf.homeRy;
            leaf.rz = 0;
            leaf.state = "resting";
          }
        } else {
          // Subtle wind shiver while resting atop horizontal granite slab.
          dummyObj.position.set(
            leaf.homeWorld.x + Math.sin(elapsed * 2.4 + i) * 0.005,
            leaf.homeWorld.y,
            leaf.homeWorld.z
          );
          dummyObj.rotation.set(leaf.homeRx, leaf.homeRy, Math.sin(elapsed * 2.8 + i) * 0.03);
          dummyObj.scale.setScalar(leaf.scale);
          dummyObj.updateMatrix();
          slabInst.setMatrixAt(i, dummyObj.matrix);
          continue;
        }

        dummyObj.position.copy(leaf.pos);
        dummyObj.rotation.set(leaf.rx, leaf.ry, leaf.rz);
        dummyObj.scale.setScalar(leaf.scale);
        dummyObj.updateMatrix();
        slabInst.setMatrixAt(i, dummyObj.matrix);
      }
      slabInst.instanceMatrix.needsUpdate = true;

      // H. Casket Opening Stone Dust Burst Particles.
      if (dustActiveTimer > 0) {
        dustActiveTimer = Math.max(0, dustActiveTimer - dt);
        const dArr = dustGeo.attributes.position.array;
        for (let i = 0; i < dustBurstCount; i++) {
          dArr[i * 3] += (dustVel[i * 3] + windX * 0.35) * dt;
          dArr[i * 3 + 1] += dustVel[i * 3 + 1] * dt;
          dArr[i * 3 + 2] += dustVel[i * 3 + 2] * dt;
          dustVel[i * 3 + 1] *= Math.exp(-1.5 * dt);
        }
        dustGeo.attributes.position.needsUpdate = true;
        dustMat.opacity = clamp(dustActiveTimer / 1.35, 0, 1) * 0.62;
      } else if (dustMat.opacity > 0) {
        dustMat.opacity = 0;
      }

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

      scene.traverse((obj) => {
        if (obj.isMesh || obj.isPoints || obj.isSprite) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });

      groundTextures.map.dispose();
      groundTextures.bumpMap.dispose();
      graniteTextures.map.dispose();
      graniteTextures.bumpMap.dispose();
      leafTex.dispose();
      glowSprite.dispose();
      mistTex.dispose();
      tombs.forEach((t) => {
        t.headTex.map.dispose();
        t.headTex.bumpMap.dispose();
        t.ledgerTex.map.dispose();
        t.ledgerTex.bumpMap.dispose();
        t.ledgerTex.emissiveMap.dispose();
      });
      envRT.dispose();
      scene.environment = null;

      disposeSafeRenderer(renderer);
    };
  }, [displayFontFamily, fallbackToLite]);

  const activeProject = selectedIndex !== null ? PROJECTS[selectedIndex] : null;
  const hoveredProject = hoveredIndex !== null ? PROJECTS[hoveredIndex] : null;

  return (
    <main className="projects-graveyard">
      <div ref={mountRef} className="graveyard-mount" />

      <div className="font-preloader" aria-hidden="true">
        <span style={{ fontFamily: displayFontFamily, fontWeight: 700 }}>
          NUTRIFIT HITK STATIONARY SR CREATIONS MULTI SHOP AI ASSISTANT
        </span>
      </div>

      <div
        ref={cursorRef}
        className={`graveyard-cursor ${cursorHovered ? "is-target" : ""}`}
        aria-hidden="true"
      >
        <span />
      </div>

      <header className="graveyard-hud-top">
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

      {/* Haunted Crypt Links Overlay Appearing Smoothly Once Tomb Casket Opens */}
      {phase === "open" && activeProject && (
        <section
          className="casket-vault-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeProject.name} Crypt Links`}
          onClick={(e) => {
            if (e.target === e.currentTarget) actionsRef.current.closeCasketOnly();
          }}
        >
          <div className="crypt-panel">
            <div className="crypt-corner-top" aria-hidden="true" />
            <div className="crypt-code">◆ {activeProject.code} · CASKET UNSEALED ◆</div>
            <h2 className="crypt-title" style={{ fontFamily: displayFontFamily }}>
              {activeProject.name}
            </h2>
            <p className="crypt-sub">{activeProject.subtitle}</p>

            <div className="crypt-links-stack">
              <a
                href={activeProject.gitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="crypt-link-btn"
              >
                <span className="link-kicker">GITHUB REPOSITORY</span>
                <span className="link-url">{activeProject.gitUrl}</span>
                <span className="link-arrow">↗</span>
              </a>

              {activeProject.liveUrl ? (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="crypt-link-btn is-live"
                >
                  <span className="link-kicker">LIVE DEPLOYED WEBSITE</span>
                  <span className="link-url">{activeProject.liveUrl}</span>
                  <span className="link-arrow">✦</span>
                </a>
              ) : (
                <div className="crypt-offline-note">
                  <span>LOCAL / MOBILE BUILD ARCHIVE · SOURCE CODE AVAILABLE ABOVE</span>
                </div>
              )}
            </div>

            <div className="crypt-actions">
              <button
                type="button"
                className="hud-ctrl-btn"
                onClick={() => actionsRef.current.closeCasketOnly()}
              >
                [CLOSE CASKET]
              </button>
              <button
                type="button"
                className="hud-ctrl-btn"
                onClick={() => actionsRef.current.goToOverview()}
              >
                [← ALL TOMBS]
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="graveyard-hud-bottom">
        <span className="hud-hint">
          {phase === "overview"
            ? hoveredProject
              ? `${hoveredProject.code} · ${hoveredProject.name} — CLICK TOMB TO INSPECT`
              : "SELECT ANY TOMBSTONE TO IGNITE LANTERN & READ ITS SLAB"
            : phase === "inspecting"
            ? `${activeProject?.name ?? ""} · CLICK THE GLOWING STONE SLAB AGAIN TO OPEN THE CASKET`
            : `${activeProject?.name ?? ""} · UNSEALED VAULT REPOSITORY & DEPLOYMENT`}
        </span>

        {phase !== "overview" && (
          <div className="hud-btn-group">
            <button
              type="button"
              className="hud-ctrl-btn"
              onClick={() => actionsRef.current.switchTomb(-1)}
            >
              [‹ PREV TOMB]
            </button>
            <button
              type="button"
              className="hud-ctrl-btn"
              onClick={() => actionsRef.current.goToOverview()}
            >
              [ALL TOMBS]
            </button>
            <button
              type="button"
              className="hud-ctrl-btn"
              onClick={() => actionsRef.current.switchTomb(1)}
            >
              [NEXT TOMB ›]
            </button>
            {phase === "inspecting" && (
              <button
                type="button"
                className="hud-ctrl-btn is-accent"
                onClick={() => actionsRef.current.openCasket()}
              >
                [UNSEAL CASKET]
              </button>
            )}
          </div>
        )}
      </div>

      <div ref={veilRef} className="entry-veil" aria-hidden="true" />

      <style jsx global>{`
        html,
        body {
          margin: 0;
          padding: 0;
          background: #040509;
          overflow: hidden;
        }
        .projects-graveyard {
          position: relative;
          width: 100%;
          height: 100svh;
          min-height: 580px;
          overflow: hidden;
          background: #05070c;
          color: #e6dbc4;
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
          .projects-graveyard,
          .projects-graveyard a,
          .projects-graveyard button {
            cursor: none;
          }
        }
        .graveyard-mount {
          position: absolute;
          inset: 0;
          z-index: 1;
        }
        .graveyard-canvas {
          display: block;
          width: 100%;
          height: 100%;
          outline: none;
        }
        .graveyard-cursor {
          display: none;
        }
        @media (hover: hover) and (pointer: fine) {
          .graveyard-cursor {
            display: block;
            position: fixed;
            top: 0;
            left: 0;
            z-index: 50;
            width: 28px;
            height: 28px;
            margin: -14px 0 0 -14px;
            pointer-events: none;
            will-change: transform, width, height;
            border: 1px solid rgba(220, 232, 255, 0.7);
            border-radius: 50%;
            box-shadow: 0 0 12px rgba(170, 200, 255, 0.25);
            transition: width 0.16s ease, height 0.16s ease, margin 0.16s ease,
              border-color 0.16s ease;
          }
          .graveyard-cursor.is-target {
            width: 38px;
            height: 38px;
            margin: -19px 0 0 -19px;
            border-color: rgba(255, 202, 112, 0.96);
          }
          .graveyard-cursor::before,
          .graveyard-cursor::after {
            content: "";
            position: absolute;
            background: rgba(220, 232, 255, 0.7);
          }
          .graveyard-cursor::before {
            width: 40px;
            height: 1px;
            left: -7px;
            top: 50%;
          }
          .graveyard-cursor::after {
            height: 40px;
            width: 1px;
            top: -7px;
            left: 50%;
          }
          .graveyard-cursor span {
            position: absolute;
            width: 3px;
            height: 3px;
            border-radius: 50%;
            background: #ffebc2;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
          }
        }
        .graveyard-hud-top {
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
          background: rgba(10, 12, 18, 0.76);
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
          background: rgba(10, 11, 16, 0.68);
          color: rgba(223, 212, 192, 0.64);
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
        .casket-vault-modal {
          position: fixed;
          inset: 0;
          z-index: 35;
          display: grid;
          place-items: center;
          padding: 76px 20px 68px;
          background: radial-gradient(circle at center, rgba(6, 7, 12, 0.22), rgba(4, 5, 8, 0.64));
          backdrop-filter: blur(2px);
          animation: cryptRise 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes cryptRise {
          from {
            opacity: 0;
            transform: translateY(22px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .crypt-panel {
          position: relative;
          width: min(560px, 100%);
          padding: 32px 30px 26px;
          border-radius: 8px;
          border: 1px solid rgba(206, 174, 114, 0.55);
          background: linear-gradient(165deg, rgba(19, 21, 28, 0.96), rgba(11, 12, 17, 0.97));
          box-shadow:
            0 24px 64px rgba(0, 0, 0, 0.85),
            inset 0 0 32px rgba(186, 122, 42, 0.14);
          text-align: center;
        }
        .crypt-corner-top {
          position: absolute;
          inset: 7px;
          border: 1px solid rgba(184, 158, 108, 0.22);
          border-radius: 5px;
          pointer-events: none;
        }
        .crypt-code {
          color: rgba(235, 198, 128, 0.85);
          font: 9px var(--font-geist-mono), monospace;
          letter-spacing: 2px;
          margin-bottom: 10px;
        }
        .crypt-title {
          margin: 0;
          color: #fff3da;
          font-size: clamp(26px, 4vw, 34px);
          font-weight: 700;
          letter-spacing: 2px;
          text-shadow: 0 2px 18px rgba(255, 190, 96, 0.28);
        }
        .crypt-sub {
          margin: 6px 0 22px;
          color: rgba(210, 198, 174, 0.72);
          font: 10px var(--font-geist-mono), monospace;
          letter-spacing: 1.6px;
        }
        .crypt-links-stack {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 22px;
        }
        .crypt-link-btn {
          display: grid;
          grid-template-columns: 1fr auto;
          grid-template-rows: auto auto;
          align-items: center;
          gap: 3px 12px;
          padding: 13px 16px;
          border-radius: 5px;
          border: 1px solid rgba(164, 172, 186, 0.34);
          background: rgba(22, 25, 34, 0.9);
          color: #efe6d4;
          text-align: left;
          text-decoration: none;
          transition: border-color 0.18s ease, transform 0.18s ease, background 0.18s ease;
        }
        .crypt-link-btn:hover {
          border-color: rgba(232, 200, 138, 0.86);
          background: rgba(32, 34, 44, 0.95);
          transform: translateY(-1px);
        }
        .crypt-link-btn.is-live {
          border-color: rgba(216, 172, 92, 0.56);
          background: rgba(32, 24, 16, 0.88);
        }
        .crypt-link-btn.is-live:hover {
          border-color: rgba(255, 212, 128, 0.95);
          background: rgba(46, 34, 20, 0.95);
        }
        .link-kicker {
          font: 9px var(--font-geist-mono), monospace;
          letter-spacing: 1.6px;
          color: rgba(222, 194, 140, 0.88);
        }
        .link-url {
          grid-column: 1;
          font: 12px var(--font-geist-mono), monospace;
          color: #fff6e6;
          word-break: break-all;
        }
        .link-arrow {
          grid-column: 2;
          grid-row: 1 / span 2;
          font-size: 18px;
          color: #f3d292;
        }
        .crypt-offline-note {
          padding: 10px 14px;
          border: 1px dashed rgba(176, 164, 140, 0.25);
          border-radius: 5px;
          color: rgba(196, 186, 166, 0.62);
          font: 9px var(--font-geist-mono), monospace;
          letter-spacing: 1.3px;
        }
        .crypt-actions {
          display: flex;
          justify-content: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .graveyard-hud-bottom {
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
        .hud-hint {
          color: rgba(226, 216, 196, 0.82);
          font: 9px var(--font-geist-mono), monospace;
          letter-spacing: 1.4px;
          text-shadow: 0 2px 10px #000;
          text-align: center;
        }
        .hud-btn-group {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
          pointer-events: auto;
        }
        .hud-ctrl-btn {
          background: rgba(14, 15, 21, 0.82);
          border: 1px solid rgba(192, 166, 114, 0.45);
          border-radius: 3px;
          padding: 5px 11px;
          color: rgba(244, 232, 206, 0.92);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.3px;
          transition: border-color 0.16s ease, background 0.16s ease;
        }
        .hud-ctrl-btn:hover {
          border-color: rgba(235, 196, 126, 0.9);
          background: rgba(32, 26, 20, 0.92);
          color: #fff8e6;
        }
        .hud-ctrl-btn.is-accent {
          border-color: rgba(232, 178, 88, 0.72);
          background: rgba(38, 26, 14, 0.88);
          color: #ffefc8;
        }
        .entry-veil {
          position: fixed;
          inset: 0;
          z-index: 60;
          background: #020306;
          opacity: 1;
          pointer-events: none;
          transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (max-width: 820px) {
          .graveyard-hud-top {
            padding: 14px 16px;
            flex-wrap: wrap;
          }
          .hud-nav {
            order: 3;
            width: 100%;
          }
          .hud-hint {
            font-size: 7.5px;
          }
          .hud-ctrl-btn {
            font-size: 7.5px;
            padding: 4px 8px;
          }
          .crypt-panel {
            padding: 24px 18px 20px;
          }
        }
      `}</style>
    </main>
  );
}
