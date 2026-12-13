"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  CORONA_FRAGMENT,
  CORONA_VERTEX,
  DISK_FRAGMENT,
  DISK_VERTEX,
  JET_FRAGMENT,
  JET_VERTEX,
  NEBULA_CLOUD_FRAGMENT,
  NEBULA_CLOUD_VERTEX,
  PARTICLE_FRAGMENT,
  PARTICLE_VERTEX,
  PROMINENCE_FRAGMENT,
  PROMINENCE_VERTEX,
  STAR_PHOTOSPHERE_FRAGMENT,
  STAR_PHOTOSPHERE_VERTEX,
} from "@/components/star-birth/stellarShaders";
import { STAR_BIRTH_STAGES } from "@/data/starBirth";

interface StellarBirthCanvasProps {
  stageIndex: number;
  shouldReduceMotion: boolean;
  performanceTier: "full" | "constrained";
  onWebGLUnavailable: () => void;
}

function createStarfieldBuffer(count: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const palette = [
    new THREE.Color("#F8FAFC"),
    new THREE.Color("#BAE6FD"),
    new THREE.Color("#DDD6FE"),
    new THREE.Color("#FDE68A"),
  ];

  // Deterministic pseudo-random seed for SSR/client consistency
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const radius = 13.5 + rand() * 8.5;

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi);
    positions[i * 3 + 2] = -Math.abs(radius * Math.sin(phi) * Math.sin(theta)) - 3.5;

    const c = palette[Math.floor(rand() * palette.length)];
    const brightness = 0.45 + rand() * 0.55;
    colors[i * 3] = c.r * brightness;
    colors[i * 3 + 1] = c.g * brightness;
    colors[i * 3 + 2] = c.b * brightness;
  }

  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

function createEvolutionParticleBuffer(count: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const dummyPositions = new Float32Array(count * 3);
  const cloudPositions = new Float32Array(count * 3);
  const orbitSeeds = new Float32Array(count * 4);
  const misc = new Float32Array(count * 3);

  let seed = 4049;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    // Filamentary 3D Molecular Cloud distribution (two overlapping oblique cloud lobes)
    const lobe = rand() > 0.42 ? 1 : -1;
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = Math.pow(rand(), 0.62) * 4.9;

    const cx = r * Math.sin(v) * Math.cos(u) + lobe * 0.65;
    const cy = r * Math.cos(v) * 0.78 - lobe * 0.25;
    const cz = r * Math.sin(v) * Math.sin(u) * 0.85;

    cloudPositions[i * 3] = cx;
    cloudPositions[i * 3 + 1] = cy;
    cloudPositions[i * 3 + 2] = cz;

    dummyPositions[i * 3] = cx;
    dummyPositions[i * 3 + 1] = cy;
    dummyPositions[i * 3 + 2] = cz;

    const rNorm = rand();
    const azimuth = rand() * Math.PI * 2;
    const heightJitter = (rand() - 0.5) * 2.0;

    // 26% particles assigned symmetrically to north/south polar jets in Stage 04
    const jetRoll = rand();
    const jetPolarity = jetRoll < 0.13 ? 1.0 : jetRoll < 0.26 ? -1.0 : 0.0;

    orbitSeeds[i * 4] = rNorm;
    orbitSeeds[i * 4 + 1] = azimuth;
    orbitSeeds[i * 4 + 2] = heightJitter;
    orbitSeeds[i * 4 + 3] = jetPolarity;

    misc[i * 3] = (jetPolarity !== 0 ? 4.2 : 2.6) + rand() * 5.4; // crisp stardust size base
    misc[i * 3 + 1] = rand(); // hue seed
    misc[i * 3 + 2] = rand(); // phase
  }

  geo.setAttribute("position", new THREE.BufferAttribute(dummyPositions, 3));
  geo.setAttribute("aCloudPos", new THREE.BufferAttribute(cloudPositions, 3));
  geo.setAttribute("aOrbitSeed", new THREE.BufferAttribute(orbitSeeds, 4));
  geo.setAttribute("aMisc", new THREE.BufferAttribute(misc, 3));
  return geo;
}

function stageBand(stage: number, center: number, width: number): number {
  return Math.exp(-Math.pow((stage - center) / width, 2));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Single Persistent Continuous 3D WebGL Scene (`three`) for the Star Birth Experience:
 * - Zero scene remounts across stages 01..06
 * - IntersectionObserver + document.hidden pause/resume for zero off-screen GPU burn
 * - Adaptive DPR & shader/particle budgets for mobile vs desktop
 * - Deterministic reduced-motion framing & automatic lightweight fallback on WebGL failure
 * - Strict GPU geometry/material/renderer disposal on unmount
 */
export function StellarBirthCanvas({
  stageIndex,
  shouldReduceMotion,
  performanceTier,
  onWebGLUnavailable,
}: StellarBirthCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetStageRef = useRef(stageIndex);
  const renderOnceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    targetStageRef.current = stageIndex;
    renderOnceRef.current?.();
  }, [stageIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Capability preflight + explicit fallback testing support
    let webglSupported = false;
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2", { powerPreference: "high-performance" }) ||
        testCanvas.getContext("webgl", { powerPreference: "high-performance" });
      webglSupported = Boolean(gl);
    } catch {
      webglSupported = false;
    }

    if (!webglSupported) {
      onWebGLUnavailable();
      return;
    }

    const isCompact = window.innerWidth < 768 || performanceTier === "constrained";
    const qualityFlag = isCompact ? 0.0 : 1.0;
    const baseMaxDpr = isCompact ? 1.25 : 2.0;
    let maxDpr = baseMaxDpr;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isCompact,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLUnavailable();
      return;
    }

    const glCtx = renderer.getContext();
    let rendererIdentity = "webgl";
    try {
      const dbg = glCtx.getExtension("WEBGL_debug_renderer_info");
      rendererIdentity = String(
        (dbg ? glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null) ??
          glCtx.getParameter(glCtx.RENDERER) ??
          "webgl",
      );
    } catch {
      rendererIdentity = "webgl";
    }
    container.setAttribute("data-webgl-renderer", rendererIdentity);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.className = "block h-full w-full";
    renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);

    // ---------------------------------------------------------------------
    // Layer 0: Distant Pinpoint Starfield (visible through Molecular Cloud gaps)
    // ---------------------------------------------------------------------
    const bgStarsGeo = createStarfieldBuffer(isCompact ? 260 : 520);
    const bgStarsMat = new THREE.PointsMaterial({
      size: isCompact ? 0.08 : 0.07,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bgStars = new THREE.Points(bgStarsGeo, bgStarsMat);
    bgStars.renderOrder = 1;
    scene.add(bgStars);
    disposables.push(bgStarsGeo, bgStarsMat);

    // ---------------------------------------------------------------------
    // Layer 1: Volumetric Procedural Molecular Cloud Backdrop Plane
    // ---------------------------------------------------------------------
    const nebulaUniforms = {
      uTime: { value: 0 },
      uStage: { value: targetStageRef.current },
      uQuality: { value: qualityFlag },
    };
    const nebulaGeo = new THREE.PlaneGeometry(18.5, 13.5, 1, 1);
    const nebulaMat = new THREE.ShaderMaterial({
      vertexShader: NEBULA_CLOUD_VERTEX,
      fragmentShader: NEBULA_CLOUD_FRAGMENT,
      uniforms: nebulaUniforms,
      transparent: true,
      depthWrite: false,
    });
    const nebulaMesh = new THREE.Mesh(nebulaGeo, nebulaMat);
    nebulaMesh.position.z = -3.4;
    nebulaMesh.renderOrder = 2;
    scene.add(nebulaMesh);
    disposables.push(nebulaGeo, nebulaMat);

    // ---------------------------------------------------------------------
    // Layer 2: Central Protostar -> Granulated Main-Sequence Star Sphere
    // ---------------------------------------------------------------------
    const starUniforms = {
      uTime: { value: 0 },
      uStage: { value: targetStageRef.current },
      uQuality: { value: qualityFlag },
    };
    const starGeo = new THREE.SphereGeometry(
      1,
      isCompact ? 42 : 64,
      isCompact ? 28 : 48,
    );
    const starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_PHOTOSPHERE_VERTEX,
      fragmentShader: STAR_PHOTOSPHERE_FRAGMENT,
      uniforms: starUniforms,
      transparent: true,
      depthWrite: true,
    });
    const starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.renderOrder = 4;
    scene.add(starMesh);
    disposables.push(starGeo, starMat);

    // ---------------------------------------------------------------------
    // Layer 3: Corona & Atmospheric Streamers Billboard (always faces camera)
    // ---------------------------------------------------------------------
    const coronaUniforms = {
      uTime: { value: 0 },
      uStage: { value: targetStageRef.current },
      uIntensity: { value: 0.2 },
    };
    const coronaGeo = new THREE.PlaneGeometry(6.8, 6.8, 1, 1);
    const coronaMat = new THREE.ShaderMaterial({
      vertexShader: CORONA_VERTEX,
      fragmentShader: CORONA_FRAGMENT,
      uniforms: coronaUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
    coronaMesh.renderOrder = 3;
    scene.add(coronaMesh);
    disposables.push(coronaGeo, coronaMat);

    // ---------------------------------------------------------------------
    // Layer 4: Inclined Circumstellar Equatorial Group (Disk + Bipolar Jets)
    // Hierarchy Rx(0.24) * Rz(-0.38) matches vertex shader transform identically
    // ---------------------------------------------------------------------
    const outerTiltGroup = new THREE.Group();
    outerTiltGroup.rotation.x = 0.24;
    const innerTiltGroup = new THREE.Group();
    innerTiltGroup.rotation.z = -0.38;
    outerTiltGroup.add(innerTiltGroup);
    scene.add(outerTiltGroup);

    const diskUniforms = {
      uTime: { value: 0 },
      uDiskAlpha: { value: 0 },
    };
    const diskGeo = new THREE.RingGeometry(1.12, 4.5, isCompact ? 64 : 96, 4);
    const diskMat = new THREE.ShaderMaterial({
      vertexShader: DISK_VERTEX,
      fragmentShader: DISK_FRAGMENT,
      uniforms: diskUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const diskMesh = new THREE.Mesh(diskGeo, diskMat);
    diskMesh.rotation.x = -Math.PI / 2;
    diskMesh.renderOrder = 5;
    innerTiltGroup.add(diskMesh);
    disposables.push(diskGeo, diskMat);

    const northJetUniforms = {
      uTime: { value: 0 },
      uJetAlpha: { value: 0 },
      uDirection: { value: 1.0 },
    };
    const southJetUniforms = {
      uTime: { value: 0 },
      uJetAlpha: { value: 0 },
      uDirection: { value: -1.0 },
    };
    const northJetGeo = new THREE.CylinderGeometry(0.42, 0.08, 3.85, 28, 1, true);
    const southJetGeo = new THREE.CylinderGeometry(0.08, 0.42, 3.85, 28, 1, true);
    const northJetMat = new THREE.ShaderMaterial({
      vertexShader: JET_VERTEX,
      fragmentShader: JET_FRAGMENT,
      uniforms: northJetUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const southJetMat = new THREE.ShaderMaterial({
      vertexShader: JET_VERTEX,
      fragmentShader: JET_FRAGMENT,
      uniforms: southJetUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const northJetMesh = new THREE.Mesh(northJetGeo, northJetMat);
    northJetMesh.position.y = 2.25;
    northJetMesh.renderOrder = 6;
    const southJetMesh = new THREE.Mesh(southJetGeo, southJetMat);
    southJetMesh.position.y = -2.25;
    southJetMesh.renderOrder = 6;
    innerTiltGroup.add(northJetMesh, southJetMesh);
    disposables.push(northJetGeo, southJetGeo, northJetMat, southJetMat);

    // ---------------------------------------------------------------------
    // Layer 5: 3D Magnetic Solar Prominence Loops Anchored to Photosphere
    // ---------------------------------------------------------------------
    const prominenceSpecs = [
      {
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.76, 0.56, 0.14),
          new THREE.Vector3(-1.14, 0.82, 0.22),
          new THREE.Vector3(-0.84, 1.06, 0.1),
          new THREE.Vector3(-0.34, 0.9, 0.06),
        ]),
        color: new THREE.Color("#FB923C"),
      },
      {
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.66, 0.68, -0.14),
          new THREE.Vector3(1.12, 0.82, -0.18),
          new THREE.Vector3(1.1, 0.24, -0.14),
          new THREE.Vector3(0.84, -0.4, -0.1),
        ]),
        color: new THREE.Color("#FDE047"),
      },
      {
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.28, -0.86, 0.24),
          new THREE.Vector3(0.36, -1.16, 0.3),
          new THREE.Vector3(-0.18, -1.14, 0.2),
          new THREE.Vector3(-0.42, -0.84, 0.16),
        ]),
        color: new THREE.Color("#FB923C"),
      },
    ];

    const prominenceUniformSets: {
      uTime: { value: number };
      uProminenceAlpha: { value: number };
      uBaseColor: { value: THREE.Color };
    }[] = [];

    const prominenceGroup = new THREE.Group();
    scene.add(prominenceGroup);

    for (const spec of prominenceSpecs) {
      const tubeGeo = new THREE.TubeGeometry(spec.curve, 36, 0.028, 8, false);
      const uniforms = {
        uTime: { value: 0 },
        uProminenceAlpha: { value: 0 },
        uBaseColor: { value: spec.color },
      };
      const tubeMat = new THREE.ShaderMaterial({
        vertexShader: PROMINENCE_VERTEX,
        fragmentShader: PROMINENCE_FRAGMENT,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(tubeGeo, tubeMat);
      mesh.renderOrder = 6;
      prominenceGroup.add(mesh);
      prominenceUniformSets.push(uniforms);
      disposables.push(tubeGeo, tubeMat);
    }

    // ---------------------------------------------------------------------
    // Layer 6: Unified GPU Particle Evolution System (2100 Desktop / 1050 Mobile)
    // ---------------------------------------------------------------------
    const particleUniforms = {
      uTime: { value: 0 },
      uStage: { value: targetStageRef.current },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, maxDpr) },
      uPointer: { value: new THREE.Vector2(0, 0) },
    };
    const particleGeo = createEvolutionParticleBuffer(isCompact ? 780 : 2100);
    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    particlePoints.frustumCulled = false;
    particlePoints.renderOrder = 7;
    scene.add(particlePoints);
    disposables.push(particleGeo, particleMat);

    // ---------------------------------------------------------------------
    // Camera, Interaction, Intersection Pause & Lifecycle Management
    // ---------------------------------------------------------------------
    let currStage = targetStageRef.current;
    const initCam = STAR_BIRTH_STAGES[currStage]?.camera ?? STAR_BIRTH_STAGES[0].camera;
    let camDist = initCam.distance;
    let camElev = initCam.elevation;
    let camAzim = initCam.azimuth;
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let elapsed = 0;
    let lastStamp = performance.now();
    let rafId: number | null = null;
    let isVisible = true;
    let disposed = false;
    let adaptiveDowngraded = isCompact;
    let slowFrameStreak = 0;
    let fastFrameStreak = 0;
    let recoveryCount = 0;
    let nextQualitySwitchAt = 0;

    container.setAttribute(
      "data-adaptive-quality",
      adaptiveDowngraded ? "constrained" : "full",
    );

    const resize = () => {
      if (disposed) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      particleUniforms.uPixelRatio.value = dpr;
      container.setAttribute(
        "data-canvas-resolution",
        `${Math.round(w * dpr)}x${Math.round(h * dpr)}@${dpr.toFixed(2)}`,
      );
      if (shouldReduceMotion) {
        syncUniformsAndRender(0);
      }
    };

    const syncUniformsAndRender = (dt: number) => {
      if (disposed) return;

      const targetIdx = Math.max(
        0,
        Math.min(STAR_BIRTH_STAGES.length - 1, targetStageRef.current),
      );
      if (shouldReduceMotion) {
        currStage = targetIdx;
      } else {
        const lerpAlpha = 1 - Math.exp(-3.2 * dt);
        currStage += (targetIdx - currStage) * lerpAlpha;
        elapsed += dt;
      }

      pointerX += (targetPointerX - pointerX) * (shouldReduceMotion ? 1 : 0.08);
      pointerY += (targetPointerY - pointerY) * (shouldReduceMotion ? 1 : 0.08);

      // Interpolate camera orbital pose cleanly across stages
      const lowIdx = Math.floor(currStage);
      const highIdx = Math.min(STAR_BIRTH_STAGES.length - 1, lowIdx + 1);
      const frac = currStage - lowIdx;
      const camA = STAR_BIRTH_STAGES[lowIdx].camera;
      const camB = STAR_BIRTH_STAGES[highIdx].camera;
      const goalDist = camA.distance + (camB.distance - camA.distance) * frac;
      const goalElev = camA.elevation + (camB.elevation - camA.elevation) * frac;
      const goalAzim = camA.azimuth + (camB.azimuth - camA.azimuth) * frac;

      if (shouldReduceMotion) {
        camDist = goalDist;
        camElev = goalElev;
        camAzim = goalAzim;
      } else {
        const camLerp = 1 - Math.exp(-2.8 * dt);
        camDist += (goalDist - camDist) * camLerp;
        camElev += (goalElev - camElev) * camLerp;
        camAzim += (goalAzim - camAzim) * camLerp;
      }

      const driftAzim = shouldReduceMotion ? 0 : Math.sin(elapsed * 0.24) * 0.06;
      const driftElev = shouldReduceMotion ? 0 : Math.cos(elapsed * 0.19) * 0.035;
      const finalAzim = camAzim + driftAzim + pointerX * 0.18;
      const finalElev = camElev + driftElev + pointerY * 0.14;

      camera.position.set(
        camDist * Math.cos(finalElev) * Math.sin(finalAzim),
        camDist * Math.sin(finalElev),
        camDist * Math.cos(finalElev) * Math.cos(finalAzim),
      );
      camera.lookAt(0, 0, 0);

      // Billboard corona plane cleanly slightly behind center so it wraps limb cleanly without washing face
      const camDir = camera.position.clone().normalize();
      coronaMesh.quaternion.copy(camera.quaternion);
      coronaMesh.position.copy(camDir).multiplyScalar(-0.48);
      nebulaMesh.quaternion.copy(camera.quaternion);
      nebulaMesh.position.copy(camDir).multiplyScalar(-3.8);

      // Central core radius & volumetric corona curves across astrophysical stages
      const wCollapse = stageBand(currStage, 1.0, 0.72);
      const wProto = stageBand(currStage, 2.0, 0.72);
      const wJets = stageBand(currStage, 3.0, 0.65);
      const wFusion = stageBand(currStage, 4.0, 0.65);
      const wStar = smoothstep(4.05, 5.0, currStage);

      // Protostar is puffy/swollen (~1.22), contracts cleanly under fusion to 0.94 -> 1.08 equilibrium
      const starRadius = Math.max(
        0.01,
        0.01 * smoothstep(1.0, 0.0, currStage) +
          0.26 * wCollapse +
          1.2 * wProto +
          0.98 * wJets +
          0.94 * wFusion +
          1.08 * wStar,
      );
      starMesh.scale.setScalar(starRadius);

      const coronaIntensity =
        0.08 * smoothstep(1.0, 0.0, currStage) +
        0.34 * wCollapse +
        0.48 * wProto +
        0.52 * wJets +
        0.78 * wFusion +
        0.64 * wStar;
      const coronaScale = 0.42 + starRadius * (0.78 + 0.24 * (wFusion + wStar));
      coronaMesh.scale.setScalar(coronaScale);

      const diskAlpha =
        0.18 * wProto +
        0.74 * wJets +
        0.14 * wFusion +
        0.14 * wStar;
      const jetAlpha = 0.72 * Math.pow(wJets, 1.2) + 0.1 * wFusion;
      const promAlpha = 0.42 * wFusion + 0.92 * wStar;

      nebulaUniforms.uTime.value = elapsed;
      nebulaUniforms.uStage.value = currStage;

      starUniforms.uTime.value = elapsed;
      starUniforms.uStage.value = currStage;

      coronaUniforms.uTime.value = elapsed;
      coronaUniforms.uStage.value = currStage;
      coronaUniforms.uIntensity.value = coronaIntensity;

      diskUniforms.uTime.value = elapsed;
      diskUniforms.uDiskAlpha.value = diskAlpha;
      diskMesh.visible = diskAlpha > 0.01;

      northJetUniforms.uTime.value = elapsed;
      southJetUniforms.uTime.value = elapsed;
      northJetUniforms.uJetAlpha.value = jetAlpha;
      southJetUniforms.uJetAlpha.value = jetAlpha;
      northJetMesh.visible = jetAlpha > 0.01;
      southJetMesh.visible = jetAlpha > 0.01;

      prominenceGroup.visible = promAlpha > 0.01;
      if (prominenceGroup.visible) {
        prominenceGroup.rotation.y = elapsed * 0.08;
        prominenceGroup.scale.setScalar(starRadius);
        for (const pUniform of prominenceUniformSets) {
          pUniform.uTime.value = elapsed;
          pUniform.uProminenceAlpha.value = promAlpha;
        }
      }

      particleUniforms.uTime.value = elapsed;
      particleUniforms.uStage.value = currStage;
      particleUniforms.uPointer.value.set(pointerX, pointerY);

      bgStars.rotation.y = elapsed * 0.008;

      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      if (disposed || !isVisible || document.hidden || shouldReduceMotion) {
        rafId = null;
        container.setAttribute("data-canvas-paused", "true");
        return;
      }
      const rawDeltaMs = now - lastStamp;
      const dt = Math.min(0.05, Math.max(0.001, rawDeltaMs * 0.001));
      lastStamp = now;

      // Hysteresis-protected runtime adaptive governor (desktop-only recovery; never switches during active stage transitions)
      const isTransitioning = Math.abs(targetStageRef.current - currStage) > 0.08;
      if (!isCompact && !isTransitioning && rawDeltaMs < 250 && now >= nextQualitySwitchAt) {
        if (!adaptiveDowngraded) {
          if (rawDeltaMs > 44) {
            slowFrameStreak += 1;
            if (slowFrameStreak >= 18) {
              adaptiveDowngraded = true;
              slowFrameStreak = 0;
              fastFrameStreak = 0;
              nextQualitySwitchAt = now + 4000;
              nebulaUniforms.uQuality.value = 0.0;
              starUniforms.uQuality.value = 0.0;
              maxDpr = Math.min(baseMaxDpr, 1.15);
              container.setAttribute("data-adaptive-quality", "constrained");
              resize();
            }
          } else {
            slowFrameStreak = Math.max(0, slowFrameStreak - 1);
          }
        } else if (recoveryCount < 2) {
          if (rawDeltaMs <= 22) {
            fastFrameStreak += 1;
            if (fastFrameStreak >= 48) {
              adaptiveDowngraded = false;
              recoveryCount += 1;
              fastFrameStreak = 0;
              slowFrameStreak = 0;
              nextQualitySwitchAt = now + 5000;
              nebulaUniforms.uQuality.value = 1.0;
              starUniforms.uQuality.value = 1.0;
              maxDpr = baseMaxDpr;
              container.setAttribute("data-adaptive-quality", "full");
              resize();
            }
          } else {
            fastFrameStreak = 0;
          }
        }
      }

      container.setAttribute("data-canvas-paused", "false");
      syncUniformsAndRender(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || !isVisible || document.hidden || shouldReduceMotion) {
        container.setAttribute("data-canvas-paused", "true");
        return;
      }
      if (rafId === null) {
        lastStamp = performance.now();
        container.setAttribute("data-canvas-paused", "false");
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      container.setAttribute("data-canvas-paused", "true");
    };

    renderOnceRef.current = () => {
      if (!disposed && isVisible && !document.hidden && !shouldReduceMotion) {
        startLoop();
      }
      if (rafId === null) {
        currStage = targetStageRef.current;
      }
      syncUniformsAndRender(0.016);
    };

    resize();
    // Pre-compile all stage shaders up front while off/faded so first transitions into
    // Stages 02-06 never trigger synchronous main-thread shader compilation spikes
    diskMesh.visible = true;
    northJetMesh.visible = true;
    southJetMesh.visible = true;
    prominenceGroup.visible = true;
    renderer.compile(scene, camera);

    syncUniformsAndRender(0.016);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02, rootMargin: "100px" },
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isVisible) {
        startLoop();
      }
    };

    const handlePointerMove = (e: globalThis.PointerEvent) => {
      if (shouldReduceMotion || e.pointerType === "touch") return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetPointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPointerY = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      onWebGLUnavailable();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    if (!shouldReduceMotion) {
      startLoop();
    } else {
      container.setAttribute("data-canvas-paused", "true");
    }

    return () => {
      disposed = true;
      renderOnceRef.current = null;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);

      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onWebGLUnavailable, performanceTier, shouldReduceMotion]);

  return (
    <div
      ref={containerRef}
      data-star-birth-webgl="true"
      data-canvas-paused="true"
      className="relative h-full w-full"
    />
  );
}
