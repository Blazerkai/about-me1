import { snoise3 } from "./noise.glsl";

export const particleVertexShader = /* glsl */ `
uniform float uTime;
uniform float uSpread;
uniform float uSize;
uniform float uPixelRatio;
uniform vec3 uPointer;
uniform float uPointerStrength;

attribute float aRandom;

varying float vAlpha;
varying float vRandom;

${snoise3}

void main() {
  vRandom = aRandom;

  vec3 p = position;
  float n = snoise(p * 0.6 + uTime * 0.035 + aRandom * 4.0);
  p += normalize(position) * n * uSpread;

  float proximity = 1.0 - smoothstep(0.0, 1.8, distance(normalize(position), normalize(uPointer)));
  p += normalize(position) * proximity * uPointerStrength * 0.6;

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  float dist = -mvPosition.z;

  gl_PointSize = uSize * uPixelRatio * (6.0 / dist) * (0.6 + aRandom * 0.8);
  gl_Position = projectionMatrix * mvPosition;

  vAlpha = smoothstep(9.0, 2.0, dist) * 0.8 + 0.15;
}
`;

export const particleFragmentShader = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
varying float vRandom;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float circle = smoothstep(0.5, 0.0, d);
  if (circle < 0.02) discard;
  vec3 color = uColor * (0.5 + vRandom * 0.4);
  gl_FragColor = vec4(color, circle * vAlpha * 0.55);
}
`;
