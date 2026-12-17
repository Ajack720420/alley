import * as THREE from 'three';
import { BOWLING_DIMS } from './bowlingAlleySpecs';
import { BowlingAlleyMaterials } from './bowlingAlleyMaterials';

export interface BuiltBowlingExterior {
  exteriorRoot: THREE.Group;
  frontWallGroup: THREE.Group;
  roofGroup: THREE.Group;
  contextGroup: THREE.Group;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  name: string,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.name = name;
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

/**
 * Builds a regulation-silhouette Bowling Pin using LatheGeometry (reusable for both giant Googie sign & interior pins).
 */
export function createBowlingPinGeometry(height = 0.381, radialSegs = 16): THREE.LatheGeometry {
  const s = height / 0.381;
  // Regulation USBC bowling pin profile (radius, y) in meters
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.0285 * s, 0.0),
    new THREE.Vector2(0.044 * s, 0.042 * s),
    new THREE.Vector2(0.058 * s, 0.095 * s),
    new THREE.Vector2(0.0605 * s, 0.132 * s), // belly
    new THREE.Vector2(0.052 * s, 0.178 * s),
    new THREE.Vector2(0.036 * s, 0.224 * s),
    new THREE.Vector2(0.024 * s, 0.262 * s), // neck
    new THREE.Vector2(0.0255 * s, 0.292 * s),
    new THREE.Vector2(0.0325 * s, 0.326 * s), // head
    new THREE.Vector2(0.031 * s, 0.356 * s),
    new THREE.Vector2(0.018 * s, 0.376 * s),
    new THREE.Vector2(0.0, 0.381 * s),
  ];
  return new THREE.LatheGeometry(pts, radialSegs);
}

/**
 * Builds a realistic multi-part Detroit sedan/coupe parked in the bowling alley parking lot.
 */
function buildParkedDetroitCar(
  bodyMat: THREE.Material,
  mats: BowlingAlleyMaterials,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Lower body shell
  addBox(g, 1.92, 0.54, 4.75, 0, 0.56, 0, bodyMat, `${name}_BodyLower`);
  // Sculpted hood & trunk deck
  addBox(g, 1.84, 0.18, 1.55, 0, 0.88, 1.48, bodyMat, `${name}_Hood`);
  addBox(g, 1.84, 0.18, 1.12, 0, 0.88, -1.68, bodyMat, `${name}_Trunk`);
  // Greenhouse cabin
  addBox(g, 1.58, 0.52, 2.05, 0, 1.12, -0.18, bodyMat, `${name}_RoofCabin`);
  addBox(g, 1.62, 0.42, 1.88, 0, 1.09, -0.18, mats.carGlass, `${name}_SideGlass`, false, false);
  // Sloped windshield & rear window
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.54, 0.08), mats.carGlass);
  frontGlass.position.set(0, 1.09, 0.86);
  frontGlass.rotation.x = -0.52;
  g.add(frontGlass);
  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.5, 0.08), mats.carGlass);
  rearGlass.position.set(0, 1.09, -1.2);
  rearGlass.rotation.x = 0.55;
  g.add(rearGlass);

  // Chrome bumpers, grille, side mirrors & Michigan license plate
  addBox(g, 1.96, 0.16, 0.18, 0, 0.38, 2.38, mats.chromeMetal, `${name}_FrontBumper`);
  addBox(g, 1.96, 0.16, 0.18, 0, 0.38, -2.38, mats.chromeMetal, `${name}_RearBumper`);
  addBox(g, 1.24, 0.24, 0.08, 0, 0.62, 2.38, mats.darkAnodizedMetal, `${name}_Grille`);
  addBox(g, 0.34, 0.17, 0.03, 0, 0.56, -2.4, mats.porcelainCream, `${name}_LicensePlate`, false, false);
  for (const sx of [-0.98, 0.98]) {
    addBox(g, 0.14, 0.11, 0.16, sx, 0.94, 0.52, bodyMat, `${name}_SideMirror_${sx > 0 ? 'R' : 'L'}`);
  }
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.22, 8), mats.chromeMetal);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(0.55, 0.28, -2.44);
  g.add(exhaust);
  // Headlights & Taillights
  for (const sx of [-0.68, 0.68]) {
    addBox(g, 0.34, 0.14, 0.08, sx, 0.64, 2.38, mats.warmLampEmissive, `${name}_Headlight`, false, false);
    addBox(g, 0.42, 0.13, 0.08, sx, 0.66, -2.38, mats.neonRedTube, `${name}_Taillight`, false, false);
  }

  // 4 Wheels + Chrome Rims
  const tireGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 16);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.27, 12);
  rimGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.92, 0.92]) {
    for (const wz of [-1.42, 1.46]) {
      const tire = new THREE.Mesh(tireGeo, mats.tireRubber);
      tire.position.set(wx, 0.35, wz);
      tire.castShadow = true;
      g.add(tire);
      const rim = new THREE.Mesh(rimGeo, mats.chromeMetal);
      rim.position.set(wx, 0.35, wz);
      g.add(rim);
    }
  }

  // Ground contact AO shadow
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 5.3), mats.aoCircleMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.set(0, 0.015, 0);
  g.add(ao);

  return g;
}

/**
 * Builds the towering Detroit mid-century Googie roadside pylon sign with twin chrome columns,
 * boomerang neon fins, backlit "WOODWARD LANES" cabinet, and giant 3D Bowling Pin + Ball crown!
 */
function buildGoogiePylonSign(mats: BowlingAlleyMaterials): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Landmark_GoogiePylonSign_WoodwardLanes';

  // Brick planter pedestal base
  addBox(g, 4.6, 0.95, 1.85, 0, 0.475, 0, mats.detroitBrick, 'Pylon_BrickBase');
  addBox(g, 4.82, 0.14, 2.05, 0, 0.98, 0, mats.limestoneTrim, 'Pylon_BaseCoping');
  // Small planter shrubs
  for (const sx of [-1.65, -0.9, 0.9, 1.65]) {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), mats.evergreenShrub);
    bush.scale.set(1.15, 0.72, 0.95);
    bush.position.set(sx, 1.24, 0.2);
    bush.castShadow = true;
    g.add(bush);
  }

  // Twin steel structural pylon masts rising to y = 10.6m
  const poleGeo = new THREE.CylinderGeometry(0.18, 0.22, 9.8, 16);
  for (const px of [-1.15, 1.15]) {
    const pole = new THREE.Mesh(poleGeo, mats.chromeMetal);
    pole.position.set(px, 5.8, 0);
    pole.castShadow = true;
    g.add(pole);
  }
  // Cross tie struts
  for (const py of [2.4, 3.6, 10.1]) {
    addBox(g, 2.5, 0.16, 0.18, 0, py, 0, mats.darkAnodizedMetal, `Pylon_Tie_${py}`);
  }

  // Sculpted mid-century boomerang side fins
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(1.25, 1.4);
  finShape.lineTo(0.85, 5.8);
  finShape.lineTo(0, 6.2);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });
  const rightFin = new THREE.Mesh(finGeo, mats.porcelainRed);
  rightFin.position.set(1.78, 3.8, -0.11);
  rightFin.castShadow = true;
  g.add(rightFin);
  const leftFin = new THREE.Mesh(finGeo, mats.porcelainRed);
  leftFin.scale.x = -1;
  leftFin.position.set(-1.78, 3.8, -0.11);
  leftFin.castShadow = true;
  g.add(leftFin);

  // Main double-sided illuminated sign cabinet (3.6m W x 6.1m H x 0.76m D)
  addBox(g, 3.65, 6.15, 0.72, 0, 7.05, 0, mats.darkAnodizedMetal, 'Pylon_CabinetBody');
  // Front & back glowing faces
  for (const fz of [0.375, -0.375]) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.42, 5.9), mats.pylonSignMat);
    face.position.set(0, 7.05, fz);
    if (fz < 0) face.rotation.y = Math.PI;
    face.name = fz > 0 ? 'Pylon_SignFace_Front' : 'Pylon_SignFace_Back';
    g.add(face);
  }

  // Glowing neon border tubing around sign cabinet
  const vNeonGeo = new THREE.CylinderGeometry(0.04, 0.04, 6.15, 8);
  const hNeonGeo = new THREE.CylinderGeometry(0.04, 0.04, 3.7, 8);
  hNeonGeo.rotateZ(Math.PI / 2);
  for (const nz of [0.4, -0.4]) {
    for (const nx of [-1.84, 1.84]) {
      const vt = new THREE.Mesh(vNeonGeo, mats.neonCyanTube);
      vt.position.set(nx, 7.05, nz);
      g.add(vt);
    }
    for (const ny of [4.0, 10.12]) {
      const ht = new THREE.Mesh(hNeonGeo, mats.neonRedTube);
      ht.position.set(0, ny, nz);
      g.add(ht);
    }
  }

  // Giant Hero 3D Sculpted Bowling Pin & Bowling Ball crowning the top of the pylon!
  const pinGroup = new THREE.Group();
  pinGroup.position.set(-0.42, 10.15, 0);
  pinGroup.rotation.z = 0.16;
  const giantPinGeo = createBowlingPinGeometry(3.55, 24);
  const giantPin = new THREE.Mesh(giantPinGeo, mats.pinMapleWhite);
  giantPin.name = 'Pylon_Giant3DBowlingPin';
  giantPin.castShadow = true;
  pinGroup.add(giantPin);
  // Twin iconic red neck stripes on the giant pin
  for (const ry of [2.42, 2.66]) {
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.245, 0.245, 0.12, 20),
      mats.pinStripeRed,
    );
    stripe.position.y = ry;
    pinGroup.add(stripe);
  }
  g.add(pinGroup);

  // Giant glossy 3D red-pearl bowling ball beside the pin
  const giantBall = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18), mats.ballRedPearl);
  giantBall.position.set(1.05, 11.05, 0.15);
  giantBall.castShadow = true;
  giantBall.name = 'Pylon_Giant3DBowlingBall';
  g.add(giantBall);
  // 3 finger holes on the giant ball
  const holeGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12);
  holeGeo.rotateX(Math.PI / 2);
  for (const [hx, hy] of [
    [-0.18, 0.24],
    [0.18, 0.24],
    [0.0, -0.14],
  ]) {
    const hole = new THREE.Mesh(holeGeo, mats.darkAnodizedMetal);
    hole.position.set(1.05 + hx, 11.05 + hy, 1.07);
    g.add(hole);
  }

  // Orbiting Googie neon starburst ring around the giant pin
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.045, 10, 32), mats.neonAmberTube);
  ring.position.set(0.25, 11.4, 0);
  ring.rotation.set(1.22, 0.25, -0.2);
  g.add(ring);

  return g;
}

export function buildBowlingExterior(mats: BowlingAlleyMaterials): BuiltBowlingExterior {
  const exteriorRoot = new THREE.Group();
  exteriorRoot.name = 'Static_Exterior_WoodwardLanesShell';

  const frontWallGroup = new THREE.Group();
  frontWallGroup.name = 'Static_Exterior_WoodwardFrontFacade';
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Static_Exterior_RoofDeckAndHVAC';
  const contextGroup = new THREE.Group();
  contextGroup.name = 'Context_WoodwardParkingLotAndPylon';

  const hw = BOWLING_DIMS.halfWidth; // 20.4
  const northZ = BOWLING_DIMS.northWallZ; // -19.0
  const southZ = BOWLING_DIMS.southWallZ; // +20.0
  const wallT = BOWLING_DIMS.extWallT; // 0.44
  const wallH = BOWLING_DIMS.parapetTopY; // 6.45

  // =========================================================================
  // 1. SIDE & REAR BRICK ENVELOPE WALLS (West, East, North)
  // =========================================================================
  const sideShellGroup = new THREE.Group();
  sideShellGroup.name = 'Static_Exterior_BrickEnvelope';

  // West brick wall (x = -20.22)
  addBox(sideShellGroup, wallT, wallH, 39.44, -hw + wallT / 2, wallH / 2, 0.5, mats.detroitBrick, 'ExtWall_WestBrick');
  // East brick wall (x = +20.22)
  addBox(sideShellGroup, wallT, wallH, 39.44, hw - wallT / 2, wallH / 2, 0.5, mats.detroitBrick, 'ExtWall_EastBrick');
  // North pinsetter rear wall (z = -19.22) — interior-facing +Z face uses matching dark tavern interior brick with metric UVs
  const northWall = addBox(
    sideShellGroup,
    BOWLING_DIMS.width,
    wallH,
    wallT,
    0,
    wallH / 2,
    northZ - wallT / 2,
    mats.detroitBrick,
    'ExtWall_NorthRearBrick',
  );
  {
    const nMats: THREE.Material[] = [
      mats.detroitBrick,
      mats.detroitBrick,
      mats.detroitBrick,
      mats.detroitBrick,
      mats.interiorDrywall,
      mats.detroitBrick,
    ];
    northWall.material = nMats;
    const uv = northWall.geometry.attributes.uv;
    const su = BOWLING_DIMS.width / 1.8;
    const sv = wallH / 1.0;
    for (let v = 0; v < 4; v++) {
      uv.setXY(16 + v, uv.getX(16 + v) * su, uv.getY(16 + v) * sv);
    }
    uv.needsUpdate = true;
  }

  // Limestone coping cap along side & rear parapets + water-table plinth base
  addBox(sideShellGroup, wallT + 0.14, 0.16, 39.6, -hw + wallT / 2, wallH + 0.08, 0.5, mats.limestoneTrim, 'Coping_West');
  addBox(sideShellGroup, wallT + 0.14, 0.16, 39.6, hw - wallT / 2, wallH + 0.08, 0.5, mats.limestoneTrim, 'Coping_East');
  addBox(sideShellGroup, BOWLING_DIMS.width + 0.18, 0.16, wallT + 0.14, 0, wallH + 0.08, northZ - wallT / 2, mats.limestoneTrim, 'Coping_North');
  // Exterior architectural brick pilasters along West and East facades
  for (const pz of [-14.0, -7.0, 0.0, 7.0, 14.0]) {
    addBox(sideShellGroup, 0.24, wallH - 0.1, 0.72, -hw - 0.1, wallH / 2, pz, mats.detroitBrick, `Pilaster_W_${pz}`);
    addBox(sideShellGroup, 0.24, wallH - 0.1, 0.72, hw + 0.1, wallH / 2, pz, mats.detroitBrick, `Pilaster_E_${pz}`);
  }
  // Rear mechanic service door & exterior safety sconce
  addBox(sideShellGroup, 1.35, 2.3, 0.12, -4.0, 1.15, northZ - wallT - 0.04, mats.darkAnodizedMetal, 'Rear_MechanicDoor');
  addBox(sideShellGroup, 1.8, 0.18, 0.9, -4.0, 2.55, northZ - wallT - 0.45, mats.darkAnodizedMetal, 'Rear_DoorAwning');

  // Side illuminated accent neon horizontal ribbon along West & East upper brick bands
  for (const sx of [-hw - 0.08, hw + 0.08]) {
    addBox(sideShellGroup, 0.08, 0.09, 34.0, sx, 5.15, 2.0, mats.neonRedTube, `SideNeon_Red_${sx > 0 ? 'E' : 'W'}`, false, false);
    addBox(sideShellGroup, 0.08, 0.07, 34.0, sx, 4.88, 2.0, mats.neonCyanTube, `SideNeon_Cyan_${sx > 0 ? 'E' : 'W'}`, false, false);
  }

  exteriorRoot.add(sideShellGroup);

  // =========================================================================
  // 2. SOUTH WOODWARD AVE HERO FACADE (Googie Brick, Porcelain, Storefront & Canopy)
  // =========================================================================
  const fz = southZ + wallT / 2; // 20.22

  // Left & right solid Detroit brick wing piers framing the glass storefront (interior-facing -Z face matches dark interior brick!)
  for (const [wx, wName] of [
    [-16.1, 'FrontWall_WestBrickWing'],
    [16.1, 'FrontWall_EastBrickWing'],
  ] as Array<[number, string]>) {
    const wing = addBox(frontWallGroup, 8.6, wallH, wallT, wx, wallH / 2, fz, mats.detroitBrick, wName);
    wing.material = [
      mats.detroitBrick,
      mats.detroitBrick,
      mats.detroitBrick,
      mats.detroitBrick,
      mats.detroitBrick,
      mats.interiorDrywall,
    ];
    const uv = wing.geometry.attributes.uv;
    const su = 8.6 / 1.8;
    const sv = wallH / 1.0;
    for (let v = 0; v < 4; v++) {
      uv.setXY(20 + v, uv.getX(20 + v) * su, uv.getY(20 + v) * sv);
    }
    uv.needsUpdate = true;
  }
  // Mid-century angled stone fins / pilasters on the brick wings
  for (const fx of [-19.8, -12.1, 12.1, 19.8]) {
    addBox(frontWallGroup, 0.56, wallH + 0.35, 0.68, fx, (wallH + 0.35) / 2, fz + 0.18, mats.limestoneTrim, `FrontPier_${fx}`);
  }
  // Upper porcelain-enamel teal Googie frieze running across the entire 40.8m storefront!
  addBox(frontWallGroup, 40.8, 2.15, 0.54, 0, 5.35, fz + 0.08, mats.porcelainTeal, 'FrontWall_PorcelainFrieze');
  addBox(frontWallGroup, 41.0, 0.2, 0.66, 0, 6.5, fz + 0.08, mats.limestoneTrim, 'FrontWall_TopCoping');
  // Horizontal cream & chrome mid-century speed stripes on the porcelain frieze
  addBox(frontWallGroup, 40.9, 0.14, 0.62, 0, 6.18, fz + 0.14, mats.porcelainCream, 'FrontWall_SpeedStripeTop');
  addBox(frontWallGroup, 40.9, 0.14, 0.62, 0, 4.38, fz + 0.14, mats.chromeMetal, 'FrontWall_SpeedStripeBot');
  // Glowing red & cyan neon facade tubes above canopy
  addBox(frontWallGroup, 39.2, 0.09, 0.09, 0, 5.95, fz + 0.42, mats.neonRedTube, 'FrontNeon_TopRed', false, false);
  addBox(frontWallGroup, 39.2, 0.08, 0.08, 0, 5.65, fz + 0.42, mats.neonCyanTube, 'FrontNeon_TopCyan', false, false);

  // Mid-century decorative glowing diamond starburst medallions on left & right brick wings
  for (const bx of [-16.0, 16.0]) {
    for (const dx of [-1.8, 0, 1.8]) {
      const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mats.brassAccent);
      diamond.scale.set(0.8, 1.35, 0.28);
      diamond.position.set(bx + dx, 2.75, fz + 0.28);
      frontWallGroup.add(diamond);
    }
    // Glowing brick wall wash sconces
    addBox(frontWallGroup, 0.24, 0.48, 0.18, bx - 2.9, 2.6, fz + 0.28, mats.warmLampEmissive, `FrontSconce_L_${bx}`, false, false);
    addBox(frontWallGroup, 0.24, 0.48, 0.18, bx + 2.9, 2.6, fz + 0.28, mats.warmLampEmissive, `FrontSconce_R_${bx}`, false, false);
  }

  // Wide Storefront Glass Curtain Wall (x = -11.8 to +11.8, y = 0.0 to 4.3)
  addBox(frontWallGroup, 9.2, 0.62, 0.34, -7.2, 0.31, fz, mats.detroitBrick, 'Storefront_KneeWall_W');
  addBox(frontWallGroup, 9.2, 0.62, 0.34, 7.2, 0.31, fz, mats.detroitBrick, 'Storefront_KneeWall_E');
  // Left & right storefront glass panels (clear view into lobby & bar!)
  addBox(frontWallGroup, 9.0, 3.6, 0.06, -7.2, 2.42, fz, mats.storefrontGlass, 'Storefront_Glass_W', false, false);
  addBox(frontWallGroup, 9.0, 3.6, 0.06, 7.2, 2.42, fz, mats.storefrontGlass, 'Storefront_Glass_E', false, false);
  // Central double-door glass vestibule + transom
  addBox(frontWallGroup, 5.1, 1.45, 0.06, 0, 3.55, fz, mats.storefrontGlass, 'Storefront_EntryTransom', false, false);
  for (const dx of [-1.22, 1.22]) {
    addBox(frontWallGroup, 2.24, 2.58, 0.08, dx, 1.32, fz, mats.storefrontGlass, `EntryDoor_Glass_${dx > 0 ? 'R' : 'L'}`, false, false);
    // Chrome door stiles & push-bars
    addBox(frontWallGroup, 0.09, 2.62, 0.12, dx - 1.12, 1.32, fz, mats.chromeMetal, `EntryDoor_FrameA_${dx}`);
    addBox(frontWallGroup, 0.09, 2.62, 0.12, dx + 1.12, 1.32, fz, mats.chromeMetal, `EntryDoor_FrameB_${dx}`);
    addBox(frontWallGroup, 1.55, 0.07, 0.16, dx, 1.12, fz + 0.08, mats.chromeMetal, `EntryDoor_PushBar_${dx}`);
  }
  // Vertical anodized mullions across storefront
  for (const mx of [-11.8, -9.5, -7.2, -4.9, -2.55, 2.55, 4.9, 7.2, 9.5, 11.8]) {
    addBox(frontWallGroup, 0.1, 4.3, 0.16, mx, 2.15, fz, mats.darkAnodizedMetal, `Storefront_Mullion_${mx}`);
  }
  addBox(frontWallGroup, 23.8, 0.12, 0.18, 0, 2.68, fz, mats.darkAnodizedMetal, 'Storefront_TransomBar');
  addBox(frontWallGroup, 23.8, 0.14, 0.2, 0, 4.26, fz, mats.darkAnodizedMetal, 'Storefront_HeaderBar');

  // Glowing "OPEN · BOWL" Neon Window Sign & Exterior Entry Storytelling Props
  const openNeon = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.72), mats.openNeonSignMat);
  openNeon.position.set(-6.05, 2.15, fz + 0.12);
  openNeon.name = 'Storefront_OpenNeonSign';
  frontWallGroup.add(openNeon);
  // Heavy rubber entry welcome mat, stainless trash bin & Detroit Free Press newspaper box under canopy
  addBox(frontWallGroup, 3.8, 0.025, 1.45, 0, 0.085, fz + 1.1, mats.tireRubber, 'Entry_WelcomeMat', false, true);
  addBox(frontWallGroup, 0.56, 0.96, 0.56, 3.65, 0.55, fz + 0.75, mats.darkAnodizedMetal, 'Entry_TrashReceptacle');
  addBox(frontWallGroup, 0.6, 0.14, 0.6, 3.65, 1.06, fz + 0.75, mats.chromeMetal, 'Entry_TrashLid');
  addBox(frontWallGroup, 0.52, 1.18, 0.46, -3.75, 0.66, fz + 0.78, mats.porcelainRed, 'Entry_DetroitNewspaperBox');
  addBox(frontWallGroup, 0.44, 0.34, 0.05, -3.75, 0.96, fz + 1.02, mats.storefrontGlass, 'Entry_NewspaperWindow', false, false);
  // Galvanized rainwater downspouts flanking the brick wing corners
  for (const dx of [-20.12, 20.12]) {
    addBox(frontWallGroup, 0.14, 6.2, 0.14, dx, 3.1, fz + 0.3, mats.hvacDuct, `Front_Downspout_${dx > 0 ? 'E' : 'W'}`);
  }

  // Swept Googie Cantilevered Entrance Canopy (z = 20.2 to 25.0, x = -9.6 to +9.6)
  const canopyGroup = new THREE.Group();
  canopyGroup.name = 'Googie_EntryCanopy';
  // Angled wedge canopy slab (tilts slightly upward toward street like classic 1950s Googie architecture!)
  const canopyDeck = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.42, 4.85), mats.porcelainCream);
  canopyDeck.position.set(0, 4.18, fz + 2.35);
  canopyDeck.rotation.x = -0.06;
  canopyDeck.castShadow = true;
  canopyDeck.receiveShadow = true;
  canopyGroup.add(canopyDeck);

  // Red porcelain edge band + illuminated "WOODWARD LANES" front fascia sign
  addBox(canopyGroup, 19.4, 0.92, 0.22, 0, 4.48, fz + 4.74, mats.porcelainRed, 'Canopy_FrontFasciaBack');
  const fasciaSign = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 0.82), mats.canopyFasciaMat);
  fasciaSign.position.set(0, 4.48, fz + 4.87);
  fasciaSign.name = 'Canopy_WoodwardLanesSign';
  canopyGroup.add(fasciaSign);

  // Side canopy returns & glowing backlit marquee letterbox above the canopy!
  addBox(canopyGroup, 0.22, 0.88, 4.85, -9.62, 4.35, fz + 2.35, mats.porcelainRed, 'Canopy_SideReturn_W');
  addBox(canopyGroup, 0.22, 0.88, 4.85, 9.62, 4.35, fz + 2.35, mats.porcelainRed, 'Canopy_SideReturn_E');
  // Projecting Marquee Letterbox perched on top of the canopy
  addBox(canopyGroup, 11.4, 1.52, 0.56, 0, 5.72, fz + 4.35, mats.darkAnodizedMetal, 'Canopy_MarqueeHousing');
  const marqueeFace = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 1.34), mats.marqueeLetterboxMat);
  marqueeFace.position.set(0, 5.72, fz + 4.65);
  marqueeFace.name = 'Canopy_MarqueeLetterboxFace';
  canopyGroup.add(marqueeFace);
  addBox(canopyGroup, 11.55, 0.08, 0.08, 0, 6.52, fz + 4.62, mats.neonAmberTube, 'Canopy_MarqueeNeonTop', false, false);

  // Twin V-shaped Googie angled steel support columns under canopy
  const strutGeo = new THREE.CylinderGeometry(0.1, 0.1, 4.25, 12);
  for (const sx of [-7.6, 7.6]) {
    const strutA = new THREE.Mesh(strutGeo, mats.chromeMetal);
    strutA.position.set(sx - 0.55, 2.08, fz + 4.2);
    strutA.rotation.z = -0.24;
    strutA.castShadow = true;
    canopyGroup.add(strutA);
    const strutB = new THREE.Mesh(strutGeo, mats.chromeMetal);
    strutB.position.set(sx + 0.55, 2.08, fz + 4.2);
    strutB.rotation.z = 0.24;
    strutB.castShadow = true;
    canopyGroup.add(strutB);
    addBox(canopyGroup, 0.95, 0.24, 0.95, sx, 0.12, fz + 4.2, mats.limestoneTrim, `Canopy_ColumnPlinth_${sx}`);
  }

  // 8 Recessed warm LED soffit pot downlights under the canopy
  const potGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12);
  for (const px of [-6.4, -3.2, 0.0, 3.2, 6.4]) {
    for (const pz of [fz + 1.4, fz + 3.4]) {
      const pot = new THREE.Mesh(potGeo, mats.warmLampEmissive);
      pot.position.set(px, 3.92, pz);
      canopyGroup.add(pot);
    }
  }
  frontWallGroup.add(canopyGroup);

  // Front brick planter boxes with limestone caps & manicured evergreen shrubs
  for (const side of [-1, 1]) {
    const px = side * 14.2;
    addBox(frontWallGroup, 7.8, 0.65, 1.5, px, 0.325, fz + 1.05, mats.detroitBrick, `FrontPlanter_${side > 0 ? 'E' : 'W'}`);
    addBox(frontWallGroup, 8.0, 0.12, 1.66, px, 0.68, fz + 1.05, mats.limestoneTrim, `FrontPlanterCap_${side > 0 ? 'E' : 'W'}`);
    for (let i = -2; i <= 2; i++) {
      const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 1), mats.evergreenShrub);
      shrub.scale.set(1.25, 0.72, 1.0);
      shrub.position.set(px + i * 1.45, 0.98, fz + 1.05);
      shrub.castShadow = true;
      frontWallGroup.add(shrub);
    }
  }

  exteriorRoot.add(frontWallGroup);

  // =========================================================================
  // 3. ROOF DECK, STEEL TRUSSES & COMMERCIAL HVAC UNITS (Cutaway Toggleable)
  // =========================================================================
  addBox(
    roofGroup,
    BOWLING_DIMS.width - 0.5,
    0.34,
    BOWLING_DIMS.depth - 0.5,
    0,
    BOWLING_DIMS.roofDeckY,
    0.5,
    mats.roofGravel,
    'Roof_TarGravelDeck',
    true,
    true,
  );
  // Commercial rooftop HVAC RTU package units & exhaust ducts
  for (const [rx, rz] of [
    [-11.5, -9.0],
    [0.0, -9.0],
    [11.5, -9.0],
    [-8.0, 6.0],
    [8.0, 6.0],
  ]) {
    addBox(roofGroup, 3.1, 1.35, 2.2, rx, BOWLING_DIMS.roofDeckY + 0.84, rz, mats.hvacDuct, `Roof_HVAC_${rx}_${rz}`);
    addBox(roofGroup, 2.8, 0.2, 1.8, rx, BOWLING_DIMS.roofDeckY + 1.56, rz, mats.darkAnodizedMetal, `Roof_HVACCap_${rx}_${rz}`);
  }
  // Roof parapet trim cap
  addBox(roofGroup, 22.0, 0.16, 0.35, 0, BOWLING_DIMS.roofDeckY + 0.25, 16.0, mats.hvacDuct, 'Roof_ConduitRun');

  exteriorRoot.add(roofGroup);

  // =========================================================================
  // 4. WOODWARD AVE ASPHALT PARKING LOT, PYLON SIGN, LIGHT POLES & PARKED CARS
  // =========================================================================
  // Expansive weathered Detroit parking lot & street apron
  addBox(contextGroup, 96.0, 0.16, 86.0, 0, -0.14, 10.0, mats.asphaltLot, 'Context_ParkingAsphalt', false, true);
  // Raised concrete entry plaza & perimeter sidewalk around the alley
  addBox(contextGroup, 45.6, 0.18, 7.6, 0, -0.02, southZ + 3.8, mats.concreteCurb, 'Context_FrontSidewalkPlaza', false, true);
  addBox(contextGroup, 3.2, 0.18, 41.0, -hw - 1.6, -0.02, 0.5, mats.concreteCurb, 'Context_WestWalkway', false, true);
  addBox(contextGroup, 3.2, 0.18, 41.0, hw + 1.6, -0.02, 0.5, mats.concreteCurb, 'Context_EastWalkway', false, true);

  // Yellow painted parking stall lines & concrete wheel stops across front parking lot
  const stripeY = -0.045;
  for (let i = -5; i <= 5; i++) {
    const sx = i * 3.4;
    addBox(contextGroup, 0.14, 0.02, 5.6, sx, stripeY, southZ + 11.4, mats.parkingStripeYellow, `ParkingStripe_N_${i}`, false, false);
    addBox(contextGroup, 0.14, 0.02, 5.6, sx, stripeY, southZ + 22.5, mats.parkingStripeYellow, `ParkingStripe_S_${i}`, false, false);
    if (i < 5) {
      addBox(contextGroup, 1.95, 0.15, 0.22, sx + 1.7, 0.015, southZ + 9.0, mats.concreteCurb, `WheelStop_${i}`);
    }
  }
  // Safety bollards protecting front entrance doors
  const bollardGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.92, 10);
  for (const bx of [-4.2, -2.8, 2.8, 4.2]) {
    const bol = new THREE.Mesh(bollardGeo, mats.parkingStripeYellow);
    bol.position.set(bx, 0.52, southZ + 7.15);
    bol.castShadow = true;
    contextGroup.add(bol);
  }

  // Towering Hero Googie Roadside Pylon Sign on the front-west lawn island!
  const pylon = buildGoogiePylonSign(mats);
  pylon.position.set(-16.2, 0.05, southZ + 7.2);
  pylon.rotation.y = 0.22;
  contextGroup.add(pylon);

  // 4 Tall Detroit Cobra-Head Parking Lot Light Poles
  const lampPoleGeo = new THREE.CylinderGeometry(0.1, 0.14, 7.6, 10);
  for (const [lx, lz, rotY] of [
    [-21.2, southZ + 17.2, 0.45],
    [25.8, southZ + 14.5, -0.52],
    [-25.5, 2.0, Math.PI / 2],
    [25.5, 2.0, -Math.PI / 2],
  ] as Array<[number, number, number]>) {
    const poleGrp = new THREE.Group();
    poleGrp.position.set(lx, -0.06, lz);
    poleGrp.rotation.y = rotY;
    addBox(poleGrp, 0.65, 0.72, 0.65, 0, 0.36, 0, mats.concreteCurb, 'LampPole_Base');
    const shaft = new THREE.Mesh(lampPoleGeo, mats.darkAnodizedMetal);
    shaft.position.y = 4.1;
    shaft.castShadow = true;
    poleGrp.add(shaft);
    addBox(poleGrp, 0.14, 0.14, 1.85, 0, 7.82, -0.82, mats.darkAnodizedMetal, 'LampPole_Arm');
    addBox(poleGrp, 0.42, 0.16, 0.78, 0, 7.72, -1.62, mats.darkAnodizedMetal, 'LampPole_Head');
    addBox(poleGrp, 0.32, 0.06, 0.62, 0, 7.62, -1.62, mats.warmLampEmissive, 'LampPole_LED', false, false);
    contextGroup.add(poleGrp);
  }

  // 2 Parked Detroit Muscle/Sedan Cars + 1 Classic Detroit Pickup Truck in the front stalls
  const carRed = buildParkedDetroitCar(mats.carBodyDetroitRed, mats, 'ParkedCar_DetroitRedCoupe');
  carRed.position.set(8.5, -0.06, southZ + 11.7);
  carRed.rotation.y = Math.PI + 0.04;
  contextGroup.add(carRed);

  const carBlue = buildParkedDetroitCar(mats.carBodyMidnightBlue, mats, 'ParkedCar_MidnightBlueSedan');
  carBlue.position.set(-5.1, -0.06, southZ + 11.7);
  carBlue.rotation.y = Math.PI - 0.03;
  contextGroup.add(carBlue);

  // Accessible blue handicap stall zone near entrance doors
  addBox(contextGroup, 3.1, 0.02, 5.4, 1.7, -0.042, southZ + 11.4, mats.handicapBlue, 'Parking_HandicapBay', false, false);
  addBox(contextGroup, 0.18, 0.025, 5.4, 0.12, -0.04, southZ + 11.4, mats.parkingStripeWhite, 'Parking_HandicapStripeL', false, false);
  addBox(contextGroup, 0.18, 0.025, 5.4, 3.28, -0.04, southZ + 11.4, mats.parkingStripeWhite, 'Parking_HandicapStripeR', false, false);
  // Metal storm drain grate in parking apron
  addBox(contextGroup, 0.85, 0.03, 0.85, 0.0, -0.042, southZ + 17.0, mats.darkAnodizedMetal, 'Parking_StormDrainGrate', false, false);

  // Classic Detroit Pickup Truck parked in far-west stall
  const truck = new THREE.Group();
  truck.name = 'ParkedTruck_DetroitPickup';
  truck.position.set(-12.0, -0.07, southZ + 11.9);
  truck.rotation.y = Math.PI + 0.05;
  addBox(truck, 2.04, 0.62, 5.2, 0, 0.62, 0, mats.porcelainTeal, 'Truck_BodyLower');
  addBox(truck, 1.94, 0.72, 1.75, 0, 1.24, 0.55, mats.porcelainCream, 'Truck_Cab');
  addBox(truck, 1.98, 0.56, 1.5, 0, 1.26, 0.55, mats.carGlass, 'Truck_CabGlass', false, false);
  addBox(truck, 1.82, 0.08, 2.15, 0, 0.88, -1.42, mats.darkAnodizedMetal, 'Truck_BedLiner');
  addBox(truck, 2.08, 0.18, 0.2, 0, 0.42, 2.62, mats.chromeMetal, 'Truck_FrontBumper');
  addBox(truck, 2.08, 0.18, 0.2, 0, 0.42, -2.62, mats.chromeMetal, 'Truck_RearBumper');
  const truckTireGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.28, 14);
  truckTireGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.96, 0.96]) {
    for (const wz of [-1.55, 1.6]) {
      const tr = new THREE.Mesh(truckTireGeo, mats.tireRubber);
      tr.position.set(wx, 0.4, wz);
      tr.castShadow = true;
      truck.add(tr);
    }
  }
  contextGroup.add(truck);

  // =========================================================================
  // 5. WOODWARD AVE DETROIT BOULEVARD, STREET SIGN, UTILITY POLES & NEIGHBORING BRICK CONTEXT
  // =========================================================================
  // Concrete city curb & public sidewalk framing Woodward Ave (z = 46.5 to 49.5)
  addBox(contextGroup, 136.0, 0.18, 3.2, 0, -0.02, southZ + 28.0, mats.concreteCurb, 'WoodwardAve_CitySidewalk', false, true);
  // 4-Lane Woodward Ave Asphalt Boulevard (z = 49.5 to 66.5)
  addBox(contextGroup, 150.0, 0.16, 17.5, 0, -0.15, southZ + 38.2, mats.asphaltLot, 'WoodwardAve_BoulevardAsphalt', false, true);
  // Double-yellow boulevard center line + white dashed lane dividers
  addBox(contextGroup, 146.0, 0.02, 0.14, 0, -0.055, southZ + 38.0, mats.parkingStripeYellow, 'WoodwardAve_CenterYellowA', false, false);
  addBox(contextGroup, 146.0, 0.02, 0.14, 0, -0.055, southZ + 38.4, mats.parkingStripeYellow, 'WoodwardAve_CenterYellowB', false, false);
  for (let d = -64; d <= 64; d += 8) {
    addBox(contextGroup, 3.2, 0.02, 0.14, d, -0.055, southZ + 33.8, mats.parkingStripeWhite, `WoodwardAve_DashN_${d}`, false, false);
    addBox(contextGroup, 3.2, 0.02, 0.14, d, -0.055, southZ + 42.6, mats.parkingStripeWhite, `WoodwardAve_DashS_${d}`, false, false);
  }
  // Iconic Green "WOODWARD AVE" Street Sign at corner of driveway
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.8, 8), mats.chromeMetal);
  signPost.position.set(-22.8, 1.9, southZ + 26.8);
  contextGroup.add(signPost);
  addBox(contextGroup, 1.48, 0.36, 0.06, -22.8, 3.55, southZ + 26.8, mats.darkAnodizedMetal, 'WoodwardAve_SignBack');
  const stSignFace = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.32), mats.woodwardStreetSignMat);
  stSignFace.position.set(-22.8, 3.55, southZ + 26.84);
  contextGroup.add(stSignFace);

  // Weathered Detroit Wooden Utility Poles & Overhead Crossarms along West & East edges
  const uPoleGeo = new THREE.CylinderGeometry(0.14, 0.19, 10.5, 10);
  for (const ux of [-32.0, -56.0, 34.0, 58.0]) {
    const uPole = new THREE.Mesh(uPoleGeo, mats.cappingWood);
    uPole.position.set(ux, 5.15, southZ + 27.6);
    contextGroup.add(uPole);
    addBox(contextGroup, 2.2, 0.16, 0.16, ux, 9.65, southZ + 27.6, mats.cappingWood, `UtilityPole_Crossarm_${ux}`);
  }

  // Neighboring Midtown Detroit Low-Rise Brick Storefronts framing the West & East urban horizon
  for (const [nx, nz, nw, nh, nd] of [
    [-38.5, 2.0, 16.0, 8.2, 34.0],
    [40.5, -2.0, 18.0, 9.4, 32.0],
    [-44.0, -32.0, 24.0, 12.5, 18.0],
    [36.0, -34.0, 22.0, 11.0, 16.0],
  ] as Array<[number, number, number, number, number]>) {
    addBox(contextGroup, nw, nh, nd, nx, nh / 2 - 0.1, nz, mats.detroitBrick, `DetroitNeighbor_${nx}_${nz}`);
    addBox(contextGroup, nw + 0.35, 0.24, nd + 0.35, nx, nh + 0.02, nz, mats.limestoneTrim, `DetroitNeighborCoping_${nx}_${nz}`);
    // Warm lit upper storefront / apartment windows for authentic Detroit evening depth
    for (let wy = 3.2; wy < nh - 1.5; wy += 2.8) {
      for (let wx = -nw * 0.34; wx <= nw * 0.34; wx += 3.2) {
        addBox(contextGroup, 1.35, 1.65, 0.08, nx + wx, wy, nz + nd / 2 + 0.04, mats.warmLampEmissive, `NeighborWin_${nx}_${wx}_${wy}`, false, false);
      }
    }
  }

  // Rear alley dumpster enclosure on the East exterior edge
  addBox(contextGroup, 3.2, 1.65, 2.1, hw + 4.2, 0.765, -11.5, mats.darkAnodizedMetal, 'Context_AlleyDumpster');

  exteriorRoot.add(contextGroup);

  return {
    exteriorRoot,
    frontWallGroup,
    roofGroup,
    contextGroup,
  };
}
