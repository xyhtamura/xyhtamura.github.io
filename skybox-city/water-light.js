// Shadowed light scattering at half resolution, composited over scene depth.
// The density is art-directed; it is not a simulation of water optics.
import * as THREE from 'three';
import { GROUND_GLSL } from './city.js';

export function createWaterLight(width, height, shared) {
  const sceneTarget = new THREE.WebGLRenderTarget(width, height, {
    depthTexture: new THREE.DepthTexture(width, height), samples: 4,
  });
  const lightTarget = new THREE.WebGLRenderTarget(width / 2, height / 2, { depthBuffer: false });
  lightTarget.texture.minFilter = lightTarget.texture.magFilter = THREE.NearestFilter;
  const scene = new THREE.Scene(), camera = new THREE.Camera();
  const vertexShader = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const uniforms = {
    ...shared, sceneDepth: { value: sceneTarget.depthTexture },
    projectionInverse: { value: new THREE.Matrix4() }, cameraWorld: { value: new THREE.Matrix4() },
    strength: { value: 0.75 },
  };
  const scatter = new THREE.ShaderMaterial({
    uniforms, depthWrite: false, depthTest: false, vertexShader,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D sceneDepth, shadowMap;
      uniform mat4 projectionInverse, cameraWorld, shadowMatrix;
      uniform vec3 eye, keyDir;
      uniform float seconds, strength;
      ${GROUND_GLSL}
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + 1.0), f.x), f.y);
      }
      float visible(vec3 p){
        vec4 sc = shadowMatrix * vec4(p, 1.0); vec3 c = sc.xyz / sc.w;
        if (any(lessThan(c, vec3(0.0))) || any(greaterThan(c, vec3(1.0)))) return 0.0;
        float edge = min(min(c.x, 1.0 - c.x), min(c.y, 1.0 - c.y));
        return smoothstep(0.0, 0.08, edge) * step(c.z - 0.0002, texture2D(shadowMap, c.xy).r);
      }
      void main(){
        float depth = texture2D(sceneDepth, vUv).r;
        vec4 end = projectionInverse * vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
        end /= end.w;
        vec3 ray = (cameraWorld * vec4(end.xyz, 0.0)).xyz;
        float distance = min(length(ray), 650.0); ray = normalize(ray);
        const int STEPS = 32;
        float ds = distance / float(STEPS);
        // Static pixel jitter avoids coherent march bands without temporal sparkle.
        float offset = hash(floor(gl_FragCoord.xy));
        float sum = 0.0;
        for (int i = 0; i < STEPS; i++) {
          float t = (float(i) + offset) * ds;
          vec3 p = eye + ray * t;
          float envelope = smoothstep(-400.0, -340.0, p.z) * (1.0 - smoothstep(10.0, 65.0, p.z))
            * (1.0 - smoothstep(170.0, 220.0, abs(p.x)))
            * (1.0 - smoothstep(100.0, 170.0, p.y)) * smoothstep(-0.2, 1.0, p.y - groundAt(p.xz));
          if (envelope < 0.001) continue;
          vec2 projected = p.xz - keyDir.xz / keyDir.y * p.y;
          float openings = noise(projected * vec2(0.045, 0.028) + seconds * 0.009);
          float density = 0.04 + 0.96 * smoothstep(0.46, 0.74, openings);
          sum += visible(p) * density * envelope * exp(-t * 0.0025) * ds;
        }
        float phase = 0.65 + 0.35 * pow(max(dot(ray, keyDir), 0.0), 3.0);
        vec3 light = vec3(0.30, 0.67, 0.88) * (1.0 - exp(-sum * 0.014)) * phase * strength;
        gl_FragColor = vec4(light, 1.0);
      }`,
  });
  const composite = new THREE.ShaderMaterial({
    uniforms: {
      colorMap: { value: sceneTarget.texture }, lightMap: { value: lightTarget.texture },
      sceneDepth: { value: sceneTarget.depthTexture }, texel: { value: new THREE.Vector2(2 / width, 2 / height) },
      nearFar: { value: new THREE.Vector2() },
    }, depthWrite: false, depthTest: false, vertexShader,
    fragmentShader: `
      varying vec2 vUv; uniform sampler2D colorMap, lightMap, sceneDepth;
      uniform vec2 texel, nearFar;
      float linearDepth(vec2 uv){
        float z = texture2D(sceneDepth, uv).r * 2.0 - 1.0;
        return 2.0 * nearFar.x * nearFar.y / (nearFar.y + nearFar.x - z * (nearFar.y - nearFar.x));
      }
      void main(){
        float d = linearDepth(vUv);
        vec3 shafts = vec3(0.0); float total = 0.0;
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
          vec2 uv = vUv + vec2(float(i), float(j)) * texel;
          float w = exp(-abs(linearDepth(uv) - d) / (0.4 + d * 0.015))
            * (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0);
          shafts += texture2D(lightMap, uv).rgb * w; total += w;
        }
        vec3 c = texture2D(colorMap, vUv).rgb;
        gl_FragColor = vec4(c + shafts / max(total, 0.001) * (1.0 - c), 1.0);
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), scatter); quad.frustumCulled = false; scene.add(quad);
  function render(renderer, world, view) {
    if (uniforms.strength.value === 0) { renderer.render(world, view); return; }
    uniforms.projectionInverse.value.copy(view.projectionMatrixInverse);
    view.updateMatrixWorld(true); uniforms.cameraWorld.value.copy(view.matrixWorld);
    composite.uniforms.nearFar.value.set(view.near, view.far);
    renderer.setRenderTarget(sceneTarget); renderer.render(world, view);
    quad.material = scatter; renderer.setRenderTarget(lightTarget); renderer.render(scene, camera);
    quad.material = composite; renderer.setRenderTarget(null); renderer.render(scene, camera);
  }
  return { render, strength: uniforms.strength };
}
