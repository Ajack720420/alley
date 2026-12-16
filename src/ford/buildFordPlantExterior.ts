import * as THREE from 'three';
import { FORD_DIMS } from './fordPlantSpecs';
import { FordPlantMaterials } from './fordPlantMaterials';
import { buildAutoRackRailcar, buildFordPickupTruck } from './fordPlantProps';

export interface BuiltFordExterior {
  exteriorRoot: THREE.Group;
  frontWallGroup: THREE.Group;
  roofGroup: THREE.Group;
  contextGroup: THREE.Group;
}

export function buildFordPlantExterior(mats: FordPlantMaterials): BuiltFordExterior {
  const exteriorRoot = new THREE.Group();
  exteriorRoot.name = 'Static_Exterior_FordRougeShell';

  const frontWallGroup = new THREE.Group();
  frontWallGroup.name = 'Static_Exterior_MillerRdFrontWall';
  exteriorRoot.add(frontWallGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = 'Static_Exterior_SawtoothRoof';
  exteriorRoot.add(roofGroup);

  const contextGroup = new THREE.Group();
  contextGroup.name = 'Context_MillerRd_And_Powerhouse';

  const w = FORD_DIMS.width; // 110.0
  const d = FORD_DIMS.depth; // 110.0
  const hw = FORD_DIMS.halfWidth; // 55.0
  const hd = FORD_DIMS.halfDepth; // 55.0
  const eaveY = FORD_DIMS.eaveY; // 13.0
  const parapetY = FORD_DIMS.parapetY; // 14.0
  const wallT = FORD_DIMS.extWallT; // 0.62

  const addBox = (
    parent: THREE.Group,
    bw: number,
    bh: number,
    bd: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    castShadow = true,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // =========================================================================
  // 1. SOUTH MILLER RD FRONT FACADE (110m Albert Kahn Brick Piers + Steel-Sash Curtain Windows)
  // =========================================================================
  const fz = FORD_DIMS.southWallZ; // +55.0

  // Continuous brick lower plinth + limestone water-table sill on left & right wings (outboard of ±11.5m portal)
  for (const [sx, sw] of [
    [-33.25, 43.5],
    [33.25, 43.5],
  ] as const) {
    // Brick base plinth (0 -> 1.7m)
    addBox(frontWallGroup, sw, 1.7, wallT, sx, 0.85, fz, mats.kilnBrick);
    // Limestone water-table sill
    addBox(frontWallGroup, sw + 0.16, 0.28, wallT + 0.18, sx, 1.82, fz, mats.limestone);
    // Floor-to-eave Kahn steel-sash industrial curtain glass (1.96 -> 12.1m)
    addBox(frontWallGroup, sw - 1.4, 10.14, 0.16, sx, 7.03, fz, mats.kahnWindowGlass, false);
    // Brick & limestone frieze parapet (12.1 -> 14.0m)
    addBox(frontWallGroup, sw, 1.8, wallT, sx, 13.0, fz, mats.kilnBrick);
    addBox(frontWallGroup, sw + 0.14, 0.28, wallT + 0.22, sx, parapetY, fz, mats.limestone);
  }

  // Central Portal Surround (X = -11.5 -> +11.5): Monumental Art-Deco Entrance Frame
  addBox(frontWallGroup, 23.0, 1.8, wallT, 0, 13.0, fz, mats.kilnBrick);
  addBox(frontWallGroup, 23.2, 0.28, wallT + 0.22, 0, parapetY, fz, mats.limestone);

  // Monumental Vertical Kahn Brick Pilasters along the 110m Miller Rd facade
  for (const px of [-54.2, -45.2, -36.0, -26.8, -17.6, -11.4, 11.4, 17.6, 26.8, 36.0, 45.2, 54.2]) {
    addBox(frontWallGroup, 1.15, parapetY, wallT + 0.34, px, parapetY * 0.5, fz + 0.06, mats.kilnBrick);
    addBox(frontWallGroup, 1.32, 0.42, wallT + 0.48, px, parapetY + 0.08, fz + 0.06, mats.limestone);
  }

  // Secondary vertical steel mullions dividing the wide curtain glass bays
  for (const mx of [-49.7, -40.6, -31.4, -22.2, -14.5, 14.5, 22.2, 31.4, 40.6, 49.7]) {
    addBox(frontWallGroup, 0.18, 10.2, 0.26, mx, 7.04, fz + 0.05, mats.structuralSteel);
  }
  // Horizontal steel transom rails across the 110m curtain glass
  for (const ty of [4.5, 7.3, 10.1]) {
    addBox(frontWallGroup, 108.4, 0.2, 0.28, 0, ty, fz + 0.06, mats.structuralSteel);
  }

  // Center Vestibule Portal Canopy & Iconic Backlit Ford Rouge Architectural Sign
  addBox(frontWallGroup, 21.6, 6.0, 0.18, 0, 9.1, fz, mats.kahnWindowGlass, false);
  for (const vx of [-6.8, 6.8]) {
    addBox(frontWallGroup, 4.2, 6.0, wallT + 0.24, vx, 3.0, fz, mats.kilnBrick);
    addBox(frontWallGroup, 4.4, 0.36, wallT + 0.36, vx, 6.1, fz, mats.limestone);
  }
  // Grand double-height glass entrance vestibule
  addBox(frontWallGroup, 9.4, 4.8, 0.18, 0, 2.4, fz + 0.12, mats.controlRoomGlass, false);
  for (const dx of [-4.6, -2.3, 0.0, 2.3, 4.6]) {
    addBox(frontWallGroup, 0.14, 4.8, 0.26, dx, 2.4, fz + 0.12, mats.chromeHardware);
  }

  // Projecting Steel Canopy Marquee at Y = 6.2m (23.0m wide x 5.4m deep)
  addBox(frontWallGroup, 23.0, 0.46, 5.4, 0, 6.2, fz + 2.6, mats.structuralSteel);
  addBox(frontWallGroup, 23.2, 0.16, 5.55, 0, 6.5, fz + 2.6, mats.limestone);
  // Tension tie-rods supporting canopy outboard of sign cabinet
  for (const rx of [-10.6, 10.6]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 5.8, 8), mats.chromeHardware);
    rod.position.set(rx, 8.35, fz + 2.35);
    rod.rotation.x = 0.78;
    frontWallGroup.add(rod);
  }

  // Iconic Backlit "FORD ROUGE · DEARBORN ASSEMBLY" Facade Sign (18.4m x 4.2m)
  const signBacking = addBox(frontWallGroup, 18.8, 4.35, 0.36, 0, 9.25, fz + 0.34, mats.structuralSteel);
  signBacking.name = 'Exterior_FordPortalSignBacking';
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(18.2, 4.0), mats.fordPortalSignMat);
  signFace.position.set(0, 9.25, fz + 0.54);
  signFace.name = 'Exterior_FordPortalSignFace';
  frontWallGroup.add(signFace);

  // Famous Dearborn Truck Plant Living Green Sedum Roof Edge Band along South Roof
  addBox(frontWallGroup, 108.5, 0.55, 4.2, 0, parapetY + 0.18, fz - 1.65, mats.livingRoof);

  // =========================================================================
  // 2. EAST, NORTH & WEST PERIMETER WALLS (110m Brick + Ribbon Glass + Shipping Bays)
  // =========================================================================
  // --- EAST WALL (X = +55.0): Brick piers + Kahn ribbon glass + 6 Shipping Roll-Up Bays ---
  const ex = FORD_DIMS.eastWallX; // +55.0
  addBox(exteriorRoot, wallT, 1.8, d, ex, 13.0, 0, mats.kilnBrick);
  addBox(exteriorRoot, wallT + 0.22, 0.28, d + 0.2, ex, parapetY, 0, mats.limestone);
  addBox(exteriorRoot, 0.16, 5.9, d - 2.0, ex, 9.15, 0, mats.kahnWindowGlass, false);

  // Lower wall masonry segments framing 6 East Shipping Bays (bays at Z = -42, -26, -10, +6, +22, +38; width 5.2m)
  for (const [sz, sd] of [
    [-49.8, 10.4],
    [-34.0, 10.8],
    [-18.0, 10.8],
    [-2.0, 10.8],
    [14.0, 10.8],
    [30.0, 10.8],
    [47.8, 14.4],
  ] as const) {
    addBox(exteriorRoot, wallT, 6.2, sd, ex, 3.1, sz, mats.kilnBrick);
    addBox(exteriorRoot, wallT + 0.16, 0.28, sd, ex, 6.2, sz, mats.limestone);
  }
  for (const [idx, bayZ] of [-42.0, -26.0, -10.0, 6.0, 22.0, 38.0].entries()) {
    addBox(exteriorRoot, 0.2, 4.6, 5.2, ex - 0.06, 2.3, bayZ, mats.rollDoorMetal);
    addBox(exteriorRoot, wallT + 0.2, 0.34, 5.7, ex, 4.78, bayZ, mats.limestone);
    if (idx === 2 || idx === 4) {
      const baySign = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.2), mats.shippingBaySignMat);
      baySign.rotation.y = Math.PI * 0.5;
      baySign.position.set(ex + 0.42, 5.5, bayZ);
      exteriorRoot.add(baySign);
    }
  }
  for (const pz of [-54.2, -45.5, -34.0, -22.0, -10.0, 0.0, 10.0, 22.0, 34.0, 45.5, 54.2]) {
    addBox(exteriorRoot, wallT + 0.34, parapetY, 1.1, ex + 0.06, parapetY * 0.5, pz, mats.kilnBrick);
  }

  // --- NORTH WALL (Z = -55.0): Dual Final Truck Roll-Out Portal Gates aligned to Line 1 & Line 2 ---
  const nz = FORD_DIMS.northWallZ; // -55.0
  addBox(exteriorRoot, w, 1.8, wallT, 0, 13.0, nz, mats.kilnBrick);
  addBox(exteriorRoot, w + 0.2, 0.28, wallT + 0.22, 0, parapetY, nz, mats.limestone);
  addBox(exteriorRoot, w - 2.0, 5.9, 0.16, 0, 9.15, nz, mats.kahnWindowGlass, false);

  // Lower masonry segments framing dual roll-out doors at X = -8.0 and X = +8.0 (6.0m wide each)
  for (const [wx, wd] of [
    [-33.0, 44.0],
    [0.0, 10.0],
    [33.0, 44.0],
  ] as const) {
    addBox(exteriorRoot, wd, 6.2, wallT, wx, 3.1, nz, mats.kilnBrick);
    addBox(exteriorRoot, wd, 0.28, wallT + 0.16, wx, 6.2, nz, mats.limestone);
  }
  for (const gateX of [FORD_DIMS.line1X, FORD_DIMS.line2X]) {
    addBox(exteriorRoot, 6.0, 4.8, 0.2, gateX, 2.4, nz + 0.06, mats.rollDoorMetal);
    addBox(exteriorRoot, 6.6, 0.38, wallT + 0.24, gateX, 4.98, nz, mats.limestone);
  }
  for (const px of [-54.2, -45.2, -36.0, -26.8, -17.6, -11.5, -4.5, 4.5, 11.5, 17.6, 26.8, 36.0, 45.2, 54.2]) {
    addBox(exteriorRoot, 1.1, parapetY, wallT + 0.34, px, parapetY * 0.5, nz - 0.06, mats.kilnBrick);
  }

  // --- WEST WALL (X = -55.0): Rail Receiving Docks + Brick & Kahn Glazing ---
  const wx = FORD_DIMS.westWallX; // -55.0
  addBox(exteriorRoot, wallT, 1.8, d, wx, 13.0, 0, mats.kilnBrick);
  addBox(exteriorRoot, wallT + 0.22, 0.28, d + 0.2, wx, parapetY, 0, mats.limestone);
  addBox(exteriorRoot, 0.16, 5.9, d - 2.0, wx, 9.15, 0, mats.kahnWindowGlass, false);

  for (const [sz, sd] of [
    [-46.0, 18.0],
    [-21.0, 20.0],
    [9.0, 28.0],
    [42.0, 26.0],
  ] as const) {
    addBox(exteriorRoot, wallT, 6.2, sd, wx, 3.1, sz, mats.kilnBrick);
    addBox(exteriorRoot, wallT + 0.16, 0.28, sd, wx, 6.2, sz, mats.limestone);
  }
  for (const bayZ of [-34.0, -8.0, 26.0]) {
    addBox(exteriorRoot, 0.2, 4.6, 6.0, wx + 0.06, 2.3, bayZ, mats.rollDoorMetal);
    addBox(exteriorRoot, wallT + 0.2, 0.34, 6.5, wx, 4.78, bayZ, mats.limestone);
  }
  for (const pz of [-54.2, -40.5, -27.0, -13.5, 0.0, 13.5, 27.0, 40.5, 54.2]) {
    addBox(exteriorRoot, wallT + 0.34, parapetY, 1.1, wx - 0.06, parapetY * 0.5, pz, mats.kilnBrick);
  }

  // =========================================================================
  // 3. ALBERT KAHN NORTH-FACING SAWTOOTH MONITOR ROOF (8 Bays across 110m Z)
  // =========================================================================
  const bayCount = 8;
  const baySpanZ = d / bayCount; // 13.75m per sawtooth bay
  const slopeRunZ = baySpanZ - 0.7;
  const riseY = FORD_DIMS.sawtoothPeakY - eaveY; // 3.0m
  const slopeLen = Math.hypot(slopeRunZ, riseY);
  const slopeAngle = Math.atan2(riseY, slopeRunZ);

  for (let i = 0; i < bayCount; i++) {
    const zNorth = -hd + i * baySpanZ;
    const zSouth = zNorth + baySpanZ;

    // Vertical North-facing clerestory daylight glass monitor
    addBox(
      roofGroup,
      108.5,
      riseY,
      0.16,
      0,
      eaveY + riseY * 0.5,
      zNorth + 0.35,
      mats.kahnWindowGlass,
      false,
    );
    // Steel monitor mullions aligned along X
    for (const mx of [-53.5, -36.0, -18.0, 0.0, 18.0, 36.0, 53.5]) {
      addBox(roofGroup, 0.2, riseY + 0.14, 0.28, mx, eaveY + riseY * 0.5, zNorth + 0.35, mats.structuralSteel);
    }

    // Sloped corrugated Galvalume sawtooth deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(109.0, 0.26, slopeLen),
      mats.corrugatedMetal,
    );
    deck.position.set(0, eaveY + riseY * 0.5, (zNorth + 0.35 + zSouth) * 0.5);
    deck.rotation.x = slopeAngle;
    deck.castShadow = true;
    deck.receiveShadow = true;
    roofGroup.add(deck);

    // Solid East/West sawtooth end-wall flashing wedges closing side gaps completely
    addBox(roofGroup, 0.42, riseY, baySpanZ * 0.98, -54.7, eaveY + riseY * 0.5, zNorth + baySpanZ * 0.5, mats.structuralSteel);
    addBox(roofGroup, 0.42, riseY, baySpanZ * 0.98, 54.7, eaveY + riseY * 0.5, zNorth + baySpanZ * 0.5, mats.structuralSteel);
  }

  // Living Green Sedum Roof Strip on South roof apron above portal
  addBox(roofGroup, 107.6, 0.24, 5.2, 0, eaveY + 0.52, fz - 2.8, mats.livingRoof);

  // Rooftop Industrial Air-Handler Penthouses & Galvanized Exhaust Ducts (4 clusters)
  for (const [ax, az] of [
    [-34.0, 18.0],
    [34.0, -18.0],
    [-24.0, -32.0],
    [24.0, 28.0],
  ] as const) {
    addBox(roofGroup, 7.2, 2.4, 5.6, ax, eaveY + 2.8, az, mats.corrugatedMetal);
    addBox(roofGroup, 7.5, 0.24, 5.9, ax, eaveY + 4.08, az, mats.structuralSteel);
    for (const fx of [-1.8, 1.8]) {
      const fanStack = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 1.65, 14), mats.hvacDuct);
      fanStack.position.set(ax + fx, eaveY + 4.9, az);
      roofGroup.add(fanStack);
    }
  }

  // =========================================================================
  // 4. EXTERIOR CONTEXT: POWERHOUSE ANNEX, 42m SMOKESTACKS, RAIL SPUR & MILLER RD CAMPUS
  // =========================================================================
  // Grounded 650m Miller Rd Asphalt Horizon (y = -0.05)
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(650, 650), mats.asphaltDrive);
  yard.rotation.x = -Math.PI * 0.5;
  yard.position.y = -0.05;
  yard.receiveShadow = true;
  yard.name = 'Exterior_MillerRd_AsphaltHorizon';
  contextGroup.add(yard);

  // Concrete Miller Rd Curb & Pedestrian Sidewalk Apron along 110m South facade
  addBox(contextGroup, 126.0, 0.16, 8.5, 0, 0.03, fz + 4.3, mats.concreteSidewalk, false);
  // Concrete shipping & rail loading aprons along East & West walls
  addBox(contextGroup, 18.0, 0.14, 114.0, ex + 9.0, 0.02, 0, mats.concreteSidewalk, false);
  addBox(contextGroup, 24.0, 0.14, 114.0, wx - 12.0, 0.02, 0, mats.concreteSidewalk, false);

  // Crosswalk yellow safety stripes at Miller Rd entrance
  for (let i = -5; i <= 5; i++) {
    addBox(contextGroup, 0.72, 0.025, 3.2, i * 1.45, 0.12, fz + 6.4, mats.safetyYellow, false);
  }

  // Yellow Steel Security Bollards framing Portal & East Shipping Bays
  for (const bx of [-6.0, -4.6, 4.6, 6.0]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.25, 10), mats.safetyYellow);
    b.position.set(bx, 0.72, fz + 5.8);
    b.castShadow = true;
    contextGroup.add(b);
  }
  for (const bz of [-45.5, -38.5, -29.5, -22.5, -13.5, -6.5, 2.5, 9.5, 18.5, 25.5, 34.5, 41.5]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.25, 10), mats.safetyYellow);
    b.position.set(ex + 0.9, 0.7, bz);
    b.castShadow = true;
    contextGroup.add(b);
  }

  // Twin-Arm Industrial Streetlamps along Miller Rd South Drive (clear of central portal)
  for (const lx of [-46.0, -28.0, -15.0, 15.0, 28.0, 46.0]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 8.8, 10), mats.structuralSteel);
    pole.position.set(lx, 4.4, fz + 10.5);
    pole.castShadow = true;
    contextGroup.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.12), mats.structuralSteel);
    arm.position.set(lx, 8.75, fz + 10.5);
    contextGroup.add(arm);

    for (const ax of [-0.9, 0.9]) {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.34), mats.streetLampLedMat);
      head.position.set(lx + ax, 8.62, fz + 10.5);
      contextGroup.add(head);
    }
  }

  // --- WEST FREIGHT RAIL SIDING SPUR (X = -60.5) & 3 ENCLOSED AUTO-RACK RAILCARS ---
  const railX = -60.5;
  addBox(contextGroup, 3.8, 0.1, 106.0, railX, 0.12, 0, mats.chassisFrameBlack, false);
  for (let tz = -51.0; tz <= 51.0; tz += 1.65) {
    addBox(contextGroup, 2.6, 0.08, 0.24, railX, 0.18, tz, mats.skilletDeckMat, false);
  }
  for (const rx of [railX - 0.72, railX + 0.72]) {
    addBox(contextGroup, 0.11, 0.14, 106.0, rx, 0.26, 0, mats.chromeHardware, false);
  }

  for (const [cz, mat, label] of [
    [34.0, mats.truckPaintBlue, 'Context_AutoRackRailcar_NorthBlue'],
    [12.0, mats.safetyYellow, 'Context_AutoRackRailcar_MidYellow'],
    [-38.0, mats.corrugatedMetal, 'Context_AutoRackRailcar_SouthSilver'],
  ] as const) {
    const railcar = buildAutoRackRailcar(mats, mat, label);
    railcar.position.set(railX, 0.22, cz);
    contextGroup.add(railcar);
  }

  // --- HISTORIC FORD ROUGE POWERHOUSE ANNEX (X = -72.0, Z = -14.0) ---
  const phX = FORD_DIMS.powerhouseCenterX; // -72.0
  const phZ = FORD_DIMS.powerhouseCenterZ; // -14.0
  const phW = 15.0;
  const phH = 18.5;
  const phD = 28.0;

  addBox(contextGroup, phW, phH, phD, phX, phH * 0.5, phZ, mats.kilnBrick);
  addBox(contextGroup, phW + 0.65, 0.48, phD + 0.65, phX, phH + 0.15, phZ, mats.limestone);
  addBox(contextGroup, phW - 1.0, 2.1, phD - 1.0, phX, phH + 1.35, phZ, mats.corrugatedMetal);

  // Tall Albert Kahn Turbine-Hall Vertical Glazed Windows on Powerhouse South & West walls
  for (const wOffsetZ of [-9.5, -4.8, 0.0, 4.8, 9.5]) {
    addBox(contextGroup, 0.28, 12.2, 3.2, phX - phW * 0.5 - 0.05, 8.8, phZ + wOffsetZ, mats.kahnWindowGlass, false);
  }
  for (const wOffsetX of [-4.0, 4.0]) {
    addBox(contextGroup, 3.2, 12.2, 0.28, phX + wOffsetX, 8.8, phZ + phD * 0.5 + 0.05, mats.kahnWindowGlass, false);
  }

  // Elevated Utility Steam & Conduit Pipe Bridge linking Powerhouse (-64.5) -> Main Plant West Wall (-55.0)
  addBox(contextGroup, 9.6, 1.5, 2.8, -59.75, 9.5, phZ, mats.structuralSteel);
  for (const py of [9.15, 9.85]) {
    for (const pz of [-0.65, 0.65]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 10.6, 10), mats.conduitGalvanized);
      pipe.rotation.z = Math.PI * 0.5;
      pipe.position.set(-59.75, py, phZ + pz);
      contextGroup.add(pipe);
    }
  }

  // --- TWIN 42.0M TAPERED KILN-BRICK ROUGE SMOKESTACKS (grounded beside Powerhouse West wall) ---
  for (const [idx, stackZ] of [-22.0, -6.0].entries()) {
    const sx = phX - phW * 0.5 - 3.8; // -83.3m, visibly grounded beside Powerhouse
    const basePedestal = addBox(contextGroup, 5.4, 7.5, 5.4, sx, 3.75, stackZ, mats.kilnBrick);
    basePedestal.name = `Exterior_PowerhouseStackPedestal_${idx + 1}`;
    addBox(contextGroup, 5.8, 0.45, 5.8, sx, 7.6, stackZ, mats.limestone);
    // Horizontal steel flue breeching duct linking boiler hall into stack pedestal
    addBox(contextGroup, 4.2, 2.4, 2.4, sx + 3.4, 5.6, stackZ, mats.structuralSteel);

    // Tapered brick shaft rising from Y = 7.5m to 41.2m (height 33.7m)
    const stackH = 33.7;
    const rBot = 2.45;
    const rTop = 1.48;
    const stackShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, stackH, 24),
      mats.kilnBrick,
    );
    stackShaft.position.set(sx, 7.5 + stackH * 0.5, stackZ);
    stackShaft.castShadow = true;
    stackShaft.receiveShadow = true;
    stackShaft.name = `Exterior_PowerhouseSmokestack_${idx + 1}`;
    contextGroup.add(stackShaft);

    // Cast-iron structural tension bands every 5.0m
    for (let by = 11.0; by <= 38.5; by += 5.0) {
      const frac = (by - 7.5) / stackH;
      const r = rBot + (rTop - rBot) * frac + 0.045;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.2, 24), mats.chassisFrameBlack);
      band.position.set(sx, by, stackZ);
      contextGroup.add(band);
    }

    // Corbelled limestone & iron crown cap at 41.5m + red aviation beacon at 42.1m
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.52, 1.05, 24), mats.limestone);
    crown.position.set(sx, 41.45, stackZ);
    contextGroup.add(crown);

    const flueHole = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.18, 18), mats.chassisFrameBlack);
    flueHole.position.set(sx, 41.94, stackZ);
    contextGroup.add(flueHole);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mats.beaconRedMat);
    beacon.position.set(sx + 1.65, 42.1, stackZ);
    contextGroup.add(beacon);
  }

  // 4 Finished Ford Pickups staged outside the East Shipping Roll-Out Apron
  const stagedTrucks: Array<[number, THREE.MeshPhysicalMaterial, string]> = [
    [-26.0, mats.truckPaintBlue, 'Exterior_FinishedTruck_Apron1'],
    [-10.0, mats.truckPaintRed, 'Exterior_FinishedTruck_Apron2'],
    [6.0, mats.truckPaintWhite, 'Exterior_FinishedTruck_Apron3'],
    [22.0, mats.truckPaintGray, 'Exterior_FinishedTruck_Apron4'],
  ];
  for (const [tz, paint, label] of stagedTrucks) {
    const parked = buildFordPickupTruck(mats, 'finished', paint, label);
    parked.position.set(ex + 9.2, 0.09, tz);
    parked.rotation.y = Math.PI;
    contextGroup.add(parked);
  }

  exteriorRoot.add(contextGroup);

  return {
    exteriorRoot,
    frontWallGroup,
    roofGroup,
    contextGroup,
  };
}
