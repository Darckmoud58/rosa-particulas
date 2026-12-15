export const roseVertex = /* glsl */ `
uniform float uTime;
uniform float uBloom;
uniform float uPixelRatio;
attribute float aSeed;
attribute float aLayer;
attribute float aKind;
varying float vAlpha;
varying vec3 vColor;

vec3 petalColor(float layer, float seed) {
  vec3 deep = vec3(0.55, 0.05, 0.16);
  vec3 mid = vec3(0.92, 0.22, 0.38);
  vec3 tip = vec3(1.0, 0.72, 0.78);
  float k = clamp(layer * 0.75 + seed * 0.25, 0.0, 1.0);
  return mix(deep, mix(mid, tip, smoothstep(0.45, 1.0, k)), k);
}

vec3 leafColor(float seed) {
  return mix(vec3(0.08, 0.28, 0.12), vec3(0.18, 0.48, 0.22), seed);
}

void main() {
  float open = smoothstep(aLayer * 0.55, aLayer * 0.55 + 0.35, uBloom);
  float breathe = sin(uTime * 1.4 + aSeed * 6.283) * 0.012 * open;
  vec3 p = position;

  if (aKind < 0.5) {
    // petal: curl shut → open
    float shut = 1.0 - open;
    p.xy *= mix(0.22, 1.0, open);
    p.z = mix(p.z * 0.15 + 0.02, p.z, open);
    p.y = mix(p.y * 0.55 + 0.35, p.y, open) + breathe;
    vColor = petalColor(aLayer, aSeed);
    vAlpha = 0.55 + open * 0.45;
  } else if (aKind < 1.5) {
    // stem
    p.x += sin(uTime * 0.8 + p.y * 3.0) * 0.008;
    vColor = mix(vec3(0.05, 0.2, 0.08), vec3(0.12, 0.35, 0.14), aSeed);
    vAlpha = 0.9;
  } else {
    // leaf
    float lo = smoothstep(0.15, 0.55, uBloom);
    p *= mix(0.2, 1.0, lo);
    p.x += sin(uTime * 1.1 + aSeed * 10.0) * 0.01 * lo;
    vColor = leafColor(aSeed);
    vAlpha = 0.35 + lo * 0.55;
  }

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = mix(1.6, 3.4, aSeed) * uPixelRatio * (300.0 / -mv.z);
  gl_PointSize = clamp(size, 1.0, 8.0 * uPixelRatio);
}
`;

export const roseFragment = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.08, d);
  vec3 col = vColor * (0.85 + soft * 0.35);
  gl_FragColor = vec4(col, soft * vAlpha);
}
`;

export const dustVertex = /* glsl */ `
uniform float uTime;
uniform float uBloom;
uniform float uPixelRatio;
attribute float aSeed;
varying float vAlpha;

void main() {
  float wake = smoothstep(0.2, 0.9, uBloom);
  vec3 p = position;
  p.y += sin(uTime * 0.6 + aSeed * 20.0) * 0.08 * wake;
  p.x += cos(uTime * 0.4 + aSeed * 12.0) * 0.05 * wake;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.2 + aSeed * 2.0) * uPixelRatio * (180.0 / -mv.z);
  vAlpha = 0.15 + wake * 0.45 * aSeed;
}
`;

export const dustFragment = /* glsl */ `
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(1.0, 0.75, 0.82, soft * vAlpha);
}
`;
