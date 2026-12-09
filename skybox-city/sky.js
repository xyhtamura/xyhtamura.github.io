// Underwater backdrop: a rippled surface overhead, a dark band below its
// wavering edge, and sunlight seen through the water.
import * as THREE from 'three';

export function createSky(shaftStrength = { value: 0.75 }) {
  const uniforms = { sunDir: { value: new THREE.Vector3(0, 0.1, -1).normalize() }, seconds: { value: 0 }, shaftStrength };
  const material = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `
      varying vec3 vDir;
      void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 sunDir; uniform float seconds, shaftStrength;
      varying vec3 vDir;
      float hash(float n){ return fract(sin(n) * 43758.5453123); }
      float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
      }
      float waterNoise(vec2 p){
        return noise(p) * 0.57 + noise(p * 2.03 + 9.7) * 0.28 + noise(p * 4.11 - 4.3) * 0.15;
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        float azimuth = atan(d.x, -d.z);
        float edge = 0.128 + 0.007 * sin(azimuth * 13.0 + seconds * 0.18)
          + (noise(vec2(azimuth * 11.0, seconds * 0.035)) - 0.5) * 0.012;
        float surface = smoothstep(edge - 0.004, edge + 0.004, h);
        vec3 deep = mix(vec3(0.006, 0.014, 0.22), vec3(0.012, 0.035, 0.38), smoothstep(-0.08, edge, h));
        vec3 top = vec3(0.025, 0.48, 0.96), mid = vec3(0.012, 0.24, 0.83);
        vec3 col = mix(deep, mix(mid, top, smoothstep(edge, 0.3, h)), surface);

        float ang = acos(clamp(dot(d, sunDir), -1.0, 1.0));
        float nearSun = exp(-ang / 0.32);

        // Ripples on a plane at unit height above the eye.
        if (h > 0.0) {
          vec2 p = d.xz / max(h, 0.012) * 2.2;
          vec2 drift = vec2(seconds * 0.022, -seconds * 0.015);
          vec2 bend = vec2(waterNoise(p * 0.85 + drift), waterNoise(p * 0.92 + 17.3 - drift));
          // Stretched, warped noise contours have no continuous stripe carrier.
          vec2 q = p * vec2(4.2, 13.5) + (bend - 0.5) * 5.0;
          float folds = waterNoise(q + drift * 2.0);
          float aa = 1.0 - smoothstep(0.18, 0.65, max(fwidth(q.x), fwidth(q.y)));
          float width = max(0.013, fwidth(folds) * 0.9);
          float crest = 1.0 - smoothstep(width, width + 0.035, abs(folds - 0.52));
          float gaps = smoothstep(0.22, 0.72, noise(q * 0.43 + bend * 3.0));
          float broad = waterNoise(p * vec2(1.4, 3.2) + bend * 2.0 - drift);
          col *= mix(1.0, 0.7 + 0.48 * broad, surface);
          col += vec3(0.045, 0.16, 0.23) * crest * gaps * aa * surface * (0.55 + 2.1 * nearSun);
          col += vec3(0.02, 0.065, 0.10) * smoothstep(0.48, 0.72, broad) * surface;
        }

        // Starburst: a white core, a cyan halo, and thin rays of varying length.
        vec3 b1 = normalize(cross(sunDir, vec3(0.0, 1.0, 0.0)));
        vec3 b2 = cross(b1, sunDir);
        // Soft fan below the visible light, behind the skyline. The separate
        // depth pass carries shadowed shafts through the city itself.
        float down = -atan(dot(d, b2), dot(d, sunDir));
        float across = atan(dot(d, b1), dot(d, sunDir));
        float fan = 0.0;
        for (int k = 0; k < 7; k++) {
          float id = float(k), slope = (id - 3.0) * 0.22 + (hash(id + 41.0) - 0.5) * 0.1;
          float bend = sin(down * 11.0 + seconds * 0.08 + id) * down * 0.04;
          float width = 0.004 + max(down, 0.0) * (0.055 + 0.035 * hash(id + 6.0));
          fan += exp(-pow((across - down * slope - bend) / width, 2.0)) * (0.55 + hash(id + 8.0) * 0.45);
        }
        fan *= smoothstep(0.0, 0.035, down) * exp(-max(down, 0.0) / 0.18);
        col += vec3(0.10, 0.25, 0.4) * fan * shaftStrength * 0.2;
        float theta = atan(dot(d, b2), dot(d, b1));
        const float N = 34.0;
        float s = (theta / 6.2831853 + 0.5) * N, i0 = floor(s);
        float rays = 0.0;
        for (int k = -1; k <= 1; k++) {
          float i = i0 + float(k), id = mod(i, N);
          float strength = hash(id * 7.13 + 1.0);
          if (strength < 0.42) continue;
          float centre = (i + 0.5 + (hash(id + 17.0) - 0.5) * 0.7) / N * 6.2831853 - 3.14159265;
          float dth = theta - centre; dth = atan(sin(dth), cos(dth));
          float perp = abs(dth) * ang;
          float len = 0.025 + 0.14 * pow(hash(id + 5.0), 3.0);
          float width = 0.0004 + 0.0011 * hash(id + 9.0);
          rays += (strength - 0.35) * exp(-pow(perp / width, 2.0)) * exp(-ang / len);
        }
        float core = exp(-pow(ang / 0.0038, 2.0));
        float halo = exp(-ang / 0.012) * 0.85 + exp(-ang / 0.065) * 0.3;
        col += vec3(0.45, 0.78, 1.0) * halo + vec3(0.65, 0.88, 1.0) * rays * 0.85 + vec3(1.0) * core * 1.6;
        gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 32), material);
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}
