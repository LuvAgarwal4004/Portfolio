"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import * as THREE from "three";
import toast from "react-hot-toast";
import { PortfolioModeSwitch, usePortfolioMode } from "@/components/portfolio/PortfolioModeContext";
import { createSafeWebGLRenderer, disposeSafeRenderer } from "@/components/horror/safeWebGL";
import {
  CONTACT_ENTRIES,
  DIAL_DIGITS,
  STOP_ANGLE,
  clamp,
  seededRand,
  getDigitBaseAngle,
  getClickedNotebookContact,
  makeStudyEnv,
  makeDeskWoodTextures,
  buildRoyalRotaryTelephone,
  buildRustyNotebook,
  buildClassicalLamp,
} from "@/components/horror/contact/contactBuilders";

const NAV_LINKS = [
  { href: "/about", code: "001", label: "ABOUT" },
  { href: "/projects", code: "002", label: "PROJECTS" },
  { href: "/skills", code: "003", label: "SKILLS" },
  { href: "/experience", code: "004", label: "EXPERIENCE" },
  { href: "/contact", code: "005", label: "CONTACT", active: true },
];

export default function ContactView({ displayFontFamily = "Cinzel, Georgia, serif" }) {
  const mountRef = useRef(null);
  const cursorRef = useRef(null);
  const veilRef = useRef(null);

  const actionsRef = useRef({
    setViewMode: () => {},
    clearDial: () => {},
    ringPhone: () => {},
  });

  const [viewMode, setViewModeState] = useState("desk"); // "desk" | "phone" | "notebook" | "contact"
  const [dialedNumber, setDialedNumber] = useState("");
  const [matchedEntry, setMatchedEntry] = useState(null);
  const [isRinging, setIsRinging] = useState(false);
  const [cursorHovered, setCursorHovered] = useState(false);
  const [statusLabel, setStatusLabel] = useState("DIAL A 4-DIGIT CODE (1001-1004) OR CLICK LEDGER");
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
    // Dull & gloomy midnight study desk atmosphere while keeping written contact ink crystal clear.
    scene.background = new THREE.Color(0x0b0806);
    scene.fog = new THREE.FogExp2(0x0c0907, 0.045);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.15, 45);
    camera.position.set(0.05, 5.15, 1.62);
    camera.lookAt(0.05, 0.16, 0.1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.className = "contact-three-canvas";
    mount.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);

    const envRT = makeStudyEnv(renderer);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;

    // 1. Dull & Gloomy Dusk Lighting with Focused Warm Classical Side Lamp on Desk Notes.
    const ambient = new THREE.AmbientLight(0xd9c7ad, 0.44);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xe0cba8, 0x160e08, 0.36);
    scene.add(hemi);

    const ceilingWash = new THREE.DirectionalLight(0xdcd0be, 0.65);
    ceilingWash.position.set(-2.2, 7.2, 3.8);
    ceilingWash.castShadow = true;
    ceilingWash.shadow.mapSize.set(2048, 2048);
    ceilingWash.shadow.camera.left = -6;
    ceilingWash.shadow.camera.right = 6;
    ceilingWash.shadow.camera.top = 5;
    ceilingWash.shadow.camera.bottom = -5;
    ceilingWash.shadow.bias = -0.0004;
    ceilingWash.shadow.normalBias = 0.012;
    scene.add(ceilingWash);

    // 2. Dark Weathered Wooden Study Table fading softly into dusk edges.
    const deskTex = makeDeskWoodTextures(maxAniso);
    const deskGeo = new THREE.BoxGeometry(22, 0.3, 16);
    const deskMat = new THREE.MeshStandardMaterial({
      map: deskTex.map,
      bumpMap: deskTex.bumpMap,
      bumpScale: 0.028,
      roughnessMap: deskTex.roughnessMap,
      roughness: 0.82,
      metalness: 0.06,
    });
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.position.set(0, -0.15, 0);
    deskMesh.receiveShadow = true;
    scene.add(deskMesh);

    // 3. Royal Brown Bakelite Rotary Telephone (Left of Desk).
    const phone = buildRoyalRotaryTelephone(displayFontFamily, maxAniso);
    phone.phoneGroup.position.set(-1.38, 0, 0.16);
    phone.phoneGroup.rotation.y = 0.08;
    scene.add(phone.phoneGroup);

    // 4. Rusty Open Contact Notebook (Right of Desk, resting cleanly flat for top-down reading!).
    const notebook = buildRustyNotebook(displayFontFamily, maxAniso);
    notebook.nbGroup.position.set(1.36, 0.01, 0.14);
    notebook.nbGroup.rotation.y = -0.04;
    notebook.nbGroup.rotation.x = 0.04;
    scene.add(notebook.nbGroup);

    // 5. Classical Lamp positioned at upper-right perimeter so only shade edge & arm peek into view!
    const lamp = buildClassicalLamp();
    lamp.lampGroup.position.set(3.85, 0, -1.72);
    scene.add(lamp.lampGroup);

    lamp.lampGroup.updateMatrixWorld(true);
    const bulbWorldPos = lamp.shadeLocalBulbWorld.clone();
    lamp.lampGroup.localToWorld(bulbWorldPos);

    // Warm classical side lamp spotlighting the rusty open notebook & telephone face cleanly.
    const lampPoint = new THREE.PointLight(0xffc97d, 14, 11, 1.35);
    lampPoint.position.copy(bulbWorldPos);
    scene.add(lampPoint);

    const lampSpot = new THREE.SpotLight(0xffcb82, 48, 12, 0.92, 0.88, 1.15);
    lampSpot.position.copy(bulbWorldPos);
    lampSpot.castShadow = true;
    lampSpot.shadow.mapSize.set(1024, 1024);
    lampSpot.shadow.bias = -0.0004;
    lampSpot.target.position.set(1.15, 0.14, 0.18);
    scene.add(lampSpot);
    scene.add(lampSpot.target);

    // Soft raking lamp fill catching brushed brass & perforated dial holes on the brown phone.
    const dialSpot = new THREE.SpotLight(0xffe0b0, 14, 8, 0.72, 0.92, 1.2);
    dialSpot.position.set(-0.9, 3.6, 2.2);
    dialSpot.target.position.set(-1.38, 0.65, 0.45);
    scene.add(dialSpot);
    scene.add(dialSpot.target);

    // Subtle floating dust particles catching the warm classical lamp rays.
    const dustCount = 72;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSpd = new Float32Array(dustCount);
    const dRand = seededRand(6190);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (dRand() - 0.5) * 8.2;
      dustPos[i * 3 + 1] = 0.35 + dRand() * 3.1;
      dustPos[i * 3 + 2] = -2.2 + dRand() * 4.4;
      dustSpd[i] = 0.05 + dRand() * 0.12;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xffe4b4,
      size: 0.032,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));

    // Redraw dial & notebook canvases once Google Cinzel font finishes resolving.
    if (document.fonts && document.fonts.ready) {
      Promise.all([
        document.fonts.load(`700 44px ${displayFontFamily}`).catch(() => null),
        document.fonts.ready,
      ]).then(() => {
        if (disposed) return;
        phone.dialPlateTex.redraw(displayFontFamily);
        notebook.pagesTex.redraw(displayFontFamily);
      });
    }

    // 6. Rotary Clockwise Dial Mechanics + Notebook Reading Focus State.
    let activeMode = "desk";
    let deskScaleFactor = 1;
    let isPortrait = false;
    let ringTimer = 0;
    let dialBuffer = "";
    let focusedContactIdx = -1;
    let pointerDownWasDialHole = false;
    let ignoreCanvasClickUntil = 0;
    const dialQueue = [];
    const focusedWorldTarget = new THREE.Vector3(0.68, 0.18, 0.14);

    // Wheel physics state:
    // phase: "idle" | "dragging" | "autowind" | "returning"
    const dialPhysics = {
      phase: "idle",
      digit: "",
      maxTravel: 0,
      currentTravel: 0,
      rawAccumCW: 0,
      prevPointerAngle: 0,
      movedDist: 0,
      downX: 0,
      downY: 0,
      handBounce: 0,
      registeredCurrentWind: false,
    };

    const dialPlane = new THREE.Plane();
    const dialCenterWorld = new THREE.Vector3();
    const dialNormalWorld = new THREE.Vector3();
    const dialRightWorld = new THREE.Vector3();
    const dialUpWorld = new THREE.Vector3();
    const planeHitWorld = new THREE.Vector3();
    const deltaVec = new THREE.Vector3();

    const updateDialBasis = () => {
      phone.dialMount.updateMatrixWorld(true);
      dialCenterWorld.set(0, 0, 0);
      phone.dialMount.localToWorld(dialCenterWorld);
      dialNormalWorld.set(0, 0, 1).transformDirection(phone.dialMount.matrixWorld).normalize();
      dialRightWorld.set(1, 0, 0).transformDirection(phone.dialMount.matrixWorld).normalize();
      dialUpWorld.set(0, 1, 0).transformDirection(phone.dialMount.matrixWorld).normalize();
      dialPlane.setFromNormalAndCoplanarPoint(dialNormalWorld, dialCenterWorld);
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);

    const getPointerAngleOnDial = (ndcX, ndcY) => {
      updateDialBasis();
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
      if (!raycaster.ray.intersectPlane(dialPlane, planeHitWorld)) return null;
      deltaVec.copy(planeHitWorld).sub(dialCenterWorld);
      const lx = deltaVec.dot(dialRightWorld);
      const ly = deltaVec.dot(dialUpWorld);
      return Math.atan2(ly, lx);
    };

    const openExternalUrl = (url, label = "link") => {
      let win = null;
      try {
        win = window.open(url, "_blank", "noopener,noreferrer");
      } catch {
        win = null;
      }
      if (!win) {
        toast(`Popup blocked — click [OPEN ${label.toUpperCase()} ↗] below to open ${url}`, {
          icon: "↗",
          duration: 5500,
        });
        return false;
      }
      toast.success(`Opening ${label}: ${url}`);
      return true;
    };

    const setMode = (mode) => {
      activeMode = mode;
      setViewModeState(mode);
    };

    const focusContactEntry = (idx, autoOpenHref = false) => {
      const entry = CONTACT_ENTRIES[idx];
      if (!entry) return;
      focusedContactIdx = idx;
      focusedWorldTarget.copy(notebook.getContactWorldPoint(idx));
      notebook.pagesTex.setHighlightedIndex(idx);
      setMatchedEntry(entry);
      setMode("contact");

      if (autoOpenHref && entry.href) {
        setStatusLabel(`CODE ${entry.code} (${entry.label.toUpperCase()}) · OPENING LINK...`);
        openExternalUrl(entry.href, entry.label);
      } else {
        setStatusLabel(
          `CODE ${entry.code} · FOCUSED ${entry.label.toUpperCase()} (${entry.value})`
        );
        toast.success(`Zoomed to ${entry.label}: ${entry.value}`);
      }
    };

    const startDigitSpin = (digit) => {
      const idx = DIAL_DIGITS.indexOf(digit);
      if (idx === -1) return false;
      const baseA = getDigitBaseAngle(idx);
      dialPhysics.phase = "autowind";
      dialPhysics.digit = digit;
      dialPhysics.maxTravel = baseA - STOP_ANGLE;
      dialPhysics.currentTravel = 0;
      dialPhysics.rawAccumCW = 0;
      dialPhysics.movedDist = 0;
      dialPhysics.registeredCurrentWind = false;
      setStatusLabel(`DIALING "${digit}" CLOCKWISE...`);
      return true;
    };

    const commitDialedDigit = (digit) => {
      dialBuffer = dialBuffer.length >= 4 ? digit : dialBuffer + digit;
      setDialedNumber(dialBuffer);

      if (dialBuffer.length < 4) {
        const remaining = 4 - dialBuffer.length;
        setStatusLabel(`DIALED "${digit}" · CODE BUFFER: ${dialBuffer} (${remaining} MORE)`);
        return;
      }

      const matchIdx = CONTACT_ENTRIES.findIndex((entry) => entry.code === dialBuffer);
      if (matchIdx !== -1) {
        ringTimer = 1.25;
        setIsRinging(true);
        focusContactEntry(matchIdx, true);
        return;
      }

      setMatchedEntry(null);
      notebook.pagesTex.setHighlightedIndex(-1);
      setStatusLabel(`CODE "${dialBuffer}" NOT IN LEDGER — TRY 1001–1004`);
      toast.error(`Code ${dialBuffer} not found — try 1001–1004`);
    };

    const triggerRingSequence = () => {
      ringTimer = 1.65;
      setIsRinging(true);
      setStatusLabel("RINGING ROYAL EXCHANGE LINE...");
      toast.success("Rotary exchange ringing");
    };

    actionsRef.current = {
      setViewMode: setMode,
      clearDial: () => {
        dialQueue.length = 0;
        dialBuffer = "";
        focusedContactIdx = -1;
        notebook.pagesTex.setHighlightedIndex(-1);
        setMatchedEntry(null);
        setDialedNumber("");
        setStatusLabel("DIAL A 4-DIGIT CODE (1001-1004) OR CLICK LEDGER");
        if (activeMode === "contact") setMode("desk");
      },
      ringPhone: triggerRingSequence,
    };

    // Resize framing ensuring both Phone & Rusty Notebook are big, bright & readable!
    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      const aspect = w / h;
      isPortrait = aspect < 1.0;
      camera.aspect = aspect;
      camera.fov = isPortrait ? 46 : 38;
      camera.updateProjectionMatrix();

      const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      // Full desk span half-width ~ 3.25 units (from left phone -2.5 to right notebook +3.05).
      const fitDistW = 3.25 / (tanHalf * Math.max(aspect, 0.55));
      const fitDistH = 2.05 / tanHalf;
      const targetDeskDist = Math.max(fitDistW, fitDistH);
      deskScaleFactor = clamp(targetDeskDist / 5.7, 0.92, 1.55);

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85));
      renderer.setSize(w, h);
    };

    const interactives = [...phone.holeHitMeshes, phone.handsetGroup, notebook.pagesMesh];

    const handlePointerMove = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointerNdc.y = clamp(-((event.clientY - rect.top) / rect.height) * 2 + 1, -1, 1);

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      }

      // Live Clockwise Finger-Drag Rotary Tracking!
      if (dialPhysics.phase === "dragging") {
        dialPhysics.movedDist = Math.max(
          dialPhysics.movedDist,
          Math.hypot(event.clientX - dialPhysics.downX, event.clientY - dialPhysics.downY)
        );
        const angle = getPointerAngleOnDial(pointerNdc.x, pointerNdc.y);
        if (angle !== null) {
          let dTheta = angle - dialPhysics.prevPointerAngle;
          while (dTheta > Math.PI) dTheta -= Math.PI * 2;
          while (dTheta < -Math.PI) dTheta += Math.PI * 2;
          dialPhysics.prevPointerAngle = angle;

          // Moving cursor clockwise decreases atan2 angle -> cwDelta = -dTheta.
          dialPhysics.rawAccumCW = clamp(
            dialPhysics.rawAccumCW - dTheta,
            -0.08,
            dialPhysics.maxTravel + 0.35
          );
          dialPhysics.currentTravel = clamp(dialPhysics.rawAccumCW, 0, dialPhysics.maxTravel);

          if (dialPhysics.currentTravel >= dialPhysics.maxTravel * 0.92) {
            setStatusLabel(`HELD AT STOP ("${dialPhysics.digit}") · RELEASE TO DIAL`);
          } else {
            setStatusLabel(`SCROLLING "${dialPhysics.digit}" CLOCKWISE TO STOP...`);
          }
        }
        setCursorHovered(true);
        return;
      }

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactives, true);
      const targetEl = event.target instanceof Element ? event.target : null;
      const domInteractive = Boolean(targetEl?.closest("a, button"));
      setCursorHovered(domInteractive || hits.length > 0);
    };

    const handlePointerDown = (event) => {
      if (event.button !== 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const ndcX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ndcY = clamp(-((event.clientY - rect.top) / rect.height) * 2 + 1, -1, 1);
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);

      // 1. Prioritize Dial Hole Interaction ("put our fingers into numbers & scroll clockwise").
      const dialHits = raycaster.intersectObjects(phone.holeHitMeshes, false);
      if (dialHits.length > 0) {
        pointerDownWasDialHole = true;
        const hitObj = dialHits[0].object;
        const idx = hitObj.userData.dialIndex;
        const digit = hitObj.userData.dialDigit;

        if (dialPhysics.phase === "idle") {
          const baseA = getDigitBaseAngle(idx);
          const maxTravel = baseA - STOP_ANGLE;
          const startAng = getPointerAngleOnDial(ndcX, ndcY);

          dialPhysics.phase = "dragging";
          dialPhysics.digit = digit;
          dialPhysics.maxTravel = maxTravel;
          dialPhysics.currentTravel = 0;
          dialPhysics.rawAccumCW = 0;
          dialPhysics.prevPointerAngle = startAng ?? baseA;
          dialPhysics.movedDist = 0;
          dialPhysics.downX = event.clientX;
          dialPhysics.downY = event.clientY;
          dialPhysics.registeredCurrentWind = false;
          setStatusLabel(`HOLD & SCROLL "${digit}" CLOCKWISE`);
        } else if (dialQueue.length < 4) {
          dialQueue.push(digit);
        }
        return;
      }

      pointerDownWasDialHole = false;
    };

    const handleCanvasClick = (event) => {
      if (performance.now() < ignoreCanvasClickUntil) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const ndcX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ndcY = clamp(-((event.clientY - rect.top) / rect.height) * 2 + 1, -1, 1);
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);

      // Do not open ledger links when clicking directly on dial holes.
      if (raycaster.intersectObjects(phone.holeHitMeshes, false).length > 0) return;

      // Handset Click -> Rings Telephone!
      if (raycaster.intersectObject(phone.handsetGroup, true).length > 0) {
        triggerRingSequence();
        return;
      }

      // Rusty Notebook Pages Click -> Open link URL in trusted click activation or zoom!
      const nbHits = raycaster.intersectObject(notebook.pagesMesh, false);
      if (nbHits.length > 0) {
        const contactHit = getClickedNotebookContact(nbHits[0].uv);
        if (contactHit) {
          const { index, entry } = contactHit;
          const wasSameFocused = activeMode === "contact" && focusedContactIdx === index;

          if (entry.href) {
            focusedContactIdx = index;
            focusedWorldTarget.copy(notebook.getContactWorldPoint(index));
            notebook.pagesTex.setHighlightedIndex(index);
            setMatchedEntry(entry);
            setMode("contact");
            openExternalUrl(entry.href, entry.label);
            setStatusLabel(`${entry.label.toUpperCase()} (${entry.code}) · OPENING LINK`);
            return;
          }

          if (wasSameFocused) {
            setMode("notebook");
            setStatusLabel("READING FULL CONTACT LEDGER · DIAL 1001–1004 TO FOCUS");
          } else {
            focusContactEntry(index, false);
          }
          return;
        }

        setMode(activeMode === "notebook" ? "desk" : "notebook");
        return;
      }

      // Clicking open desk space returns from focused view smoothly to full desk.
      if (activeMode !== "desk") {
        setMode("desk");
      }
    };

    const handlePointerUp = () => {
      if (pointerDownWasDialHole) {
        ignoreCanvasClickUntil = performance.now() + 80;
        pointerDownWasDialHole = false;
      }

      if (dialPhysics.phase !== "dragging") return;

      // Quick tap without dragging far triggers smooth automated full clockwise wind-up first!
      if (dialPhysics.movedDist < 12 && dialPhysics.currentTravel < dialPhysics.maxTravel * 0.28) {
        dialPhysics.phase = "autowind";
        setStatusLabel(`DIALING "${dialPhysics.digit}" CLOCKWISE...`);
        return;
      }

      // Dragged past 68% toward brass finger stop -> register digit on spring-governor return!
      dialPhysics.registeredCurrentWind =
        dialPhysics.currentTravel >= dialPhysics.maxTravel * 0.68;
      dialPhysics.phase = "returning";
      if (!dialPhysics.registeredCurrentWind) {
        setStatusLabel("RELEASED BEFORE STOP — NO DIGIT DIALED");
      }
    };

    const handleKeyDown = (event) => {
      if (
        event.target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)
      ) {
        return;
      }

      if (event.key === "Escape" && activeMode !== "desk") {
        setMode("desk");
        return;
      }

      if (/^[0-9]$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (dialPhysics.phase === "idle") {
          startDigitSpin(event.key);
        } else if (dialQueue.length < 4) {
          dialQueue.push(event.key);
        }
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    renderer.domElement.addEventListener("pointerdown", handlePointerDown, { passive: true });
    renderer.domElement.addEventListener("click", handleCanvasClick);
    resize();

    // 7. Camera Target Modes & Animation Loop.
    const camPosCurrent = new THREE.Vector3(0.05, 5.2, 1.7);
    const camLookCurrent = new THREE.Vector3(0.05, 0.16, 0.1);
    const camPosGoal = new THREE.Vector3();
    const camLookGoal = new THREE.Vector3();

    let frameId = 0;
    let prevTime = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - prevTime) / 1000, 0.032);
      prevTime = now;
      const elapsed = now / 1000;

      // A. Compute Camera Goal: Top-to-Bottom Overview vs Focused Phone, Notebook, or Dialed Contact Line.
      if (activeMode === "phone") {
        camPosGoal.set(
          -1.26 + pointerNdc.x * 0.1,
          2.28 + pointerNdc.y * 0.08,
          1.76
        );
        camLookGoal.set(-1.38, 0.62, 0.42);
      } else if (activeMode === "contact") {
        const contactZoomHeight = isPortrait ? 1.82 : 1.16;
        camPosGoal.set(
          focusedWorldTarget.x + pointerNdc.x * 0.04,
          focusedWorldTarget.y + contactZoomHeight,
          focusedWorldTarget.z + 0.24 + pointerNdc.y * 0.04
        );
        camLookGoal.set(focusedWorldTarget.x, focusedWorldTarget.y, focusedWorldTarget.z);
      } else if (activeMode === "notebook") {
        const nbZoomDist = isPortrait ? 3.2 : 2.08;
        camPosGoal.set(
          0.68 + pointerNdc.x * 0.16,
          nbZoomDist + pointerNdc.y * 0.12,
          0.62
        );
        camLookGoal.set(0.68 + pointerNdc.x * 0.06, 0.18, 0.14 - pointerNdc.y * 0.06);
      } else {
        // Steep ~74 deg Top-to-Bottom Desk View zoomed closer so notebook contacts read clearly on load!
        const panX = isPortrait ? pointerNdc.x * 1.45 : pointerNdc.x * 0.18;
        camPosGoal.set(
          0.02 + panX,
          4.25 * deskScaleFactor + pointerNdc.y * 0.12,
          1.28 * deskScaleFactor
        );
        camLookGoal.set(0.06 + panX * 0.55, 0.16, 0.12);
      }

      const camSmooth = 1 - Math.exp(-5.6 * dt);
      camPosCurrent.lerp(camPosGoal, camSmooth);
      camLookCurrent.lerp(camLookGoal, camSmooth);
      camera.position.copy(camPosCurrent);
      camera.lookAt(camLookCurrent);

      // B. Update Clockwise Rotary Wheel Spring-Governor Physics!
      if (dialPhysics.phase === "autowind") {
        const windSpeed = dialQueue.length > 0 ? 13.0 : 9.4;
        dialPhysics.currentTravel += windSpeed * dt;
        if (dialPhysics.currentTravel >= dialPhysics.maxTravel) {
          dialPhysics.currentTravel = dialPhysics.maxTravel;
          dialPhysics.registeredCurrentWind = true;
          dialPhysics.phase = "returning";
        }
      } else if (dialPhysics.phase === "returning") {
        // Constant mechanical governor wind-back speed + subtle pulse ratchet modulation!
        const baseGov = dialQueue.length > 0 ? 7.2 : 4.85;
        const govSpeed = baseGov + Math.sin(dialPhysics.currentTravel * 14) * 0.35;
        dialPhysics.currentTravel = Math.max(0, dialPhysics.currentTravel - govSpeed * dt);
        if (dialPhysics.currentTravel <= 0.001) {
          dialPhysics.currentTravel = 0;
          dialPhysics.phase = "idle";
          dialPhysics.handBounce = 0.04;
          const shouldCommit = dialPhysics.registeredCurrentWind;
          const finishedDigit = dialPhysics.digit;
          dialPhysics.registeredCurrentWind = false;
          if (shouldCommit) {
            commitDialedDigit(finishedDigit);
          }
          if (dialQueue.length > 0) {
            startDigitSpin(dialQueue.shift());
          }
        }
      }

      dialPhysics.handBounce *= Math.exp(-12 * dt);
      phone.fingerWheelGroup.rotation.z = -(
        dialPhysics.currentTravel - dialPhysics.handBounce * Math.sin(elapsed * 42)
      );

      // C. Telephone Ring Receiver Vibration Physics.
      if (ringTimer > 0) {
        ringTimer = Math.max(0, ringTimer - dt);
        const burst = Math.sin(elapsed * 32) > -0.2 ? 1 : 0;
        const vib = burst * Math.sin(elapsed * 95);
        phone.handsetGroup.position.y = 1.18 + Math.abs(vib) * 0.025;
        phone.handsetGroup.rotation.z = vib * 0.032;
        if (ringTimer === 0) {
          setIsRinging(false);
          phone.handsetGroup.position.y = 1.18;
          phone.handsetGroup.rotation.z = 0;
          setStatusLabel(
            activeMode === "contact"
              ? "CHANNEL FOCUSED · DIAL ANOTHER 4-DIGIT CODE OR [FULL DESK]"
              : "LINE IDLE · DIAL 1001–1004 OR CHECK CONTACT NOTES"
          );
        }
      }

      // D. Warm Classical Lamp Gentle Ambient Shimmer & Dust Drift.
      lampPoint.intensity = 14 + Math.sin(elapsed * 5.2) * 0.4 + Math.sin(elapsed * 17) * 0.14;

      const dArr = dustGeo.attributes.position.array;
      for (let i = 0; i < dustCount; i++) {
        const idx = i * 3;
        dArr[idx + 1] += dustSpd[i] * dt;
        dArr[idx] += Math.sin(elapsed * 0.7 + i) * 0.0012;
        if (dArr[idx + 1] > 3.5) dArr[idx + 1] = 0.35;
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
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("keydown", handleKeyDown);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("click", handleCanvasClick);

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
      phone.dialPlateTex.dispose();
      phone.hubCrestTex.dispose();
      phone.bakeliteTex.map.dispose();
      phone.bakeliteTex.roughnessMap.dispose();
      notebook.pagesTex.map.dispose();
      notebook.pagesTex.bumpMap.dispose();
      envRT.dispose();
      scene.environment = null;

      disposeSafeRenderer(renderer);
    };
  }, [displayFontFamily, fallbackToLite]);

  return (
    <main className="contact-study-room">
      <div ref={mountRef} className="contact-three-mount" />

      <div className="font-preloader" aria-hidden="true">
        <span style={{ fontFamily: displayFontFamily, fontWeight: 700 }}>
          MY CONTACTS LUV AGARWAL FIELD LEDGER
        </span>
      </div>

      <div
        ref={cursorRef}
        className={`contact-cursor ${cursorHovered ? "is-target" : ""}`}
        aria-hidden="true"
      >
        <span />
      </div>

      <header className="contact-hud-top">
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

      <div className="contact-hud-bottom">
        <div className="dial-bar">
          <span className="dial-label">{statusLabel}</span>
          {dialedNumber && (
            <span className="dial-digits" aria-live="polite">
              {dialedNumber}
            </span>
          )}
          {matchedEntry && (
            <span className="dial-match-chip">
              [{matchedEntry.code}] {matchedEntry.label}: {matchedEntry.value}
            </span>
          )}
        </div>

        <div className="contact-ctrl-row">
          <button
            type="button"
            className={`hud-ctrl-btn ${viewMode === "desk" ? "is-active" : ""}`}
            onClick={() => actionsRef.current.setViewMode("desk")}
          >
            [FULL DESK]
          </button>
          <button
            type="button"
            className={`hud-ctrl-btn ${viewMode === "phone" ? "is-active" : ""}`}
            onClick={() =>
              actionsRef.current.setViewMode(viewMode === "phone" ? "desk" : "phone")
            }
          >
            [ROTARY PHONE]
          </button>
          <button
            type="button"
            className={`hud-ctrl-btn ${viewMode === "notebook" ? "is-active" : ""}`}
            onClick={() =>
              actionsRef.current.setViewMode(viewMode === "notebook" ? "desk" : "notebook")
            }
          >
            [READ NOTEBOOK]
          </button>
          <button
            type="button"
            className="hud-ctrl-btn is-brass"
            onClick={() => actionsRef.current.ringPhone()}
          >
            {isRinging ? "[RINGING...]" : "[RING LINE]"}
          </button>
          {dialedNumber && (
            <button
              type="button"
              className="hud-ctrl-btn"
              onClick={() => actionsRef.current.clearDial()}
            >
              [CLEAR]
            </button>
          )}
          <a
            href={CONTACT_ENTRIES[2].href}
            target="_blank"
            rel="noopener noreferrer"
            className={`hud-ctrl-btn is-link ${matchedEntry?.href ? "is-matched" : ""}`}
          >
            [OPEN GITHUB ↗]
          </a>
        </div>
      </div>

      <div ref={veilRef} className="entry-veil" aria-hidden="true" />

      <style jsx global>{`
        html,
        body {
          margin: 0;
          padding: 0;
          background: #0b0806;
          overflow: hidden;
        }
        .contact-study-room {
          position: relative;
          width: 100%;
          height: 100svh;
          min-height: 580px;
          overflow: hidden;
          background: #0b0806;
          color: #f2e6cf;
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
          .contact-study-room,
          .contact-study-room a,
          .contact-study-room button {
            cursor: none;
          }
        }
        .contact-three-mount {
          position: absolute;
          inset: 0;
          z-index: 1;
        }
        .contact-three-canvas {
          display: block;
          width: 100%;
          height: 100%;
          outline: none;
        }
        .contact-cursor {
          display: none;
        }
        @media (hover: hover) and (pointer: fine) {
          .contact-cursor {
            display: block;
            position: fixed;
            top: 0;
            left: 0;
            z-index: 45;
            width: 28px;
            height: 28px;
            margin: -14px 0 0 -14px;
            pointer-events: none;
            will-change: transform, width, height;
            border: 1px solid rgba(255, 232, 194, 0.78);
            border-radius: 50%;
            box-shadow: 0 0 12px rgba(255, 210, 148, 0.3);
            transition: width 0.16s ease, height 0.16s ease, margin 0.16s ease,
              border-color 0.16s ease;
          }
          .contact-cursor.is-target {
            width: 38px;
            height: 38px;
            margin: -19px 0 0 -19px;
            border-color: rgba(236, 184, 96, 0.96);
          }
          .contact-cursor::before,
          .contact-cursor::after {
            content: "";
            position: absolute;
            background: rgba(255, 232, 194, 0.74);
          }
          .contact-cursor::before {
            width: 40px;
            height: 1px;
            left: -7px;
            top: 50%;
          }
          .contact-cursor::after {
            height: 40px;
            width: 1px;
            top: -7px;
            left: 50%;
          }
          .contact-cursor span {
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
        .contact-hud-top {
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
          color: #f0e3cc;
          text-decoration: none;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.65);
        }
        .brand-symbol {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          padding: 4px;
          border: 1px solid rgba(226, 198, 152, 0.6);
          background: rgba(20, 14, 10, 0.78);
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
          color: rgba(235, 206, 158, 0.84);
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
          border: 1px solid rgba(224, 198, 158, 0.25);
          background: rgba(18, 13, 9, 0.74);
          color: rgba(235, 224, 202, 0.78);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.4px;
          text-decoration: none;
          transition: border-color 0.2s ease, color 0.2s ease;
        }
        .hud-link:hover {
          border-color: rgba(235, 202, 146, 0.75);
          color: #fff6e2;
        }
        .hud-link.is-active {
          border-color: rgba(190, 58, 52, 0.88);
          color: #fff2da;
        }
        .hud-status {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(235, 222, 198, 0.76);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.6px;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.65);
        }
        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #9f262e;
          box-shadow: 0 0 9px #b92a33;
        }
        .contact-hud-bottom {
          position: absolute;
          left: 50%;
          bottom: 14px;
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
        .dial-bar {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: center;
        }
        .dial-label {
          color: rgba(244, 232, 208, 0.86);
          font: 8.5px var(--font-geist-mono), monospace;
          letter-spacing: 1.4px;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.75);
        }
        .dial-digits {
          padding: 3px 9px;
          border: 1px solid rgba(212, 172, 108, 0.56);
          border-radius: 3px;
          background: rgba(24, 17, 11, 0.84);
          color: #ffe8ba;
          font: 700 11px var(--font-geist-mono), monospace;
          letter-spacing: 2px;
        }
        .dial-match-chip {
          padding: 3px 10px;
          border: 1px solid rgba(218, 92, 68, 0.65);
          border-radius: 3px;
          background: rgba(74, 18, 14, 0.88);
          color: #fff2da;
          font: 700 9.5px var(--font-geist-mono), monospace;
          letter-spacing: 1px;
        }
        .contact-ctrl-row {
          display: flex;
          gap: 7px;
          flex-wrap: wrap;
          justify-content: center;
          pointer-events: auto;
        }
        .hud-ctrl-btn {
          background: rgba(20, 14, 10, 0.82);
          border: 1px solid rgba(196, 166, 116, 0.44);
          border-radius: 3px;
          padding: 5px 10px;
          color: rgba(245, 234, 210, 0.9);
          font: 8px var(--font-geist-mono), monospace;
          letter-spacing: 1.3px;
          text-decoration: none;
          transition: border-color 0.16s ease, background 0.16s ease, color 0.16s ease;
        }
        .hud-ctrl-btn:hover,
        .hud-ctrl-btn.is-active {
          border-color: rgba(235, 194, 124, 0.92);
          background: rgba(46, 30, 18, 0.92);
          color: #fff8e6;
        }
        .hud-ctrl-btn.is-brass {
          border-color: rgba(224, 178, 92, 0.68);
        }
        .hud-ctrl-btn.is-link {
          border-color: rgba(140, 172, 224, 0.52);
          color: #dce8ff;
        }
        .hud-ctrl-btn.is-link.is-matched {
          border-color: rgba(245, 200, 108, 0.92);
          background: rgba(74, 24, 18, 0.92);
          color: #fff7dc;
          box-shadow: 0 0 14px rgba(245, 194, 96, 0.45);
        }
        .entry-veil {
          position: fixed;
          inset: 0;
          z-index: 60;
          background: #140f0b;
          opacity: 1;
          pointer-events: none;
          transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (max-width: 820px) {
          .contact-hud-top {
            padding: 14px 16px;
            flex-wrap: wrap;
          }
          .hud-nav {
            order: 3;
            width: 100%;
          }
          .dial-label {
            font-size: 7.5px;
          }
          .hud-ctrl-btn {
            font-size: 7.5px;
            padding: 4px 8px;
          }
        }
      `}</style>
    </main>
  );
}
