import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  FordCameraId,
  FordLightingPreset,
  FordVenueMetrics,
  FordVisibilityOptions,
  getFordCameraPresetById,
} from './fordPlantSpecs';
import { createFordPlantTextures } from './fordPlantTextures';
import { createFordPlantMaterials } from './fordPlantMaterials';
import { buildFordPlantVenue, BuiltFordPlant } from './buildFordPlantVenue';

export interface FordPlantStudioHandle {
  updateOptions: (options: FordVisibilityOptions) => FordVenueMetrics;
  setCameraPreset: (cameraId: FordCameraId) => void;
  setWireframe: (enabled: boolean) => void;
  setShowScaleRef: (enabled: boolean) => void;
  getVenueRoot: () => THREE.Group | null;
  dispose: () => void;
}

function detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const ren = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      if (/SwiftShader|llvmpipe|Software|ANGLE.*SwiftShader/i.test(ren)) return true;
    }
    const vendor = String(gl.getParameter(gl.RENDERER) || '');
    if (/SwiftShader|llvmpipe|Software/i.test(vendor)) return true;
  } catch {
    // ignore
  }
  return false;
}

/**
 * Generates an authentic Detroit Rouge assembly hall + Dearborn daylight PMREM cubemap:
 * north-light clerestory bands + crisp 5000K high-bay LED specular strips + warm brick/amber ground bounce.
 */
function createFordEnvironmentTexture(
  renderer: THREE.WebGLRenderer,
): { envTex: THREE.Texture; dispose: () => void } {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x1b2432);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const addPanel = (
    w: number,
    h: number,
    colorHex: number,
    intensity: number,
    pos: [number, number, number],
    lookAtTarget: [number, number, number] = [0, 0, 0],
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    geos.push(geo);
    mats.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAtTarget);
    envScene.add(mesh);
  };

  // North-light sky zenith & concrete floor bounce
  addPanel(56, 56, 0x6289b8, 1.35, [0, 28, 0], [0, 0, 0]);
  addPanel(56, 56, 0x262d36, 0.85, [0, -18, 0], [0, 0, 0]);

  // High-Bay 5000K linear LED reflection bands for crisp clearcoat truck & steel speculars
  for (const lx of [-12.0, 0, 12.0]) {
    addPanel(3.8, 36.0, 0xe8f4ff, 3.4, [lx, 18.0, 0], [lx, 0, 0]);
  }
  // Quality Tunnel intense strip reflection cards
  for (const lx of [-8.0, 8.0]) {
    addPanel(6.5, 14.0, 0xffffff, 3.6, [lx, 12.0, -36.0], [lx, 0, -36.0]);
  }

  // Warm Rouge sunset/brick industrial bounce from South & West powerhouse glow
  addPanel(36, 14, 0xd8a878, 1.15, [-34, 6.0, 8.0], [0, 3.0, 0]);
  addPanel(36, 14, 0x8ea9c4, 1.1, [34, 6.0, -8.0], [0, 3.0, 0]);
  addPanel(40, 14, 0xb8cde0, 1.25, [0, 6.0, 36.0], [0, 3.0, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  for (const g of geos) g.dispose();
  for (const m of mats) m.dispose();
  pmrem.dispose();

  return {
    envTex: rt.texture,
    dispose: () => rt.dispose(),
  };
}

function createFordSkyDome(): {
  mesh: THREE.Mesh;
  setPalette: (zenith: number, mid: number, horizon: number, ground: number) => void;
  dispose: () => void;
} {
  const geo = new THREE.SphereGeometry(480, 32, 20);
  const mat = new THREE.ShaderMaterial({
    name: 'FordRouge_SkyDome_Atmosphere',
    uniforms: {
      uZenith: { value: new THREE.Color(0x3a6aa4) },
      uMid: { value: new THREE.Color(0x7ca6cf) },
      uHorizon: { value: new THREE.Color(0xcad9e7) },
      uGround: { value: new THREE.Color(0x2a2f38) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      varying vec3 vWorldDir;
      void main() {
        float h = vWorldDir.y;
        vec3 col;
        if (h < 0.0) {
          col = mix(uHorizon, uGround, smoothstep(0.0, -0.25, h));
        } else {
          vec3 low = mix(uHorizon, uMid, smoothstep(0.0, 0.24, h));
          col = mix(low, uZenith, smoothstep(0.18, 0.78, h));
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Atmosphere_DetroitRougeSkyDome';
  mesh.frustumCulled = false;

  return {
    mesh,
    setPalette: (zenith: number, mid: number, horizon: number, ground: number) => {
      mat.uniforms.uZenith.value.setHex(zenith);
      mat.uniforms.uMid.value.setHex(mid);
      mat.uniforms.uHorizon.value.setHex(horizon);
      mat.uniforms.uGround.value.setHex(ground);
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

function buildScaleFigures(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ScaleRef_175cm_FordFigures';
  const mat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.45,
    metalness: 0.12,
    emissive: 0x075985,
    emissiveIntensity: 0.35,
  });

  const makePerson = (x: number, y: number, z: number, label: string) => {
    const p = new THREE.Group();
    p.name = label;
    p.position.set(x, y, z);
    for (const lx of [-0.1, 0.1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.85, 8), mat);
      leg.position.set(lx, 0.425, 0);
      p.add(leg);
    }
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.63, 10), mat);
    torso.position.set(0, 1.165, 0);
    p.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), mat);
    head.position.set(0, 1.635, 0);
    p.add(head);
    return p;
  };

  group.add(makePerson(9.5, 0.0, 62.5, 'ScaleFigure_MillerPortal'));
  group.add(makePerson(-4.4, 0.0, 12.5, 'ScaleFigure_AssemblyLine1'));
  group.add(makePerson(11.8, 0.0, -4.0, 'ScaleFigure_AssemblyLine2'));
  group.add(makePerson(27.5, 5.54, -2.0, 'ScaleFigure_CatwalkMezzanine'));
  group.add(makePerson(-57.5, 0.09, 16.0, 'ScaleFigure_WestRailSiding'));
  group.visible = false;
  return group;
}

export function createFordPlantStudioScene(
  container: HTMLDivElement,
  initialOptions: FordVisibilityOptions,
  initialCamera: FordCameraId,
  onContextLost: () => void,
): FordPlantStudioHandle {
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 240);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  const isSoftwareGl = detectSoftwareWebGL(renderer);

  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.dataset.testid = 'ford-webgl-canvas';
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const handleContextLost = (ev: Event) => {
    ev.preventDefault();
    onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fb8ce);
  scene.fog = new THREE.FogExp2(0xc2d3e2, 0.0018);

  const skyDome = createFordSkyDome();
  scene.add(skyDome.mesh);

  const customEnv = createFordEnvironmentTexture(renderer);
  scene.environment = customEnv.envTex;
  scene.environmentIntensity = 0.72;

  const startPreset = getFordCameraPresetById(initialCamera);
  const camera = new THREE.PerspectiveCamera(startPreset.fov, width / height, 0.25, 650);
  camera.position.set(...startPreset.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...startPreset.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 2.0;
  controls.maxDistance = 260.0;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.update();

  // --- Lighting Rig: Detroit Sun Key + North-Light Sky Fill + 2.5x Interior Hall / Tunnel ---
  const hemiLight = new THREE.HemisphereLight(0xdcebf7, 0x3b3833, 0.96);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
  keyLight.position.set(72, 92, 82);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 8;
  keyLight.shadow.camera.far = 260;
  keyLight.shadow.camera.left = -95;
  keyLight.shadow.camera.right = 95;
  keyLight.shadow.camera.top = 95;
  keyLight.shadow.camera.bottom = -95;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.03;
  scene.add(keyLight);

  // Calibrated interior zone PointLights across 110m x 110m hall (6 unshadowed PointLights)
  const assemblySouthLight = new THREE.PointLight(0xeef6ff, 95, 68, 1.35);
  assemblySouthLight.position.set(0.0, 10.2, 28.0);
  scene.add(assemblySouthLight);

  const assemblyMidLight = new THREE.PointLight(0xeef6ff, 95, 68, 1.35);
  assemblyMidLight.position.set(0.0, 10.2, -12.0);
  scene.add(assemblyMidLight);

  const qualityTunnelLight = new THREE.PointLight(0xffffff, 78, 36, 1.35);
  qualityTunnelLight.position.set(0.0, 4.2, -42.5);
  scene.add(qualityTunnelLight);

  const westLogisticsLight = new THREE.PointLight(0xe2eef8, 82, 65, 1.35);
  westLogisticsLight.position.set(-36.0, 10.2, 0.0);
  scene.add(westLogisticsLight);

  const eastCatwalkLight = new THREE.PointLight(0xfff1d6, 78, 65, 1.35);
  eastCatwalkLight.position.set(34.0, 10.2, 0.0);
  scene.add(eastCatwalkLight);

  const portalExteriorLight = new THREE.PointLight(0xffcf8a, 54, 54, 1.4);
  portalExteriorLight.position.set(0.0, 8.2, 61.5);
  scene.add(portalExteriorLight);

  const gpuAreaLights: THREE.RectAreaLight[] = [];
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const areaSpecs: Array<[number, number, number, number, number]> = [
      [-8.0, 10.8, 12.0, 6.0, 16.0],
      [8.0, 10.8, 12.0, 6.0, 16.0],
      [-8.0, 4.2, -42.5, 4.2, 11.0],
      [8.0, 4.2, -42.5, 4.2, 11.0],
    ];
    for (const [ax, ay, az, aw, ah] of areaSpecs) {
      const rl = new THREE.RectAreaLight(0xf1f7ff, 3.6, aw, ah);
      rl.position.set(ax, ay, az);
      rl.lookAt(ax, 0, az);
      scene.add(rl);
      gpuAreaLights.push(rl);
    }
  }

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = createFordPlantTextures(maxAniso);
  const mats = createFordPlantMaterials(tex, isSoftwareGl);

  const builtVenue: BuiltFordPlant = buildFordPlantVenue(mats, initialOptions);
  scene.add(builtVenue.root);

  const scaleFigures = buildScaleFigures();
  scene.add(scaleFigures);

  let currentOptions: FordVisibilityOptions = { ...initialOptions };
  let activeCameraId: FordCameraId = initialCamera;

  const applyLightingPreset = (preset: FordLightingPreset, mult: number) => {
    const f = Math.max(0.45, Math.min(1.8, mult));

    if (preset === 'shift_daylight') {
      scene.background = new THREE.Color(0x9cb8d1);
      scene.fog = new THREE.FogExp2(0xc4d5e3, 0.0018);
      skyDome.setPalette(0x3a6aa4, 0x7ca6cf, 0xd0deeb, 0x353942);
      scene.environmentIntensity = 0.8;
      renderer.toneMappingExposure = 1.05;

      hemiLight.color.setHex(0xdcebf7);
      hemiLight.groundColor.setHex(0x3a3733);
      hemiLight.intensity = 0.96;

      keyLight.color.setHex(0xfff2de);
      keyLight.position.set(72, 92, 82);
      keyLight.intensity = 2.15;

      assemblySouthLight.intensity = 92 * f;
      assemblyMidLight.intensity = 92 * f;
      qualityTunnelLight.intensity = 76 * f;
      westLogisticsLight.intensity = 78 * f;
      eastCatwalkLight.intensity = 74 * f;
      portalExteriorLight.intensity = 34 * f;
      for (const rl of gpuAreaLights) rl.intensity = 3.6 * f;
    } else if (preset === 'night_shift') {
      scene.background = new THREE.Color(0x0b1019);
      scene.fog = new THREE.FogExp2(0x111826, 0.0024);
      skyDome.setPalette(0x060911, 0x0e1523, 0x1a2232, 0x0b0e14);
      scene.environmentIntensity = 0.48;
      renderer.toneMappingExposure = 1.04;

      hemiLight.color.setHex(0x64748b);
      hemiLight.groundColor.setHex(0x141820);
      hemiLight.intensity = 0.38;

      keyLight.color.setHex(0x94a3b8);
      keyLight.position.set(-64, 78, 60);
      keyLight.intensity = 0.78;

      assemblySouthLight.intensity = 108 * f;
      assemblyMidLight.intensity = 108 * f;
      qualityTunnelLight.intensity = 90 * f;
      westLogisticsLight.intensity = 84 * f;
      eastCatwalkLight.intensity = 80 * f;
      portalExteriorLight.intensity = 96 * f;
      for (const rl of gpuAreaLights) rl.intensity = 4.6 * f;
    } else if (preset === 'golden_rouge') {
      scene.background = new THREE.Color(0xc48e66);
      scene.fog = new THREE.FogExp2(0xd6a580, 0.0019);
      skyDome.setPalette(0x3a547a, 0x9c6e5e, 0xe8b482, 0x2d2826);
      scene.environmentIntensity = 0.84;
      renderer.toneMappingExposure = 1.06;

      hemiLight.color.setHex(0xfde6c8);
      hemiLight.groundColor.setHex(0x46362c);
      hemiLight.intensity = 0.9;

      keyLight.color.setHex(0xffc988);
      keyLight.position.set(-88, 38, 70);
      keyLight.intensity = 2.45;

      assemblySouthLight.intensity = 90 * f;
      assemblyMidLight.intensity = 90 * f;
      qualityTunnelLight.intensity = 76 * f;
      westLogisticsLight.intensity = 74 * f;
      eastCatwalkLight.intensity = 72 * f;
      portalExteriorLight.intensity = 58 * f;
      for (const rl of gpuAreaLights) rl.intensity = 3.5 * f;
    } else if (preset === 'work_inspection') {
      scene.background = new THREE.Color(0x212834);
      scene.fog = new THREE.FogExp2(0x262e3c, 0.0012);
      skyDome.setPalette(0x181f2a, 0x242e3e, 0x333e50, 0x1a1e26);
      scene.environmentIntensity = 0.94;
      renderer.toneMappingExposure = 1.12;

      hemiLight.color.setHex(0xf8fafc);
      hemiLight.groundColor.setHex(0x475569);
      hemiLight.intensity = 1.22;

      keyLight.color.setHex(0xffffff);
      keyLight.position.set(66, 94, 74);
      keyLight.intensity = 1.7;

      assemblySouthLight.intensity = 116 * f;
      assemblyMidLight.intensity = 116 * f;
      qualityTunnelLight.intensity = 96 * f;
      westLogisticsLight.intensity = 96 * f;
      eastCatwalkLight.intensity = 92 * f;
      portalExteriorLight.intensity = 46 * f;
      for (const rl of gpuAreaLights) rl.intensity = 4.4 * f;
    } else {
      // bake_clay
      scene.background = new THREE.Color(0x161a22);
      scene.fog = new THREE.FogExp2(0x1a1f28, 0.0014);
      skyDome.setPalette(0x11141c, 0x1a202b, 0x252c38, 0x13161e);
      scene.environmentIntensity = 0.44;
      renderer.toneMappingExposure = 1.04;

      hemiLight.color.setHex(0xe2e8f0);
      hemiLight.groundColor.setHex(0x334155);
      hemiLight.intensity = 0.88;

      keyLight.color.setHex(0xffffff);
      keyLight.position.set(68, 90, 74);
      keyLight.intensity = 1.4;

      assemblySouthLight.intensity = 100 * f;
      assemblyMidLight.intensity = 100 * f;
      qualityTunnelLight.intensity = 82 * f;
      westLogisticsLight.intensity = 82 * f;
      eastCatwalkLight.intensity = 82 * f;
      portalExteriorLight.intensity = 40 * f;
      for (const rl of gpuAreaLights) rl.intensity = 3.5 * f;
    }
  };

  let disposed = false;
  let renderPending = false;
  let rafId = 0;

  let camTransitioning = false;
  const targetCamPos = new THREE.Vector3(...startPreset.position);
  const targetLookAt = new THREE.Vector3(...startPreset.target);
  let targetFov = startPreset.fov;

  const pressedKeys = new Set<string>();
  const moveForward = new THREE.Vector3();
  const moveRight = new THREE.Vector3();
  const moveDelta = new THREE.Vector3();

  const softwareFencePixel = new Uint8Array(4);
  const afterDraw = () => {
    if (!isSoftwareGl) return;
    const gl = renderer.getContext();
    try {
      gl.finish();
    } catch {
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, softwareFencePixel);
    }
  };

  const syncCanvasMetadata = () => {
    const el = renderer.domElement;
    el.dataset.renderedSection = currentOptions.sectionMode;
    el.dataset.renderedCamera = activeCameraId;
    el.dataset.renderedPreset = currentOptions.lightingPreset;
    el.dataset.renderedCutaway =
      `${currentOptions.roofCutaway ? 'roof' : ''}${currentOptions.frontWallCutaway ? '+front' : ''}` || 'none';
  };

  let lastFrameTime = performance.now();

  const performFrame = (now: number) => {
    renderPending = false;
    if (disposed) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    let needsAnother = false;

    if (camTransitioning) {
      if (isSoftwareGl) {
        camera.position.copy(targetCamPos);
        controls.target.copy(targetLookAt);
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
        camTransitioning = false;
      } else {
        const alpha = 1 - Math.exp(-8 * dt);
        camera.position.lerp(targetCamPos, alpha);
        controls.target.lerp(targetLookAt, alpha);
        camera.fov += (targetFov - camera.fov) * alpha;
        camera.updateProjectionMatrix();
        if (
          camera.position.distanceTo(targetCamPos) < 0.04 &&
          controls.target.distanceTo(targetLookAt) < 0.04 &&
          Math.abs(camera.fov - targetFov) < 0.08
        ) {
          camera.position.copy(targetCamPos);
          controls.target.copy(targetLookAt);
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
          camTransitioning = false;
        } else {
          needsAnother = true;
        }
      }
    }

    if (pressedKeys.size > 0) {
      camTransitioning = false;
      const speed = (pressedKeys.has('shift') ? 22.0 : 9.5) * dt;
      camera.getWorldDirection(moveForward);
      moveForward.y = 0;
      if (moveForward.lengthSq() > 0.0001) moveForward.normalize();
      moveRight.crossVectors(moveForward, camera.up).normalize();
      moveDelta.set(0, 0, 0);

      if (pressedKeys.has('w')) moveDelta.addScaledVector(moveForward, speed);
      if (pressedKeys.has('s')) moveDelta.addScaledVector(moveForward, -speed);
      if (pressedKeys.has('d')) moveDelta.addScaledVector(moveRight, speed);
      if (pressedKeys.has('a')) moveDelta.addScaledVector(moveRight, -speed);
      if (pressedKeys.has('e')) moveDelta.y += speed * 0.7;
      if (pressedKeys.has('q')) moveDelta.y -= speed * 0.7;

      camera.position.add(moveDelta);
      controls.target.add(moveDelta);
      needsAnother = true;
    }

    if (controls.enableDamping) {
      if (controls.update()) needsAnother = true;
    } else {
      controls.update();
    }

    renderer.render(scene, camera);
    afterDraw();
    syncCanvasMetadata();

    if (needsAnother) requestRender();
  };

  const requestRender = () => {
    if (disposed || renderPending) return;
    renderPending = true;
    rafId = window.requestAnimationFrame(performFrame);
  };

  controls.addEventListener('start', () => {
    camTransitioning = false;
  });
  controls.addEventListener('change', () => {
    requestRender();
  });

  const WALK_KEYS = new Set(['w', 'a', 's', 'd', 'q', 'e', 'shift']);
  const onKeyDown = (e: KeyboardEvent) => {
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLSelectElement
    ) {
      return;
    }
    const k = e.key.toLowerCase();
    if (WALK_KEYS.has(k)) {
      pressedKeys.add(k);
      requestRender();
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    pressedKeys.delete(e.key.toLowerCase());
  };
  const onBlur = () => pressedKeys.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender();
  });
  resizeObserver.observe(container);

  builtVenue.applyVisibilityAndLook(initialOptions, mats);
  applyLightingPreset(initialOptions.lightingPreset, initialOptions.highBayIntensity);
  requestRender();

  return {
    updateOptions: (next) => {
      currentOptions = { ...next };
      builtVenue.applyVisibilityAndLook(next, mats);
      applyLightingPreset(next.lightingPreset, next.highBayIntensity);
      const metrics = builtVenue.computeMetrics(next);
      requestRender();
      return metrics;
    },
    setCameraPreset: (cameraId) => {
      const preset = getFordCameraPresetById(cameraId);
      activeCameraId = preset.id;
      targetCamPos.set(...preset.position);
      targetLookAt.set(...preset.target);
      targetFov = preset.fov;
      camTransitioning = true;
      requestRender();
    },
    setWireframe: (enabled) => {
      mats.setWireframe(enabled);
      requestRender();
    },
    setShowScaleRef: (enabled) => {
      scaleFigures.visible = enabled;
      requestRender();
    },
    getVenueRoot: () => builtVenue.root,
    dispose: () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      scene.remove(builtVenue.root);
      builtVenue.dispose();
      scaleFigures.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          (c as THREE.Mesh).geometry.dispose();
          const m = (c as THREE.Mesh).material;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m.dispose();
        }
      });
      mats.dispose();
      tex.dispose();
      skyDome.dispose();
      customEnv.dispose();
      renderer.dispose();
    },
  };
}
