import * as THREE from 'three';
import { FordPlantTextureSet } from './fordPlantTextures';

export interface FordPlantMaterials {
  kilnBrick: THREE.MeshStandardMaterial;
  limestone: THREE.MeshStandardMaterial;
  epoxyFloor: THREE.MeshPhysicalMaterial;
  corrugatedMetal: THREE.MeshStandardMaterial;
  diamondPlate: THREE.MeshStandardMaterial;
  structuralSteel: THREE.MeshStandardMaterial;
  trussSteelLight: THREE.MeshStandardMaterial;
  conduitGalvanized: THREE.MeshStandardMaterial;
  firePipeRed: THREE.MeshStandardMaterial;
  hvacDuct: THREE.MeshStandardMaterial;
  chromeHardware: THREE.MeshStandardMaterial;
  robotYellow: THREE.MeshPhysicalMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  kahnWindowGlass: THREE.MeshStandardMaterial;
  controlRoomGlass: THREE.MeshPhysicalMaterial;
  livingRoof: THREE.MeshStandardMaterial;
  asphaltDrive: THREE.MeshStandardMaterial;
  concreteSidewalk: THREE.MeshStandardMaterial;
  safetyTape: THREE.MeshStandardMaterial;
  skilletDeckMat: THREE.MeshStandardMaterial;
  rollDoorMetal: THREE.MeshStandardMaterial;

  // Automotive & Robot clearcoat paints / trims
  truckPaintBlue: THREE.MeshPhysicalMaterial;
  truckPaintRed: THREE.MeshPhysicalMaterial;
  truckPaintGray: THREE.MeshPhysicalMaterial;
  truckPaintWhite: THREE.MeshPhysicalMaterial;
  truckPrimerEcoat: THREE.MeshStandardMaterial;
  truckGlass: THREE.MeshPhysicalMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  alloyRim: THREE.MeshStandardMaterial;
  chassisFrameBlack: THREE.MeshStandardMaterial;
  headlampLed: THREE.MeshStandardMaterial;
  taillightRed: THREE.MeshStandardMaterial;

  // Workers & Safety Apparel
  vestHiVis: THREE.MeshStandardMaterial;
  hardHatWhite: THREE.MeshStandardMaterial;
  hardHatYellow: THREE.MeshStandardMaterial;
  workerNavy: THREE.MeshStandardMaterial;
  workerDenim: THREE.MeshStandardMaterial;
  skinToneA: THREE.MeshStandardMaterial;
  skinToneB: THREE.MeshStandardMaterial;
  hairDark: THREE.MeshStandardMaterial;
  bootDark: THREE.MeshStandardMaterial;

  // Signage & Lighting Emissives
  fordPortalSignMat: THREE.MeshStandardMaterial;
  andonBoardMat: THREE.MeshStandardMaterial;
  safetyPosterMat: THREE.MeshStandardMaterial;
  oeeMonitorMat: THREE.MeshStandardMaterial;
  shippingBaySignMat: THREE.MeshStandardMaterial;
  highBayLedMat: THREE.MeshStandardMaterial;
  qualityTunnelLedMat: THREE.MeshStandardMaterial;
  beaconRedMat: THREE.MeshStandardMaterial;
  streetLampLedMat: THREE.MeshStandardMaterial;
  agvFloorSpotMat: THREE.MeshBasicMaterial;
  aoCircleMat: THREE.MeshBasicMaterial;
  clayBakeMat: THREE.MeshStandardMaterial;

  setWireframe: (enabled: boolean) => void;
  setHighBayIntensity: (mult: number) => void;
  dispose: () => void;
}

interface FordShaderDetailOptions {
  key: string;
  noiseScale: number;
  macroVar: number;
  roughVar: number;
  groundAo: number;
  exteriorPatina?: number;
  sootHeight?: number;
  oilPuddles?: number;
}

/**
 * Injects world-space anti-tiling macro patina, oil/tire sheen variation on epoxy & asphalt,
 * brick soot/drip streaks around powerhouse stacks, and floor-contact AO.
 */
function applyFordIndustrialShaderDetail<T extends THREE.MeshStandardMaterial>(
  mat: T,
  opts: FordShaderDetailOptions,
): T {
  const extPatina = opts.exteriorPatina ?? 0.0;
  const sootHeight = opts.sootHeight ?? 0.0;
  const oilPuddles = opts.oilPuddles ?? 0.0;

  mat.customProgramCacheKey = () => `ford_rouge_v1_${opts.key}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFordNoiseScale = { value: opts.noiseScale };
    shader.uniforms.uFordMacroVar = { value: opts.macroVar };
    shader.uniforms.uFordRoughVar = { value: opts.roughVar };
    shader.uniforms.uFordGroundAo = { value: opts.groundAo };
    shader.uniforms.uFordExtPatina = { value: extPatina };
    shader.uniforms.uFordSootHeight = { value: sootHeight };
    shader.uniforms.uFordOilPuddles = { value: oilPuddles };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vFordWorldPos;
        varying vec3 vFordWorldNormal;
        `,
      )
      .replace(
        '#include <worldpos_vertex>',
        /* glsl */ `
        #include <worldpos_vertex>
        vec4 fordWp = vec4( transformed, 1.0 );
        vec3 fordWn = objectNormal;
        #ifdef USE_INSTANCING
          fordWp = instanceMatrix * fordWp;
          fordWn = mat3( instanceMatrix ) * fordWn;
        #endif
        fordWp = modelMatrix * fordWp;
        vFordWorldPos = fordWp.xyz;
        vFordWorldNormal = normalize( mat3( modelMatrix ) * fordWn );
        `,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uFordNoiseScale;
        uniform float uFordMacroVar;
        uniform float uFordRoughVar;
        uniform float uFordGroundAo;
        uniform float uFordExtPatina;
        uniform float uFordSootHeight;
        uniform float uFordOilPuddles;
        varying vec3 vFordWorldPos;
        varying vec3 vFordWorldNormal;

        float fordHash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }
        float fordNoise3(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(
              mix(fordHash31(i + vec3(0.0, 0.0, 0.0)), fordHash31(i + vec3(1.0, 0.0, 0.0)), f.x),
              mix(fordHash31(i + vec3(0.0, 1.0, 0.0)), fordHash31(i + vec3(1.0, 1.0, 0.0)), f.x),
              f.y
            ),
            mix(
              mix(fordHash31(i + vec3(0.0, 0.0, 1.0)), fordHash31(i + vec3(1.0, 0.0, 1.0)), f.x),
              mix(fordHash31(i + vec3(0.0, 1.0, 1.0)), fordHash31(i + vec3(1.0, 1.0, 1.0)), f.x),
              f.y
            ),
            f.z
          );
        }
        float fordFbm(vec3 p) {
          return 0.62 * fordNoise3(p) + 0.38 * fordNoise3(p * 2.13 + vec3(11.3, 27.1, 5.7));
        }
        `,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        float fordMacro = fordFbm(vFordWorldPos * uFordNoiseScale);
        float fordFine = fordNoise3(vFordWorldPos * (uFordNoiseScale * 3.8) + vec3(2.4, 5.1, 1.3));
        float fordTone = 1.0 + (fordMacro - 0.5) * uFordMacroVar + (fordFine - 0.5) * (uFordMacroVar * 0.42);

        float fordSoffit = mix(1.0, 0.80, smoothstep(-0.12, -0.82, vFordWorldNormal.y));
        float fordUpLift = 1.0 + 0.04 * smoothstep(0.35, 0.92, vFordWorldNormal.y);
        float fordAo = 1.0 - uFordGroundAo * (1.0 - smoothstep(-0.04, 0.95, vFordWorldPos.y));

        if (uFordExtPatina > 0.001) {
          float streak = fordNoise3(vec3(vFordWorldPos.x * 1.15, vFordWorldPos.y * 0.16, vFordWorldPos.z * 1.15));
          float topWeather = smoothstep(9.5, 11.4, vFordWorldPos.y) * smoothstep(13.8, 11.8, vFordWorldPos.y);
          float splashBand = 1.0 - smoothstep(0.0, 1.35, vFordWorldPos.y);
          float soot = uFordSootHeight > 0.1 ? smoothstep(15.0, uFordSootHeight, vFordWorldPos.y) * 0.45 : 0.0;
          float grime = (topWeather * 0.58 + splashBand * 0.62 + soot) * (0.45 + 0.55 * streak);
          fordAo *= (1.0 - uFordExtPatina * grime);
        }

        diffuseColor.rgb *= clamp(fordTone * fordSoffit * fordUpLift * fordAo, 0.55, 1.14);
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        float fordRoughMod = (fordFbm(vFordWorldPos * (uFordNoiseScale * 1.35) + vec3(6.2)) - 0.5) * uFordRoughVar;
        roughnessFactor = clamp(roughnessFactor + fordRoughMod, 0.08, 0.98);
        if (uFordOilPuddles > 0.001 && vFordWorldNormal.y > 0.65) {
          float trackBand = exp(-pow((abs(vFordWorldPos.x) - 5.2) * 0.55, 2.0)) * 0.45 +
                            fordFbm(vec3(vFordWorldPos.x * 0.12, 0.0, vFordWorldPos.z * 0.12));
          float sheen = smoothstep(0.54, 0.85, trackBand);
          roughnessFactor = mix(roughnessFactor, 0.24, sheen * uFordOilPuddles);
          diffuseColor.rgb *= mix(1.0, 0.86, sheen * uFordOilPuddles * 0.7);
        }
        `,
      );
  };
  return mat;
}

export function createFordPlantMaterials(
  tex: FordPlantTextureSet,
  isSoftwareGl: boolean,
): FordPlantMaterials {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  const kilnBrick = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_KilnBrick',
      color: 0xf4eee8,
      map: tex.brickAlbedo,
      normalMap: tex.brickNormal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: tex.brickRoughness,
      roughness: 0.9,
      metalness: 0.02,
      envMapIntensity: 0.48,
    }),
  );

  const limestone = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_LimestoneTrim',
      color: 0xe6dfd3,
      map: tex.limestoneAlbedo,
      normalMap: tex.limestoneNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.56,
    }),
  );

  const epoxyFloor = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_EpoxyAssemblyFloor',
      color: 0xe8edf2,
      map: tex.epoxyFloorAlbedo,
      normalMap: tex.epoxyFloorNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: tex.epoxyFloorRoughness,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: isSoftwareGl ? 0 : 0.36,
      clearcoatRoughness: 0.26,
      envMapIntensity: 0.88,
    }),
  );

  const corrugatedMetal = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_CorrugatedGalvalume',
      color: 0xccd4de,
      map: tex.corrugatedAlbedo,
      normalMap: tex.corrugatedNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: tex.corrugatedRoughness,
      roughness: 0.52,
      metalness: 0.58,
      envMapIntensity: 0.95,
    }),
  );

  const diamondPlate = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_DiamondPlateSteel',
      color: 0xbec7d1,
      map: tex.diamondPlateAlbedo,
      normalMap: tex.diamondPlateNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: tex.diamondPlateRoughness,
      roughness: 0.46,
      metalness: 0.76,
      envMapIntensity: 1.0,
    }),
  );

  // Classic Ford Dearborn slate-blue/charcoal structural I-beam paint
  const structuralSteel = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_KahnStructuralSteel',
      color: 0x2a394a,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.46,
      metalness: 0.68,
      envMapIntensity: 0.95,
    }),
  );

  const trussSteelLight = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_CeilingTrussSteel',
      color: 0x4b5b6e,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.5,
      metalness: 0.62,
      envMapIntensity: 0.88,
    }),
  );

  const conduitGalvanized = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_MEP_ConduitGalvanized',
      color: 0xa4aeb8,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.25, 0.25),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.38,
      metalness: 0.82,
      envMapIntensity: 1.05,
    }),
  );

  const firePipeRed = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_FireSuppressionMain',
      color: 0xb91c1c,
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.38,
      metalness: 0.36,
      envMapIntensity: 0.9,
    }),
  );

  const hvacDuct = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_SpiralHVACDuct',
      color: 0xb4bec8,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.26, 0.26),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.44,
      metalness: 0.72,
      envMapIntensity: 0.95,
    }),
  );

  const chromeHardware = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_ChromeHardware',
      color: 0xe6edf5,
      roughness: 0.16,
      metalness: 0.92,
      envMapIntensity: 1.4,
    }),
  );

  const robotYellow = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_FANUCRobotYellow',
      color: 0xf59e0b,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.26,
      metalness: 0.28,
      clearcoat: isSoftwareGl ? 0 : 0.72,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.15,
    }),
  );

  const safetyYellow = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_SafetyRailYellow',
      color: 0xeab308,
      roughness: 0.42,
      metalness: 0.22,
      envMapIntensity: 0.85,
    }),
  );

  const kahnWindowGlass = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_KahnCurtainGlass',
      color: 0xffffff,
      map: tex.kahnGlassMap,
      emissive: 0xdbeafe,
      emissiveMap: tex.kahnGlassMap,
      emissiveIntensity: 0.42,
      roughness: 0.18,
      metalness: 0.32,
      envMapIntensity: 1.25,
    }),
  );

  const controlRoomGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_ControlBoothGlass',
      color: 0x9ec5dc,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.26,
      clearcoat: isSoftwareGl ? 0 : 0.9,
      clearcoatRoughness: 0.08,
      depthWrite: false,
      envMapIntensity: 1.6,
    }),
  );

  const livingRoof = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_LivingSedumRoof',
      color: 0xdce8d5,
      map: tex.livingRoofAlbedo,
      normalMap: tex.livingRoofNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.45,
    }),
  );

  const asphaltDrive = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_MillerRdAsphalt',
      color: 0xd9dee5,
      map: tex.asphaltAlbedo,
      normalMap: tex.asphaltNormal,
      normalScale: new THREE.Vector2(0.52, 0.52),
      roughnessMap: tex.asphaltRoughness,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.72,
    }),
  );

  const concreteSidewalk = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_ConcreteApron',
      color: 0xc2c6cc,
      map: tex.limestoneAlbedo,
      normalMap: tex.limestoneNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.56,
    }),
  );

  const safetyTape = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_OSHATape',
      color: 0xffffff,
      map: tex.safetyTapeMap,
      roughness: 0.56,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const skilletDeckMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_SkilletWoodSteelDeck',
      color: 0x3b424c,
      map: tex.diamondPlateAlbedo,
      normalMap: tex.diamondPlateNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: tex.diamondPlateRoughness,
      roughness: 0.52,
      metalness: 0.48,
      envMapIntensity: 0.85,
    }),
  );

  const rollDoorMetal = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_ShippingRollDoor',
      color: 0x8c97a6,
      map: tex.corrugatedAlbedo,
      normalMap: tex.corrugatedNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.46,
      metalness: 0.56,
      envMapIntensity: 0.88,
    }),
  );

  // --- Automotive Truck Paints & Trim ---
  const makeTruckPaint = (name: string, hex: number) =>
    reg(
      new THREE.MeshPhysicalMaterial({
        name,
        color: hex,
        roughness: 0.22,
        metalness: 0.42,
        clearcoat: isSoftwareGl ? 0.15 : 0.92,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.45,
      }),
    );

  const truckPaintBlue = makeTruckPaint('FordRouge_Truck_AtlasBlue', 0x164e9a);
  const truckPaintRed = makeTruckPaint('FordRouge_Truck_RapidRed', 0x991b22);
  const truckPaintGray = makeTruckPaint('FordRouge_Truck_CarbonizedGray', 0x525b66);
  const truckPaintWhite = makeTruckPaint('FordRouge_Truck_OxfordWhite', 0xe8edf2);

  const truckPrimerEcoat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_EcoatPrimer',
      color: 0x6b7785,
      roughness: 0.62,
      metalness: 0.24,
      envMapIntensity: 0.72,
    }),
  );

  const truckGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_Truck_TemperedGlass',
      color: 0x132232,
      roughness: 0.08,
      metalness: 0.18,
      clearcoat: isSoftwareGl ? 0 : 0.95,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.65,
    }),
  );

  const tireRubber = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_TireRubber',
      color: 0x1a1d22,
      roughness: 0.88,
      metalness: 0.04,
      envMapIntensity: 0.42,
    }),
  );

  const alloyRim = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_AlloyWheel',
      color: 0xcbd5e1,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.35,
    }),
  );

  const chassisFrameBlack = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_LadderFrame',
      color: 0x1c2129,
      roughness: 0.56,
      metalness: 0.48,
      envMapIntensity: 0.72,
    }),
  );

  const headlampLed = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_TruckHeadlamp',
      color: 0xf8fafc,
      emissive: 0xe0f2fe,
      emissiveIntensity: 2.2,
      roughness: 0.14,
      metalness: 0.1,
    }),
  );

  const taillightRed = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_TruckTaillight',
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.6,
      roughness: 0.2,
      metalness: 0.08,
    }),
  );

  // --- Workers ---
  const vestHiVis = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_HiVisVest',
      color: 0xa3e635,
      emissive: 0x365314,
      emissiveIntensity: 0.18,
      roughness: 0.78,
      metalness: 0.0,
    }),
  );
  const hardHatWhite = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_HardHatWhite',
      color: 0xf1f5f9,
      roughness: 0.28,
      metalness: 0.06,
    }),
  );
  const hardHatYellow = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_HardHatYellow',
      color: 0xfacc15,
      roughness: 0.28,
      metalness: 0.06,
    }),
  );
  const workerNavy = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_FordNavy',
      color: 0x1e3352,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );
  const workerDenim = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_WorkPants',
      color: 0x2b394b,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );
  const skinToneA = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_SkinA',
      color: 0xc99678,
      roughness: 0.72,
      metalness: 0.0,
    }),
  );
  const skinToneB = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_SkinB',
      color: 0x7b4c34,
      roughness: 0.72,
      metalness: 0.0,
    }),
  );
  const hairDark = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_HairDark',
      color: 0x1e1a18,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );
  const bootDark = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_SafetyBoots',
      color: 0x201d1b,
      roughness: 0.65,
      metalness: 0.08,
    }),
  );

  // --- Signage & Emissives ---
  const makeSign = (name: string, map: THREE.CanvasTexture, emissive = 0.0) =>
    reg(
      new THREE.MeshStandardMaterial({
        name,
        color: 0xffffff,
        map,
        emissive: emissive > 0 ? 0xffffff : 0x000000,
        emissiveMap: emissive > 0 ? map : null,
        emissiveIntensity: emissive,
        roughness: 0.42,
        metalness: 0.08,
      }),
    );

  const fordPortalSignMat = makeSign('FordRouge_Emissive_PortalSign', tex.fordPortalSignMap, 0.95);
  const andonBoardMat = makeSign('FordRouge_Emissive_AndonBoard', tex.andonBoardMap, 1.35);
  const safetyPosterMat = makeSign('FordRouge_Sign_SafetyPoster', tex.safetyPosterMap, 0.0);
  const oeeMonitorMat = makeSign('FordRouge_Emissive_OEEMonitor', tex.oeeMonitorMap, 1.05);
  const shippingBaySignMat = makeSign('FordRouge_Sign_ShippingBay', tex.shippingBaySignMap, 0.0);

  const highBayLedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_HighBayLED',
      color: 0xf8fafc,
      emissive: 0xe0f2fe,
      emissiveIntensity: 2.35,
      roughness: 0.25,
      metalness: 0.05,
    }),
  );

  const qualityTunnelLedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_QualityTunnelLED',
      color: 0xffffff,
      emissive: 0xf1f5f9,
      emissiveIntensity: 2.7,
      roughness: 0.16,
      metalness: 0.04,
    }),
  );

  const beaconRedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_StackBeacon',
      color: 0xff3333,
      emissive: 0xef4444,
      emissiveIntensity: 2.6,
      roughness: 0.2,
      metalness: 0.0,
    }),
  );

  const streetLampLedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_MillerStreetLamp',
      color: 0xfff2d6,
      emissive: 0xffcf78,
      emissiveIntensity: 1.9,
      roughness: 0.25,
      metalness: 0.05,
    }),
  );

  const agvFloorSpotMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'FordRouge_AGV_BlueSafetySpot',
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const aoCircleMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'FordRouge_AO_FloorContact',
      map: tex.aoRadialTex,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const clayBakeMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Lightmap_ClayPreview',
      color: 0xdce1e8,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  // Apply industrial weathering & world-space anti-tiling shader detail
  applyFordIndustrialShaderDetail(kilnBrick, {
    key: 'kiln_brick',
    noiseScale: 0.11,
    macroVar: 0.22,
    roughVar: 0.16,
    groundAo: 0.26,
    exteriorPatina: 0.34,
    sootHeight: 42.0,
  });
  applyFordIndustrialShaderDetail(limestone, {
    key: 'limestone',
    noiseScale: 0.15,
    macroVar: 0.16,
    roughVar: 0.14,
    groundAo: 0.2,
    exteriorPatina: 0.22,
  });
  applyFordIndustrialShaderDetail(epoxyFloor, {
    key: 'epoxy_floor',
    noiseScale: 0.08,
    macroVar: 0.15,
    roughVar: 0.2,
    groundAo: 0.04,
    oilPuddles: 0.44,
  });
  applyFordIndustrialShaderDetail(corrugatedMetal, {
    key: 'corrugated_metal',
    noiseScale: 0.1,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.12,
    exteriorPatina: 0.18,
  });
  applyFordIndustrialShaderDetail(asphaltDrive, {
    key: 'asphalt_drive',
    noiseScale: 0.05,
    macroVar: 0.24,
    roughVar: 0.22,
    groundAo: 0.04,
    oilPuddles: 0.48,
  });
  applyFordIndustrialShaderDetail(structuralSteel, {
    key: 'structural_steel',
    noiseScale: 0.24,
    macroVar: 0.12,
    roughVar: 0.14,
    groundAo: 0.18,
  });

  return {
    kilnBrick,
    limestone,
    epoxyFloor,
    corrugatedMetal,
    diamondPlate,
    structuralSteel,
    trussSteelLight,
    conduitGalvanized,
    firePipeRed,
    hvacDuct,
    chromeHardware,
    robotYellow,
    safetyYellow,
    kahnWindowGlass,
    controlRoomGlass,
    livingRoof,
    asphaltDrive,
    concreteSidewalk,
    safetyTape,
    skilletDeckMat,
    rollDoorMetal,
    truckPaintBlue,
    truckPaintRed,
    truckPaintGray,
    truckPaintWhite,
    truckPrimerEcoat,
    truckGlass,
    tireRubber,
    alloyRim,
    chassisFrameBlack,
    headlampLed,
    taillightRed,
    vestHiVis,
    hardHatWhite,
    hardHatYellow,
    workerNavy,
    workerDenim,
    skinToneA,
    skinToneB,
    hairDark,
    bootDark,
    fordPortalSignMat,
    andonBoardMat,
    safetyPosterMat,
    oeeMonitorMat,
    shippingBaySignMat,
    highBayLedMat,
    qualityTunnelLedMat,
    beaconRedMat,
    streetLampLedMat,
    agvFloorSpotMat,
    aoCircleMat,
    clayBakeMat,
    setWireframe: (enabled: boolean) => {
      for (const m of all) {
        if ('wireframe' in m) {
          (m as THREE.MeshStandardMaterial).wireframe = enabled;
        }
      }
    },
    setHighBayIntensity: (mult: number) => {
      const m = Math.max(0.35, Math.min(2.0, mult));
      highBayLedMat.emissiveIntensity = 2.35 * m;
      qualityTunnelLedMat.emissiveIntensity = 2.7 * m;
      andonBoardMat.emissiveIntensity = 1.35 * Math.min(1.4, m);
      oeeMonitorMat.emissiveIntensity = 1.05 * Math.min(1.4, m);
      fordPortalSignMat.emissiveIntensity = 0.95 * Math.min(1.4, m);
      kahnWindowGlass.emissiveIntensity = 0.42 * Math.min(1.5, m);
    },
    dispose: () => {
      for (const m of all) m.dispose();
    },
  };
}
