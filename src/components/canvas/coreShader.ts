import { snoise3, fbm } from "./noise.glsl";

export const coreVertexShader = /* glsl */ `
uniform float uTime;
uniform float uDisplace;
uniform float uPointerStrength;
uniform vec3 uPointer;
uniform float uDissolve;

varying vec3 vNormal;
varying vec3 vPosition;
varying float vNoise;
varying float vDissolve;

${snoise3}
${fbm}

void main() {
  vNormal = normalize(normalMatrix * normal);

  float n = fbm(position * 1.15 + uTime * 0.06);
  float proximity = 1.0 - smoothstep(0.0, 1.6, distance(normalize(position), normalize(uPointer)));
  float bump = proximity * uPointerStrength;

  // Dissolve blows the shell apart along its own normals and roughens the
  // surface with higher-frequency noise, so the object reads as breaking
  // into the particle field rather than simply fading out.
  float shatter = fbm(position * 3.2 + uTime * 0.15) * uDissolve * 2.4;
  vec3 displaced = position + normal * (n * uDisplace + bump * 0.28 + shatter);
  vNoise = n;
  vDissolve = uDissolve;
  vPosition = displaced;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const coreFragmentShader = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uOpacity;

varying vec3 vNormal;
varying vec3 vPosition;
varying float vNoise;
varying float vDissolve;

void main() {
  vec3 viewDir = normalize(cameraPosition - vPosition);
  float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 2.4);

  vec3 base = mix(uColorA, uColorB, smoothstep(-0.4, 0.6, vNoise));
  vec3 color = base * (0.08 + fresnel * 0.55);

  float dissolveFade = 1.0 - smoothstep(0.0, 1.0, vDissolve);
  gl_FragColor = vec4(color, fresnel * uOpacity * 0.6 * dissolveFade);
}
`;
