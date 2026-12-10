/* =========================================================
   Background: aurora curtains over a midnight sky (noise shader)
   + twinkling stars and a few soft glows. three.js, no models.
   ========================================================= */
import * as THREE from "three";

const canvas = document.getElementById("bg3d");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = () => innerWidth < 760;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
renderer.autoClear = false;
const setSize = () => {
  // the silk is soft by nature, so render it at reduced resolution for speed
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * (mobile() ? 0.45 : 0.6));
  renderer.setSize(innerWidth, innerHeight, false);
};
setSize();

/* ---------- silk layer ---------- */
const silkScene = new THREE.Scene();
const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const uniforms = {
  uTime: { value: 0 },
  uRes: { value: new THREE.Vector2(innerWidth, innerHeight) },
  uScroll: { value: 0 },
  uMouse: { value: new THREE.Vector2(0.5, 0.5) },
  uIntro: { value: reduceMotion ? 1 : 0 },
  uMobile: { value: mobile() ? 1 : 0 },
};

const silk = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.ShaderMaterial({
    uniforms,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime, uScroll, uIntro, uMobile;
      uniform vec2 uRes, uMouse;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
                   mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.02; a *= 0.5; }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        float aspect = uRes.x / uRes.y;
        float t = uTime * 0.06;
        vec2 m = (uMouse - 0.5) * 0.15;

        // night sky gradient
        vec3 top = vec3(0.020, 0.031, 0.075);
        vec3 bottom = vec3(0.039, 0.059, 0.118);
        vec3 col = mix(bottom, top, uv.y);

        // aurora: a few curtains, each a wavy band whose height ripples with noise
        vec3 sky   = vec3(0.30, 0.72, 1.00);
        vec3 teal  = vec3(0.25, 0.95, 0.80);
        vec3 peach = vec3(1.00, 0.55, 0.42);
        float sc = uScroll;
        for (int i = 0; i < 3; i++) {
          float fi = float(i);
          float x = uv.x * aspect * (1.1 + fi * 0.35) + m.x + fi * 3.7;
          float base = 0.62 - fi * 0.13 + sin(x * 0.9 + t * (1.0 + fi * 0.3) + sc * 3.0) * 0.08
                     + (fbm(vec2(x * 0.7, t * 0.6 + fi)) - 0.5) * 0.22 + m.y - sc * 0.25;
          float d = uv.y - base;
          // sharp lower edge, long soft fade upward, like real curtains
          float band = smoothstep(-0.015, 0.0, d) * exp(-max(d, 0.0) * (5.0 - fi));
          // vertical rays
          float rays = 0.55 + 0.45 * fbm(vec2(x * 6.0, t * 0.8 + fi * 2.0));
          vec3 c = i == 0 ? mix(sky, teal, 0.5 + 0.5 * sin(t + sc * 4.0))
                 : i == 1 ? mix(teal, sky, 0.5 + 0.5 * sin(t * 0.7))
                 :          mix(peach, sky, 0.35);
          col += c * band * rays * (0.24 - fi * 0.04);
        }

        // faint horizon haze of peach near the bottom
        col += peach * 0.05 * smoothstep(0.35, 0.0, uv.y);

        // keep it calmer behind the reading column on the left (desktop)
        float leftShade = mix(smoothstep(0.7, 0.0, uv.x) * 0.45, 0.2, uMobile);
        col = mix(col, bottom * 0.8, leftShade);

        // vignette + fade in after the opening
        float v = smoothstep(1.2, 0.3, length((uv - 0.5) * vec2(1.1, 1.0)));
        col *= mix(0.65, 1.0, v);
        col = mix(top * 0.6, col, uIntro);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
);
silkScene.add(silk);

/* ---------- bokeh particles ---------- */
const partScene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
cam.position.z = 10;

const COUNT = mobile() ? 220 : 420;
const pos = new Float32Array(COUNT * 3);
const seed = new Float32Array(COUNT);
const size = new Float32Array(COUNT);
const tint = new Float32Array(COUNT * 3);
const palette = [new THREE.Color(0xeef2f8), new THREE.Color(0xbfe3ff), new THREE.Color(0xffc2a8)];
for (let i = 0; i < COUNT; i++) {
  pos[i * 3] = (Math.random() - 0.5) * 22;
  pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
  pos[i * 3 + 2] = Math.random() * -12 + 2;
  seed[i] = Math.random() * 100;
  size[i] = Math.random() < 0.04 ? 34 + Math.random() * 40 : 2.5 + Math.random() * 5;
  const c = palette[Math.random() < 0.6 ? 0 : Math.random() < 0.7 ? 1 : 2];
  tint.set([c.r, c.g, c.b], i * 3);
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
pGeo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
pGeo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
pGeo.setAttribute("aTint", new THREE.BufferAttribute(tint, 3));

const pMat = new THREE.ShaderMaterial({
  uniforms: { uTime: uniforms.uTime, uScroll: uniforms.uScroll, uIntro: uniforms.uIntro, uPR: { value: renderer.getPixelRatio() } },
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: /* glsl */ `
    attribute float aSeed, aSize;
    attribute vec3 aTint;
    uniform float uTime, uScroll, uPR;
    varying vec3 vTint;
    varying float vAlpha;
    void main() {
      vec3 p = position;
      float depth = clamp((p.z + 10.0) / 12.0, 0.0, 1.0);  // 0 far .. 1 near
      p.y += uTime * 0.03 * fract(aSeed);                        // very slow drift
      p.y = mod(p.y + 8.0, 16.0) - 8.0;
      p.x += sin(uTime * 0.05 + aSeed) * 0.2;
      p.y += uScroll * 10.0 * (0.3 + depth);                // parallax with scroll
      p.y = mod(p.y + 8.0, 16.0) - 8.0;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * uPR * (14.0 / -mv.z);
      vTint = aTint;
      float tw = 0.5 + 0.5 * sin(uTime * (1.2 + fract(aSeed * 7.0) * 2.5) + aSeed); // twinkle
      vAlpha = aSize > 30.0 ? 0.07 : 0.35 + 0.65 * tw;
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    varying vec3 vTint;
    varying float vAlpha;
    uniform float uIntro;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.0, d);
      a = pow(a, 1.6);
      gl_FragColor = vec4(vTint, a * vAlpha * uIntro);
    }
  `,
});
const points = new THREE.Points(pGeo, pMat);
partScene.add(points);

/* ---------- interaction ---------- */
let scrollTarget = 0, scrollCur = 0;
const mouse = new THREE.Vector2(0.5, 0.5), mouseCur = new THREE.Vector2(0.5, 0.5);
let introStarted = reduceMotion;

const readScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  scrollTarget = max > 0 ? scrollY / max : 0;
};
addEventListener("scroll", readScroll, { passive: true });
addEventListener("pointermove", (e) => mouse.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight));
addEventListener("intro:open", () => { introStarted = true; });
setTimeout(() => { introStarted = true; }, 7000);
addEventListener("resize", () => {
  setSize();
  uniforms.uRes.value.set(innerWidth, innerHeight);
  uniforms.uMobile.value = mobile() ? 1 : 0;
  pMat.uniforms.uPR.value = renderer.getPixelRatio();
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  readScroll();
});

/* ---------- loop ---------- */
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  uniforms.uTime.value += dt * (reduceMotion ? 0.15 : 1);
  scrollCur += (scrollTarget - scrollCur) * (1 - Math.exp(-dt * 2.5));
  uniforms.uScroll.value = scrollCur;
  mouseCur.lerp(mouse, 1 - Math.exp(-dt * 1.5));
  uniforms.uMouse.value.copy(mouseCur);
  if (introStarted && uniforms.uIntro.value < 1) uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt / 2.2);

  cam.position.x = (mouseCur.x - 0.5) * 1.2;
  cam.position.y = (mouseCur.y - 0.5) * 0.8;
  cam.lookAt(0, 0, -4);

  renderer.clear();
  renderer.render(silkScene, orthoCam);
  renderer.render(partScene, cam);
}
renderer.setAnimationLoop(frame);
document.addEventListener("visibilitychange", () => {
  renderer.setAnimationLoop(document.hidden ? null : frame);
  if (!document.hidden) clock.getDelta();
});
readScroll();
