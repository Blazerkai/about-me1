import { SHAPE_COUNT } from './shapes';

const shapeAttributes = Array.from({ length: SHAPE_COUNT }, (_, i) => `attribute vec3 p${i};`).join('\n');
const shapeSwitch = Array.from({ length: SHAPE_COUNT }, (_, i) => `  if (i == ${i}) return p${i};`).join('\n');

/* ---------- Formation: the morphing identity object ---------- */

export const formationVertex = /* glsl */ `
${shapeAttributes}
attribute vec4 aRnd;
uniform int uA;
uniform int uB;
uniform float uMix;
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
uniform float uEnergy;
uniform float uDim;
uniform float uHeatBoost;
varying float vAlpha;
varying float vHeat;

vec3 shapePos(int i) {
${shapeSwitch}
  return p0;
}

void main() {
  vec3 a = shapePos(uA);
  vec3 b = shapePos(uB);

  // Each particle leaves at its own moment, so the morph ripples instead of snapping.
  float delay = aRnd.x * 0.4;
  float t = smoothstep(delay, delay + 0.6, uMix);
  vec3 pos = mix(a, b, t);

  vec3 swirl = vec3(
    sin(aRnd.y * 6.2831 + uTime * 0.55),
    cos(aRnd.z * 6.2831 + uTime * 0.45),
    sin(aRnd.w * 6.2831 + uTime * 0.65)
  );
  float inFlight = sin(t * 3.14159);
  pos += swirl * inFlight * (0.35 + aRnd.x * 0.9);
  pos += swirl * (0.018 + uEnergy * 0.08);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float size = uSize * (0.55 + aRnd.y * 0.95) * (1.0 + uEnergy * 0.5 + inFlight * 0.4);
  gl_PointSize = min(size * uPixelRatio * (10.0 / -mv.z), 28.0 * uPixelRatio);

  vHeat = clamp(step(0.87, aRnd.z) + uHeatBoost * step(0.6, aRnd.z) + inFlight * 0.25, 0.0, 1.0);
  float twinkle = 0.62 + 0.38 * sin(uTime * 1.3 + aRnd.w * 40.0);
  vAlpha = twinkle * (1.0 - uDim) * smoothstep(0.4, 2.0, -mv.z);
}
`;

export const formationFragment = /* glsl */ `
precision mediump float;
uniform vec3 uCold;
uniform vec3 uWarm;
varying float vAlpha;
varying float vHeat;
void main() {
  // Ink, not light: normal blending over whatever chapter colour sits behind
  // the transparent canvas, so a soft-edged dot instead of an additive glow.
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.18, d) * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(uCold, uWarm, vHeat), a);
  #include <colorspace_fragment>
}
`;

/* ---------- Glass forms: the landing page's hero visual ---------- */

/* Simplex 3D noise, Ashima Arts / Stefan Gustavson (MIT). */
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

/**
 * A soft glass form. The surface breathes with slow noise; almost all of its
 * colour lives at the rim (fresnel), sweeping through the palette with the
 * viewing angle, so it reads as a lit edge around empty glass, not a solid ball.
 */
export const blobVertex = /* glsl */ `
${NOISE}
uniform float uTime;
uniform float uSeed;
uniform float uAmp;
varying vec3 vNormalW;
varying vec3 vViewDir;
varying float vBand;

float field(vec3 p) {
  return snoise(p * 0.62 + vec3(uSeed, uSeed * 0.7, uTime * 0.1)) + 0.18 * snoise(p * 1.4 + vec3(uTime * 0.06, uSeed, 0.0));
}
vec3 displace(vec3 p) {
  return p + normalize(p) * field(p) * uAmp;
}

void main() {
  vec3 p = position;
  vec3 n = normalize(p);
  // The normal of the deformed surface, from two nearby displaced points:
  // shading from the undeformed sphere would fill the glass with milky light.
  vec3 t1 = normalize(cross(n, abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 t2 = cross(n, t1);
  float e = 0.02;
  vec3 d0 = displace(p);
  vec3 d1 = displace(normalize(p + t1 * e) * length(p));
  vec3 d2 = displace(normalize(p + t2 * e) * length(p));
  vec3 nd = normalize(cross(d1 - d0, d2 - d0));
  if (dot(nd, n) < 0.0) nd = -nd;
  vec4 wp = modelMatrix * vec4(d0, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * nd);
  vViewDir = normalize(cameraPosition - wp.xyz);
  vBand = field(p);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const blobFragment = /* glsl */ `
precision highp float;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uOpacity;
uniform float uTime;
varying vec3 vNormalW;
varying vec3 vViewDir;
varying float vBand;
void main() {
  vec3 N = normalize(vNormalW);
  float facing = abs(dot(N, normalize(vViewDir)));
  // Light only at the rim: the body of the form stays clear glass.
  float fres = pow(1.0 - facing, 3.2);
  float edge = pow(1.0 - facing, 9.0);
  // Hue sweeps around the rim with the surface direction and slowly with time.
  float h = 0.5 + 0.5 * sin(N.x * 2.2 + N.y * 1.6 + vBand * 1.4 + uTime * 0.25);
  vec3 col = h < 0.5 ? mix(uA, uB, h * 2.0) : mix(uB, uC, (h - 0.5) * 2.0);
  vec3 light = col * (fres * 1.05 + edge * 1.9);
  float a = clamp(fres * 0.8 + edge, 0.0, 1.0) * uOpacity;
  gl_FragColor = vec4(light * uOpacity, a);
  #include <colorspace_fragment>
}
`;
