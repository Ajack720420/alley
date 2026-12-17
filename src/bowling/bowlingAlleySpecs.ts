export type BowlingSectionMode = 'full' | 'interior' | 'exterior';

export type BowlingLightingPreset =
  | 'league_night'
  | 'cosmic_bowl'
  | 'detroit_daylight'
  | 'work_inspection'
  | 'bake_clay';

export type BowlingCameraId =
  | 'exterior_woodward'
  | 'lanes_hero'
  | 'pin_deck_closeup'
  | 'front_desk'
  | 'bar_lounge'
  | 'arcade_corner'
  | 'restrooms'
  | 'cutaway_plan';

export interface BowlingCameraPreset {
  id: BowlingCameraId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  suggestedRoofCutaway?: boolean;
  suggestedFrontCutaway?: boolean;
}

export interface BowlingVisibilityOptions {
  sectionMode: BowlingSectionMode;
  roofCutaway: boolean;
  frontWallCutaway: boolean;
  showLanesAndGear: boolean;
  showBarAndLounge: boolean;
  showArcadeAndDesk: boolean;
  showExteriorContext: boolean;
  lightingPreset: BowlingLightingPreset;
  neonIntensity: number; // 0.5 -> 1.6
}

export type BowlingUnityLightKind = 'Point' | 'Spot' | 'Area';

export interface BowlingUnityBakedLightAnchor {
  id: string;
  name: string;
  zone:
    | 'Bowling_Lanes_Deck'
    | 'Pin_Deck_Masking'
    | 'Bowler_Seating_Pit'
    | 'Front_Desk_ProShop'
    | 'Bar_And_Grille_Lounge'
    | 'Arcade_And_Pool'
    | 'Restrooms_Men_And_Women'
    | 'Woodward_Exterior_Marquee';
  kind: BowlingUnityLightKind;
  position: [number, number, number];
  direction?: [number, number, number];
  colorHex: string;
  intensity: number;
  range: number;
  spotAngleDeg?: number;
  areaSize?: [number, number];
  mode: 'Baked' | 'Mixed';
}

export interface BowlingVenueMetrics {
  triangleCount: number;
  vertexCount: number;
  meshCount: number;
  staticGroupCount: number;
  bakedLightCount: number;
  dimensionsMeters: [number, number, number];
  groups: Array<{
    name: string;
    category: 'Exterior' | 'Interior' | 'Fixtures' | 'Props';
    triangles: number;
    lightmapStatic: boolean;
  }>;
}

/**
 * Authentic Mid-Century Detroit Bowling Alley — "WOODWARD LANES" (Midtown / 8 Mile Corridor, Detroit, MI)
 * Inspired by historic Detroit alleys (Garden Bowl, Thunderbowl, Belmar) with 12 regulation lanes,
 * sunken bowler pit, raised concourse, wood-paneled Detroit bar & grille, shoe rental counter,
 * retro arcade + pool corner, and iconic Googie brick-and-neon exterior with towering 3D bowling pin pylon.
 *
 * Coordinate convention (meters, Y-up, 1u = 1m):
 *   X: -20.0 (West Bar & Grille Wall) -> +20.0 (East Arcade & Pro-Shop Wall) [40m interior width]
 *   Y:   0.0 (Main Lane Deck & Sunken Bowler Pit) -> 0.36 (Raised Concourse / Bar / Lobby) -> 5.4 (Roof Eave)
 *   Z: -19.0 (North Pinsetter Back Wall) -> +20.0 (South Woodward Ave Storefront Glass & Entry Canopy)
 */
export const BOWLING_DIMS = {
  width: 40.8,
  halfWidth: 20.4,
  interiorHalfWidth: 20.0,
  depth: 39.8,
  halfDepth: 19.9,
  northWallZ: -19.0,
  southWallZ: 20.0,
  westWallX: -20.0,
  eastWallX: 20.0,

  extWallT: 0.44,
  floorY: 0.0,
  concourseY: 0.36,
  concourseStartZ: 9.2,
  ceilingY: 5.2,
  roofDeckY: 5.65,
  parapetTopY: 6.45,
  pylonTopY: 13.8,

  // 12 Regulation Bowling Lanes (6 pairs sharing ball returns)
  laneCount: 12,
  lanePairCount: 6,
  laneWidth: 1.08,
  gutterWidth: 0.24,
  dividerWidth: 0.22,
  // Center-to-center spacing within a pair = 1.08 + 0.24 + 0.16 + 0.24 = 1.72m
  // Pair pitch = 3.84m -> 6 pairs span 23.04m centered at X = -1.6m (from -13.12m to +9.92m),
  // leaving generous 6.8m West Bar & Grille Lounge and 10.0m East Arcade/ProShop/Desk wing!
  lanesOriginX: -1.6,
  pairPitch: 3.84,
  intraPairOffset: 0.86, // each lane center +/-0.86m from pair center (ball return track sits between them)

  pinDeckBackZ: -18.2,
  headPinZ: -15.8,
  maskingFrontZ: -15.45,
  foulLineZ: 2.4, // 18.2m regulation 60ft lane length from foul line to head pin!
  approachEndZ: 5.8, // 3.4m glossy maple approach deck
  pitEndZ: 9.2, // sunken bowler seating pit from Z = 5.8 to 9.2
} as const;

export interface LaneLayoutSlot {
  laneNumber: number; // 1..12
  pairIndex: number; // 0..5
  isLeftInPair: boolean;
  centerX: number;
  pairCenterX: number;
}

/**
 * Pure deterministic layout generator for all 12 regulation lanes and 6 shared ball-return pairs.
 */
export function computeLaneLayout(): LaneLayoutSlot[] {
  const slots: LaneLayoutSlot[] = [];
  const firstPairX =
    BOWLING_DIMS.lanesOriginX - ((BOWLING_DIMS.lanePairCount - 1) * BOWLING_DIMS.pairPitch) / 2;

  for (let p = 0; p < BOWLING_DIMS.lanePairCount; p++) {
    const pairCenterX = Number((firstPairX + p * BOWLING_DIMS.pairPitch).toFixed(3));
    const leftX = Number((pairCenterX - BOWLING_DIMS.intraPairOffset).toFixed(3));
    const rightX = Number((pairCenterX + BOWLING_DIMS.intraPairOffset).toFixed(3));

    slots.push({
      laneNumber: p * 2 + 1,
      pairIndex: p,
      isLeftInPair: true,
      centerX: leftX,
      pairCenterX,
    });
    slots.push({
      laneNumber: p * 2 + 2,
      pairIndex: p,
      isLeftInPair: false,
      centerX: rightX,
      pairCenterX,
    });
  }
  return slots;
}

export const BOWLING_CAMERA_PRESETS: BowlingCameraPreset[] = [
  {
    id: 'exterior_woodward',
    label: 'Woodward Ave Hero Exterior & Googie Sign',
    shortLabel: 'Exterior',
    position: [24.5, 8.2, 41.5],
    target: [-2.0, 4.2, 16.5],
    fov: 46,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'lanes_hero',
    label: '12 Regulation Lanes & Overhead Scoring',
    shortLabel: 'Lanes',
    position: [4.2, 2.55, 11.2],
    target: [-2.5, 1.45, -11.0],
    fov: 58,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'pin_deck_closeup',
    label: 'Maple Lanes, Ball Returns & Pin Decks',
    shortLabel: 'Pin Decks',
    position: [-5.6, 1.38, 4.8],
    target: [-3.5, 0.95, -15.2],
    fov: 50,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'front_desk',
    label: 'Front Counter, Rental Shoes & Pro Shop',
    shortLabel: 'Front Desk',
    position: [4.2, 2.25, 10.6],
    target: [10.4, 1.75, 16.6],
    fov: 54,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'bar_lounge',
    label: 'Detroit Wood-Paneled Bar & Grille Lounge',
    shortLabel: 'Bar Lounge',
    position: [-10.2, 2.1, 15.8],
    target: [-18.2, 1.65, 10.2],
    fov: 56,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'arcade_corner',
    label: 'Classic Arcade, Pool Table & Trophy Case',
    shortLabel: 'Arcade',
    position: [12.8, 2.15, 11.4],
    target: [17.4, 1.45, 4.2],
    fov: 56,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'restrooms',
    label: "Men's & Women's Mid-Century Restrooms",
    shortLabel: 'Restrooms',
    position: [13.52, 1.76, -6.96],
    target: [14.70, 1.24, -14.60],
    fov: 62,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'cutaway_plan',
    label: 'Full Bowling Alley Cutaway Architecture',
    shortLabel: 'Cutaway',
    position: [26.0, 29.0, 34.0],
    target: [-0.5, 1.2, 1.5],
    fov: 44,
    suggestedRoofCutaway: true,
    suggestedFrontCutaway: true,
  },
];

export function getBowlingCameraPresetById(id: BowlingCameraId): BowlingCameraPreset {
  return BOWLING_CAMERA_PRESETS.find((c) => c.id === id) ?? BOWLING_CAMERA_PRESETS[0];
}

export function createDefaultBowlingOptions(): BowlingVisibilityOptions {
  return {
    sectionMode: 'full',
    roofCutaway: false,
    frontWallCutaway: false,
    showLanesAndGear: true,
    showBarAndLounge: true,
    showArcadeAndDesk: true,
    showExteriorContext: true,
    lightingPreset: 'league_night',
    neonIntensity: 1.0,
  };
}

/**
 * Generates deterministic Unity 6 Baked-Lighting anchors aligned to the 12 lanes,
 * recessed pin decks, bowler seating pit, front counter, bar lounge, arcade, and Woodward Ave marquee.
 */
export function buildBowlingAlleyLightAnchors(
  options: Pick<BowlingVisibilityOptions, 'neonIntensity' | 'lightingPreset'> = {
    neonIntensity: 1.0,
    lightingPreset: 'league_night',
  },
): BowlingUnityBakedLightAnchor[] {
  const mult = Math.max(0.4, Math.min(2.0, options.neonIntensity));
  const isCosmic = options.lightingPreset === 'cosmic_bowl';
  const anchors: BowlingUnityBakedLightAnchor[] = [];
  const lanes = computeLaneLayout();

  // 1. Pin Deck Recessed Spotlights (6 pair spotlights directly illuminating the white maple pins)
  for (let p = 0; p < BOWLING_DIMS.lanePairCount; p++) {
    const pairX = lanes[p * 2].pairCenterX;
    anchors.push({
      id: `pindeck_spot_p${p + 1}`,
      name: `BakedLight_PinDeck_Pair${p + 1}`,
      zone: 'Pin_Deck_Masking',
      kind: 'Spot',
      position: [pairX, 2.35, -15.65],
      direction: [0, -0.92, -0.38],
      colorHex: isCosmic ? '#c4b5fd' : '#fff8e7',
      intensity: Number((4.8 * mult).toFixed(2)),
      range: 7.5,
      spotAngleDeg: 68,
      mode: 'Baked',
    });
  }

  // 2. Lane Ceiling Acoustic Baffle Linear Area Lights (6 pairs x 2 rows = 12 Area lights)
  for (let p = 0; p < BOWLING_DIMS.lanePairCount; p++) {
    const pairX = lanes[p * 2].pairCenterX;
    for (const lz of [-9.5, -1.5]) {
      anchors.push({
        id: `lane_baffle_p${p + 1}_${Math.abs(Math.round(lz))}`,
        name: `BakedLight_LaneLinear_P${p + 1}_${lz < -5 ? 'Mid' : 'Front'}`,
        zone: 'Bowling_Lanes_Deck',
        kind: 'Area',
        position: [pairX, 4.45, lz],
        direction: [0, -1, 0],
        colorHex: isCosmic ? '#4f46e5' : '#fff0d6',
        intensity: Number(((isCosmic ? 2.4 : 3.4) * mult).toFixed(2)),
        range: 11.5,
        areaSize: [2.4, 3.2],
        mode: 'Baked',
      });
    }
  }

  // 3. Sunken Bowler Seating Pit Warm Pendants (6 Point lights)
  for (let p = 0; p < BOWLING_DIMS.lanePairCount; p++) {
    const pairX = lanes[p * 2].pairCenterX;
    anchors.push({
      id: `pit_pendant_p${p + 1}`,
      name: `BakedLight_BowlerPit_P${p + 1}`,
      zone: 'Bowler_Seating_Pit',
      kind: 'Point',
      position: [pairX, 3.35, 7.4],
      colorHex: isCosmic ? '#22d3ee' : '#ffdba8',
      intensity: Number((2.6 * mult).toFixed(2)),
      range: 9.0,
      mode: 'Baked',
    });
  }

  // 4. Front Desk, Shoe Wall & Pro Shop Area Lights (3 Area lights)
  for (const fx of [4.0, 10.5, 15.8]) {
    anchors.push({
      id: `desk_area_${Math.round(fx)}`,
      name: `BakedLight_FrontDesk_${Math.round(fx)}`,
      zone: 'Front_Desk_ProShop',
      kind: 'Area',
      position: [fx, 4.35, 15.6],
      direction: [0, -1, 0],
      colorHex: '#ffe9c4',
      intensity: Number((3.6 * mult).toFixed(2)),
      range: 12.0,
      areaSize: [2.8, 1.4],
      mode: 'Baked',
    });
  }

  // 5. Detroit Bar & Grille Lounge Warm Amber Pendants + Backbar Glow (4 Point lights)
  for (const bz of [7.5, 11.8, 16.0]) {
    anchors.push({
      id: `bar_pendant_${Math.round(bz)}`,
      name: `BakedLight_BarLounge_${Math.round(bz)}`,
      zone: 'Bar_And_Grille_Lounge',
      kind: 'Point',
      position: [-16.8, 3.05, bz],
      colorHex: '#ffbe76',
      intensity: Number((3.2 * mult).toFixed(2)),
      range: 9.5,
      mode: 'Baked',
    });
  }
  anchors.push({
    id: 'bar_backbar_glow',
    name: 'BakedLight_Backbar_LiquorShelf',
    zone: 'Bar_And_Grille_Lounge',
    kind: 'Area',
    position: [-19.3, 2.1, 11.8],
    direction: [1, 0, 0],
    colorHex: '#f59e0b',
    intensity: Number((2.8 * mult).toFixed(2)),
    range: 6.5,
    areaSize: [0.8, 6.2],
    mode: 'Baked',
  });

  // 6. Arcade & Pool Table Corner Lights (3 lights)
  anchors.push({
    id: 'pool_table_lamp',
    name: 'BakedLight_PoolTable_StainedGlass',
    zone: 'Arcade_And_Pool',
    kind: 'Spot',
    position: [15.8, 2.75, 4.4],
    direction: [0, -1, 0],
    colorHex: '#fff3cd',
    intensity: Number((4.0 * mult).toFixed(2)),
    range: 7.5,
    spotAngleDeg: 74,
    mode: 'Baked',
  });
  for (const az of [-2.5, 8.8]) {
    anchors.push({
      id: `arcade_glow_${az < 0 ? 'north' : 'south'}`,
      name: `BakedLight_Arcade_${az < 0 ? 'North' : 'South'}`,
      zone: 'Arcade_And_Pool',
      kind: 'Point',
      position: [17.4, 3.2, az],
      colorHex: isCosmic ? '#f43f5e' : '#93c5fd',
      intensity: Number((2.4 * mult).toFixed(2)),
      range: 9.0,
      mode: 'Baked',
    });
  }

  // 6b. Men's & Women's Restrooms Warm Ceiling Downlights (2 Point lights)
  for (const [rx, rId, rName] of [
    [14.3, 'mens', 'Men'],
    [17.94, 'womens', 'Women'],
  ] as Array<[number, string, string]>) {
    anchors.push({
      id: `restroom_${rId}_ceiling`,
      name: `BakedLight_Restroom_${rName}`,
      zone: 'Restrooms_Men_And_Women',
      kind: 'Point',
      position: [rx, 3.55, -12.0],
      colorHex: '#fff3d6',
      intensity: Number((3.0 * mult).toFixed(2)),
      range: 10.5,
      mode: 'Baked',
    });
  }

  // 7. Woodward Ave Exterior Canopy Downlights & Googie Pylon Uplights (6 Mixed lights)
  for (const cx of [-6.0, 0.0, 6.0]) {
    anchors.push({
      id: `canopy_downlight_${Math.round(cx)}`,
      name: `BakedLight_Canopy_${cx < 0 ? 'W' : cx > 0 ? 'E' : 'C'}`,
      zone: 'Woodward_Exterior_Marquee',
      kind: 'Spot',
      position: [cx, 3.9, 22.8],
      direction: [0, -1, 0],
      colorHex: '#ffdca8',
      intensity: Number((4.2 * mult).toFixed(2)),
      range: 12.0,
      spotAngleDeg: 78,
      mode: 'Mixed',
    });
  }
  anchors.push({
    id: 'pylon_sign_glow_front',
    name: 'BakedLight_GoogiePylon_NeonWash',
    zone: 'Woodward_Exterior_Marquee',
    kind: 'Point',
    position: [-14.2, 8.6, 25.4],
    colorHex: '#ff6b4a',
    intensity: Number((5.2 * mult).toFixed(2)),
    range: 18.0,
    mode: 'Mixed',
  });
  for (const px of [-16.0, 16.0]) {
    anchors.push({
      id: `parking_pole_${px < 0 ? 'W' : 'E'}`,
      name: `BakedLight_ParkingPole_${px < 0 ? 'West' : 'East'}`,
      zone: 'Woodward_Exterior_Marquee',
      kind: 'Spot',
      position: [px, 7.6, 33.5],
      direction: [0, -0.92, -0.38],
      colorHex: '#ffcf86',
      intensity: Number((4.8 * mult).toFixed(2)),
      range: 24.0,
      spotAngleDeg: 82,
      mode: 'Mixed',
    });
  }

  return anchors;
}
