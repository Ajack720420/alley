import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  BowlingCameraId,
  BowlingLightingPreset,
  BowlingVenueMetrics,
  BowlingVisibilityOptions,
  getBowlingCameraPresetById,
} from './bowlingAlleySpecs';
import { createBowlingAlleyTextures } from './bowlingAlleyTextures';
import { createBowlingAlleyMaterials } from './bowlingAlleyMaterials';
import { buildBowlingVenue, BuiltBowlingAlley } from './buildBowlingVenue';

export interface BowlingStudioHandle {
  updateOptions: (options: BowlingVisibilityOptions) => BowlingVenueMetrics;
  setCameraPreset: (cameraId: BowlingCameraId) => void;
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
 * Generates an authentic Detroit bowling alley + Woodward twilight PMREM cubemap:
 * warm lane ceiling linear reflection strips, crisp teal & neon-red Googie highlights,
 * and rich maple/walnut floor bounce for clearcoat lanes, bowling balls, chrome & parked cars.
 */
function createBowlingEnvironmentTexture(
  renderer: THREE.WebGLRenderer,
): { envTex: THREE.Texture; dispose: () => void } {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x111522);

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

  // Dusk Detroit sky zenith & warm oiled maple/carpet bounce below
  addPanel(48, 48, 0x2f486e, 0.85, [0, 24, 0], [0, 0, 0]);
  addPanel(48, 48, 0x322216, 0.78, [0, -16, 0], [0, 0, 0]);

  // Overhead warm-golden lane linear reflection bands (lush satin maple & brass sheen without clipped white streaks)
  for (const lx of [-10.0, -3.5, 3.0, 9.5]) {
    addPanel(3.2, 26.0, 0xffd59c, 0.72, [lx, 15.0, -2.0], [lx, 0, -2.0]);
  }
  // Pin deck spotlight card along North wall
  addPanel(26.0, 3.8, 0xffe2b8, 0.86, [-1.5, 8.2, -24.0], [-1.5, 1.0, 0]);

  // Googie Neon cyan & warm amber/coral side reflection cards for balls, chrome, brass & porcelain
  addPanel(26, 8, 0xff7a42, 0.94, [-26, 5.5, 6.0], [0, 2.0, 0]);
  addPanel(26, 8, 0x34d1ec, 0.84, [26, 5.5, 6.0], [0, 2.0, 0]);
  addPanel(32, 10, 0xffb35c, 0.86, [0, 7.0, 28.0], [0, 2.0, 0]);

  const rt = pmrem.fromScene(envScene, 0.06);
  for (const g of geos) g.dispose();
  for (const m of mats) m.dispose();
  pmrem.dispose();

  return {
    envTex: rt.texture,
    dispose: () => rt.dispose(),
  };
}

function createDetroitSkyDome(): {
  mesh: THREE.Mesh;
  setPalette: (zenith: number, mid: number, horizon: number, ground: number) => void;
  dispose: () => void;
} {
  const geo = new THREE.SphereGeometry(320, 32, 20);
  const mat = new THREE.ShaderMaterial({
    name: 'WoodwardLanes_SkyDome_Atmosphere',
    uniforms: {
      uZenith: { value: new THREE.Color(0x0c1324) },
      uMid: { value: new THREE.Color(0x1f2d4a) },
      uHorizon: { value: new THREE.Color(0x52394a) },
      uGround: { value: new THREE.Color(0x151822) },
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
  mesh.name = 'Atmosphere_DetroitWoodwardSkyDome';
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
  group.name = 'ScaleRef_175cm_BowlerFigures';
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

  group.add(makePerson(1.2, 0.07, 23.2, 'ScaleFigure_WoodwardEntry'));
  group.add(makePerson(-3.6, 0.0, 4.4, 'ScaleFigure_LaneApproach'));
  group.add(makePerson(7.8, 0.36, 14.8, 'ScaleFigure_FrontDesk'));
  group.add(makePerson(-14.6, 0.36, 11.4, 'ScaleFigure_BarLounge'));
  group.add(makePerson(14.8, 0.36, 4.6, 'ScaleFigure_PoolArcade'));
  group.visible = false;
  return group;
}

export function createBowlingStudioScene(
  container: HTMLDivElement,
  initialOptions: BowlingVisibilityOptions,
  initialCamera: BowlingCameraId,
  onContextLost: () => void,
): BowlingStudioHandle {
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
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.dataset.testid = 'bowling-webgl-canvas';
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const handleContextLost = (ev: Event) => {
    ev.preventDefault();
    onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x161d2e);
  scene.fog = new THREE.FogExp2(0x1b2234, 0.0042);

  const skyDome = createDetroitSkyDome();
  scene.add(skyDome.mesh);

  const customEnv = createBowlingEnvironmentTexture(renderer);
  scene.environment = customEnv.envTex;
  scene.environmentIntensity = 0.64;

  const startPreset = getBowlingCameraPresetById(initialCamera);
  const camera = new THREE.PerspectiveCamera(startPreset.fov, width / height, 0.18, 420);
  camera.position.set(...startPreset.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...startPreset.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 1.6;
  controls.maxDistance = 115.0;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.update();

  // --- Lighting Rig: Detroit Dusk/Day Key + 6 Calibrated Zone PointLights ---
  const hemiLight = new THREE.HemisphereLight(0x9fb8de, 0x3b2c24, 0.76);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffd7b0, 1.35);
  keyLight.position.set(34, 42, 46);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 4;
  keyLight.shadow.camera.far = 160;
  keyLight.shadow.camera.left = -45;
  keyLight.shadow.camera.right = 45;
  keyLight.shadow.camera.top = 45;
  keyLight.shadow.camera.bottom = -45;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  // 6 unshadowed calibrated zone PointLights (rich warm pools with balanced specular falloff & zero mural blowout)
  const lanesMidLight = new THREE.PointLight(0xffd49a, 19, 44, 1.2);
  lanesMidLight.position.set(-1.6, 4.65, -3.8);
  scene.add(lanesMidLight);

  // Positioned directly under the masking lip over the pin decks so pins glow crisply without washing out the skyline mural!
  const pinDeckLight = new THREE.PointLight(0xfff0cc, 24, 28, 1.24);
  pinDeckLight.position.set(-1.6, 1.32, -16.15);
  scene.add(pinDeckLight);

  const bowlerPitLight = new THREE.PointLight(0xffcfa0, 26, 28, 1.38);
  bowlerPitLight.position.set(-1.6, 4.25, 9.2);
  scene.add(bowlerPitLight);

  const frontDeskArcadeLight = new THREE.PointLight(0xffe0b2, 42, 32, 1.32);
  frontDeskArcadeLight.position.set(14.0, 3.85, 9.4);
  scene.add(frontDeskArcadeLight);

  const barLoungeLight = new THREE.PointLight(0xffad5c, 34, 30, 1.35);
  barLoungeLight.position.set(-16.2, 3.35, 9.8);
  scene.add(barLoungeLight);

  const exteriorMarqueeLight = new THREE.PointLight(0xffb673, 56, 38, 1.35);
  exteriorMarqueeLight.position.set(-4.0, 7.5, 27.5);
  scene.add(exteriorMarqueeLight);

  const mensRestroomLight = new THREE.PointLight(0xfff1d8, 22, 18, 1.32);
  mensRestroomLight.position.set(14.3, 3.22, -11.6);
  scene.add(mensRestroomLight);

  const womensRestroomLight = new THREE.PointLight(0xfff1d8, 22, 18, 1.32);
  womensRestroomLight.position.set(17.94, 3.22, -11.6);
  scene.add(womensRestroomLight);

  // Optional GPU RectAreaLights for authentic soft reflections down the oiled maple lanes
  const gpuAreaLights: THREE.RectAreaLight[] = [];
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const areaSpecs: Array<[number, number, number, number, number]> = [
      [-7.4, 4.45, -6.0, 8.5, 11.0],
      [4.2, 4.45, -6.0, 8.5, 11.0],
      [-1.6, 2.45, -15.8, 22.0, 2.2],
    ];
    for (const [ax, ay, az, aw, ah] of areaSpecs) {
      const rl = new THREE.RectAreaLight(0xfff1d6, 3.2, aw, ah);
      rl.position.set(ax, ay, az);
      rl.lookAt(ax, 0, az);
      scene.add(rl);
      gpuAreaLights.push(rl);
    }
  }

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = createBowlingAlleyTextures(maxAniso);
  const mats = createBowlingAlleyMaterials(tex, isSoftwareGl);

  const builtVenue: BuiltBowlingAlley = buildBowlingVenue(mats, initialOptions);
  scene.add(builtVenue.root);

  const scaleFigures = buildScaleFigures();
  scene.add(scaleFigures);

  let currentOptions: BowlingVisibilityOptions = { ...initialOptions };
  let activeCameraId: BowlingCameraId = initialCamera;

  const applyLightingPreset = (preset: BowlingLightingPreset, mult: number) => {
    const f = Math.max(0.45, Math.min(1.8, mult));

    if (preset === 'league_night') {
      // Classic Detroit League Night twilight — rich warm tavern pools, crisp maple highlights & deeper shadows
      scene.background = new THREE.Color(0x141c2e);
      scene.fog = new THREE.FogExp2(0x182135, 0.0038);
      skyDome.setPalette(0x0b1224, 0x1e2e50, 0x5c3e4d, 0x141720);
      scene.environmentIntensity = 0.64;
      renderer.toneMappingExposure = 1.04;

      hemiLight.color.setHex(0x88a4cc);
      hemiLight.groundColor.setHex(0x281c16);
      hemiLight.intensity = 0.48;

      keyLight.color.setHex(0xffcb96);
      keyLight.position.set(32, 42, 46);
      keyLight.intensity = 0.88;

      lanesMidLight.color.setHex(0xffd49a);
      lanesMidLight.intensity = 19 * f;
      pinDeckLight.color.setHex(0xfff0cc);
      pinDeckLight.intensity = 24 * f;
      bowlerPitLight.color.setHex(0xffcfa0);
      bowlerPitLight.intensity = 26 * f;
      frontDeskArcadeLight.color.setHex(0xffe0b2);
      frontDeskArcadeLight.intensity = 42 * f;
      barLoungeLight.color.setHex(0xffad5c);
      barLoungeLight.intensity = 34 * f;
      exteriorMarqueeLight.color.setHex(0xffae66);
      exteriorMarqueeLight.intensity = 64 * f;
      mensRestroomLight.color.setHex(0xfff0d4);
      mensRestroomLight.intensity = 24 * f;
      womensRestroomLight.color.setHex(0xfff0d4);
      womensRestroomLight.intensity = 24 * f;
      for (const rl of gpuAreaLights) {
        rl.color.setHex(0xffecd0);
        rl.intensity = 2.8 * f;
      }
    } else if (preset === 'cosmic_bowl') {
      // Friday Night Cosmic Bowl — UV indigo blacklight, vivid cyan/magenta lane glow & glowing carpet
      scene.background = new THREE.Color(0x070814);
      scene.fog = new THREE.FogExp2(0x0b0d22, 0.0046);
      skyDome.setPalette(0x040510, 0x0c0e26, 0x26143e, 0x080912);
      scene.environmentIntensity = 0.26;
      renderer.toneMappingExposure = 1.06;

      hemiLight.color.setHex(0x6366f1);
      hemiLight.groundColor.setHex(0x160e2c);
      hemiLight.intensity = 0.42;

      keyLight.color.setHex(0x7c8cf8);
      keyLight.position.set(-28, 36, 44);
      keyLight.intensity = 0.46;

      lanesMidLight.color.setHex(0x4338ca);
      lanesMidLight.intensity = 30 * f;
      pinDeckLight.color.setHex(0xa855f7);
      pinDeckLight.intensity = 36 * f;
      bowlerPitLight.color.setHex(0x06b6d4);
      bowlerPitLight.intensity = 30 * f;
      frontDeskArcadeLight.color.setHex(0xd946ef);
      frontDeskArcadeLight.intensity = 30 * f;
      barLoungeLight.color.setHex(0xf97316);
      barLoungeLight.intensity = 34 * f;
      exteriorMarqueeLight.color.setHex(0x38bdf8);
      exteriorMarqueeLight.intensity = 52 * f;
      mensRestroomLight.color.setHex(0xffe6ba);
      mensRestroomLight.intensity = 18 * f;
      womensRestroomLight.color.setHex(0xffe6ba);
      womensRestroomLight.intensity = 18 * f;
      for (const rl of gpuAreaLights) {
        rl.color.setHex(0x6366f1);
        rl.intensity = 2.6 * f;
      }
    } else if (preset === 'detroit_daylight') {
      // Crisp Detroit afternoon sun on Woodward Ave brick, teal porcelain & open parking lot
      scene.background = new THREE.Color(0x9cb8d2);
      scene.fog = new THREE.FogExp2(0xc2d4e4, 0.0022);
      skyDome.setPalette(0x3a6aa4, 0x7ca6cf, 0xd4e2ee, 0x32363e);
      scene.environmentIntensity = 0.88;
      renderer.toneMappingExposure = 1.04;

      hemiLight.color.setHex(0xe2effa);
      hemiLight.groundColor.setHex(0x453b34);
      hemiLight.intensity = 1.05;

      keyLight.color.setHex(0xfff1dc);
      keyLight.position.set(44, 58, 52);
      keyLight.intensity = 2.25;

      lanesMidLight.color.setHex(0xfff3de);
      lanesMidLight.intensity = 50 * f;
      pinDeckLight.color.setHex(0xfff9ec);
      pinDeckLight.intensity = 46 * f;
      bowlerPitLight.color.setHex(0xffe8c6);
      bowlerPitLight.intensity = 42 * f;
      frontDeskArcadeLight.color.setHex(0xfff0d4);
      frontDeskArcadeLight.intensity = 44 * f;
      barLoungeLight.color.setHex(0xffc988);
      barLoungeLight.intensity = 38 * f;
      exteriorMarqueeLight.color.setHex(0xffd8a8);
      exteriorMarqueeLight.intensity = 24 * f;
      mensRestroomLight.color.setHex(0xfff6e5);
      mensRestroomLight.intensity = 28 * f;
      womensRestroomLight.color.setHex(0xfff6e5);
      womensRestroomLight.intensity = 28 * f;
      for (const rl of gpuAreaLights) {
        rl.color.setHex(0xfff4e0);
        rl.intensity = 3.0 * f;
      }
    } else if (preset === 'work_inspection') {
      // Bright neutral studio inspection across all 12 lanes, bar, arcade & roof equipment
      scene.background = new THREE.Color(0x212834);
      scene.fog = new THREE.FogExp2(0x262e3c, 0.0014);
      skyDome.setPalette(0x181f2a, 0x242e3e, 0x333e50, 0x1a1e26);
      scene.environmentIntensity = 0.94;
      renderer.toneMappingExposure = 1.12;

      hemiLight.color.setHex(0xf8fafc);
      hemiLight.groundColor.setHex(0x475569);
      hemiLight.intensity = 1.24;

      keyLight.color.setHex(0xffffff);
      keyLight.position.set(38, 60, 46);
      keyLight.intensity = 1.65;

      lanesMidLight.color.setHex(0xffffff);
      lanesMidLight.intensity = 62 * f;
      pinDeckLight.color.setHex(0xffffff);
      pinDeckLight.intensity = 58 * f;
      bowlerPitLight.color.setHex(0xffffff);
      bowlerPitLight.intensity = 54 * f;
      frontDeskArcadeLight.color.setHex(0xffffff);
      frontDeskArcadeLight.intensity = 56 * f;
      barLoungeLight.color.setHex(0xfff3e0);
      barLoungeLight.intensity = 52 * f;
      exteriorMarqueeLight.color.setHex(0xffffff);
      exteriorMarqueeLight.intensity = 36 * f;
      mensRestroomLight.color.setHex(0xffffff);
      mensRestroomLight.intensity = 36 * f;
      womensRestroomLight.color.setHex(0xffffff);
      womensRestroomLight.intensity = 36 * f;
      for (const rl of gpuAreaLights) {
        rl.color.setHex(0xffffff);
        rl.intensity = 3.8 * f;
      }
    } else {
      // bake_clay
      scene.background = new THREE.Color(0x161a22);
      scene.fog = new THREE.FogExp2(0x1a1f28, 0.0018);
      skyDome.setPalette(0x11141c, 0x1a202b, 0x252c38, 0x13161e);
      scene.environmentIntensity = 0.44;
      renderer.toneMappingExposure = 1.04;

      hemiLight.color.setHex(0xe2e8f0);
      hemiLight.groundColor.setHex(0x334155);
      hemiLight.intensity = 0.88;

      keyLight.color.setHex(0xffffff);
      keyLight.position.set(42, 54, 48);
      keyLight.intensity = 1.38;

      lanesMidLight.color.setHex(0xfff5e4);
      lanesMidLight.intensity = 54 * f;
      pinDeckLight.color.setHex(0xfff5e4);
      pinDeckLight.intensity = 50 * f;
      bowlerPitLight.color.setHex(0xfff5e4);
      bowlerPitLight.intensity = 46 * f;
      frontDeskArcadeLight.color.setHex(0xfff5e4);
      frontDeskArcadeLight.intensity = 48 * f;
      barLoungeLight.color.setHex(0xfff5e4);
      barLoungeLight.intensity = 44 * f;
      exteriorMarqueeLight.color.setHex(0xfff5e4);
      exteriorMarqueeLight.intensity = 34 * f;
      mensRestroomLight.color.setHex(0xfff5e4);
      mensRestroomLight.intensity = 32 * f;
      womensRestroomLight.color.setHex(0xfff5e4);
      womensRestroomLight.intensity = 32 * f;
      for (const rl of gpuAreaLights) {
        rl.color.setHex(0xffffff);
        rl.intensity = 3.2 * f;
      }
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
      `${currentOptions.roofCutaway ? 'roof' : ''}${currentOptions.frontWallCutaway ? '+front' : ''}` ||
      'none';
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
      const speed = (pressedKeys.has('shift') ? 14.0 : 6.2) * dt;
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
  applyLightingPreset(initialOptions.lightingPreset, initialOptions.neonIntensity);
  requestRender();

  return {
    updateOptions: (next) => {
      currentOptions = { ...next };
      builtVenue.applyVisibilityAndLook(next, mats);
      applyLightingPreset(next.lightingPreset, next.neonIntensity);
      const metrics = builtVenue.computeMetrics(next);
      requestRender();
      return metrics;
    },
    setCameraPreset: (cameraId) => {
      const preset = getBowlingCameraPresetById(cameraId);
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
