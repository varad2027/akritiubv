/**
 * Unified GLSL Shaders for AKRITI 4.0 — Project Nebula Star Birth Experience.
 * One continuous shader suite driving all 6 astrophysical stages via smooth uniforms:
 *   0 = Molecular Cloud
 *   1 = Gravitational Collapse
 *   2 = Protostar
 *   3 = Accretion Disk & Bipolar Jets
 *   4 = Sustained Hydrogen Fusion
 *   5 = Main-Sequence Newborn Star
 */

const GLSL_NOISE_3D = /* glsl */ `
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3D(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(
      mix(hash31(i + vec3(0.0, 0.0, 0.0)), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
      mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x),
      f.y
    ),
    mix(
      mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
      mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x),
      f.y
    ),
    f.z
  );
}

float fbm3D(vec3 p, int octaves) {
  float val = 0.0;
  float amp = 0.52;
  float freq = 1.0;
  for (int i = 0; i < 5; i++) {
    if (i >= octaves) break;
    val += amp * noise3D(p * freq);
    freq *= 2.04;
    amp *= 0.49;
    p += vec3(1.7, 3.1, -2.3);
  }
  return val;
}
`;

/** -------------------------------------------------------------------------
 * 1. VOLUMETRIC PROCEDURAL MOLECULAR CLOUD BACKDROP SHELL
 * ------------------------------------------------------------------------- */
export const NEBULA_CLOUD_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const NEBULA_CLOUD_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform float uStage;
uniform float uQuality;

${GLSL_NOISE_3D}

float stageBand(float stage, float center, float width) {
  return exp(-pow((stage - center) / width, 2.0));
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float angle = atan(p.y, p.x);

  float wCloud = stageBand(uStage, 0.0, 0.85);
  float wCollapse = stageBand(uStage, 1.0, 0.82);
  float wProto = stageBand(uStage, 2.2, 0.95);
  float wJets = stageBand(uStage, 3.0, 0.8);
  float wFusion = stageBand(uStage, 4.0, 0.78);
  float wStar = clamp((uStage - 4.1) * 1.15, 0.0, 1.0);

  // Subtle inward coordinate warping during Gravitational Collapse
  float collapseSpin = wCollapse * (1.25 / (0.35 + r));
  vec2 warpedP = vec2(
    p.x * cos(collapseSpin * 0.45) - p.y * sin(collapseSpin * 0.45),
    p.x * sin(collapseSpin * 0.45) + p.y * cos(collapseSpin * 0.45)
  );
  float radialStretch = 1.0 + wCollapse * 0.45 * smoothstep(0.95, 0.12, r);
  vec2 sampleP = mix(p, warpedP * radialStretch, clamp(wCollapse + wProto * 0.5, 0.0, 1.0));

  int octaves = uQuality > 0.5 ? 5 : 3;
  vec3 drift = vec3(uTime * 0.035, -uTime * 0.022, uTime * 0.018);

  float n1 = fbm3D(vec3(sampleP * 2.15, 0.4) + drift, octaves);
  float n2 = fbm3D(vec3(sampleP * 3.8 + vec2(n1 * 1.35, -n1 * 1.1), 1.9) - drift * 0.65, octaves);
  float filament = smoothstep(0.32, 0.84, n1 * 0.55 + n2 * 0.6);

  // Soft elliptical outer fade so the cloud dissolves organically into void space
  float outerEnvelope = smoothstep(1.02, 0.24, r * (1.0 + 0.14 * (n1 - 0.5)));

  // Expanding inner cavity cleared out by protostellar winds & hydrogen fusion
  float clearingRadius = mix(0.0, 0.36, clamp(wProto * 0.55 + wJets * 0.72 + wFusion * 0.95 + wStar, 0.0, 1.0));
  float innerCavity = mix(1.0, smoothstep(clearingRadius * 0.42, clearingRadius + 0.38, r), clamp(uStage * 0.34, 0.0, 1.0));

  // Dark cold Bok globule absorption knots visible prominently in Stage 01 & 02
  float darkPocket = smoothstep(0.62, 0.88, n2) * (wCloud * 0.82 + wCollapse * 0.52);

  vec3 colBlue = vec3(0.08, 0.26, 0.56);
  vec3 colViolet = vec3(0.36, 0.14, 0.68);
  vec3 colMagenta = vec3(0.68, 0.18, 0.64);
  vec3 colAmber = vec3(0.95, 0.48, 0.16);
  vec3 colGold = vec3(1.0, 0.88, 0.58);

  vec3 cloudColor = mix(colBlue, colViolet, smoothstep(0.25, 0.72, n1));
  cloudColor = mix(cloudColor, colMagenta, smoothstep(0.55, 0.9, n2) * 0.58);

  // Warm central illumination spreads outward across stages 3 -> 6
  float centralHeat = exp(-r * mix(4.2, 1.75, clamp(wFusion + wStar, 0.0, 1.0)));
  vec3 warmIllum = mix(colAmber, colGold, clamp(wFusion * 0.75 + wStar, 0.0, 1.0));
  cloudColor += warmIllum * centralHeat * (0.28 * wCollapse + 0.75 * wProto + 0.65 * wJets + 1.05 * wFusion + 0.85 * wStar);

  // Crepuscular subtle rays streaming through dust gaps during Hydrogen Fusion
  float rayWave = 0.5 + 0.5 * sin(angle * 7.0 + n1 * 4.5 - uTime * 0.25);
  float rayMask = pow(rayWave, 2.2) * exp(-r * 1.45) * (wFusion * 0.65 + wStar * 0.24);
  cloudColor += colGold * rayMask * 0.42;

  // Apply absorption pockets so cold dense dust looks voluminous
  cloudColor *= (1.0 - darkPocket * 0.65);

  float density = filament * outerEnvelope * (0.35 + 0.65 * innerCavity);
  float alpha = clamp(density * mix(0.86, 0.46, wStar) + rayMask * 0.22 + centralHeat * 0.22 * (1.0 - smoothstep(0.0, 0.14, r) * 0.0), 0.0, 0.88);
  alpha *= smoothstep(1.0, 0.72, r);

  gl_FragColor = vec4(cloudColor, alpha);
}
`;

/** -------------------------------------------------------------------------
 * 2. GPU-DRIVEN CONTINUOUS 6-STAGE PARTICLE EVOLUTION SYSTEM
 * ------------------------------------------------------------------------- */
export const PARTICLE_VERTEX = /* glsl */ `
attribute vec3 aCloudPos;
attribute vec4 aOrbitSeed; // x: diskRadius [0..1], y: azimuth, z: heightJitter, w: jetPolarity (-1 | 0 | +1)
attribute vec3 aMisc;      // x: size, y: hueSeed, z: phase

uniform float uTime;
uniform float uStage;
uniform float uPixelRatio;
uniform vec2 uPointer;

varying vec3 vColor;
varying float vAlpha;

float stageBand(float stage, float center, float width) {
  return exp(-pow((stage - center) / width, 2.0));
}

mat2 rot2(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

void main() {
  float t = uTime;
  float rNorm = aOrbitSeed.x;
  float theta0 = aOrbitSeed.y;
  float zJit = aOrbitSeed.z;
  float jetSign = aOrbitSeed.w;

  // Stage weights normalized gently for continuous morphing
  float w0 = smoothstep(1.0, 0.0, uStage);                                  // 0: Cloud
  float w1 = stageBand(uStage, 1.0, 0.68);                                   // 1: Collapse
  float w2 = stageBand(uStage, 2.0, 0.68);                                   // 2: Protostar
  float w3 = stageBand(uStage, 3.0, 0.62);                                   // 3: Accretion & Jets
  float w4 = stageBand(uStage, 4.0, 0.62);                                   // 4: Fusion
  float w5 = clamp((uStage - 4.05) / 0.95, 0.0, 1.0);                        // 5: New Star

  // --- Pos 0: Molecular Cloud (Turbulent vast nebula strata) ---
  vec3 pos0 = aCloudPos + vec3(
    sin(t * 0.18 + aMisc.z) * 0.24,
    cos(t * 0.15 + theta0) * 0.2,
    sin(t * 0.12 + aCloudPos.x) * 0.22
  );

  // --- Pos 1: Gravitational Collapse (Inward streaming spiral paths) ---
  float rCloud = max(0.3, length(aCloudPos));
  float streamCycle = fract(rNorm * 0.85 + t * 0.095 + aMisc.z * 0.15);
  float infallRadius = mix(0.28, 3.6, 1.0 - streamCycle * 0.72);
  float collapseAngle = theta0 + (1.0 - streamCycle) * 2.8 + t * (0.28 / (0.35 + rNorm));
  vec3 dirVec = normalize(aCloudPos + vec3(0.001, 0.002, 0.001));
  dirVec.xz = rot2(collapseAngle - theta0) * dirVec.xz;
  vec3 pos1 = dirVec * mix(rCloud * 0.42, infallRadius, 0.62);

  // --- Pos 2: Protostar (Shrouded swirling contracting envelope) ---
  float protoRadius = 1.32 + rNorm * 2.15;
  float protoTheta = theta0 + t * (0.52 / (0.3 + rNorm));
  vec3 pos2 = vec3(
    cos(protoTheta) * protoRadius,
    zJit * (0.55 + rNorm * 0.95) + sin(t * 0.5 + aMisc.z) * 0.12,
    sin(protoTheta) * protoRadius
  );

  // --- Pos 3: Accretion Disk (~72% particles) + Collimated Bipolar Jets (~28% particles) ---
  vec3 pos3;
  bool isJetParticle = abs(jetSign) > 0.5;
  if (isJetParticle) {
    float jetProgress = fract(rNorm + t * 0.48 + aMisc.z * 0.17);
    float jetDist = 0.9 + jetProgress * 3.85;
    float coneSpread = (0.06 + jetProgress * 0.22) * (0.35 + 0.65 * abs(zJit));
    float jetSpin = theta0 + t * 2.4 + jetProgress * 4.5;
    vec3 localJet = vec3(
      cos(jetSpin) * coneSpread,
      jetSign * jetDist,
      sin(jetSpin) * coneSpread
    );
    // Tilt jets cleanly alongside disk plane (-22 deg around Z, 14 deg around X)
    localJet.xy = rot2(-0.38) * localJet.xy;
    localJet.yz = rot2(0.24) * localJet.yz;
    pos3 = localJet;
  } else {
    float diskR = 1.24 + pow(rNorm, 1.15) * 3.25;
    float keplerOmega = 1.45 / pow(diskR, 1.18);
    float diskTheta = theta0 + t * keplerOmega;
    float diskThickness = 0.07 + pow(rNorm, 1.4) * 0.22;
    vec3 localDisk = vec3(
      cos(diskTheta) * diskR,
      zJit * diskThickness,
      sin(diskTheta) * diskR
    );
    localDisk.xy = rot2(-0.38) * localDisk.xy;
    localDisk.yz = rot2(0.24) * localDisk.yz;
    pos3 = localDisk;
  }

  // --- Pos 4: Hydrogen Fusion (Outward radiation clearing wave) ---
  float waveProgress = fract(rNorm * 0.7 + t * 0.16);
  float fusionR = 1.65 + waveProgress * 3.4;
  vec3 fusionDir = normalize(vec3(cos(theta0) * 1.1, zJit * 0.9, sin(theta0) * 1.1));
  vec3 pos4 = fusionDir * fusionR;

  // --- Pos 5: A New Star (Sunlit circumstellar ecliptic dust belt + solar wind motes) ---
  float beltR = isJetParticle ? (2.15 + rNorm * 2.95) : (2.35 + rNorm * 2.1);
  float beltTheta = theta0 + t * (0.26 / (0.45 + rNorm));
  vec3 localBelt = vec3(
    cos(beltTheta) * beltR,
    isJetParticle ? zJit * 1.85 : zJit * 0.24,
    sin(beltTheta) * beltR
  );
  localBelt.xy = rot2(-0.28) * localBelt.xy;
  localBelt.yz = rot2(0.22) * localBelt.yz;
  vec3 pos5 = localBelt;

  // Continuous normalized blend across all 6 stages
  float wSum = w0 + w1 + w2 + w3 + w4 + w5 + 0.0001;
  vec3 pos = (pos0 * w0 + pos1 * w1 + pos2 * w2 + pos3 * w3 + pos4 * w4 + pos5 * w5) / wSum;

  // Subtle pointer gravitational drift
  pos.x += uPointer.x * (0.14 + rNorm * 0.18);
  pos.y += uPointer.y * (0.12 + rNorm * 0.14);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  // Particle color evolution across stages
  vec3 cCold = mix(vec3(0.22, 0.74, 0.98), vec3(0.66, 0.34, 0.97), aMisc.y);
  vec3 cMagenta = vec3(0.91, 0.47, 0.97);
  vec3 cAmber = vec3(0.98, 0.56, 0.22);
  vec3 cJet = vec3(0.62, 0.92, 1.0);
  vec3 cGold = vec3(1.0, 0.93, 0.65);

  vec3 col0 = mix(cCold, cMagenta, smoothstep(0.55, 0.95, aMisc.y));
  vec3 col1 = mix(cCold, cAmber, (1.0 - rNorm) * 0.72);
  vec3 col2 = mix(cAmber, cCold, rNorm * 0.55);
  vec3 col3 = isJetParticle ? mix(cJet, vec3(1.0), 0.45) : mix(cGold, cAmber, rNorm * 0.75);
  vec3 col4 = mix(cGold, cAmber, waveProgress * 0.65);
  vec3 col5 = mix(cGold, cCold, smoothstep(0.35, 0.95, aMisc.y) * 0.72);

  vColor = (col0 * w0 + col1 * w1 + col2 * w2 + col3 * w3 + col4 * w4 + col5 * w5) / wSum;

  float depthFade = clamp(8.5 / max(1.0, -mvPosition.z), 0.35, 1.85);
  float jetBoost = (isJetParticle && w3 > 0.25) ? (1.0 + w3 * 0.7) : 1.0;
  float pulseTwinkle = 0.68 + 0.32 * sin(t * 2.2 + aMisc.z * 6.283);

  vAlpha = clamp((0.32 + 0.34 * pulseTwinkle) * (w3 > 0.2 && isJetParticle ? 0.64 : 0.48), 0.08, 0.68);
  gl_PointSize = aMisc.x * depthFade * uPixelRatio * jetBoost;
}
`;

export const PARTICLE_FRAGMENT = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 uv = gl_PointCoord * 2.0 - 1.0;
  float d = dot(uv, uv);
  if (d > 1.0) discard;

  float core = exp(-d * 6.5);
  float halo = pow(max(0.0, 1.0 - d), 2.6);
  float strength = core * 0.56 + halo * 0.16;
  vec3 finalCol = mix(vColor, vec3(1.0), core * 0.25);

  gl_FragColor = vec4(finalCol, strength * vAlpha * 0.62);
}
`;

/** -------------------------------------------------------------------------
 * 3. PROTOSTAR -> GRANULATED MAIN-SEQUENCE PHOTOSPHERE SHADER
 * ------------------------------------------------------------------------- */
export const STAR_PHOTOSPHERE_VERTEX = /* glsl */ `
varying vec3 vObjectPos;
varying vec3 vNormalDir;
varying vec3 vViewPos;

void main() {
  vObjectPos = normalize(position);
  vNormalDir = normalize(normalMatrix * normal);
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
`;

export const STAR_PHOTOSPHERE_FRAGMENT = /* glsl */ `
precision highp float;

varying vec3 vObjectPos;
varying vec3 vNormalDir;
varying vec3 vViewPos;

uniform float uTime;
uniform float uStage;
uniform float uQuality;

${GLSL_NOISE_3D}

void main() {
  float surfacePresence = smoothstep(0.62, 1.85, uStage);
  if (surfacePresence <= 0.01) discard;

  vec3 N = normalize(vNormalDir);
  vec3 V = normalize(vViewPos);
  float mu = clamp(dot(N, V), 0.0, 1.0);

  float fusionFactor = smoothstep(2.6, 4.35, uStage);
  float matureFactor = smoothstep(3.85, 5.0, uStage);

  int octaves = uQuality > 0.5 ? 5 : 3;

  float spinAngle = uTime * mix(0.08, 0.14, matureFactor);
  mat2 spinRot = mat2(cos(spinAngle), -sin(spinAngle), sin(spinAngle), cos(spinAngle));
  vec3 samplePos = vObjectPos;
  samplePos.xz = spinRot * samplePos.xz;

  float granFreq = mix(3.4, 10.2, matureFactor);
  float tDrift = uTime * mix(0.18, 0.28, matureFactor);

  float cellA = fbm3D(samplePos * granFreq + vec3(0.0, tDrift, 0.0), octaves);
  float cellB = fbm3D(samplePos * (granFreq * 1.95) - vec3(tDrift * 0.7, 0.0, cellA * 1.45), octaves);

  float granules = smoothstep(0.28, 0.78, cellA * 0.54 + cellB * 0.54);
  float fineCells = smoothstep(0.45, 0.84, cellB);

  float activeMask = fbm3D(samplePos * 2.8 + vec3(tDrift * 0.22), 3);
  float sunspotDip = smoothstep(0.77, 0.9, activeMask) * matureFactor * 0.44;
  float brightPlage = smoothstep(0.68, 0.87, cellA) * matureFactor * 0.36;

  float limbExp = mix(0.95, 0.52, matureFactor);
  float limb = pow(mu, limbExp);
  float chromoRim = pow(1.0 - mu, 4.2) * (0.35 + 0.65 * matureFactor) * (0.7 + 0.3 * cellB);

  vec3 protoDeep = vec3(0.46, 0.11, 0.03);
  vec3 protoMid = vec3(0.96, 0.38, 0.09);
  vec3 protoHot = vec3(1.0, 0.79, 0.4);
  vec3 protoColor = mix(protoDeep, protoMid, granules);
  protoColor = mix(protoColor, protoHot, clamp(granules * limb + fineCells * 0.32, 0.0, 1.0));

  vec3 starLimb = vec3(0.88, 0.27, 0.05);
  vec3 starMid = vec3(1.0, 0.69, 0.18);
  vec3 starPeak = vec3(1.0, 0.97, 0.84);
  vec3 starColor = mix(starLimb, starMid, clamp(limb * 0.78 + granules * 0.36, 0.0, 1.0));
  starColor = mix(starColor, starPeak, clamp(pow(limb, 0.76) * (0.45 + granules * 0.55) + brightPlage - sunspotDip, 0.0, 1.0));

  float fusionPeak = exp(-pow((uStage - 4.0) / 0.72, 2.0));
  vec3 fusionBoost = vec3(1.0, 0.98, 0.9) * exp(-(1.0 - mu) * 2.1) * fusionPeak * 0.45;

  vec3 color = mix(protoColor, starColor, fusionFactor);
  color += vec3(1.0, 0.65, 0.22) * chromoRim * 0.88;
  color += fusionBoost;

  float softEdgeAlpha = mix(pow(mu, 1.4), 1.0, smoothstep(1.3, 2.35, uStage));
  gl_FragColor = vec4(color, clamp(surfacePresence * softEdgeAlpha, 0.0, 1.0));
}
`;

/** -------------------------------------------------------------------------
 * 4. LAYERED CORONA & ATMOSPHERIC STREAMERS BILLBOARD
 * ------------------------------------------------------------------------- */
export const CORONA_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const CORONA_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform float uStage;
uniform float uIntensity;

${GLSL_NOISE_3D}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float angle = atan(p.y, p.x);
  float rayNoise = noise3D(vec3(cos(angle) * 3.2, sin(angle) * 3.2, uTime * 0.24));
  float streamers = 0.76 + 0.24 * sin(angle * 8.0 + rayNoise * 4.0 + uTime * 0.4);
  streamers *= 0.82 + 0.18 * sin(angle * 15.0 - uTime * 0.65);

  // Carve out central disk so atmospheric corona hugs the limb without washing out photospheric granulation
  float limbRingMask = mix(1.0, smoothstep(0.18, 0.38, r), smoothstep(1.2, 2.8, uStage));
  float innerGlow = exp(-r * 6.2) * mix(1.0, 0.35, smoothstep(2.0, 4.5, uStage));
  float midCorona = exp(-r * 3.5) * streamers * limbRingMask;
  float outerHalo = pow(max(0.0, 1.0 - r), 2.9);

  float starMature = smoothstep(3.3, 5.0, uStage);
  vec3 colProto = vec3(0.95, 0.4, 0.12);
  vec3 colStarInner = vec3(1.0, 0.9, 0.62);
  vec3 colStarMid = vec3(0.95, 0.56, 0.14);
  vec3 colVioletEdge = vec3(0.56, 0.28, 0.94);

  vec3 col = mix(colProto, colStarInner, innerGlow * (0.35 + 0.65 * starMature));
  col = mix(col, colStarMid, smoothstep(0.18, 0.55, r));
  col = mix(col, colVioletEdge, smoothstep(0.45, 0.95, r) * 0.46);

  float strength = (innerGlow * 0.52 + midCorona * 0.44 + outerHalo * 0.18) * uIntensity;
  gl_FragColor = vec4(col, clamp(strength, 0.0, 0.88));
}
`;

/** -------------------------------------------------------------------------
 * 5. INCLINED LAYERED CIRCUMSTELLAR ACCRETION DISK
 * ------------------------------------------------------------------------- */
export const DISK_VERTEX = /* glsl */ `
varying vec3 vLocalPos;
void main() {
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const DISK_FRAGMENT = /* glsl */ `
precision highp float;
varying vec3 vLocalPos;

uniform float uTime;
uniform float uDiskAlpha;

${GLSL_NOISE_3D}

void main() {
  if (uDiskAlpha <= 0.01) discard;

  float r = length(vLocalPos.xy);
  float rNorm = clamp((r - 1.15) / 3.35, 0.0, 1.0);
  float angle = atan(vLocalPos.y, vLocalPos.x);

  // Differential Keplerian shear: inner boundary rotates visibly faster than outer cold dust
  float omega = 1.65 / (0.35 + pow(rNorm + 0.18, 1.25));
  float spiralPhase = angle + uTime * omega - rNorm * 7.5;

  float nSpiral = noise3D(vec3(cos(spiralPhase) * 2.2, sin(spiralPhase) * 2.2, rNorm * 5.2));
  float concentricBands = 0.55 + 0.45 * sin(rNorm * 24.0 + nSpiral * 3.8);
  float laneAlpha = mix(0.45, 1.0, concentricBands) * (0.65 + 0.35 * nSpiral);

  // Smooth feathered inner & outer boundaries (zero sharp cutoffs)
  float radialEnvelope = smoothstep(0.0, 0.14, rNorm) * smoothstep(1.0, 0.52, rNorm);

  vec3 innerHot = vec3(1.0, 0.93, 0.72);
  vec3 midAmber = vec3(0.95, 0.44, 0.12);
  vec3 outerDust = vec3(0.48, 0.24, 0.78);
  vec3 rimBlue = vec3(0.22, 0.68, 0.96);

  vec3 col = mix(innerHot, midAmber, smoothstep(0.04, 0.38, rNorm));
  col = mix(col, outerDust, smoothstep(0.35, 0.78, rNorm));
  col = mix(col, rimBlue, smoothstep(0.72, 1.0, rNorm) * 0.72);

  // Subtle dark dust lane gaps for optical depth contrast
  float dustGap = smoothstep(0.25, 0.68, noise3D(vec3(rNorm * 11.0, spiralPhase * 0.5, 1.4)));
  col *= 0.68 + 0.42 * dustGap;

  float alpha = radialEnvelope * laneAlpha * uDiskAlpha;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
}
`;

/** -------------------------------------------------------------------------
 * 6. COLLIMATED BIPOLAR STELLAR JETS WITH SHOCK KNOTS
 * ------------------------------------------------------------------------- */
export const JET_VERTEX = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalDir;
varying vec3 vViewPos;
void main() {
  vUv = uv;
  vNormalDir = normalize(normalMatrix * normal);
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
`;

export const JET_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;
varying vec3 vNormalDir;
varying vec3 vViewPos;

uniform float uTime;
uniform float uJetAlpha;
uniform float uDirection; // +1 north cone, -1 south cone

void main() {
  if (uJetAlpha <= 0.01) discard;

  vec3 N = normalize(vNormalDir);
  vec3 V = normalize(vViewPos);
  // Soft cylindrical beam falloff highest along core axis, feathered smoothly at sides
  float axisProfile = pow(abs(dot(N, V)), 1.65);

  // Along cone height vUv.y in [0..1] (0 = near protostar, 1 = far out)
  float distAlong = uDirection > 0.0 ? vUv.y : (1.0 - vUv.y);
  float baseFade = smoothstep(0.08, 0.36, distAlong) * smoothstep(1.0, 0.42, distAlong);

  // Moving collimated plasma shock fronts racing away from the core
  float shockA = pow(0.5 + 0.5 * sin(distAlong * 22.0 - uTime * 5.2 + vUv.x * 6.283), 3.0);
  float shockB = pow(0.5 + 0.5 * sin(distAlong * 11.0 - uTime * 3.1), 2.0);
  float shockMod = 0.54 + 0.36 * shockA + 0.22 * shockB;

  vec3 innerCoreCol = vec3(0.88, 0.97, 1.0);
  vec3 midCyanCol = vec3(0.22, 0.76, 0.98);
  vec3 outerVioletCol = vec3(0.65, 0.36, 0.97);

  vec3 col = mix(innerCoreCol, midCyanCol, smoothstep(0.08, 0.46, distAlong));
  col = mix(col, outerVioletCol, smoothstep(0.5, 0.95, distAlong) * 0.82);
  col += innerCoreCol * shockA * 0.24;

  float alpha = axisProfile * baseFade * shockMod * uJetAlpha * 0.65;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
}
`;

/** -------------------------------------------------------------------------
 * 7. MAGNETIC SOLAR PROMINENCE LOOPS (STAGE 05-06)
 * ------------------------------------------------------------------------- */
export const PROMINENCE_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const PROMINENCE_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform float uProminenceAlpha;
uniform vec3 uBaseColor;

void main() {
  if (uProminenceAlpha <= 0.01) discard;

  // Fade nicely where magnetic arch anchors into photosphere roots & peak along arch
  float rootFade = pow(sin(vUv.x * 3.14159265), 1.35);
  float flowWave = 0.58 + 0.42 * sin(vUv.x * 20.0 - uTime * 2.8);
  float wisps = 0.72 + 0.28 * sin(vUv.x * 38.0 + uTime * 3.4);
  float tubeCore = pow(sin(vUv.y * 3.14159265), 2.1);

  vec3 col = mix(uBaseColor, vec3(1.0, 0.94, 0.72), flowWave * 0.62);
  float alpha = rootFade * tubeCore * flowWave * wisps * uProminenceAlpha * 0.72;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
}
`;
