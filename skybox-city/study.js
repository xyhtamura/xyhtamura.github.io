// Skybox city study. The camera holds the flat, telephoto view of the skybox,
// zooms in, trades focal length for distance until the city has depth, drops to
// a street, runs through the alleys, and looks up at the sky from a square.
// Every frame is a function of time, so seeking and offline rendering agree.
import * as THREE from 'three';
import { buildCity, createPath, groundY, GROUND_GLSL } from './city.js';
import { createSky } from './sky.js';
import { createWalker } from './walk.js';
import { buildStreets } from './streets.js';
import { createGlide } from './glide.js';
import { createWaterLight } from './water-light.js';

const params = new URLSearchParams(location.search);
// ?size=1080x1920 renders another frame size, for example a vertical reel.
const [WIDTH, HEIGHT] = /^\d+x\d+$/.test(params.get('size') ?? '') ? params.get('size').split('x').map(Number) : [1280, 720];
const FPS = 30;
const CANON_SHA = 'e1fa493b25df8b3a';
const seed = Number(params.get('seed') ?? 7);
const $ = id => document.getElementById(id);

const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
Object.assign(canvas.style, { aspectRatio: `${WIDTH} / ${HEIGHT}`, width: `min(100vw, ${(100 * WIDTH / HEIGHT).toFixed(4)}vh)` });
// The shaders write display values directly.
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(20, WIDTH / HEIGHT, 0.1, 8000);

const city = buildCity(seed);
const path = createPath(city.route);
const streets = buildStreets(city, seed);

const KEY = new THREE.Vector3(-0.38, 0.75, 0.78).normalize();   // about 41 degrees up

// Shadows: the towers' depth seen from the key light, in an orthographic box that
// covers the whole city in the opening and shrinks around the runner.
const SHADOW_SIZE = 2048;
const shadowTarget = new THREE.WebGLRenderTarget(SHADOW_SIZE, SHADOW_SIZE, { depthTexture: new THREE.DepthTexture(SHADOW_SIZE, SHADOW_SIZE) });
const lightCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2400);
lightCam.layers.set(1);
const shadowBias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

// Ground darkening near walls: tower footprints drawn from above and blurred.
const MASK = { size: 2048, x0: -185, z0: -365, w: 370, d: 380 };
function footprintMask(footprints) {
  const draw = blur => {
    const c = document.createElement('canvas'); c.width = c.height = MASK.size;
    const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, MASK.size, MASK.size);
    if (blur) g.filter = `blur(${blur}px)`;
    g.fillStyle = '#fff';
    g.beginPath();
    for (const polygon of footprints) {
      polygon.forEach(([x, z], i) => {
        const u = (x - MASK.x0) / MASK.w * MASK.size, v = (z - MASK.z0) / MASK.d * MASK.size;
        if (i === 0) g.moveTo(u, v);
        else g.lineTo(u, v);
      });
      g.closePath();
    }
    g.fill();
    return g.getImageData(0, 0, MASK.size, MASK.size).data;
  };
  const wide = draw(14), near = draw(3), sharp = draw(0);
  const data = new Uint8Array(MASK.size * MASK.size * 4);
  for (let i = 0; i < data.length; i += 4) { data[i] = wide[i]; data[i + 1] = near[i]; data[i + 2] = sharp[i]; data[i + 3] = 255; }
  const tex = new THREE.DataTexture(data, MASK.size, MASK.size);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  return tex;
}

const shared = {
  keyDir: { value: KEY },
  eye: { value: cam.position },
  fogColor: { value: new THREE.Color(0.035, 0.12, 0.35) },
  fogStart: { value: 320 },
  fogDensity: { value: 0.0004 },
  shadowMap: { value: shadowTarget.depthTexture },
  shadowMatrix: { value: new THREE.Matrix4() },
  shadowTexel: { value: 0.1 },
  seconds: { value: 0 },
  rippleStrength: { value: 0.7 },
  haze: { value: 0.55 },
  warmth: { value: 1 },
  plasterTex: { value: null },
  rubbleTex: { value: null },
  windowTex: { value: null },
  crackTex: { value: null },
};
// Wall grain and base-course stone from Xyh's texture collection; see
// scripts/make_textures.py. A flat grey stands in until the files load.
{
  const flat = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  flat.needsUpdate = true;
  shared.plasterTex.value = shared.rubbleTex.value = shared.windowTex.value = shared.crackTex.value = flat;
}
// Window fills and cracks are generated atlases (scripts/make_glitch_textures.py),
// read pixel for pixel up close, without flipping, so atlas rows match the file.
const texturesReady = Promise.all([['plasterTex', 'textures/plaster.png', true], ['rubbleTex', 'textures/rubble.jpg', false],
  ['windowTex', 'textures/windows.png', 'atlas'], ['crackTex', 'textures/cracks.png', 'atlas']]
  .map(([key, url, tileY]) => new Promise(resolve => new THREE.TextureLoader().load(url, t => {
    if (tileY === 'atlas') {
      t.flipY = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.NearestFilter;
    } else {
      t.wrapS = THREE.RepeatWrapping; t.wrapT = tileY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    }
    t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.colorSpace = THREE.NoColorSpace;
    shared[key].value = t; resolve(true);
  }, undefined, () => resolve(false)))));
const waterLight = createWaterLight(WIDTH, HEIGHT, shared);
const LIGHT_GLSL = `
  uniform vec3 keyDir, eye, fogColor; uniform float fogStart, fogDensity;
  uniform sampler2D shadowMap; uniform mat4 shadowMatrix; uniform float shadowTexel;
  uniform float seconds, rippleStrength, haze, warmth;
  ${GROUND_GLSL}
  float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vnoise(vec3 x){
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  // Fraction of the key light reaching a point, from nine depth comparisons.
  float sunVisible(vec3 world, vec3 n){
    vec3 wp = world + n * shadowTexel * 1.5;
    vec4 sc = shadowMatrix * vec4(wp, 1.0);
    vec3 c = sc.xyz / sc.w;
    if (c.x < 0.0 || c.y < 0.0 || c.x > 1.0 || c.y > 1.0 || c.z > 1.0) return 1.0;
    // Bilinear filtering of a 4 x 4 block of comparisons, so the edge moves
    // smoothly across a texel instead of stepping.
    const float SIZE = ${SHADOW_SIZE.toFixed(1)};
    vec2 st = c.xy * SIZE - 0.5, base = floor(st), f = fract(st);
    float s[16];
    for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++)
      s[i * 4 + j] = step(c.z - 0.0002, texture2D(shadowMap, (base + vec2(float(i), float(j)) - 0.5) / SIZE).r);
    float vis = 0.0;
    for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++)
      vis += mix(mix(s[i * 4 + j], s[(i + 1) * 4 + j], f.x), mix(s[i * 4 + j + 1], s[(i + 1) * 4 + j + 1], f.x), f.y);
    return vis / 9.0;
  }
  float lightRipples(vec3 world){
    // Art-directed projection of the overhead water, not an optical simulation.
    vec2 p = (world.xz - keyDir.xz / keyDir.y * world.y) * 0.7;
    float t = seconds * 0.35;
    float a = p.x + sin(p.y * 1.3 + t) * 1.6;
    float b = p.y * 1.1 + sin(p.x * 0.8 - t * 0.7) * 1.5;
    float wave = sin(a + t) * sin(b - t * 0.6);
    float width = max(0.045, fwidth(wave) * 1.2);
    return (1.0 - smoothstep(0.0, width, abs(wave))) *
      (1.0 - smoothstep(0.25, 0.7, fwidth(wave)));
  }
  vec3 lit(vec3 albedo, vec3 n, float occ, float sun, vec3 world){
    float diff = max(dot(n, keyDir), 0.0) * sun;
    // Sky from above, and warm light thrown back by sunlit walls and ground.
    // Warmth moves the light toward the reference's lavender-pink walls (less
    // green, more red); at zero the light is the earlier cool cast.
    vec3 light = mix(vec3(0.86, 0.95, 1.0), vec3(0.94, 0.78, 0.88), warmth) * diff * 0.95
               + mix(vec3(0.36, 0.50, 0.67), vec3(0.40, 0.38, 0.64), warmth) * (0.55 + 0.45 * n.y) * 0.75
               + mix(vec3(0.46, 0.43, 0.34), vec3(0.50, 0.36, 0.33), warmth) * (0.6 - 0.4 * n.y) * 0.85;
    float ripple = lightRipples(world) * rippleStrength *
      (0.25 + 0.75 * sun) * (0.35 + 0.65 * max(n.y, 0.0));
    return albedo * (light + vec3(0.3, 0.72, 1.0) * ripple) * occ;
  }
  vec3 fogged(vec3 c, vec3 world){
    float distance = length(world - eye);
    float f = 1.0 - exp(-max(0.0, distance - fogStart) * fogDensity -
      max(0.0, distance - 28.0) * haze * 0.0015);
    vec3 transmission = exp(-distance * haze * vec3(0.0009 - 0.0005 * warmth, 0.0003, 0.0001));
    return mix(c * transmission, fogColor, f);
  }`;

const towerMaterial = new THREE.ShaderMaterial({
  uniforms: shared,
  vertexShader: `
    attribute vec4 aFace; attribute vec3 aInfo; attribute vec3 aColor;
    varying vec4 vFace; varying vec3 vInfo; varying vec3 vColor; varying vec3 vNormal; varying vec3 vWorld;
    void main(){
      vFace = aFace; vInfo = aInfo; vColor = aColor; vNormal = normal;
      vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `
    ${LIGHT_GLSL}
    uniform sampler2D plasterTex, rubbleTex, windowTex, crackTex;
    varying vec4 vFace; varying vec3 vInfo; varying vec3 vColor; varying vec3 vNormal; varying vec3 vWorld;
    float rect(vec2 p, vec2 lo, vec2 hi, vec2 fw){
      vec2 a = smoothstep(lo - fw, lo + fw, p) * (1.0 - smoothstep(hi - fw, hi + fw, p));
      return a.x * a.y;
    }
    // A window as an uneven quad. w.x moves the top sideways (shear), w.y narrows
    // or widens it toward the top (taper), w.z and w.w tilt the sill and lintel.
    // grow pushes every edge out, for the plaster surround. Returns the coverage
    // and the position inside the window, 0 to 1 across and up.
    vec3 quadWindow(vec2 p, vec2 lo, vec2 hi, vec4 w, vec2 fw, float grow){
      float t = clamp((p.y - lo.y) / (hi.y - lo.y), -0.5, 1.5);
      float cx = (lo.x + hi.x) * 0.5 + w.x * (t - 0.5);
      float hw = (hi.x - lo.x) * 0.5 * (1.0 + w.y * (t - 0.5)) + grow;
      float x = p.x - cx;
      float yb = lo.y + w.z * x - grow, yt = hi.y + w.w * x + grow;
      float cover = smoothstep(-hw - fw.x, -hw + fw.x, x) * (1.0 - smoothstep(hw - fw.x, hw + fw.x, x))
                  * smoothstep(yb - fw.y, yb + fw.y, p.y) * (1.0 - smoothstep(yt - fw.y, yt + fw.y, p.y));
      return vec3(cover, (x + hw) / (2.0 * hw), (p.y - yb) / (yt - yb));
    }
    vec4 skewFor(vec3 key){
      float a = hash3(key), b = hash3(key + 3.1), c = hash3(key + 7.7), d = hash3(key + 11.3);
      float amount = hash3(key + 19.9) < 0.55 ? 1.0 : 0.3;
      return vec4((a - 0.5) * 0.36, (b - 0.5) * 0.4, (c - 0.5) * 0.12, (d - 0.5) * 0.14) * amount;
    }
    vec3 dyeColor(float h){
      return h < 0.125 ? vec3(0.25, 0.32, 0.55) : h < 0.25 ? vec3(0.62, 0.26, 0.20) : h < 0.375 ? vec3(0.75, 0.56, 0.22) :
             h < 0.5 ? vec3(0.20, 0.47, 0.45) : h < 0.625 ? vec3(0.70, 0.42, 0.48) : h < 0.75 ? vec3(0.45, 0.47, 0.25) :
             h < 0.875 ? vec3(0.82, 0.78, 0.70) : vec3(0.42, 0.30, 0.55);
    }
    // One tile of the window atlas (8 x 4 tiles of 32 x 40 px, each with a 4 px
    // border), recoloured: R is tone, G takes the dye, B takes the accent.
    vec3 windowFill(vec2 uv, vec3 key){
      float idx = floor(hash3(key + 23.0) * 31.999);
      vec2 cell = vec2(mod(idx, 8.0), floor(idx / 8.0));
      vec2 px = 4.0 + clamp(vec2(uv.x, 1.0 - uv.y), 0.0, 0.999) * vec2(32.0, 40.0);
      vec3 s = texture2D(windowTex, (cell * vec2(40.0, 48.0) + px) / vec2(320.0, 192.0)).rgb;
      vec3 dye = dyeColor(hash3(key + 29.0)), accent = dyeColor(hash3(key + 31.0));
      vec3 neutral = vec3(0.06, 0.05, 0.045) + s.r * vec3(0.42, 0.36, 0.30);
      vec3 c = mix(neutral, dye * (0.3 + 0.85 * s.r), s.g);
      return mix(c, accent * (0.35 + 0.8 * s.r), s.b) * 0.8;
    }
    // A crack from the crack atlas (4 x 2 tiles). uv runs away from the crack's
    // origin; returns the line and its halo, zero outside the tile.
    vec2 crackAt(vec2 uv, float h){
      if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec2(0.0);
      float idx = floor(h * 7.999);
      vec2 cell = vec2(mod(idx, 4.0), floor(idx / 4.0));
      return texture2D(crackTex, (cell + clamp(uv, 0.01, 0.99)) / vec2(4.0, 2.0)).rg;
    }
    vec3 wood(vec2 p, vec3 base, float seed){
      float grain = vnoise(vec3(p.x * 9.0, p.y * 0.8, seed)) * 0.6 + vnoise(vec3(p.x * 30.0, p.y * 2.0, seed)) * 0.4;
      return base * (0.78 + 0.32 * grain);
    }
    void main(){
      vec3 n = normalize(vNormal);
      float roof = step(0.5, n.y), under = step(n.y, -0.5);
      float u = vFace.x, v = vFace.y, faceW = vFace.z, top = vFace.w;
      float kind = vInfo.y;
      // Perspective interpolation can perturb even a per-building constant.
      // Quantize before hashing so a window decision stays fixed across pixels.
      float detailSeed = floor(vInfo.x);
      vec2 fwUV = fwidth(vec2(u, v));
      float hg = vWorld.y - groundAt(vWorld.xz);
      float sun = sunVisible(vWorld, n);
      float occ = roof > 0.5 ? 1.0 : mix(0.58, 1.0, smoothstep(-1.0, 14.0, hg));
      if (under > 0.5) occ *= 0.55;

      if (kind > 2.5) {
        // Door: plaster frame, planks, two battens, and rows of iron studs.
        float frame = vInfo.z, w = faceW - 2.0 * frame, h = top - frame * 1.35;
        vec2 p = vec2(u - frame, v);
        float inside = rect(p, vec2(0.0, -1.0), vec2(w, h), fwUV);
        vec3 plaster = vec3(0.94, 0.92, 0.87) * (0.92 + 0.1 * vnoise(vWorld * 3.0));
        // Some door frames are painted.
        float paint = hash3(vec3(detailSeed, 5.0, 1.0));
        if (paint < 0.42) {
          vec3 tint = paint < 0.14 ? vec3(0.27, 0.45, 0.66) : paint < 0.28 ? vec3(0.23, 0.53, 0.50) : vec3(0.80, 0.60, 0.27);
          plaster = tint * (0.9 + 0.12 * vnoise(vWorld * 4.0));
        }
        vec3 boards = wood(p, vColor, detailSeed);
        float gap = 1.0 - smoothstep(0.0, 0.012 + fwUV.x, abs(fract(p.x / 0.17) - 0.5) * 0.17 - 0.07);
        float batten = rect(vec2(p.x, mod(p.y, h * 0.5)), vec2(0.05, h * 0.25 - 0.07), vec2(w - 0.05, h * 0.25 + 0.07), fwUV);
        vec2 sp = vec2(mod(p.x, 0.17) - 0.085, mod(p.y, h * 0.5) - h * 0.25);
        float stud = 1.0 - smoothstep(0.018, 0.026, length(sp));
        vec3 door = boards * (1.0 - 0.45 * gap) * (1.0 + 0.12 * batten);
        door = mix(door, vec3(0.08, 0.07, 0.06), stud * 0.85);
        door = mix(door, vec3(0.03, 0.025, 0.02), rect(p, vec2(-0.02, -1.0), vec2(w + 0.02, h), fwUV) - inside);
        vec3 albedo = mix(plaster, door, inside);
        gl_FragColor = vec4(fogged(lit(albedo, n, occ * 0.92, sun, vWorld), vWorld), 1.0);
        return;
      }
      if (kind > 1.5) {
        // Projecting window box: a solid wooden frame around a diamond lattice.
        vec3 albedo = wood(vec2(u, v), vColor, detailSeed);
        if (roof < 0.5 && under < 0.5 && faceW > 0.0) {
          float border = rect(vec2(u, v), vec2(0.09), vec2(faceW - 0.09, top - 0.09), fwUV);
          vec2 f = fract(vec2(u, v) / 0.13) - 0.5;
          float hole = 1.0 - smoothstep(0.24, 0.24 + 1.5 * fwUV.x / 0.13, abs(f.x) + abs(f.y));
          float fade = 1.0 - smoothstep(0.02, 0.05, max(fwUV.x, fwUV.y));
          albedo = mix(albedo, vec3(0.05, 0.035, 0.025), hole * border * mix(0.45, 1.0, fade));
        }
        gl_FragColor = vec4(fogged(lit(albedo, n, occ, sun, vWorld), vWorld), 1.0);
        return;
      }

      vec3 albedo = vColor;
      float wallSide = (1.0 - roof) * (1.0 - under);
      // Fine marks fade out once they are narrower than a pixel or two.
      float near = 1.0 - smoothstep(0.03, 0.12, max(fwUV.x, fwUV.y));
      // Whitewash at the top runs down the wall in uneven drips.
      float drip = (pow(vnoise(vec3(u * 3.1, 0.0, detailSeed)), 3.0) * 2.4 + vnoise(vec3(u * 0.7, v * 0.4, detailSeed)) * 0.5) * near;
      albedo = mix(albedo, vec3(0.95, 0.93, 0.88), wallSide * smoothstep(vInfo.z - drip - 0.05, vInfo.z - drip + 0.05, v));
      float m = vnoise(vWorld * 0.6) * 0.6 + vnoise(vWorld * 2.3) * 0.4;
      albedo *= 0.9 + 0.16 * m;
      // Rain streaks: long vertical marks, darker near the ground.
      float streak = vnoise(vec3(u * 2.2, v * 0.09, detailSeed * 0.1)) * vnoise(vec3(u * 7.0, v * 0.3, detailSeed));
      albedo *= 1.0 - wallSide * near * 0.22 * smoothstep(0.15, 0.55, streak) * mix(1.0, 0.4, smoothstep(2.0, 18.0, hg));
      // Plaster grain, cracked mud on the darker towers, and broad blotches,
      // from photographed textures. Each building samples its own offset.
      vec2 tuv = wallSide > 0.5 ? vec2(u, v) : vWorld.xz;
      vec2 shift = vec2(detailSeed * 0.137, detailSeed * 0.291);
      vec3 grain = texture2D(plasterTex, tuv / 2.3 + shift).rgb;
      float broad = texture2D(plasterTex, tuv / 8.5 + shift.yx).b;
      float mud = 1.0 - smoothstep(0.6, 0.76, dot(vColor, vec3(0.333)));
      float white = smoothstep(0.85, 0.92, min(albedo.r, albedo.b));
      float g = mix(grain.r, grain.g, mud * 0.85);
      albedo *= mix(0.68 + 0.64 * g, 0.86 + 0.28 * g, white) * (0.86 + 0.28 * broad);

      // Stone base course where the wall meets the street.
      float plinthH = 0.75 + 0.35 * hash3(vec3(detailSeed));
      if (wallSide > 0.5 && hg < plinthH + 0.08 && kind < 0.5) {
        // Rubble stone, photographed (BUILD264), tiled along the wall.
        vec3 stone = texture2D(rubbleTex, vec2(u / 1.9 + detailSeed * 0.31, clamp(hg / 0.72, 0.02, 0.98))).rgb;
        stone *= vec3(1.12, 1.05, 0.98) * (0.9 + 0.2 * hash3(vec3(detailSeed, 2.0, 8.0)));
        albedo = mix(albedo, stone, 1.0 - smoothstep(plinthH, plinthH + 0.08, hg));
      }

      float crack = 0.0, holeAll = 0.0;
      float side = dot(floor(n + 0.5), vec3(1.7, 0.0, 3.1));
      // Cracks across the plaster: on some 2.6 m squares of wall, one runs down
      // and to one side from a point in the square's upper half.
      if (kind < 0.5 && wallSide > 0.5 && faceW > 0.0 && hg > 1.2) {
        vec2 cid = floor(vec2(u, v) / 2.6);
        float h = hash3(vec3(cid, detailSeed + 61.0));
        if (h < 0.22) {
          bool left = hash3(vec3(cid, detailSeed + 67.0)) < 0.5;
          vec2 o = (cid + vec2(left ? 0.6 + 0.25 * h / 0.22 : 0.15 + 0.25 * h / 0.22, 0.65 + 0.25 * hash3(vec3(cid, detailSeed + 71.0)))) * 2.6;
          vec2 cr = crackAt((vec2(u, v) - o) * vec2(left ? -1.0 : 1.0, -1.0) / 1.8, h / 0.22);
          crack = max(crack, cr.x * 0.75 + cr.y * 0.18);
        }
      }
      if (kind < 0.5 && wallSide > 0.5 && faceW > 0.0) {
        const float FH = 3.1;

        float floorId = floor(v / FH);
        float row = hash3(vec3(floorId, detailSeed, side + 21.0));
        float cols = max(1.0, floor(faceW / (3.2 + row * 0.9))), cellW = faceW / cols;
        vec2 id = vec2(floor(u / cellW), floorId);
        vec2 p = vec2(u - id.x * cellW, v - id.y * FH);
        vec2 fw = fwidth(vec2(u, v)) * 0.8;
        // Fade the pattern to an average tone once a window is only a few pixels.
        float fade = 1.0 - smoothstep(0.12, 0.35, max(fw.x, fw.y));
        float r = hash3(vec3(id, detailSeed + side));
        float r2 = hash3(vec3(id.yx, detailSeed * 0.37 + 5.0));
        float alignment = hash3(vec3(detailSeed, side + 7.0, 29.0));
        if (row > 0.72) alignment = 1.0 - alignment;
        // Windows are drawn in layers: each one's plaster surround, then its
        // fill, over whatever is already there, so overlapping windows cross.
        float hole = 0.0;
        vec3 detailed = albedo;
        const vec3 PLASTER = vec3(0.97, 0.95, 0.9);
        bool fits = (id.y + 1.0) * FH < top - 0.6;
        if (id.y >= 1.0 && fits && r > 0.18) {
          bool pair = cellW > 4.35 && r > 0.57;
          float ww = min(cellW * 0.65, pair ? 1.25 + 0.1 * r2 : 1.25 + 0.35 * r2);
          float gap = 0.24 + 0.16 * row;
          float groupW = pair ? ww * 2.0 + gap : ww;
          float margin = 0.28 + 0.16 * row;
          float center = alignment < 0.38 ? margin + groupW * 0.5 :
            alignment > 0.62 ? cellW - margin - groupW * 0.5 : cellW * 0.5;
          vec3 extraKey = vec3(id, detailSeed + side + 91.0);
          bool extra = hash3(extraKey) < 0.45;
          for (int k = 0; k < 3; k++) {
            if (k == 1 && !pair) continue;
            if (k == 2 && !extra) continue;
            float c = center + (pair ? (float(k) - 0.5) * (ww + gap) : 0.0);
            vec2 lo = vec2(c - ww * 0.5, 0.58), hi = vec2(c + ww * 0.5, 2.18);
            if (k == 2) {
              // A third window that cuts across the first: shifted to one side and
              // up or down, at 0.55 to 1.05 times its size (on 45 % of window bays).
              float a = hash3(extraKey + 1.0), b = hash3(extraKey + 2.0), sc = 0.55 + 0.5 * hash3(extraKey + 3.0);
              float c0 = pair ? center - 0.5 * (ww + gap) : center;
              float halfW = ww * sc * 0.5;
              c = clamp(c0 + (a < 0.5 ? -1.0 : 1.0) * ww * (0.35 + 0.35 * fract(a * 2.0)), halfW + 0.25, cellW - halfW - 0.25);
              float cy = 1.38 + (b - 0.4) * 0.9, hh = 0.8 * sc;
              lo = vec2(c - halfW, max(0.3, cy - hh)); hi = vec2(c + halfW, min(2.75, cy + hh));
            }
            vec3 key = vec3(id + float(k) * 3.7, detailSeed + side);
            vec4 skew = skewFor(key);
            vec3 q = quadWindow(p, lo, hi, skew, fw, 0.0);
            detailed = mix(detailed, PLASTER, clamp(quadWindow(p, lo, hi, skew, fw, 0.16).x - q.x, 0.0, 1.0) * 0.6);
            if (q.x > 0.001) detailed = mix(detailed, windowFill(q.yz, key), q.x);
            hole = max(hole, q.x);
            // A crack running out from one corner of some windows.
            float ch = hash3(key + 37.0);
            if (ch < 0.45 && k < 2) {
              float corner = floor(hash3(key + 41.0) * 4.0);
              bool right = mod(corner, 2.0) > 0.5, lower = corner < 2.0;
              vec2 o = vec2(right ? hi.x + 0.1 : lo.x - 0.1, lower ? lo.y - 0.1 : hi.y + 0.1);
              vec2 cuv = (p - o) * vec2(right ? 1.0 : -1.0, lower ? -1.0 : 1.0) / 0.75;
              vec2 cr = crackAt(cuv, ch / 0.45);
              crack = max(crack, cr.x * 0.8 + cr.y * 0.2);
            }
            if (r > 0.76 && k == 0) {
              float vent = rect(p, vec2(c - 0.14, 2.55), vec2(c + 0.14, 2.78), fw);
              detailed = mix(detailed, PLASTER, clamp(rect(p, vec2(c - 0.24, 2.45), vec2(c + 0.24, 2.88), fw) - vent, 0.0, 1.0) * 0.6);
              detailed = mix(detailed, vec3(0.07, 0.05, 0.04), vent);
              hole = max(hole, vent);
            }
            if (k < 2) {
              float below = smoothstep(0.0, 0.25, ww * 0.5 - abs(p.x - c)) * step(p.y, 0.58) * exp(-(0.58 - p.y) * 0.9);
              float stain = 1.0 - 0.2 * near * below * (0.6 + 0.4 * vnoise(vec3(u * 9.0, v * 1.5, detailSeed)));
              albedo *= stain; detailed *= stain;
            }
          }
        } else if (id.y < 0.5 && fits && r > 0.5) {
          // Small, high openings on the ground floor, which held storage.
          float c = alignment < 0.38 ? 0.8 : alignment > 0.62 ? cellW - 0.8 : cellW * 0.5;
          vec3 key = vec3(id, detailSeed + side + 0.5);
          vec4 skew = skewFor(key) * vec4(0.4, 1.0, 1.0, 1.0);
          vec3 q = quadWindow(p, vec2(c - 0.36, 1.72), vec2(c + 0.36, 2.5), skew, fw, 0.0);
          detailed = mix(detailed, PLASTER, clamp(quadWindow(p, vec2(c - 0.36, 1.72), vec2(c + 0.36, 2.5), skew, fw, 0.12).x - q.x, 0.0, 1.0) * 0.6);
          if (q.x > 0.001) detailed = mix(detailed, windowFill(q.yz, key), q.x);
          hole = q.x;
        }
        holeAll = hole * fade;
        vec3 averaged = albedo * (id.y >= 1.0 ? 0.86 : 0.95);
        albedo = mix(averaged, detailed, fade);
      }
      // Stray patches of pixel texture on bare wall, from the same window
      // library: some pasted whole, some showing only their coloured pixels.
      if (kind < 0.5 && wallSide > 0.5 && faceW > 0.0 && hg > 0.9) {
        vec2 cs = vec2(1.9, 1.7), cid = floor(vec2(u, v) / cs), cp = vec2(u, v) - cid * cs;
        vec3 key = vec3(cid, detailSeed + side + 131.0);
        if (hash3(key) < 0.1) {
          vec2 sz = vec2(0.3 + 0.6 * hash3(key + 1.0), 0.25 + 0.55 * hash3(key + 2.0));
          vec2 ctr = sz * 0.5 + 0.05 + (cs - sz - 0.1) * vec2(hash3(key + 3.0), hash3(key + 4.0));
          vec2 pfw = fwidth(vec2(u, v)) * 0.8;
          vec3 q = quadWindow(cp, ctr - sz * 0.5, ctr + sz * 0.5, skewFor(key) * 0.5, pfw, 0.0);
          if (q.x > 0.001) {
            float idx = floor(hash3(key + 23.0) * 31.999);
            vec2 cell = vec2(mod(idx, 8.0), floor(idx / 8.0));
            vec2 px = 4.0 + clamp(vec2(q.y, 1.0 - q.z), 0.0, 0.999) * vec2(32.0, 40.0);
            vec3 t = texture2D(windowTex, (cell * vec2(40.0, 48.0) + px) / vec2(320.0, 192.0)).rgb;
            float mask = hash3(key + 5.0) < 0.5 ? 1.0 : max(t.g, t.b);
            float pfade = 1.0 - smoothstep(0.05, 0.15, max(pfw.x, pfw.y));
            albedo = mix(albedo, windowFill(q.yz, key) * 1.15, q.x * mask * pfade);
          }
        }
      }
      // White zigzag friezes along some floor lines, as on Yemeni tower houses.
      if (kind < 0.5 && wallSide > 0.5 && faceW > 0.0 && hash3(vec3(detailSeed, 3.0, 17.0)) > 0.4) {
        float k = floor((v + 0.2) / 3.1), y = v - k * 3.1;
        if (k >= 2.0 && y < 0.25 && (k + 1.0) * 3.1 < top && hash3(vec3(k, detailSeed, 41.0)) > 0.35) {
          float t = (y + 0.2) / 0.45;
          vec2 fw = fwidth(vec2(u, v));
          float aa = fw.y / 0.45 * 1.5 + 0.02;
          float tri = abs(fract(u / 0.38) - 0.5) * 2.0;
          float zig = 1.0 - smoothstep(tri - aa, tri + aa, t);
          float rule = max(1.0 - smoothstep(0.08 - aa, 0.08 + aa, t), smoothstep(0.92 - aa, 0.92 + aa, t));
          float fade = 1.0 - smoothstep(0.06, 0.2, max(fw.x, fw.y));
          albedo = mix(albedo, vec3(0.95, 0.93, 0.88), mix(0.45, max(zig * 0.9, rule), fade));
        }
      }
      albedo *= 1.0 - wallSide * near * crack * (1.0 - holeAll);
      if (roof > 0.5) albedo *= 0.97;
      vec3 c = lit(albedo, n, occ, sun, vWorld);
      gl_FragColor = vec4(fogged(c, vWorld), 1.0);
    }`,
});

// Floating island (the default; ?float=0 restores the full ground): the ground stops at an irregular rim around the
// city and the landmark, and a tapering underside of earth hangs below it, so the
// town floats in open water. The rim is a superellipse (exponent 6) whose radii
// are 1.14 times the half-extent of towers and landmark, enough to clear their
// corners (2^(1/6) = 1.12); it only bulges outward from there.
const FLOAT = params.get('float') !== '0';
const ISLAND = { x: 0, z: -220, rx: 211, rz: 268 };
const ISLAND_GLSL = `
  float islandRim(float a){
    return 1.0 + 0.035 * (2.0 + sin(3.0 * a + 1.1) + 0.6 * sin(7.0 * a + 2.3) + 0.35 * sin(13.0 * a + 0.4) + 0.2 * sin(29.0 * a + 1.7));
  }`;
const islandRim = a => 1 + 0.035 * (2 + Math.sin(3 * a + 1.1) + 0.6 * Math.sin(7 * a + 2.3) + 0.35 * Math.sin(13 * a + 0.4) + 0.2 * Math.sin(29 * a + 1.7));

function islandUnderside() {
  const M = 720, RINGS = 16, pos = [], index = [];
  const hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < M; i++) {
    const a = (i / M) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
    const t = islandRim(a) / Math.pow(Math.pow(Math.abs(c), 6) + Math.pow(Math.abs(sn), 6), 1 / 6);
    const ex = ISLAND.x + c * t * ISLAND.rx, ez = ISLAND.z + sn * t * ISLAND.rz, top = groundY(ex, ez) + 0.15;
    // Depth below the rim varies slowly around the island, so the underside is lopsided.
    const deep = 150 + 45 * Math.sin(a * 2 + 0.7) + 25 * Math.sin(a * 5 + 2.1);
    for (let j = 0; j <= RINGS; j++) {
      const f = j === 0 ? 0 : (j - 1) / (RINGS - 1);
      const shrink = j <= 1 ? (j === 0 ? 1 : 0.996) : (1 - 0.93 * Math.pow(f, 1.35)) * (1 + 0.06 * (hash(i >> 3, j) - 0.5));
      const y = j === 0 ? top : top - 3 - deep * Math.pow(f, 0.85) * (1 + 0.08 * (hash(i >> 2, j + 40) - 0.5));
      pos.push(ISLAND.x + (ex - ISLAND.x) * shrink, y, ISLAND.z + (ez - ISLAND.z) * shrink);
    }
  }
  const tip = M * (RINGS + 1);
  pos.push(ISLAND.x + 20, -175, ISLAND.z + 30);
  for (let i = 0; i < M; i++) {
    const n = (i + 1) % M;
    for (let j = 0; j < RINGS; j++) {
      const a = i * (RINGS + 1) + j, b = n * (RINGS + 1) + j;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
    index.push(i * (RINGS + 1) + RINGS, n * (RINGS + 1) + RINGS, tip);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// Ground: silt in front and in the streets, fading into the water behind town.
const groundGeo = new THREE.PlaneGeometry(1800, 1800, 360, 360);
groundGeo.rotateX(-Math.PI / 2);
groundGeo.translate(0, 0, -350);
{
  const p = groundGeo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i)));
  groundGeo.computeVertexNormals();
}
const groundMaterial = new THREE.ShaderMaterial({
  uniforms: {
    ...shared, ridgeStart: { value: 340 },
    island: { value: new THREE.Vector4(ISLAND.x, ISLAND.z, ISLAND.rx, ISLAND.rz) }, floating: { value: FLOAT ? 1 : 0 },
    footprints: { value: footprintMask(city.footprints) },
    maskRect: { value: new THREE.Vector4(MASK.x0, MASK.z0, MASK.w, MASK.d) },
  },
  vertexShader: `
    varying vec3 vNormal; varying vec3 vWorld;
    void main(){ vNormal = normal; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    ${LIGHT_GLSL}
    uniform float ridgeStart; uniform sampler2D footprints; uniform vec4 maskRect; uniform sampler2D plasterTex;
    uniform vec4 island; uniform float floating;
    varying vec3 vNormal; varying vec3 vWorld;
    ${ISLAND_GLSL}
    void main(){
      if (floating > 0.5) {
        vec2 q = (vWorld.xz - island.xy) / island.zw;
        if (pow(pow(abs(q.x), 6.0) + pow(abs(q.y), 6.0), 1.0 / 6.0) > islandRim(atan(q.y, q.x))) discard;
      }
      vec3 n = normalize(vNormal);
      float m = vnoise(vWorld * 0.35) * 0.5 + vnoise(vWorld * 1.9) * 0.3 + vnoise(vWorld * 7.0) * 0.2;
      // r: towers within a few metres; g: a wall right here.
      vec3 near = texture2D(footprints, (vWorld.xz - maskRect.xy) / maskRect.zw).rgb;
      vec3 dust = vec3(0.56, 0.45, 0.34) * (0.85 + 0.25 * m);
      // Dry mud, photographed, fading out with distance so it does not shimmer.
      float mudGrain = texture2D(plasterTex, vWorld.xz / 3.2).g;
      dust *= mix(1.0, 0.75 + 0.5 * mudGrain, 1.0 - smoothstep(25.0, 90.0, length(vWorld - eye)));
      // Packed earth: worn lighter where people walk, damp and darker at the wall foot.
      dust *= mix(1.08, 0.86, smoothstep(0.25, 0.7, near.r));
      dust = mix(dust, vec3(0.38, 0.30, 0.23), smoothstep(0.2, 0.6, near.g) * 0.6);
      float stones = smoothstep(0.82, 0.9, vnoise(vWorld * vec3(2.6, 0.0, 2.6) + 4.0));
      dust = mix(dust, vec3(0.62, 0.58, 0.52) * (0.8 + 0.3 * m), stones * 0.6);
      vec3 scrub = mix(vec3(0.025, 0.055, 0.11), vec3(0.06, 0.10, 0.16), m);
      float ridge = smoothstep(ridgeStart + 5.0, ridgeStart + 45.0, -vWorld.z);
      float occ = mix(1.0 - 0.32 * near.r - 0.28 * near.g, 1.0, ridge);
      vec3 c = lit(mix(dust, scrub, ridge), n, mix(0.8, 1.0, ridge) * occ, sunVisible(vWorld, n), vWorld);
      gl_FragColor = vec4(fogged(c, vWorld), 1.0);
    }`,
});

// The island's underside: banded earth, darker and bluer with depth.
const undersideMaterial = new THREE.ShaderMaterial({
  uniforms: shared, side: THREE.DoubleSide,
  vertexShader: `
    varying vec3 vNormal; varying vec3 vWorld;
    void main(){ vNormal = normal; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    ${LIGHT_GLSL}
    uniform sampler2D plasterTex;
    varying vec3 vNormal; varying vec3 vWorld;
    void main(){
      vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
      float m = vnoise(vWorld * 0.08) * 0.6 + vnoise(vWorld * 0.5) * 0.4;
      float band = 0.5 + 0.5 * sin(vWorld.y * 0.45 + m * 4.0);
      vec3 earth = mix(vec3(0.46, 0.31, 0.24), vec3(0.58, 0.42, 0.31), band);
      earth *= 0.8 + 0.4 * texture2D(plasterTex, vec2(vWorld.x + vWorld.z, vWorld.y * 1.6) / 7.0).g;
      float depth = clamp((groundAt(vWorld.xz) - vWorld.y) / 160.0, 0.0, 1.0);
      earth = mix(earth, vec3(0.16, 0.16, 0.30), depth * 0.7);
      vec3 c = lit(earth, n, 1.0 - 0.35 * depth, 1.0, vWorld);
      gl_FragColor = vec4(fogged(c, vWorld), 1.0);
    }`,
});

const sky = createSky(waterLight.strength);
scene.add(sky.mesh);
scene.add(new THREE.Mesh(groundGeo, groundMaterial));
const undersideGeo = FLOAT ? islandUnderside() : null;
if (FLOAT) scene.add(new THREE.Mesh(undersideGeo, undersideMaterial));
const towers = new THREE.Mesh(city.geometry, towerMaterial);
towers.layers.enable(1);
scene.add(towers);
const streetMesh = new THREE.Mesh(streets.geometry, towerMaterial);
streetMesh.layers.enable(1);
scene.add(streetMesh);

const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
const lightRot = new THREE.Matrix4().lookAt(KEY, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
const lightRotInv = lightRot.clone().invert();
lightCam.quaternion.setFromRotationMatrix(lightRot);
// Draws tower depth from the light over a square of `size` metres around `center`,
// snapped to whole texels so the shadow edges hold still while the box moves.
function renderShadow(center, size) {
  const texel = size / SHADOW_SIZE;
  const c = center.clone().applyMatrix4(lightRotInv);
  c.x = Math.round(c.x / texel) * texel; c.y = Math.round(c.y / texel) * texel;
  c.applyMatrix4(lightRot);
  lightCam.position.copy(c).addScaledVector(KEY, 1200);
  lightCam.left = lightCam.bottom = -size / 2; lightCam.right = lightCam.top = size / 2;
  lightCam.updateProjectionMatrix(); lightCam.updateMatrixWorld(true);
  shared.shadowMatrix.value.multiplyMatrices(shadowBias, lightCam.projectionMatrix).multiply(lightCam.matrixWorldInverse);
  shared.shadowTexel.value = texel;
  renderer.setRenderTarget(shadowTarget);
  scene.overrideMaterial = depthOnly;
  renderer.clear();
  renderer.render(scene, lightCam);
  scene.overrideMaterial = null;
  renderer.setRenderTarget(null);
}
const CITY_CENTER = new THREE.Vector3(0, 34, -170);

// ---- Camera timeline -------------------------------------------------------
const EYE = 1.65, SPEED = 9, RAMP = 1.6, LOOK_AHEAD = 8;
const runLength = path.length;
const runTime = runLength / SPEED + RAMP;
const T = { hold: 4, zoom: 8, dolly: 13, drop: 16 };
T.run = T.drop + runTime;
T.tilt = T.run + 4;
const DURATION = Math.ceil(T.tilt + 2.5);

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const start = path.at(0);
const OPEN_FOV = 16;
// Off to one side, so the streets running into the hill close up instead of
// reading as straight gaps.
const P0 = v3(start.x + 70, 30, 260);
const T0 = P0.clone().add(v3(-105, Math.tan(THREE.MathUtils.degToRad(6)) * 600, -600));
const mouth = path.at(28);
const entrance = v3(mouth.x, groundY(mouth.x, mouth.y) + 7, mouth.y);
const D0 = P0.distanceTo(entrance);
const WIDTH_AT_ENTRANCE = D0 * Math.tan(THREE.MathUtils.degToRad(3));
const forecourt = path.at(-30);
const Q = v3(forecourt.x, 9, forecourt.y);
const QC = v3(start.x * 0.6, 26, 150);

const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const ease5 = t => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (6 * t - 15) + 10); };
const span = (t, a, b) => (t - a) / (b - a);
const dollyFov = D => THREE.MathUtils.radToDeg(2 * Math.atan(WIDTH_AT_ENTRANCE / D));

// Distance along the route after tau seconds of running: accelerate, cruise, slow.
function runDistance(tau) {
  tau = Math.min(Math.max(tau, 0), runTime);
  const a = SPEED / RAMP;
  if (tau < RAMP) return 0.5 * a * tau * tau;
  if (tau > runTime - RAMP) { const r = runTime - tau; return runLength - 0.5 * a * r * r; }
  return 0.5 * SPEED * RAMP + SPEED * (tau - RAMP);
}
function runSpeed(tau) {
  if (tau <= 0 || tau >= runTime) return 0;
  return Math.min(SPEED, SPEED * tau / RAMP, SPEED * (runTime - tau) / RAMP);
}
function runPose(tau) {
  const s = runDistance(tau);
  const p = path.at(s), q = path.at(s + LOOK_AHEAD);
  const bob = 0.05 * Math.sin(tau * 2 * Math.PI * 2.6) * runSpeed(tau) / SPEED;
  const pos = v3(p.x, streets.heightAt(p.x, p.y) + EYE + bob, p.y);
  const target = v3(q.x, streets.heightAt(q.x, q.y) + EYE, q.y);
  return { pos, target, fov: 72 };
}

function poseAt(t) {
  if (t < T.hold) return { pos: P0.clone(), target: T0.clone(), fov: OPEN_FOV };
  if (t < T.zoom) {
    const u = ease(span(t, T.hold, T.zoom));
    return { pos: P0.clone(), target: T0.clone().lerp(entrance, u), fov: THREE.MathUtils.lerp(OPEN_FOV, dollyFov(D0), u) };
  }
  if (t < T.dolly) {
    const u = ease5(span(t, T.zoom, T.dolly)), w = 1 - u;
    const pos = P0.clone().multiplyScalar(w * w).addScaledVector(QC, 2 * w * u).addScaledVector(Q, u * u);
    return { pos, target: entrance.clone(), fov: dollyFov(pos.distanceTo(entrance)) };
  }
  if (t < T.drop) {
    const u = ease(span(t, T.dolly, T.drop)), a = runPose(0);
    return { pos: Q.clone().lerp(a.pos, u), target: entrance.clone().lerp(a.target, u), fov: THREE.MathUtils.lerp(dollyFov(Q.distanceTo(entrance)), a.fov, u) };
  }
  if (t < T.run) return runPose(t - T.drop);
  const end = runPose(runTime), u = ease(span(t, T.run, T.tilt));
  const fwd = end.target.clone().sub(end.pos).normalize();
  const pitch = THREE.MathUtils.degToRad(66) * u;
  const dir = fwd.multiplyScalar(Math.cos(pitch)).add(v3(0, Math.sin(pitch), 0));
  return { pos: end.pos, target: end.pos.clone().add(dir), fov: THREE.MathUtils.lerp(72, 86, u) };
}

// The sun sits where it sits in the skybox: just left of centre, a fifth of the
// way down the opening frame.
{
  cam.position.copy(P0); cam.fov = OPEN_FOV; cam.lookAt(T0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  sky.uniforms.sunDir.value.set(-0.06, 0.56, 0.5).unproject(cam).sub(cam.position).normalize();
}

// ---- Rendering and controls ------------------------------------------------
let time = 0, playing = false, exporting = false, last = performance.now();
let walking = false, walkTime = 0;
let gliding = false, zoom = 1, glideBlend = null;
const walker = createWalker(city.footprints, groundY, streets);
const streetEntry = path.at(40);
const streetAhead = path.at(42);
const entryDirection = v3(streetAhead.x - streetEntry.x, 0.14, streetAhead.y - streetEntry.y).normalize();
const glide = createGlide(P0.toArray(), QC.toArray(), Q.toArray(),
  [streetEntry.x, streets.heightAt(streetEntry.x, streetEntry.y) + EYE, streetEntry.y]);
function glidePose() {
  const p = glide.pose(), pos = v3(...p.position);
  const blend = ease(glide.state.progress / 0.72);
  const farDir = T0.clone().sub(P0).normalize();
  const dir = farDir.lerp(entryDirection, blend).normalize();
  const rotation = new THREE.Euler(glide.state.pitch, glide.state.yaw, 0, 'YXZ');
  dir.applyEuler(rotation);
  let fov = p.fov;
  if (glideBlend) {
    const u = ease5(glideBlend.elapsed / 1.2);
    pos.lerp(glideBlend.pos, 1 - u);
    dir.lerp(glideBlend.dir, 1 - u).normalize();
    fov = THREE.MathUtils.lerp(glideBlend.fov, fov, u);
  }
  return { pos, target: pos.clone().add(dir), fov };
}
// override: { position, target, fov, shadowSize?, shadowAhead? } replaces the
// timeline camera; scripts such as the reel capture use it for their own paths.
// t still drives the water and light animation.
function renderAt(t, override) {
  time = Math.max(0, Math.min(override ? Infinity : DURATION, t));
  const walkPose = walking ? walker.pose() : null;
  const pose = override ? { pos: v3(...override.position), target: v3(...override.target), fov: override.fov }
    : walkPose ? { pos: v3(...walkPose.position), target: v3(...walkPose.target), fov: 72 } : gliding ? glidePose() : poseAt(time);
  cam.position.copy(pose.pos);
  cam.fov = Math.max(6, Math.min(110, pose.fov / zoom)); cam.updateProjectionMatrix();
  cam.lookAt(pose.target);
  sky.mesh.position.copy(cam.position);
  sky.uniforms.seconds.value = shared.seconds.value = walking || gliding ? walkTime : time;
  // The shadow box covers the city in the opening and closes in around the runner.
  const ahead = pose.target.clone().sub(pose.pos).setY(0);
  if (ahead.lengthSq() < 1e-6) ahead.set(0, 0, -1);
  const local = pose.pos.clone().addScaledVector(ahead.normalize(), override?.shadowAhead ?? 30);
  const u = override?.shadowSize ? 1 : walking ? 1 : gliding ? ease(glide.state.progress) : ease(span(time, T.zoom, T.drop));
  renderShadow(CITY_CENTER.clone().lerp(local, u), override?.shadowSize ?? THREE.MathUtils.lerp(640, 110, u));
  waterLight.render(renderer, scene, cam);
  $('time').value = time;
  $('clock').textContent = walking ? walker.state.distance.toFixed(1) + ' m walked' : gliding ? Math.round(glide.state.progress * 100) + '% approach' : time.toFixed(1) + ' / ' + DURATION + ' s';
  const ui = $('controls').dataset;
  ui.time = time.toFixed(4);
  ui.fov = cam.fov.toFixed(2);
  ui.camera = pose.pos.toArray().map(n => n.toFixed(2)).join(',');
  ui.mode = walking ? 'walk' : gliding ? 'glide' : 'sequence';
  ui.approach = glide.state.progress.toFixed(4);
}

const keys = new Set(), touchKeys = new Set();
let drag;
function clearInput() { keys.clear(); touchKeys.clear(); drag = null; }
function resetWalk(fromTimeline = false) {
  const s = fromTimeline && time >= T.drop && time <= T.run ? runDistance(time - T.drop) : 40;
  // The scripted corner may graze a footprint; find a clear point before entering.
  for (let offset = 0; offset <= 40; offset += 0.5) {
    const p = path.at(Math.max(0, s - offset)), q = path.at(Math.max(0, s - offset) + 2);
    if (walker.place(p.x, p.y, Math.atan2(p.x - q.x, p.y - q.y))) break;
  }
  walkTime = time;
  clearInput();
}
function setWalking(value) {
  setPlaying(false);
  const fromGlide = gliding;
  if (value) {
    resetWalk(!fromGlide);
    if (fromGlide && glide.state.progress > 0.96) {
      const pose = glidePose(), dir = pose.target.clone().sub(pose.pos);
      walker.place(pose.pos.x, pose.pos.z, Math.atan2(-dir.x, -dir.z), Math.asin(dir.y / dir.length()));
    }
  }
  gliding = false;
  glideBlend = null;
  walking = value;
  clearInput();
  if (!value && document.pointerLockElement === canvas) document.exitPointerLock();
  $('walk').textContent = value ? 'Sequence' : 'Walk';
  $('walk').setAttribute('aria-pressed', String(value));
  $('reset-walk').hidden = !value;
  $('touch').hidden = !value || !matchMedia('(pointer: coarse)').matches;
  $('time').disabled = $('play').disabled = $('export').disabled = value;
  $('walk-help').textContent = value ? 'WASD: move · Shift: run · Arrow keys: look · Drag or click for mouse look · Wheel: zoom · Esc: release mouse' :
    'Glide in to approach the streets, or select Walk to explore them. Overview returns to the distant view.';
  renderAt(time);
  if (value) canvas.focus({ preventScroll: true });
}
$('walk').onclick = () => setWalking(!walking);
$('overview').onclick = () => { setWalking(false); zoom = 1; $('zoom').value = 1; renderAt(0); };
function startGlide(target) {
  if (!gliding) {
    const previous = { pos: cam.position.clone(), dir: cam.getWorldDirection(v3(0, 0, 0)), fov: cam.fov * zoom, elapsed: 0 };
    const fromWalk = walking;
    setWalking(false);
    glide.state.progress = fromWalk ? 1 : Math.min(1, time / T.drop);
    glide.state.yaw = glide.state.pitch = 0;
    glideBlend = previous;
  }
  gliding = true; glide.state.target = target;
  setPlaying(false); clearInput();
  $('time').disabled = $('export').disabled = true;
  $('walk-help').textContent = 'Glide in or out · Wheel: approach distance · Drag or arrow keys: look · Zoom: lens magnification · Walk: enter the streets';
  renderAt(time); canvas.focus({ preventScroll: true });
}
$('glide-in').onclick = () => startGlide(1);
$('glide-out').onclick = () => startGlide(0);
$('zoom').oninput = e => { zoom = Number(e.target.value); renderAt(time); };
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (gliding) glide.state.target = Math.max(0, Math.min(1, glide.state.target - e.deltaY * 0.001));
  else { zoom = Math.max(0.65, Math.min(2.5, zoom * Math.exp(-e.deltaY * 0.001))); $('zoom').value = zoom; renderAt(time); }
}, { passive: false });
$('reset-walk').onclick = () => { resetWalk(); renderAt(time); canvas.focus({ preventScroll: true }); };
for (const [id, uniform] of [['ripples', 'rippleStrength'], ['haze', 'haze'], ['warmth', 'warmth']]) {
  $(id).oninput = e => { shared[uniform].value = Number(e.target.value); renderAt(time); };
}
$('rays').oninput = e => { waterLight.strength.value = Number(e.target.value); renderAt(time); };
const moveKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
canvas.addEventListener('keydown', e => {
  if ((!walking && !gliding) || !moveKeys.has(e.code)) return;
  e.preventDefault(); keys.add(e.code);
});
window.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', clearInput);
canvas.addEventListener('blur', clearInput);
canvas.addEventListener('pointerdown', e => {
  if (!walking && !gliding) return;
  canvas.focus({ preventScroll: true });
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  if ((!walking && !gliding) || document.pointerLockElement === canvas || drag?.id !== e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 1) drag.moved = true;
  if (walking) walker.look(dx * 0.003, dy * 0.003); else glide.aim(dx * 0.003, dy * 0.003);
  drag.x = e.clientX; drag.y = e.clientY;
});
canvas.addEventListener('pointerup', e => {
  if (walking && drag && !drag.moved && e.pointerType === 'mouse' && !document.pointerLockElement) {
    // Drag and keyboard look remain available if pointer lock is unsupported.
    try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch {}
  }
  drag = null;
});
canvas.addEventListener('pointercancel', () => { drag = null; });
document.addEventListener('mousemove', e => {
  if (walking && document.pointerLockElement === canvas) walker.look(e.movementX * 0.002, e.movementY * 0.002);
});
document.addEventListener('pointerlockchange', clearInput);
for (const button of $('touch').querySelectorAll('button')) {
  button.addEventListener('pointerdown', e => {
    e.preventDefault(); button.setPointerCapture(e.pointerId); touchKeys.add(button.dataset.move);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(name, () => touchKeys.delete(button.dataset.move));
}

$('time').max = DURATION;
$('status').textContent = `${WIDTH} × ${HEIGHT} · ${FPS} fps · ${city.towers} towers · route ${Math.round(runLength)} m`;
Object.assign($('controls').dataset, { towers: city.towers, route: runLength.toFixed(1), duration: DURATION, triangles: (city.geometry.attributes.position.count + streets.geometry.attributes.position.count) / 3, details: JSON.stringify({ ...city.counts, ...streets.counts }) });

let videoURL;
function save(blob, name) {
  if (blob.type === 'video/webm') {
    if (videoURL) URL.revokeObjectURL(videoURL);
    videoURL = URL.createObjectURL(blob);
    const link = $('download'); link.href = videoURL; link.download = name; link.hidden = false; link.click();
    return;
  }
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function setPlaying(value) { playing = value; last = performance.now(); $('play').textContent = playing ? 'Pause' : 'Play'; }
$('play').onclick = () => {
  if (gliding) { setWalking(false); renderAt(0); }
  if (time >= DURATION) renderAt(0); setPlaying(!playing);
};
$('time').oninput = e => { setPlaying(false); renderAt(Number(e.target.value)); };
$('still').onclick = () => { renderAt(time); canvas.toBlob(blob => save(blob, `skybox-city-${time.toFixed(1)}s.png`)); };

// Download the town as a glTF binary: the geometry this page has built for its
// seed, with each surface's base colour as a vertex colour. Windows, cracks,
// friezes, and light are drawn by the shader at render time and are not in the
// file. Normals are left out; glTF viewers then shade each triangle flat, which
// is how the page lights them. Units are metres, y up.
function insideIsland(x, z) {
  const qx = (x - ISLAND.x) / ISLAND.rx, qz = (z - ISLAND.z) / ISLAND.rz;
  return Math.pow(Math.pow(Math.abs(qx), 6) + Math.pow(Math.abs(qz), 6), 1 / 6) <= islandRim(Math.atan2(qz, qx));
}
function exportMesh(name, source, colorOf, keep) {
  const geo = source.index ? source.toNonIndexed() : source;
  const p = geo.attributes.position, pos = [], col = [];
  for (let i = 0; i < p.count; i += 3) {
    if (keep && ![0, 1, 2].some(j => keep(p.getX(i + j), p.getZ(i + j)))) continue;
    for (let j = 0; j < 3; j++) { pos.push(p.getX(i + j), p.getY(i + j), p.getZ(i + j)); col.push(...colorOf(i + j)); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name, vertexColors: true, roughness: 0.95, metalness: 0 }));
  mesh.name = name;
  return mesh;
}
$('model').onclick = async () => {
  const button = $('model'), label = button.textContent;
  button.disabled = true; button.textContent = 'Building model…';
  try {
    const { GLTFExporter } = await import('./vendor/threejs/exporters/GLTFExporter.js');
    const group = new THREE.Group();
    group.name = 'skybox-city';
    const fromAttr = geo => { const c = geo.attributes.aColor; return i => [c.getX(i), c.getY(i), c.getZ(i)]; };
    group.add(exportMesh('towers', city.geometry, fromAttr(city.geometry)));
    group.add(exportMesh('streets', streets.geometry, fromAttr(streets.geometry)));
    group.add(exportMesh('ground', groundGeo, () => [0.56, 0.45, 0.34], FLOAT ? insideIsland : null));
    if (undersideGeo) group.add(exportMesh('underside', undersideGeo, () => [0.5, 0.36, 0.27]));
    const glb = await new GLTFExporter().parseAsync(group, { binary: true });
    save(new Blob([glb], { type: 'model/gltf-binary' }), `skybox-city-seed${seed}${FLOAT ? '' : '-ground'}.glb`);
    $('status').textContent = `Model saved: ${(glb.byteLength / 1048576).toFixed(1)} MB`;
  } catch (err) {
    $('status').textContent = `Model export failed: ${err.message}`;
  } finally {
    button.disabled = false; button.textContent = label;
  }
};
let fpsStart = performance.now(), fpsFrames = 0;
function loop(now) {
  if (walking || gliding || playing) fpsFrames++;
  if (now - fpsStart >= 1000) {
    $('controls').dataset.fps = fpsFrames ? (fpsFrames * 1000 / (now - fpsStart)).toFixed(1) : 'paused';
    fpsStart = now; fpsFrames = 0;
  }
  const dt = Math.min(0.1, (now - last) / 1000);
  if (gliding) {
    if (glideBlend) {
      glideBlend.elapsed += dt;
      if (glideBlend.elapsed >= 1.2) glideBlend = null;
    }
    glide.update(dt);
    glide.aim(((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * dt * 1.5,
      ((keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)) * dt * 1.2);
    walkTime += dt; renderAt(time);
  }
  if (walking) {
    const down = code => keys.has(code) ? 1 : 0;
    const touch = code => touchKeys.has(code) ? 1 : 0;
    walker.look((down('ArrowRight') - down('ArrowLeft')) * dt * 1.5,
      (down('ArrowDown') - down('ArrowUp')) * dt * 1.2);
    walker.move(down('KeyW') - down('KeyS') + touch('forward') - touch('back'),
      down('KeyD') - down('KeyA') + touch('right') - touch('left'), dt, keys.has('ShiftLeft') || keys.has('ShiftRight'));
    walkTime += dt;
    renderAt(time);
  }
  if (playing && !exporting) { renderAt(time + Math.min(0.1, (now - last) / 1000)); if (time >= DURATION) setPlaying(false); }
  last = now; requestAnimationFrame(loop);
}
window.skyboxStudy = { ready: texturesReady, LIGHT_GLSL, renderAt, poseAt, city, path, streets, groundY, T, EYE, entrance, Q, shared, scene, THREE, settings: { duration: DURATION, fps: FPS, width: WIDTH, height: HEIGHT } };
renderAt(Number(params.get('t') ?? 0));
texturesReady.then(() => renderAt(time));
if (params.get('walk') === '1') setWalking(true);
requestAnimationFrame(loop);

$('export').onclick = async () => {
  if (exporting || walking || gliding) return;
  setPlaying(false); exporting = true;
  let encoder, encodeError;
  const before = time, ui = $('controls');
  for (const el of ui.querySelectorAll('button,input')) el.disabled = true;
  try {
    if (!window.FramecastWebM) throw Error('The video muxer did not load.');
    if (typeof VideoEncoder === 'undefined') throw Error('Video export requires a browser with WebCodecs.');
    const config = { codec: 'vp09.00.10.08', width: WIDTH, height: HEIGHT, framerate: FPS, bitrate: 8000000, latencyMode: 'quality' };
    if (!(await VideoEncoder.isConfigSupported(config)).supported) throw Error('VP9 encoding is unavailable in this browser.');
    const mux = new window.FramecastWebM.Muxer({ video: { codec: 'V_VP9', width: WIDTH, height: HEIGHT, frameDurationNs: 1e9 / FPS } });
    encoder = new VideoEncoder({
      output: chunk => { const bytes = new Uint8Array(chunk.byteLength); chunk.copyTo(bytes); mux.addVideoChunk(bytes, chunk.timestamp, chunk.type === 'key'); },
      error: e => { encodeError = e; },
    });
    encoder.configure(config);
    const total = DURATION * FPS;
    for (let i = 0; i < total; i++) {
      if (encodeError) throw encodeError;
      renderAt(i / FPS);
      const frame = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round((i + 1) * 1e6 / FPS) - Math.round(i * 1e6 / FPS) });
      try { encoder.encode(frame, { keyFrame: i % (FPS * 2) === 0 }); } finally { frame.close(); }
      if (encoder.encodeQueueSize > 6) await encoder.flush();
      if (i % 6 === 0) { $('status').textContent = `Rendering ${i + 1} / ${total}`; await new Promise(r => setTimeout(r, 0)); }
    }
    await encoder.flush(); if (encodeError) throw encodeError;
    save(mux.finalize(), 'skybox-city-run.webm');
    $('status').textContent = `Saved ${total} frames · ${DURATION} s`;
    ui.dataset.export = 'complete';
  } catch (error) {
    $('status').textContent = error.message; ui.dataset.export = 'failed'; console.error(error);
  } finally {
    encoder?.close(); exporting = false;
    for (const el of ui.querySelectorAll('button,input')) el.disabled = false;
    renderAt(before);
  }
};

// Notify on canonical drift of the shared muxer; keep the recorded copy in use.
fetch('/framecast/webm-muxer.js').then(r => { if (!r.ok) throw Error(); return r.arrayBuffer(); })
  .then(b => crypto.subtle.digest('SHA-256', b))
  .then(h => { const hex = Array.from(new Uint8Array(h), n => n.toString(16).padStart(2, '0')).join(''); if (!hex.startsWith(CANON_SHA)) $('status').textContent = 'The framecast source has changed; review the vendored copy.'; })
  .catch(() => {});
