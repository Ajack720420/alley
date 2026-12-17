import * as THREE from 'three';
import { BowlingTextureSet } from './bowlingAlleyTextures';

export interface BowlingAlleyMaterials {
  // Architectural Masonry & Shell
  detroitBrick: THREE.MeshStandardMaterial;
  limestoneTrim: THREE.MeshStandardMaterial;
  porcelainTeal: THREE.MeshStandardMaterial;
  porcelainCream: THREE.MeshStandardMaterial;
  porcelainRed: THREE.MeshStandardMaterial;
  darkAnodizedMetal: THREE.MeshStandardMaterial;
  chromeMetal: THREE.MeshStandardMaterial;
  brassAccent: THREE.MeshStandardMaterial;
  roofGravel: THREE.MeshStandardMaterial;
  storefrontGlass: THREE.MeshPhysicalMaterial;
  asphaltLot: THREE.MeshStandardMaterial;
  concreteCurb: THREE.MeshStandardMaterial;
  parkingStripeYellow: THREE.MeshStandardMaterial;
  parkingStripeWhite: THREE.MeshStandardMaterial;
  handicapBlue: THREE.MeshStandardMaterial;
  evergreenShrub: THREE.MeshStandardMaterial;

  // Interior Surfaces
  mapleLane: THREE.MeshPhysicalMaterial;
  approachMaple: THREE.MeshPhysicalMaterial;
  gutterDark: THREE.MeshStandardMaterial;
  cappingWood: THREE.MeshStandardMaterial;
  bowlingCarpet: THREE.MeshStandardMaterial;
  walnutPanel: THREE.MeshStandardMaterial;
  interiorDrywall: THREE.MeshStandardMaterial;
  acousticCeiling: THREE.MeshStandardMaterial;
  ceilingTrussSteel: THREE.MeshStandardMaterial;
  hvacDuct: THREE.MeshStandardMaterial;
  formicaCounter: THREE.MeshStandardMaterial;

  // Furniture, Vinyl, Pins & Bowling Balls
  vinylTeal: THREE.MeshStandardMaterial;
  vinylOxblood: THREE.MeshStandardMaterial;
  vinylOrange: THREE.MeshStandardMaterial;
  arcadeCabinetTealMat: THREE.MeshStandardMaterial;
  arcadeCabinetRedMat: THREE.MeshStandardMaterial;
  ballReturnTealMat: THREE.MeshPhysicalMaterial;
  ballReturnRedMat: THREE.MeshPhysicalMaterial;
  tiffanyGlassMat: THREE.MeshStandardMaterial;
  poolFeltGreen: THREE.MeshStandardMaterial;
  pinMapleWhite: THREE.MeshPhysicalMaterial;
  pinStripeRed: THREE.MeshStandardMaterial;
  ballRedPearl: THREE.MeshPhysicalMaterial;
  ballBlueSwirl: THREE.MeshPhysicalMaterial;
  ballPurpleGold: THREE.MeshPhysicalMaterial;
  ballEmerald: THREE.MeshPhysicalMaterial;
  ballBlackPro: THREE.MeshPhysicalMaterial;
  ballOrangeNeon: THREE.MeshPhysicalMaterial;
  shoeRedBlue: THREE.MeshStandardMaterial;
  shoeTanClassic: THREE.MeshStandardMaterial;
  bottleAmber: THREE.MeshPhysicalMaterial;
  bottleGreen: THREE.MeshPhysicalMaterial;
  bottleCobalt: THREE.MeshPhysicalMaterial;
  bottleClear: THREE.MeshPhysicalMaterial;
  bottleLabelMat: THREE.MeshStandardMaterial;
  barMirrorMat: THREE.MeshPhysicalMaterial;
  barWoodLacquer: THREE.MeshPhysicalMaterial;
  creamPipingMat: THREE.MeshStandardMaterial;
  brassPendantInnerMat: THREE.MeshStandardMaterial;
  crimsonVelvetMat: THREE.MeshPhysicalMaterial;
  glassShowcaseMat: THREE.MeshPhysicalMaterial;
  beerLiquidMat: THREE.MeshPhysicalMaterial;
  beerFoamMat: THREE.MeshStandardMaterial;
  pizzaCardboardMat: THREE.MeshStandardMaterial;
  carBodyDetroitRed: THREE.MeshPhysicalMaterial;
  carBodyMidnightBlue: THREE.MeshPhysicalMaterial;
  carGlass: THREE.MeshPhysicalMaterial;
  tireRubber: THREE.MeshStandardMaterial;

  // Emissive Signage, Neon & Fixtures
  pylonSignMat: THREE.MeshStandardMaterial;
  marqueeLetterboxMat: THREE.MeshStandardMaterial;
  canopyFasciaMat: THREE.MeshStandardMaterial;
  pinMaskingMuralMat: THREE.MeshStandardMaterial;
  overheadScoreboardMat: THREE.MeshStandardMaterial;
  overheadScoreboardMatB: THREE.MeshStandardMaterial;
  overheadScoreboardMatC: THREE.MeshStandardMaterial;
  barMenuBoardMat: THREE.MeshStandardMaterial;
  neonBeerSignMat: THREE.MeshStandardMaterial;
  neonBeerSignMatB: THREE.MeshStandardMaterial;
  arcadeScreenMatA: THREE.MeshStandardMaterial;
  arcadeScreenMatB: THREE.MeshStandardMaterial;
  arcadeScreenMatC: THREE.MeshStandardMaterial;
  arcadeMarqueeMatA: THREE.MeshStandardMaterial;
  arcadeMarqueeMatB: THREE.MeshStandardMaterial;
  arcadeMarqueeMatC: THREE.MeshStandardMaterial;
  pinballBackglassMatA: THREE.MeshStandardMaterial;
  pinballBackglassMatB: THREE.MeshStandardMaterial;
  pinballPlayfieldMat: THREE.MeshStandardMaterial;
  leagueBannerMat: THREE.MeshStandardMaterial;
  shoeDeskSignMat: THREE.MeshStandardMaterial;
  deskPosScreenMat: THREE.MeshStandardMaterial;
  sportsTvMat: THREE.MeshStandardMaterial;
  sportsTvMatB: THREE.MeshStandardMaterial;
  pizzaBoxTopMat: THREE.MeshStandardMaterial;
  openNeonSignMat: THREE.MeshStandardMaterial;
  vintagePosterMat: THREE.MeshStandardMaterial;
  vintagePosterMatB: THREE.MeshStandardMaterial;
  exitSignMat: THREE.MeshStandardMaterial;
  woodwardStreetSignMat: THREE.MeshStandardMaterial;
  proShopSignMat: THREE.MeshStandardMaterial;
  rateTentCardMat: THREE.MeshStandardMaterial;
  restroomFloorTile: THREE.MeshStandardMaterial;
  restroomWallTile: THREE.MeshStandardMaterial;
  restroomUpperWall: THREE.MeshStandardMaterial;
  restroomCeilingPlaster: THREE.MeshStandardMaterial;
  restroomWalnutTrim: THREE.MeshStandardMaterial;
  restroomCoveBase: THREE.MeshStandardMaterial;
  restroomRubberMat: THREE.MeshStandardMaterial;
  restroomWaterPool: THREE.MeshPhysicalMaterial;
  restroomWashHandsMat: THREE.MeshStandardMaterial;
  restroomArtPrintMatA: THREE.MeshStandardMaterial;
  restroomArtPrintMatB: THREE.MeshStandardMaterial;
  restroomVendingMat: THREE.MeshStandardMaterial;
  restroomSoapMat: THREE.MeshStandardMaterial;
  restroomVacantMat: THREE.MeshStandardMaterial;
  restroomOccupiedMat: THREE.MeshStandardMaterial;
  stallPartitionTeal: THREE.MeshStandardMaterial;
  sanitaryPorcelain: THREE.MeshPhysicalMaterial;
  vanityMirrorMat: THREE.MeshPhysicalMaterial;
  milkGlassSconceMat: THREE.MeshStandardMaterial;
  restroomsSignMat: THREE.MeshStandardMaterial;
  menSignMat: THREE.MeshStandardMaterial;
  womenSignMat: THREE.MeshStandardMaterial;

  neonRedTube: THREE.MeshStandardMaterial;
  neonCyanTube: THREE.MeshStandardMaterial;
  neonAmberTube: THREE.MeshStandardMaterial;
  neonMagentaTube: THREE.MeshStandardMaterial;
  warmLampEmissive: THREE.MeshStandardMaterial;
  pinDeckFloodEmissive: THREE.MeshStandardMaterial;
  gutterLedStrip: THREE.MeshStandardMaterial;

  sconceWashMat: THREE.MeshBasicMaterial;
  warmPoolGlowMat: THREE.MeshBasicMaterial;
  poolFeltSpotlightMat: THREE.MeshBasicMaterial;
  arcadeGlowCyanMat: THREE.MeshBasicMaterial;
  arcadeGlowAmberMat: THREE.MeshBasicMaterial;
  aoCircleMat: THREE.MeshBasicMaterial;
  clayBakeMat: THREE.MeshStandardMaterial;

  setWireframe: (enabled: boolean) => void;
  setAtmosphereLook: (neonMult: number, isCosmic: boolean) => void;
  dispose: () => void;
}

/**
 * Injects subtle world-space anti-tiling variation and floor-contact AO into architectural surfaces.
 */
function applyWorldPatinaShader<T extends THREE.MeshStandardMaterial>(
  mat: T,
  key: string,
  noiseScale: number,
  macroVar: number,
  groundAo: number,
): T {
  mat.customProgramCacheKey = () => `bowling_detroit_v1_${key}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBowlScale = { value: noiseScale };
    shader.uniforms.uBowlVar = { value: macroVar };
    shader.uniforms.uBowlAo = { value: groundAo };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vBowlWp;
        varying vec3 vBowlWn;
        `,
      )
      .replace(
        '#include <worldpos_vertex>',
        /* glsl */ `
        #include <worldpos_vertex>
        vec4 bWp = vec4( transformed, 1.0 );
        vec3 bWn = objectNormal;
        #ifdef USE_INSTANCING
          bWp = instanceMatrix * bWp;
          bWn = mat3( instanceMatrix ) * bWn;
        #endif
        bWp = modelMatrix * bWp;
        vBowlWp = bWp.xyz;
        vBowlWn = normalize( mat3( modelMatrix ) * bWn );
        `,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uBowlScale;
        uniform float uBowlVar;
        uniform float uBowlAo;
        varying vec3 vBowlWp;
        varying vec3 vBowlWn;

        float bHash(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }
        float bNoise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(
              mix(bHash(i + vec3(0,0,0)), bHash(i + vec3(1,0,0)), f.x),
              mix(bHash(i + vec3(0,1,0)), bHash(i + vec3(1,1,0)), f.x),
              f.y
            ),
            mix(
              mix(bHash(i + vec3(0,0,1)), bHash(i + vec3(1,0,1)), f.x),
              mix(bHash(i + vec3(0,1,1)), bHash(i + vec3(1,1,1)), f.x),
              f.y
            ),
            f.z
          );
        }
        `,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        float bMacro = 0.65 * bNoise(vBowlWp * uBowlScale) + 0.35 * bNoise(vBowlWp * (uBowlScale * 2.7));
        float bTone = 1.0 + (bMacro - 0.5) * uBowlVar;
        float bAo = 1.0 - uBowlAo * (1.0 - smoothstep(0.0, 0.75, vBowlWp.y));
        float bSoffit = mix(1.0, 0.84, smoothstep(-0.15, -0.8, vBowlWn.y));
        diffuseColor.rgb *= clamp(bTone * bAo * bSoffit, 0.58, 1.12);
        `,
      );
  };
  return mat;
}

export function createBowlingAlleyMaterials(
  tex: BowlingTextureSet,
  isSoftwareGl: boolean,
): BowlingAlleyMaterials {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  // --- Exterior & Architectural Masonry ---
  const detroitBrick = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_DetroitBrick',
      color: 0xffffff,
      map: tex.detroitBrickAlbedo,
      normalMap: tex.detroitBrickNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: tex.detroitBrickRoughness,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.55,
    }),
  );

  const limestoneTrim = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_LimestoneCoping',
      color: 0xe2dbd0,
      map: tex.concreteAlbedo,
      normalMap: tex.concreteNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.82,
      metalness: 0.02,
      envMapIntensity: 0.55,
    }),
  );

  const porcelainTeal = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_GoogiePorcelainTeal',
      color: 0xffffff,
      map: tex.porcelainTileAlbedo,
      normalMap: tex.porcelainTileNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.28,
      metalness: 0.22,
      envMapIntensity: 1.1,
    }),
  );

  const porcelainCream = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_GoogiePorcelainCream',
      color: 0xf1e8d4,
      roughness: 0.3,
      metalness: 0.14,
      envMapIntensity: 0.95,
    }),
  );

  const porcelainRed = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_GoogiePorcelainRed',
      color: 0xc22b26,
      roughness: 0.28,
      metalness: 0.2,
      envMapIntensity: 1.05,
    }),
  );

  const darkAnodizedMetal = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_AnodizedAluminum',
      color: 0x22262e,
      roughness: 0.42,
      metalness: 0.72,
      envMapIntensity: 1.05,
    }),
  );

  const chromeMetal = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_PolishedChrome',
      color: 0xc8d2dd,
      roughness: 0.18,
      metalness: 0.92,
      envMapIntensity: 0.96,
    }),
  );

  const brassAccent = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_BarBrass',
      color: 0xd9a848,
      roughness: 0.22,
      metalness: 0.88,
      envMapIntensity: 1.22,
    }),
  );

  const roofGravel = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RoofTarGravel',
      color: 0x4a4d52,
      map: tex.asphaltAlbedo,
      normalMap: tex.asphaltNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.4,
    }),
  );

  const storefrontGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_StorefrontGlass',
      color: 0x3b5266,
      roughness: 0.09,
      metalness: 0.12,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 0.28,
      clearcoat: isSoftwareGl ? 0 : 0.88,
      clearcoatRoughness: 0.07,
      depthWrite: false,
      envMapIntensity: 0.85,
    }),
  );

  const asphaltLot = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_ParkingAsphalt',
      color: 0xffffff,
      map: tex.asphaltAlbedo,
      normalMap: tex.asphaltNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: tex.asphaltRoughness,
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.72,
    }),
  );

  const concreteCurb = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_ConcreteSidewalk',
      color: 0xffffff,
      map: tex.concreteAlbedo,
      normalMap: tex.concreteNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.52,
    }),
  );

  const parkingStripeYellow = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_ParkingStripe',
      color: 0xeab308,
      roughness: 0.65,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const parkingStripeWhite = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RoadStripeWhite',
      color: 0xe2e8f0,
      roughness: 0.72,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const handicapBlue = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_HandicapZoneBlue',
      color: 0x2563eb,
      roughness: 0.68,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const evergreenShrub = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_PlanterShrub',
      color: 0x2d4f32,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );

  // --- Interior Bowling Surfaces ---
  const mapleLane = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_OiledMapleLane',
      color: 0xffffff,
      map: tex.mapleLaneAlbedo,
      normalMap: tex.mapleLaneNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: tex.mapleLaneRoughness,
      roughness: 0.72,
      metalness: 0.01,
      clearcoat: isSoftwareGl ? 0.08 : 0.28,
      clearcoatRoughness: 0.34,
      envMapIntensity: 0.26,
    }),
  );

  const approachMaple = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_ApproachDeckMaple',
      color: 0xffffff,
      map: tex.approachDeckAlbedo,
      normalMap: tex.mapleLaneNormal,
      normalScale: new THREE.Vector2(0.34, 0.34),
      roughnessMap: tex.approachDeckRoughness,
      roughness: 0.78,
      metalness: 0.01,
      clearcoat: isSoftwareGl ? 0.04 : 0.18,
      clearcoatRoughness: 0.40,
      envMapIntensity: 0.20,
    }),
  );

  const gutterDark = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RecessedGutter',
      color: 0x1a1e28,
      roughness: 0.32,
      metalness: 0.14,
      envMapIntensity: 0.72,
      side: THREE.DoubleSide,
    }),
  );

  const cappingWood = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_LaneCappingWalnut',
      color: 0x764528,
      map: tex.woodPanelAlbedo,
      normalMap: tex.woodPanelNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.54,
      metalness: 0.03,
      envMapIntensity: 0.36,
    }),
  );

  const bowlingCarpet = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_DetroitBowlingCarpet',
      color: 0xffffff,
      map: tex.bowlingCarpetAlbedo,
      normalMap: tex.bowlingCarpetNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      emissive: 0xffffff,
      emissiveMap: tex.cosmicCarpetEmissive,
      emissiveIntensity: 0.02,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.14,
    }),
  );

  const walnutPanel = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_WalnutBarPaneling',
      color: 0xf2e6dc,
      map: tex.woodPanelAlbedo,
      normalMap: tex.woodPanelNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: tex.woodPanelRoughness,
      roughness: 0.58,
      metalness: 0.04,
      envMapIntensity: 0.5,
    }),
  );

  const interiorDrywall = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_InteriorPaintedBrick',
      color: 0x644f49,
      map: tex.interiorBrickAlbedo,
      normalMap: tex.interiorBrickNormal,
      normalScale: new THREE.Vector2(1.18, 1.18),
      roughnessMap: tex.interiorBrickRoughness,
      roughness: 0.88,
      metalness: 0.01,
      envMapIntensity: 0.28,
    }),
  );

  const acousticCeiling = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_AcousticCeiling',
      color: 0xffffff,
      map: tex.acousticTileAlbedo,
      normalMap: tex.acousticTileNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.14,
    }),
  );

  const ceilingTrussSteel = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RoofTrussSteel',
      color: 0x222730,
      roughness: 0.62,
      metalness: 0.6,
      envMapIntensity: 0.55,
    }),
  );

  const hvacDuct = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_SpiralHVACDuct',
      color: 0x86909c,
      map: tex.hvacSpiralAlbedo,
      normalMap: tex.hvacSpiralNormal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.64,
      metalness: 0.54,
      envMapIntensity: 0.36,
    }),
  );

  const formicaCounter = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RetroFormicaTop',
      color: 0xffffff,
      map: tex.formicaCounterAlbedo,
      roughness: 0.48,
      metalness: 0.02,
      envMapIntensity: 0.34,
    }),
  );

  // --- Vinyl Seating, Pins, Bowling Balls & Bar Props ---
  const vinylTeal = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_SeatingVinylTeal',
      color: 0x18636d,
      map: tex.vinylGrainAlbedo,
      normalMap: tex.vinylLeatherNormal,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughness: 0.48,
      metalness: 0.03,
      envMapIntensity: 0.44,
    }),
  );

  const vinylOxblood = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_BarVinylOxblood',
      color: 0x821e28,
      map: tex.vinylGrainAlbedo,
      normalMap: tex.vinylLeatherNormal,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughness: 0.44,
      metalness: 0.04,
      envMapIntensity: 0.48,
    }),
  );

  const vinylOrange = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_MidCenturyOrange',
      color: 0xbd4a20,
      map: tex.vinylGrainAlbedo,
      normalMap: tex.vinylLeatherNormal,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughness: 0.48,
      metalness: 0.03,
      envMapIntensity: 0.44,
    }),
  );

  const arcadeCabinetTealMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_ArcadeCabinetTeal',
      color: 0xffffff,
      map: tex.arcadeCabinetArtTeal,
      roughness: 0.44,
      metalness: 0.08,
      envMapIntensity: 0.52,
    }),
  );

  const arcadeCabinetRedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_ArcadeCabinetRed',
      color: 0xffffff,
      map: tex.arcadeCabinetArtRed,
      roughness: 0.44,
      metalness: 0.08,
      envMapIntensity: 0.52,
    }),
  );

  // Smooth automotive fiberglass lacquer hoods for Brunswick/AMF-style indoor ball returns (no exterior facade tile lines!)
  const ballReturnTealMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_BallReturnLacquerTeal',
      color: 0x135a64,
      roughness: 0.26,
      metalness: 0.22,
      clearcoat: isSoftwareGl ? 0.14 : 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 0.78,
    }),
  );

  const ballReturnRedMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_BallReturnLacquerRed',
      color: 0x9e1f22,
      roughness: 0.26,
      metalness: 0.22,
      clearcoat: isSoftwareGl ? 0.14 : 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 0.78,
    }),
  );

  const tiffanyGlassMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_TiffanyBilliardGlass',
      color: 0xffffff,
      map: tex.tiffanyShadeAlbedo,
      emissive: 0xffffff,
      emissiveMap: tex.tiffanyShadeEmissive,
      emissiveIntensity: 0.92,
      roughness: 0.24,
      metalness: 0.08,
      side: THREE.DoubleSide,
      envMapIntensity: 0.85,
    }),
  );

  const poolFeltGreen = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_PoolTableFelt',
      color: 0xffffff,
      map: tex.poolFeltAlbedo,
      normalMap: tex.poolFeltNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.16,
    }),
  );

  const pinMapleWhite = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_RegulationPinWhite',
      color: 0xf7f2e6,
      emissive: 0x111118,
      emissiveIntensity: 0.0,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: isSoftwareGl ? 0.15 : 0.85,
      clearcoatRoughness: 0.12,
      envMapIntensity: 0.95,
    }),
  );

  const pinStripeRed = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_PinNeckStripe',
      color: 0xc81e1e,
      emissive: 0x991b1b,
      emissiveIntensity: 0.1,
      roughness: 0.28,
      metalness: 0.02,
    }),
  );

  const makeBallMat = (name: string, hex: number, emissiveHex = 0x000000) =>
    reg(
      new THREE.MeshPhysicalMaterial({
        name,
        color: hex,
        map: tex.ballSwirlMap,
        emissive: emissiveHex,
        emissiveIntensity: 0.0,
        roughness: 0.14,
        metalness: 0.16,
        clearcoat: isSoftwareGl ? 0.2 : 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.35,
      }),
    );

  const ballRedPearl = makeBallMat('WoodwardLanes_Ball_RedPearl', 0xb91c1c, 0x991b1b);
  const ballBlueSwirl = makeBallMat('WoodwardLanes_Ball_BlueSwirl', 0x1d4ed8, 0x1e40af);
  const ballPurpleGold = makeBallMat('WoodwardLanes_Ball_PurplePearl', 0x6d28d9, 0x7c3aed);
  const ballEmerald = makeBallMat('WoodwardLanes_Ball_Emerald', 0x059669, 0x10b981);
  const ballBlackPro = makeBallMat('WoodwardLanes_Ball_ProBlack', 0x1e222e, 0x000000);
  const ballOrangeNeon = makeBallMat('WoodwardLanes_Ball_NeonOrange', 0xd94e0c, 0xf97316);

  const shoeRedBlue = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RentalShoeRedBlue',
      color: 0x8f222a,
      normalMap: tex.vinylLeatherNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.3,
    }),
  );

  const shoeTanClassic = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RentalShoeClassic',
      color: 0x224466,
      normalMap: tex.vinylLeatherNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.3,
    }),
  );

  // Authentic deep dark tavern bottle glass (no flat bright matte neon pawns!)
  const bottleAmber = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_BarBottleAmber',
      color: 0x632806,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.88,
      clearcoat: isSoftwareGl ? 0.2 : 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
    }),
  );

  const bottleGreen = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_BarBottleGreen',
      color: 0x0b3d1e,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.88,
      clearcoat: isSoftwareGl ? 0.2 : 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
    }),
  );

  const bottleCobalt = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_BarBottleCobalt',
      color: 0x102a5c,
      roughness: 0.08,
      metalness: 0.16,
      transparent: true,
      opacity: 0.88,
      clearcoat: isSoftwareGl ? 0.2 : 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.55,
    }),
  );

  const bottleClear = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_BarBottleClear',
      color: 0xa8c6d8,
      roughness: 0.06,
      metalness: 0.15,
      transparent: true,
      opacity: 0.56,
      clearcoat: isSoftwareGl ? 0.2 : 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
      envMapIntensity: 1.6,
    }),
  );

  const bottleLabelMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_BottleLabelPaper',
      color: 0xe9dec4,
      roughness: 0.78,
      metalness: 0.02,
      envMapIntensity: 0.25,
    }),
  );

  // Smoked bronze antique tavern back-bar mirror (beveled vintage patina softens raw light orbs)
  const barMirrorMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_SmokedBarMirror',
      color: 0xffffff,
      map: tex.barMirrorAlbedo,
      roughnessMap: tex.barMirrorRoughness,
      roughness: 0.54,
      metalness: 0.68,
      clearcoat: isSoftwareGl ? 0.04 : 0.24,
      clearcoatRoughness: 0.34,
      envMapIntensity: 0.92,
    }),
  );

  // Hand-rubbed clearcoat mahogany bar countertop, pool rails & cocktail pub tabletop
  const barWoodLacquer = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_BarMahoganyLacquer',
      color: 0x9c653e,
      map: tex.woodPanelAlbedo,
      normalMap: tex.woodPanelNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughnessMap: tex.woodPanelRoughness,
      roughness: 0.3,
      metalness: 0.04,
      clearcoat: isSoftwareGl ? 0.18 : 0.78,
      clearcoatRoughness: 0.14,
      envMapIntensity: 0.85,
    }),
  );

  // Vintage cream stitched piping welt for mid-century barstools & seating
  const creamPipingMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_VinylCreamPiping',
      color: 0xe6dac2,
      roughness: 0.58,
      metalness: 0.02,
      envMapIntensity: 0.35,
    }),
  );

  // Warm gold-reflective inner lining for spun-brass bar pendant domes
  const brassPendantInnerMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_BarPendantInnerGold',
      color: 0xffdf9e,
      emissive: 0xffa940,
      emissiveIntensity: 0.42,
      roughness: 0.36,
      metalness: 0.52,
      side: THREE.DoubleSide,
      envMapIntensity: 0.8,
    }),
  );

  // Deep crimson display velvet for Trophy Case back wall & Pro Shop vitrine deck
  const crimsonVelvetMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_CrimsonDisplayVelvet',
      color: 0xffffff,
      map: tex.crimsonVelvetAlbedo,
      roughness: 0.96,
      metalness: 0.0,
      sheen: 0.72,
      sheenRoughness: 0.62,
      sheenColor: new THREE.Color(0x9a2634),
      envMapIntensity: 0.16,
    }),
  );

  // Crystal-clear optical plate glass for Trophy Case & Pro Shop Vitrine (zero opaque cyan glare!)
  const glassShowcaseMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_ShowcaseVitrineGlass',
      color: 0xffffff,
      roughness: 0.06,
      metalness: 0.02,
      transparent: true,
      opacity: 0.08,
      clearcoat: isSoftwareGl ? 0 : 0.72,
      clearcoatRoughness: 0.06,
      depthWrite: false,
      envMapIntensity: 0.52,
    }),
  );

  // Translucent golden Detroit lager + creamy head foam for pit pitchers & bar pint glasses
  const beerLiquidMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_DraftBeerAmber',
      color: 0xc97b18,
      roughness: 0.12,
      metalness: 0.04,
      transparent: true,
      opacity: 0.84,
      clearcoat: isSoftwareGl ? 0.15 : 0.85,
      envMapIntensity: 1.1,
    }),
  );

  const beerFoamMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_DraftBeerFoam',
      color: 0xf4ecd8,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.2,
    }),
  );

  const pizzaCardboardMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_DetroitPizzaBox',
      color: 0xd8cdb8,
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.18,
    }),
  );

  const carBodyDetroitRed = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_Car_DetroitRed',
      color: 0x8f1d24,
      roughness: 0.2,
      metalness: 0.45,
      clearcoat: isSoftwareGl ? 0.15 : 0.92,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.4,
    }),
  );

  const carBodyMidnightBlue = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_Car_MidnightBlue',
      color: 0x1e3a5f,
      roughness: 0.2,
      metalness: 0.48,
      clearcoat: isSoftwareGl ? 0.15 : 0.92,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.4,
    }),
  );

  const carGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_Car_Glass',
      color: 0x142230,
      roughness: 0.08,
      metalness: 0.2,
      clearcoat: isSoftwareGl ? 0 : 0.95,
      envMapIntensity: 1.6,
    }),
  );

  const tireRubber = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_Car_Tire',
      color: 0x191c22,
      roughness: 0.88,
      metalness: 0.04,
    }),
  );

  // --- Signage & Neon Emissives ---
  const makeSign = (name: string, map: THREE.CanvasTexture, emissiveIntensity: number) =>
    reg(
      new THREE.MeshStandardMaterial({
        name,
        color: 0xffffff,
        map,
        emissive: emissiveIntensity > 0 ? 0xffffff : 0x000000,
        emissiveMap: emissiveIntensity > 0 ? map : null,
        emissiveIntensity,
        roughness: 0.36,
        metalness: 0.08,
      }),
    );

  const pylonSignMat = makeSign('WoodwardLanes_Emissive_PylonSign', tex.pylonSignMap, 0.95);
  pylonSignMat.roughness = 0.72;
  const marqueeLetterboxMat = makeSign(
    'WoodwardLanes_Emissive_MarqueeBox',
    tex.marqueeLetterboxMap,
    0.58,
  );
  marqueeLetterboxMat.roughness = 0.78;
  marqueeLetterboxMat.envMapIntensity = 0.3;
  const canopyFasciaMat = makeSign('WoodwardLanes_Emissive_CanopyFascia', tex.canopyFasciaMap, 0.85);
  canopyFasciaMat.roughness = 0.65;
  const pinMaskingMuralMat = makeSign(
    'WoodwardLanes_Emissive_PinMaskingMural',
    tex.pinMaskingMuralMap,
    0.96,
  );
  pinMaskingMuralMat.roughness = 0.96;
  pinMaskingMuralMat.metalness = 0.0;
  pinMaskingMuralMat.envMapIntensity = 0.06;
  const overheadScoreboardMat = makeSign(
    'WoodwardLanes_Emissive_ScoreboardA',
    tex.overheadScoreboardMap,
    1.05,
  );
  overheadScoreboardMat.roughness = 0.78;
  overheadScoreboardMat.metalness = 0.02;
  overheadScoreboardMat.envMapIntensity = 0.14;
  const overheadScoreboardMatB = makeSign(
    'WoodwardLanes_Emissive_ScoreboardB',
    tex.overheadScoreboardMapB,
    1.05,
  );
  overheadScoreboardMatB.roughness = 0.78;
  overheadScoreboardMatB.metalness = 0.02;
  overheadScoreboardMatB.envMapIntensity = 0.14;
  const overheadScoreboardMatC = makeSign(
    'WoodwardLanes_Emissive_ScoreboardC',
    tex.overheadScoreboardMapC,
    1.05,
  );
  overheadScoreboardMatC.roughness = 0.78;
  overheadScoreboardMatC.metalness = 0.02;
  overheadScoreboardMatC.envMapIntensity = 0.14;
  const barMenuBoardMat = makeSign('WoodwardLanes_Emissive_BarMenu', tex.barMenuBoardMap, 1.02);
  barMenuBoardMat.roughness = 0.78;
  barMenuBoardMat.envMapIntensity = 0.18;
  const neonBeerSignMat = makeSign('WoodwardLanes_Emissive_NeonBeerA', tex.neonBeerSignMap, 1.38);
  neonBeerSignMat.roughness = 0.72;
  neonBeerSignMat.envMapIntensity = 0.18;
  const neonBeerSignMatB = makeSign('WoodwardLanes_Emissive_NeonBeerB', tex.neonBeerSignMapB, 1.38);
  neonBeerSignMatB.roughness = 0.72;
  neonBeerSignMatB.envMapIntensity = 0.18;
  const arcadeScreenMatA = makeSign('WoodwardLanes_Emissive_ArcadeA', tex.arcadeScreenMapA, 1.25);
  arcadeScreenMatA.roughness = 0.55;
  arcadeScreenMatA.envMapIntensity = 0.25;
  const arcadeScreenMatB = makeSign('WoodwardLanes_Emissive_ArcadeB', tex.arcadeScreenMapB, 1.25);
  arcadeScreenMatB.roughness = 0.55;
  arcadeScreenMatB.envMapIntensity = 0.25;
  const arcadeScreenMatC = makeSign('WoodwardLanes_Emissive_ArcadeC', tex.arcadeScreenMapC, 1.25);
  arcadeScreenMatC.roughness = 0.55;
  arcadeScreenMatC.envMapIntensity = 0.25;
  const arcadeMarqueeMatA = makeSign('WoodwardLanes_Emissive_ArcadeMarqueeA', tex.arcadeMarqueeMapA, 1.45);
  arcadeMarqueeMatA.roughness = 0.45;
  arcadeMarqueeMatA.envMapIntensity = 0.25;
  const arcadeMarqueeMatB = makeSign('WoodwardLanes_Emissive_ArcadeMarqueeB', tex.arcadeMarqueeMapB, 1.45);
  arcadeMarqueeMatB.roughness = 0.45;
  arcadeMarqueeMatB.envMapIntensity = 0.25;
  const arcadeMarqueeMatC = makeSign('WoodwardLanes_Emissive_ArcadeMarqueeC', tex.arcadeMarqueeMapC, 1.45);
  arcadeMarqueeMatC.roughness = 0.45;
  arcadeMarqueeMatC.envMapIntensity = 0.25;
  const pinballBackglassMatA = makeSign('WoodwardLanes_Emissive_PinballBackA', tex.pinballBackglassMapA, 1.15);
  pinballBackglassMatA.roughness = 0.52;
  pinballBackglassMatA.envMapIntensity = 0.22;
  const pinballBackglassMatB = makeSign('WoodwardLanes_Emissive_PinballBackB', tex.pinballBackglassMapB, 1.15);
  pinballBackglassMatB.roughness = 0.52;
  pinballBackglassMatB.envMapIntensity = 0.22;
  const pinballPlayfieldMat = makeSign('WoodwardLanes_Emissive_PinballField', tex.pinballPlayfieldMap, 0.92);
  pinballPlayfieldMat.roughness = 0.45;
  pinballPlayfieldMat.envMapIntensity = 0.3;
  const leagueBannerMat = makeSign('WoodwardLanes_Sign_LeagueBanner', tex.leagueBannerMap, 0.0);
  leagueBannerMat.roughness = 0.92;
  leagueBannerMat.envMapIntensity = 0.18;
  const shoeDeskSignMat = makeSign('WoodwardLanes_Emissive_ShoeDeskSign', tex.shoeDeskSignMap, 0.84);
  shoeDeskSignMat.roughness = 0.76;
  shoeDeskSignMat.envMapIntensity = 0.16;
  const deskPosScreenMat = makeSign('WoodwardLanes_Emissive_DeskPOS', tex.deskPosScreenMap, 1.02);
  deskPosScreenMat.roughness = 0.68;
  deskPosScreenMat.envMapIntensity = 0.16;
  const sportsTvMat = makeSign('WoodwardLanes_Emissive_SportsTV', tex.sportsTvMap, 0.85);
  sportsTvMat.roughness = 0.62;
  sportsTvMat.envMapIntensity = 0.16;
  const sportsTvMatB = makeSign('WoodwardLanes_Emissive_SportsTVB', tex.sportsTvMapB, 0.85);
  sportsTvMatB.roughness = 0.62;
  sportsTvMatB.envMapIntensity = 0.16;
  const pizzaBoxTopMat = makeSign('WoodwardLanes_Prop_PizzaBoxTop', tex.pizzaBoxTopMap, 0.0);
  pizzaBoxTopMat.roughness = 0.88;
  pizzaBoxTopMat.envMapIntensity = 0.18;
  const openNeonSignMat = makeSign('WoodwardLanes_Emissive_OpenNeon', tex.openNeonSignMap, 1.55);
  const vintagePosterMat = makeSign('WoodwardLanes_Sign_VintagePosterA', tex.vintagePosterMap, 0.0);
  vintagePosterMat.roughness = 0.72;
  vintagePosterMat.envMapIntensity = 0.22;
  const vintagePosterMatB = makeSign('WoodwardLanes_Sign_VintagePosterB', tex.vintagePosterMapB, 0.0);
  vintagePosterMatB.roughness = 0.72;
  vintagePosterMatB.envMapIntensity = 0.22;
  const exitSignMat = makeSign('WoodwardLanes_Emissive_ExitSign', tex.exitSignMap, 1.7);
  const woodwardStreetSignMat = makeSign('WoodwardLanes_Sign_WoodwardAve', tex.woodwardStreetSignMap, 0.0);
  woodwardStreetSignMat.roughness = 0.45;

  const makeNeon = (name: string, hex: number, intensity = 2.4) =>
    reg(
      new THREE.MeshStandardMaterial({
        name,
        color: hex,
        emissive: hex,
        emissiveIntensity: intensity,
        roughness: 0.18,
        metalness: 0.05,
      }),
    );

  const neonRedTube = makeNeon('WoodwardLanes_Emissive_NeonRed', 0xff453a, 2.2);
  const neonCyanTube = makeNeon('WoodwardLanes_Emissive_NeonCyan', 0x22d3ee, 2.0);
  const neonAmberTube = makeNeon('WoodwardLanes_Emissive_NeonAmber', 0xe59424, 0.92);
  const neonMagentaTube = makeNeon('WoodwardLanes_Emissive_NeonMagenta', 0xd9569c, 1.16);

  const warmLampEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_Emissive_WarmLamp',
      color: 0xfff0d6,
      map: tex.lampDiffuserMap,
      emissive: 0xffcc7a,
      emissiveMap: tex.lampDiffuserMap,
      emissiveIntensity: 1.38,
      roughness: 0.34,
      metalness: 0.04,
    }),
  );

  const pinDeckFloodEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_Emissive_PinDeckFlood',
      color: 0xffffff,
      emissive: 0xfff6e5,
      emissiveIntensity: 2.8,
      roughness: 0.15,
      metalness: 0.05,
    }),
  );

  const gutterLedStrip = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_Emissive_GutterLED',
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.05,
    }),
  );

  const proShopSignMat = makeSign('WoodwardLanes_Emissive_ProShopSign', tex.proShopSignMap, 0.92);
  proShopSignMat.roughness = 0.52;
  const rateTentCardMat = makeSign('WoodwardLanes_Prop_RateTentCard', tex.rateTentCardMap, 0.06);
  rateTentCardMat.roughness = 0.72;
  rateTentCardMat.envMapIntensity = 0.22;

  const restroomFloorTile = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomFloorTile',
      color: 0xffffff,
      map: tex.restroomFloorTileAlbedo,
      normalMap: tex.restroomFloorTileNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.34,
      metalness: 0.04,
      envMapIntensity: 0.65,
    }),
  );

  const restroomWallTile = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomWallTile',
      color: 0xffffff,
      map: tex.restroomWallTileAlbedo,
      normalMap: tex.restroomWallTileNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.24,
      metalness: 0.05,
      envMapIntensity: 0.72,
    }),
  );

  const restroomUpperWall = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomUpperPlaster',
      color: 0xffffff,
      map: tex.restroomWallpaperAlbedo,
      normalMap: tex.restroomWallpaperNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.78,
      metalness: 0.03,
      envMapIntensity: 0.42,
    }),
  );

  const restroomCeilingPlaster = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomCeilingPlaster',
      color: 0xffffff,
      map: tex.restroomCeilingAlbedo,
      normalMap: tex.restroomCeilingNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.24,
    }),
  );

  const restroomWalnutTrim = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomWalnutTrim',
      color: 0x4f2e1a,
      roughness: 0.36,
      metalness: 0.05,
      envMapIntensity: 0.48,
    }),
  );

  const restroomCoveBase = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomCoveBaseTile',
      color: 0x185058,
      roughness: 0.22,
      metalness: 0.06,
      envMapIntensity: 0.75,
    }),
  );

  const restroomRubberMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomRubberMat',
      color: 0x22262b,
      roughness: 0.88,
      metalness: 0.04,
      envMapIntensity: 0.22,
    }),
  );

  const restroomWaterPool = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_RestroomWaterPool',
      color: 0x2e6470,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: isSoftwareGl ? 0.0 : 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.25,
    }),
  );

  const restroomWashHandsMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomWashHandsPrint',
      color: 0xffffff,
      map: tex.restroomWashHandsSignMap,
      roughness: 0.76,
      metalness: 0.0,
      envMapIntensity: 0.14,
    }),
  );

  const restroomArtPrintMatA = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomArtPrintA',
      color: 0xffffff,
      map: tex.restroomArtPrintMapA,
      roughness: 0.56,
      metalness: 0.02,
      envMapIntensity: 0.26,
    }),
  );

  const restroomArtPrintMatB = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomArtPrintB',
      color: 0xffffff,
      map: tex.restroomArtPrintMapB,
      roughness: 0.56,
      metalness: 0.02,
      envMapIntensity: 0.26,
    }),
  );

  const restroomVendingMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomVendingFront',
      color: 0xffffff,
      map: tex.restroomVendingFrontMap,
      roughness: 0.28,
      metalness: 0.32,
      envMapIntensity: 0.85,
    }),
  );

  const restroomSoapMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomSoapLinen',
      color: 0xf5ecd9,
      roughness: 0.68,
      metalness: 0.02,
      envMapIntensity: 0.3,
    }),
  );

  const restroomVacantMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomLatchVacant',
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.22,
      roughness: 0.3,
      metalness: 0.1,
    }),
  );

  const restroomOccupiedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomLatchOccupied',
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.24,
      roughness: 0.3,
      metalness: 0.1,
    }),
  );

  const stallPartitionTeal = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_RestroomStallEnamel',
      color: 0xffffff,
      map: tex.restroomEnamelAlbedo,
      normalMap: tex.restroomEnamelNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.24,
      metalness: 0.28,
      envMapIntensity: 0.92,
    }),
  );

  const sanitaryPorcelain = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_SanitaryPorcelain',
      color: 0xf4f2eb,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: isSoftwareGl ? 0.0 : 0.82,
      clearcoatRoughness: 0.10,
      envMapIntensity: 0.85,
    }),
  );

  const vanityMirrorMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'WoodwardLanes_RestroomVanityMirror',
      color: 0xffffff,
      map: tex.restroomMirrorAlbedo,
      roughness: 0.08,
      metalness: 0.68,
      emissive: 0x566c78,
      emissiveIntensity: 0.14,
      clearcoat: isSoftwareGl ? 0.0 : 0.95,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.9,
    }),
  );

  const milkGlassSconceMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_Emissive_MilkGlassSconce',
      color: 0xfff5e4,
      emissive: 0xffd28a,
      emissiveIntensity: 1.55,
      roughness: 0.26,
      metalness: 0.04,
    }),
  );

  const restroomsSignMat = makeSign('WoodwardLanes_Emissive_RestroomsSign', tex.restroomsSignMap, 1.05);
  restroomsSignMat.roughness = 0.42;
  const menSignMat = makeSign('WoodwardLanes_Emissive_MenSign', tex.menSignMap, 0.95);
  menSignMat.roughness = 0.42;
  const womenSignMat = makeSign('WoodwardLanes_Emissive_WomenSign', tex.womenSignMap, 0.95);
  womenSignMat.roughness = 0.42;

  const sconceWashMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'WoodwardLanes_Additive_SconceWallWash',
      map: tex.sconceWashTex,
      color: 0xffd28a,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const warmPoolGlowMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'WoodwardLanes_Additive_WarmPoolGlow',
      map: tex.warmPoolGlowTex,
      color: 0xffd490,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const poolFeltSpotlightMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'WoodwardLanes_Additive_PoolFeltSpot',
      map: tex.warmPoolGlowTex,
      color: 0xffe6a8,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const arcadeGlowCyanMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'WoodwardLanes_Additive_ArcadeFloorCyan',
      map: tex.arcadeGlowTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const arcadeGlowAmberMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'WoodwardLanes_Additive_ArcadeFloorAmber',
      map: tex.arcadeGlowTex,
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const aoCircleMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'WoodwardLanes_AO_Contact',
      map: tex.aoRadialTex,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const clayBakeMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'WoodwardLanes_Lightmap_ClayPreview',
      color: 0xdce1e8,
      roughness: 0.84,
      metalness: 0.0,
    }),
  );

  // Subtle world-space anti-tiling shader patina on main architectural materials (breaks up carpet & wood repetition!)
  applyWorldPatinaShader(detroitBrick, 'brick', 0.14, 0.2, 0.24);
  applyWorldPatinaShader(asphaltLot, 'asphalt', 0.08, 0.22, 0.05);
  applyWorldPatinaShader(concreteCurb, 'concrete', 0.16, 0.16, 0.16);
  applyWorldPatinaShader(interiorDrywall, 'int_brick', 0.15, 0.16, 0.2);
  applyWorldPatinaShader(bowlingCarpet, 'carpet', 0.11, 0.16, 0.04);
  applyWorldPatinaShader(walnutPanel, 'walnut', 0.18, 0.14, 0.16);
  applyWorldPatinaShader(restroomFloorTile, 'restroom_floor', 0.26, 0.08, 0.1);

  return {
    detroitBrick,
    limestoneTrim,
    porcelainTeal,
    porcelainCream,
    porcelainRed,
    darkAnodizedMetal,
    chromeMetal,
    brassAccent,
    roofGravel,
    storefrontGlass,
    asphaltLot,
    concreteCurb,
    parkingStripeYellow,
    parkingStripeWhite,
    handicapBlue,
    evergreenShrub,

    mapleLane,
    approachMaple,
    gutterDark,
    cappingWood,
    bowlingCarpet,
    walnutPanel,
    interiorDrywall,
    acousticCeiling,
    ceilingTrussSteel,
    hvacDuct,
    formicaCounter,

    vinylTeal,
    vinylOxblood,
    vinylOrange,
    arcadeCabinetTealMat,
    arcadeCabinetRedMat,
    ballReturnTealMat,
    ballReturnRedMat,
    tiffanyGlassMat,
    poolFeltGreen,
    pinMapleWhite,
    pinStripeRed,
    ballRedPearl,
    ballBlueSwirl,
    ballPurpleGold,
    ballEmerald,
    ballBlackPro,
    ballOrangeNeon,
    shoeRedBlue,
    shoeTanClassic,
    bottleAmber,
    bottleGreen,
    bottleCobalt,
    bottleClear,
    bottleLabelMat,
    barMirrorMat,
    barWoodLacquer,
    creamPipingMat,
    brassPendantInnerMat,
    crimsonVelvetMat,
    glassShowcaseMat,
    beerLiquidMat,
    beerFoamMat,
    pizzaCardboardMat,
    carBodyDetroitRed,
    carBodyMidnightBlue,
    carGlass,
    tireRubber,

    pylonSignMat,
    marqueeLetterboxMat,
    canopyFasciaMat,
    pinMaskingMuralMat,
    overheadScoreboardMat,
    overheadScoreboardMatB,
    overheadScoreboardMatC,
    barMenuBoardMat,
    neonBeerSignMat,
    neonBeerSignMatB,
    arcadeScreenMatA,
    arcadeScreenMatB,
    arcadeScreenMatC,
    arcadeMarqueeMatA,
    arcadeMarqueeMatB,
    arcadeMarqueeMatC,
    pinballBackglassMatA,
    pinballBackglassMatB,
    pinballPlayfieldMat,
    leagueBannerMat,
    shoeDeskSignMat,
    deskPosScreenMat,
    sportsTvMat,
    sportsTvMatB,
    pizzaBoxTopMat,
    openNeonSignMat,
    vintagePosterMat,
    vintagePosterMatB,
    exitSignMat,
    woodwardStreetSignMat,
    proShopSignMat,
    rateTentCardMat,
    restroomFloorTile,
    restroomWallTile,
    restroomUpperWall,
    restroomCeilingPlaster,
    restroomWalnutTrim,
    restroomCoveBase,
    restroomRubberMat,
    restroomWaterPool,
    restroomWashHandsMat,
    restroomArtPrintMatA,
    restroomArtPrintMatB,
    restroomVendingMat,
    restroomSoapMat,
    restroomVacantMat,
    restroomOccupiedMat,
    stallPartitionTeal,
    sanitaryPorcelain,
    vanityMirrorMat,
    milkGlassSconceMat,
    restroomsSignMat,
    menSignMat,
    womenSignMat,

    neonRedTube,
    neonCyanTube,
    neonAmberTube,
    neonMagentaTube,
    warmLampEmissive,
    pinDeckFloodEmissive,
    gutterLedStrip,
    sconceWashMat,
    warmPoolGlowMat,
    poolFeltSpotlightMat,
    arcadeGlowCyanMat,
    arcadeGlowAmberMat,
    aoCircleMat,
    clayBakeMat,

    setWireframe: (enabled: boolean) => {
      for (const m of all) {
        if ('wireframe' in m) {
          (m as THREE.MeshStandardMaterial).wireframe = enabled;
        }
      }
    },

    setAtmosphereLook: (neonMult: number, isCosmic: boolean) => {
      const m = Math.max(0.4, Math.min(1.9, neonMult));
      pylonSignMat.emissiveIntensity = 0.95 * m;
      marqueeLetterboxMat.emissiveIntensity = 0.56 * m;
      canopyFasciaMat.emissiveIntensity = 0.85 * m;
      pinMaskingMuralMat.emissiveIntensity = (isCosmic ? 1.45 : 0.88) * m;
      const sbInt = (isCosmic ? 1.25 : 1.05) * m;
      overheadScoreboardMat.emissiveIntensity = sbInt;
      overheadScoreboardMatB.emissiveIntensity = sbInt;
      overheadScoreboardMatC.emissiveIntensity = sbInt;
      barMenuBoardMat.emissiveIntensity = 1.0 * m;
      proShopSignMat.emissiveIntensity = 0.92 * m;
      restroomsSignMat.emissiveIntensity = (isCosmic ? 1.35 : 1.05) * m;
      menSignMat.emissiveIntensity = (isCosmic ? 1.25 : 0.95) * m;
      womenSignMat.emissiveIntensity = (isCosmic ? 1.25 : 0.95) * m;
      milkGlassSconceMat.emissiveIntensity = (isCosmic ? 1.15 : 1.48) * m;
      neonBeerSignMat.emissiveIntensity = (isCosmic ? 1.85 : 1.38) * m;
      neonBeerSignMatB.emissiveIntensity = (isCosmic ? 1.85 : 1.38) * m;
      const mqInt = (isCosmic ? 1.85 : 1.42) * m;
      arcadeMarqueeMatA.emissiveIntensity = mqInt;
      arcadeMarqueeMatB.emissiveIntensity = mqInt;
      arcadeMarqueeMatC.emissiveIntensity = mqInt;

      neonRedTube.emissiveIntensity = (isCosmic ? 3.4 : 2.15) * m;
      neonCyanTube.emissiveIntensity = (isCosmic ? 3.8 : 2.0) * m;
      neonAmberTube.emissiveIntensity = (isCosmic ? 2.6 : 0.92) * m;
      neonMagentaTube.emissiveIntensity = (isCosmic ? 3.6 : 1.16) * m;
      neonMagentaTube.color.setHex(isCosmic ? 0xe879f9 : 0xd9569c);
      neonMagentaTube.emissive.setHex(isCosmic ? 0xe879f9 : 0xd9569c);
      tiffanyGlassMat.emissiveIntensity = (isCosmic ? 1.25 : 0.92) * m;

      // UV-reactive bowling carpet, oiled lanes, pins, balls, and gutter LEDs transform in Cosmic Bowl mode!
      mapleLane.color.setHex(isCosmic ? 0x6274cc : 0xffffff);
      approachMaple.color.setHex(isCosmic ? 0x5666b8 : 0xffffff);
      bowlingCarpet.emissiveIntensity = isCosmic ? 1.75 * m : 0.03;
      gutterLedStrip.emissiveIntensity = isCosmic ? 3.4 * m : 0.35 * m;
      gutterLedStrip.color.setHex(isCosmic ? 0x22d3ee : 0xfbbf24);
      gutterLedStrip.emissive.setHex(isCosmic ? 0x22d3ee : 0xf59e0b);
      pinMapleWhite.emissive.setHex(isCosmic ? 0xd8b4fe : 0x000000);
      pinMapleWhite.emissiveIntensity = isCosmic ? 0.68 * m : 0.0;
      ballOrangeNeon.emissiveIntensity = isCosmic ? 0.72 * m : 0.0;
      ballEmerald.emissiveIntensity = isCosmic ? 0.58 * m : 0.0;
      ballPurpleGold.emissiveIntensity = isCosmic ? 0.55 * m : 0.0;
      warmLampEmissive.emissiveIntensity = (isCosmic ? 0.9 : 1.38) * m;
      pinDeckFloodEmissive.emissiveIntensity = (isCosmic ? 2.1 : 2.55) * m;
      sconceWashMat.opacity = (isCosmic ? 0.22 : 0.34) * Math.min(1.3, m);
      warmPoolGlowMat.opacity = (isCosmic ? 0.16 : 0.24) * Math.min(1.3, m);
      poolFeltSpotlightMat.opacity = (isCosmic ? 0.20 : 0.28) * Math.min(1.3, m);
      arcadeGlowCyanMat.opacity = (isCosmic ? 0.26 : 0.16) * Math.min(1.3, m);
      arcadeGlowAmberMat.opacity = (isCosmic ? 0.24 : 0.18) * Math.min(1.3, m);
    },

    dispose: () => {
      for (const m of all) m.dispose();
    },
  };
}
