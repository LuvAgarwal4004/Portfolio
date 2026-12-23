"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import * as THREE from "three";
import { PortfolioModeSwitch, usePortfolioMode } from "@/components/portfolio/PortfolioModeContext";
import { createSafeWebGLRenderer, disposeSafeRenderer } from "@/components/horror/safeWebGL";
import {
  EXPERIENCE_DOSSIERS,
  clamp,
  seededRand,
  makeArchiveEnv,
  makeAgedDeskTextures,
  makeDarkWallTextures,
  buildChronometerClockwork,
  buildHurricaneLantern,
  buildTimelineRail,
  buildCaseDossier,
} from "@/components/horror/experience/experienceBuilders";

const NAV_LINKS = [
  { href: "/about", code: "001", label: "ABOUT" },
  { href: "/projects", code: "002", label: "PROJECTS" },
  { href: "/skills", code: "003", label: "SKILLS" },
  { href: "/experience", code: "004", label: "EXPERIENCE", active: true },
  { href: "/contact", code: "005", label: "CONTACT" },
];

function makeDustSpriteTexture() {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(s * 0.5, s * 0.5, 2, s * 0.5, s * 0.5, s * 0.5);
  g.addColorStop(0, "rgba(255, 224, 174, 0.95)");
  g.addColorStop(0.38, "rgba(225, 168, 96, 0.36)");
  g.addColorStop(1, "rgba(225, 168, 96, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
}

export default function ExperienceView({
  displayFontFamily = "Georgia, serif",
  bodyFontFamily = "Georgia, serif",
}) {
  const mountRef = useRef(null);
  const cursorRef = useRef(null);
  const veilRef = useRef(null);
  const controlsRef = useRef({
    selectDossier: () => {},
    stepDossier: () => {},
    toggleMacroZoom: () => {},
  });

  const [cursorHovered, setCursorHovered] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [macroZoomed, setMacroZoomed] = useState(false);
  const { fallbackToLite } = usePortfolioMode();

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;

    const veil = veilRef.current;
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "experience-three-canvas";
    mount.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050404);
    scene.fog = new THREE.FogExp2(0x050404, 0.048);

    const envRT = makeArchiveEnv(renderer);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.34;

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.set(0, 7.85, 1.48);
    camera.lookAt(0, 0.18, -0.72);

    // Balanced, glare-free study illumination so matte parchment text reads effortlessly.
    const hemiLight = new THREE.HemisphereLight(0x889ab8, 0x160f0b, 0.3);
    scene.add(hemiLight);

    const keyDeskLight = new THREE.SpotLight(0xffe1b5, 18, 28, 0.96, 0.92, 1.0);
    keyDeskLight.position.set(-5.2, 9.2, 3.6);
    keyDeskLight.castShadow = true;
    keyDeskLight.shadow.mapSize.set(1024, 1024);
    keyDeskLight.shadow.camera.near = 1.5;
    keyDeskLight.shadow.camera.far = 24;
    keyDeskLight.shadow.bias = -0.0003;
    keyDeskLight.shadow.normalBias = 0.004;
    keyDeskLight.target.position.set(0, 0.2, 0.1);
    scene.add(keyDeskLight, keyDeskLight.target);

    const moonlightRim = new THREE.DirectionalLight(0x8da7ca, 0.44);
    moonlightRim.position.set(5.4, 5.2, -3.2);
    scene.add(moonlightRim);

    // Warm crimson study accent from upper right arch shadows.
    const crimsonRim = new THREE.PointLight(0xa12822, 2.2, 14, 1.4);
    crimsonRim.position.set(4.6, 2.8, -3.6);
    scene.add(crimsonRim);

    // Hurricane oil lantern warm flickering light source on left study corner.
    const lanternPoint = new THREE.PointLight(0xff9848, 8.5, 12, 1.35);
    lanternPoint.position.set(-4.05, 0.95, -1.55);
    scene.add(lanternPoint);

    // Angled side reading lamp illuminating open files softly without direct specular glare.
    const readerSpot = new THREE.SpotLight(0xffe3bd, 12.5, 18, 0.68, 0.95, 1.05);
    readerSpot.position.set(-3.2, 6.1, 2.3);
    readerSpot.target.position.set(0, 0.4, 0.1);
    scene.add(readerSpot, readerSpot.target);

    // 1. Aged Dark Oak Archive Desk & Back Brick Study Wall.
    const deskTex = makeAgedDeskTextures(maxAniso);
    const deskMesh = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.34, 14),
      new THREE.MeshStandardMaterial({
        map: deskTex.map,
        bumpMap: deskTex.bumpMap,
        bumpScale: 0.024,
        roughnessMap: deskTex.roughnessMap,
        roughness: 0.84,
        metalness: 0.08,
      })
    );
    deskMesh.position.set(0, -0.17, 0);
    deskMesh.receiveShadow = true;
    scene.add(deskMesh);

    const wallTex = makeDarkWallTextures(maxAniso);
    const wallMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 13),
      new THREE.MeshStandardMaterial({
        map: wallTex.map,
        bumpMap: wallTex.bumpMap,
        bumpScale: 0.04,
        roughness: 0.92,
        metalness: 0.04,
      })
    );
    wallMesh.position.set(0, 4.2, -5.2);
    wallMesh.receiveShadow = true;
    scene.add(wallMesh);

    // 2. Antique Chronometer with Interlocking Brass Clockwork & Swinging Pendulum (angled up cleanly into top-down view).
    const clockwork = buildChronometerClockwork(displayFontFamily, maxAniso);
    clockwork.group.scale.setScalar(0.84);
    clockwork.group.position.set(0, 0.29, -1.16);
    clockwork.group.rotation.x = -1.24;
    scene.add(clockwork.group);

    const clockCradle = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.18, 1.88),
      new THREE.MeshStandardMaterial({ color: 0x1b110b, roughness: 0.78, metalness: 0.08 })
    );
    clockCradle.position.set(0, 0.09, -1.98);
    clockCradle.receiveShadow = true;
    scene.add(clockCradle);

    // 3. Glass Hurricane Oil Lantern on Upper-Left Oak Corner.
    const lanternObj = buildHurricaneLantern();
    lanternObj.lanternGroup.position.set(-4.05, 0, -1.75);
    lanternObj.lanternGroup.rotation.y = 0.38;
    scene.add(lanternObj.lanternGroup);

    // 4. Inlaid Wrought-Iron & Brass Timeline Rail + Sliding Brass Carriage Needle.
    const timeline = buildTimelineRail(EXPERIENCE_DOSSIERS);
    scene.add(timeline.railGroup);

    // 5. Four Articulated Hinged 3D Case Dossiers arrayed flat-tilted on top-down cradles.
    const dossiers = EXPERIENCE_DOSSIERS.map((entry, idx) => {
      const built = buildCaseDossier(
        entry,
        idx,
        displayFontFamily,
        bodyFontFamily,
        maxAniso
      );
      built.rootGroup.position.set(entry.slotX, 0.24, 0.34);
      built.rootGroup.rotation.set(-Math.PI * 0.5 + 0.12, -entry.slotX * 0.035, 0);
      scene.add(built.rootGroup);
      return built;
    });

    // Redraw crisp canvas typography once Google Fonts finish hydrating.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        clockwork.dialFaceTex.redraw(displayFontFamily);
        dossiers.forEach((d) => {
          d.coverTex.redraw(displayFontFamily);
          d.insideTex.redraw(displayFontFamily, bodyFontFamily);
        });
      });
    }

    // 6. Warm Atmospheric Dust Motes / Ember Motes drifting across lantern beams.
    const dustCount = 110;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustRand = seededRand(2026);
    const dustPhases = [];
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (dustRand() - 0.5) * 11.5;
      dustPositions[i * 3 + 1] = 0.25 + dustRand() * 3.8;
      dustPositions[i * 3 + 2] = -3.4 + dustRand() * 6.4;
      dustPhases.push({
        phase: dustRand() * Math.PI * 2,
        speed: 0.14 + dustRand() * 0.26,
        drift: 0.08 + dustRand() * 0.18,
      });
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustSprite = makeDustSpriteTexture();
    const dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        map: dustSprite,
        size: 0.11,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(dustPoints);

    // Interactive state & spring-damped animation targets.
    let activeDossier = -1;
    let hoveredDossier = -1;
    let zoomMacro = false;

    const pointerNdc = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const hitMeshes = [];
    dossiers.forEach((d) => {
      d.rootGroup.traverse((obj) => {
        if (obj.isMesh && typeof obj.userData?.dossierIndex === "number") {
          hitMeshes.push(obj);
        }
      });
    });

    let carriageX = EXPERIENCE_DOSSIERS[3].slotX;
    let carriageVel = 0;

    const camPos = new THREE.Vector3(0, 7.85, 1.48);
    const camPosGoal = new THREE.Vector3(0, 7.85, 1.48);
    const camLook = new THREE.Vector3(0, 0.18, -0.72);
    const camLookGoal = new THREE.Vector3(0, 0.18, -0.72);
    const spotTargetSpring = new THREE.Vector3(0, 0.25, -0.1);
    const spotTargetGoal = new THREE.Vector3(0, 0.25, -0.1);

    const selectDossier = (idx) => {
      const clampedIdx =
        idx < 0 || idx >= dossiers.length ? -1 : idx === activeDossier ? -1 : idx;
      activeDossier = clampedIdx;
      zoomMacro = false;
      setActiveIdx(clampedIdx);
      setMacroZoomed(false);
    };

    const forceSelectDossier = (idx) => {
      const clampedIdx = clamp(idx, 0, dossiers.length - 1);
      activeDossier = clampedIdx;
      zoomMacro = false;
      setActiveIdx(clampedIdx);
      setMacroZoomed(false);
    };

    const stepDossier = (dir) => {
      if (activeDossier < 0) {
        forceSelectDossier(dir > 0 ? 0 : dossiers.length - 1);
        return;
      }
      const next = (activeDossier + dir + dossiers.length) % dossiers.length;
      forceSelectDossier(next);
    };

    const toggleMacroZoom = () => {
      if (activeDossier < 0) return;
      zoomMacro = !zoomMacro;
      setMacroZoomed(zoomMacro);
    };

    controlsRef.current = {
      selectDossier: (idx) => {
        if (idx < 0) {
          selectDossier(-1);
        } else {
          forceSelectDossier(idx);
        }
      },
      stepDossier,
      toggleMacroZoom,
    };

    const resize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    window.addEventListener("resize", resize);

    const handlePointerMove = (e) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (activeDossier < 0) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        const hitIdx = hits.length > 0 ? hits[0].object.userData.dossierIndex : -1;
        hoveredDossier = hitIdx;
        setCursorHovered(hitIdx >= 0);
      } else {
        hoveredDossier = -1;
        setCursorHovered(false);
      }
    };

    const handlePointerDown = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const hitIdx = hits.length > 0 ? hits[0].object.userData.dossierIndex : -1;

      if (activeDossier >= 0) {
        // Clicking far left/right sides while reading cycles cleanly through chronological folders.
        if (nx < -0.52) {
          stepDossier(-1);
          return;
        }
        if (nx > 0.52) {
          stepDossier(1);
          return;
        }
        // Clicking outside open dossier returns cleanly to desk overview.
        if (hitIdx !== activeDossier) {
          selectDossier(-1);
          return;
        }
        toggleMacroZoom();
        return;
      }

      if (hitIdx >= 0) {
        forceSelectDossier(hitIdx);
      }
    };

    const handleWheel = (e) => {
      if (activeDossier < 0) {
        if (e.deltaY < -35) {
          forceSelectDossier(3);
        }
        return;
      }
      if (e.deltaY < -25 && !zoomMacro) {
        zoomMacro = true;
        setMacroZoomed(true);
      } else if (e.deltaY > 25) {
        if (zoomMacro) {
          zoomMacro = false;
          setMacroZoomed(false);
        } else {
          selectDossier(-1);
        }
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") {
        stepDossier(-1);
      } else if (e.key === "ArrowRight") {
        stepDossier(1);
      } else if (e.key === "Escape") {
        selectDossier(-1);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("wheel", handleWheel, { passive: true });

    let frameId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const restPos = new THREE.Vector3();
    const inspectPos = new THREE.Vector3();
    const tmpPos = new THREE.Vector3();

    const animate = (now) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.045);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // 1. Interlocking Clockwork Gears & Harmonic Brass Pendulum Physics.
      const baseOmega = 0.55;
      clockwork.gear1.rotation.z = elapsed * baseOmega;
      clockwork.gear2.rotation.z = Math.PI / 12 - elapsed * baseOmega * (16 / 12);
      clockwork.gear3.rotation.z = elapsed * baseOmega * (16 / 20);

      clockwork.minuteHand.rotation.z = -elapsed * 0.22;
      clockwork.hourHand.rotation.z = -elapsed * (0.22 / 12) - 0.65;
      clockwork.pendulumPivot.rotation.z = Math.sin(elapsed * 2.15) * 0.24;

      // 2. Hurricane Oil Lantern Organic Flame Sway & Light Flicker.
      const flicker =
        1.0 +
        Math.sin(elapsed * 6.3) * 0.07 +
        Math.sin(elapsed * 13.7) * 0.05 +
        Math.cos(elapsed * 23.1) * 0.03;
      lanternObj.flameMesh.scale.set(
        0.95 + Math.sin(elapsed * 11.0) * 0.08,
        0.94 + Math.cos(elapsed * 9.2) * 0.12,
        1.0
      );
      lanternObj.flameMesh.rotation.z = Math.sin(elapsed * 4.4) * 0.08 + pointerNdc.x * 0.04;
      lanternObj.auraMesh.material.opacity = clamp(0.28 * flicker, 0.16, 0.42);
      lanternPoint.intensity = 8.5 * flicker;

      // 3. Sliding Brass Timeline Carriage Physics along Iron Rail.
      const focusIdx =
        activeDossier >= 0 ? activeDossier : hoveredDossier >= 0 ? hoveredDossier : 3;
      const targetRailX = EXPERIENCE_DOSSIERS[focusIdx].slotX;
      const railAccel = 86 * (targetRailX - carriageX) - 15 * carriageVel;
      carriageVel += railAccel * dt;
      carriageX += carriageVel * dt;
      timeline.carriageGroup.position.x = carriageX;

      timeline.pinMats.forEach((mat, i) => {
        const lit = i === focusIdx ? 1.25 : 0.35;
        mat.emissiveIntensity += (lit - mat.emissiveIntensity) * (1 - Math.exp(-8 * dt));
      });

      // 4. Case Dossier Lift, Desk Hover & Articulated Left-Spine Hinge Cover Springs!
      dossiers.forEach((d, idx) => {
        const isActive = activeDossier === idx;
        const isHover = activeDossier < 0 && hoveredDossier === idx;

        const hoverTarget = isHover ? 1 : 0;
        const hAccel = 110 * (hoverTarget - d.hoverVal) - 17 * d.hoverVel;
        d.hoverVel += hAccel * dt;
        d.hoverVal = Math.max(0, d.hoverVal + d.hoverVel * dt);

        const liftTarget = isActive ? 1 : 0;
        const lAccel = 74 * (liftTarget - d.liftVal) - 14.5 * d.liftVel;
        d.liftVel += lAccel * dt;
        d.liftVal = clamp(d.liftVal + d.liftVel * dt, 0, 1.06);

        // Open hinged cover smoothly once folder lifts clear above table surface!
        const coverTarget = isActive && d.liftVal > 0.34 ? 1 : 0;
        const coverStiff = coverTarget > d.openVal ? 68 : 118;
        const oAccel = coverStiff * (coverTarget - d.openVal) - 14.2 * d.openVel;
        d.openVel += oAccel * dt;
        d.openVal = clamp(d.openVal + d.openVel * dt, 0, 1.04);

        const tLift = clamp(d.liftVal, 0, 1);
        const easedLift = tLift * tLift * (3 - 2 * tLift);

        restPos.set(
          d.entry.slotX,
          0.24 + d.hoverVal * 0.1,
          0.34 + d.hoverVal * 0.04
        );
        // Center open 2-page spread horizontally at world x = 0 cleanly above table in top-down space.
        inspectPos.set(0.765, 1.54, 0.44);

        tmpPos.lerpVectors(restPos, inspectPos, easedLift);
        // Gentle arc height hump mid-flight for natural hand-lifted weight.
        tmpPos.y += Math.sin(tLift * Math.PI) * 0.28;
        d.rootGroup.position.copy(tmpPos);

        const restPitch = -Math.PI * 0.5 + 0.12 + d.hoverVal * 0.07;
        const restYaw = -d.entry.slotX * 0.035;
        const inspectPitch = -1.2 - pointerNdc.y * 0.025;
        const inspectYaw = pointerNdc.x * 0.035;

        d.rootGroup.rotation.x = THREE.MathUtils.lerp(restPitch, inspectPitch, easedLift);
        d.rootGroup.rotation.y = THREE.MathUtils.lerp(restYaw, inspectYaw, easedLift);
        d.rootGroup.rotation.z = THREE.MathUtils.lerp(0, 0, easedLift);

        // Hinged cover opens outward cleanly -169° around left spine axis (-Math.PI * 0.94).
        d.coverPivot.rotation.y = -clamp(d.openVal, 0, 1.02) * (Math.PI * 0.94);

        // Keep matte parchment completely free of washed-out emissive glare.
        d.rightSheetMat.emissiveIntensity = 0.03;
        d.innerLeftMat.emissiveIntensity = 0.03;
        d.frontFaceMat.emissiveIntensity = isHover ? 0.09 : 0.03;
      });

      // 5. Top-to-Bottom Camera & Soft Anti-Glare Reading Lamp Smoothing.
      const aspect = Math.max(camera.aspect, 0.8);
      if (activeDossier >= 0) {
        const aspectPad = aspect < 1.5 ? 1.5 / aspect : 1;
        const targetY = (zoomMacro ? 4.02 : 4.78) * aspectPad;
        const targetZ = (zoomMacro ? 1.56 : 1.72) * aspectPad;
        camPosGoal.set(pointerNdc.x * 0.12, targetY - pointerNdc.y * 0.06, targetZ);
        camLookGoal.set(
          pointerNdc.x * (zoomMacro ? 0.32 : 0.06),
          zoomMacro ? 1.58 - pointerNdc.y * 0.22 : 1.48,
          0.44 - pointerNdc.y * (zoomMacro ? 0.18 : 0.04)
        );

        spotTargetGoal.set(-0.35 + pointerNdc.x * 0.55, 1.52, 0.44 + pointerNdc.y * 0.3);
        readerSpot.intensity += (9.0 - readerSpot.intensity) * (1 - Math.exp(-6 * dt));
      } else {
        const overviewPad = aspect < 1.56 ? 1.56 / aspect : 1;
        camPosGoal.set(
          pointerNdc.x * 0.22,
          7.85 * overviewPad - pointerNdc.y * 0.1,
          1.48 * overviewPad
        );
        camLookGoal.set(pointerNdc.x * 0.16, 0.18, -0.72 + pointerNdc.y * 0.1);

        const targetSlotX = hoveredDossier >= 0 ? EXPERIENCE_DOSSIERS[hoveredDossier].slotX : pointerNdc.x * 2.8;
        spotTargetGoal.set(targetSlotX, 0.25, 0.15);
        readerSpot.intensity += (12.5 - readerSpot.intensity) * (1 - Math.exp(-6 * dt));
      }

      const camSmooth = 1 - Math.exp(-6.2 * dt);
      camPos.lerp(camPosGoal, camSmooth);
      camLook.lerp(camLookGoal, camSmooth);
      camera.position.copy(camPos);
      camera.lookAt(camLook);

      spotTargetSpring.lerp(spotTargetGoal, 1 - Math.exp(-9 * dt));
      readerSpot.target.position.copy(spotTargetSpring);

      // 6. Floating Archival Dust / Warm Embers.
      const posAttr = dustGeo.attributes.position;
      for (let i = 0; i < dustCount; i++) {
        const dp = dustPhases[i];
        let x = posAttr.getX(i) + Math.sin(elapsed * 0.7 + dp.phase) * dp.drift * dt;
        let y = posAttr.getY(i) + dp.speed * dt;
        const z = posAttr.getZ(i) + Math.cos(elapsed * 0.55 + dp.phase) * 0.06 * dt;
        if (y > 4.2) y = 0.2;
        if (x > 6) x = -6;
        if (x < -6) x = 6;
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;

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

      deskTex.map.dispose();
      deskTex.bumpMap.dispose();
      deskTex.roughnessMap.dispose();
      wallTex.map.dispose();
      wallTex.bumpMap.dispose();
      clockwork.dialFaceTex.dispose();
      dossiers.forEach((d) => {
        d.coverTex.map.dispose();
        d.coverTex.bumpMap.dispose();
        d.insideTex.leftMap.dispose();
        d.insideTex.rightMap.dispose();
      });
      dustSprite.dispose();
      envRT.dispose();
      scene.environment = null;

      disposeSafeRenderer(renderer);
    };
  }, [displayFontFamily, bodyFontFamily, fallbackToLite]);

  return (
    <main className="experience-room">
      <div ref={mountRef} className="experience-three-mount" />

      <div
        ref={cursorRef}
        className={`experience-cursor ${cursorHovered ? "is-target" : ""}`}
        aria-hidden="true"
      >
        <span />
      </div>

      <header className="experience-hud-top">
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

      <div className="experience-hud-bottom">
        <div className="milestone-chips" role="group" aria-label="Career Chronology">
          {EXPERIENCE_DOSSIERS.map((d, i) => (
            <button
              key={d.id}
              type="button"
              onClick={() => controlsRef.current.selectDossier(i)}
              className={`milestone-chip ${activeIdx === i ? "is-active" : ""}`}
            >
              <span>{d.numeral}</span>
              <span>{d.coverTitle}</span>
            </button>
          ))}
        </div>

        <div className="hud-actions-row">
          <span className="hud-hint">
            {activeIdx >= 0
              ? "CLICK LEFT / RIGHT TO SWITCH FILE · SCROLL TO ZOOM · CLICK OUTSIDE OR ESC TO CLOSE"
              : "CLICK ANY CASE DOSSIER TO UNSEAL · MOVE LAMP TO INSPECT CHRONICLE"}
          </span>

          <div className="hud-btn-group">
            {activeIdx >= 0 ? (
              <>
                <button
                  type="button"
                  className="hud-ctrl-btn"
                  onClick={() => controlsRef.current.stepDossier(-1)}
                >
                  [← PREV]
                </button>
                <button
                  type="button"
                  className="hud-ctrl-btn"
                  onClick={() => controlsRef.current.toggleMacroZoom()}
                >
                  {macroZoomed ? "[- FIT FILE]" : "[+ READ CLOSER]"}
                </button>
                <button
                  type="button"
                  className="hud-ctrl-btn"
                  onClick={() => controlsRef.current.stepDossier(1)}
                >
                  [NEXT →]
                </button>
                <button
                  type="button"
                  className="hud-ctrl-btn"
                  onClick={() => controlsRef.current.selectDossier(-1)}
                >
                  [× DESK]
                </button>
              </>
            ) : (
              <button
                type="button"
                className="hud-ctrl-btn"
                onClick={() => controlsRef.current.selectDossier(3)}
              >
                [+ INSPECT CURRENT: STATUTIDE]
              </button>
            )}
          </div>
        </div>
      </div>

      <div ref={veilRef} className="entry-veil" aria-hidden="true" />

      <div className="font-preloader" aria-hidden="true">
        <span style={{ fontFamily: displayFontFamily, fontWeight: 700 }}>A</span>
        <span style={{ fontFamily: bodyFontFamily, fontWeight: 600 }}>a</span>
      </div>

      <style jsx global>{`
        html,
        body {
          margin: 0;
          padding: 0;
          background: #040303;
          overflow: hidden;
        }
        .font-preloader {
          position: fixed;
          opacity: 0;
          pointer-events: none;
          top: -9999px;
          left: -9999px;
        }
        .experience-room {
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
        @media (hover: hover) and (pointer: fine) {
          .experience-room,
          .experience-room a,
          .experience-room button {
            cursor: none;
          }
        }
        .experience-three-mount {
          position: absolute;
          inset: 0;
          z-index: 1;
        }
        .experience-three-canvas {
          display: block;
          width: 100%;
          height: 100%;
          outline: none;
        }
        .experience-cursor {
          display: none;
        }
        @media (hover: hover) and (pointer: fine) {
          .experience-cursor {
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
          .experience-cursor.is-target {
            width: 38px;
            height: 38px;
            margin: -19px 0 0 -19px;
            border-color: rgba(212, 165, 102, 0.95);
          }
          .experience-cursor::before,
          .experience-cursor::after {
            content: "";
            position: absolute;
            background: rgba(255, 232, 194, 0.72);
          }
          .experience-cursor::before {
            width: 40px;
            height: 1px;
            left: -7px;
            top: 50%;
          }
          .experience-cursor::after {
            height: 40px;
            width: 1px;
            top: -7px;
            left: 50%;
          }
          .experience-cursor span {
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
        .experience-hud-top {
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
          justify-content: center;
          gap: 6px;
        }
        .hud-link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 10px;
          border: 1px solid rgba(210, 188, 152, 0.2);
          background: rgba(12, 10, 9, 0.65);
          color: rgba(226, 212, 186, 0.76);
          text-decoration: none;
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.4px;
          transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease;
        }
        .hud-link:hover {
          border-color: rgba(226, 198, 152, 0.62);
          color: #fff2dc;
        }
        .hud-link.is-active {
          border-color: rgba(180, 48, 48, 0.78);
          background: rgba(48, 14, 15, 0.72);
          color: #ffe8db;
        }
        .hud-status {
          display: flex;
          align-items: center;
          gap: 9px;
        }
        .experience-hud-bottom {
          position: absolute;
          left: 32px;
          right: 32px;
          bottom: 18px;
          z-index: 25;
          display: flex;
          flex-direction: column;
          gap: 10px;
          pointer-events: none;
        }
        .milestone-chips {
          pointer-events: auto;
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .milestone-chip {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 11px;
          border: 1px solid rgba(214, 192, 154, 0.28);
          background: rgba(11, 9, 8, 0.78);
          color: rgba(226, 212, 186, 0.8);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.3px;
          transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
        }
        .milestone-chip:hover {
          border-color: rgba(235, 204, 150, 0.7);
          color: #fff3dd;
        }
        .milestone-chip.is-active {
          border-color: rgba(196, 56, 52, 0.85);
          background: rgba(68, 16, 16, 0.86);
          color: #ffece2;
        }
        .hud-actions-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .hud-hint {
          color: rgba(224, 208, 182, 0.72);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.4px;
          text-shadow: 0 2px 10px #000;
        }
        .hud-btn-group {
          pointer-events: auto;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .hud-ctrl-btn {
          padding: 6px 12px;
          border: 1px solid rgba(216, 192, 152, 0.45);
          background: rgba(14, 11, 9, 0.84);
          color: #efe2c8;
          font: 8.5px var(--font-geist-mono), monospace;
          letter-spacing: 1.4px;
          transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
        }
        .hud-ctrl-btn:hover {
          border-color: rgba(238, 206, 152, 0.9);
          background: rgba(34, 22, 14, 0.92);
          color: #fff6e6;
        }
        .entry-veil {
          position: fixed;
          inset: 0;
          z-index: 50;
          background: #020102;
          opacity: 1;
          pointer-events: none;
          transition: opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (max-width: 900px) {
          .experience-hud-top {
            padding: 14px 18px;
            flex-wrap: wrap;
          }
          .hud-nav {
            order: 3;
            width: 100%;
          }
          .experience-hud-bottom {
            left: 16px;
            right: 16px;
            bottom: 14px;
          }
        }
      `}</style>
    </main>
  );
}
