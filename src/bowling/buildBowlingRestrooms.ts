import * as THREE from 'three';
import { BOWLING_DIMS } from './bowlingAlleySpecs';
import { BowlingAlleyMaterials } from './bowlingAlleyMaterials';

export interface BuiltBowlingRestrooms {
  restroomsGroup: THREE.Group;
  restroomsCeilingGroup: THREE.Group;
}

function applyRestroomBoxUVs(
  geo: THREE.BoxGeometry,
  w: number,
  h: number,
  d: number,
  matName: string,
): void {
  let tileU = 0;
  let tileV = 0;
  if (matName === 'WoodwardLanes_RestroomFloorTile') {
    tileU = 0.88;
    tileV = 0.88;
  } else if (matName === 'WoodwardLanes_RestroomWallTile') {
    tileU = 0.96;
    tileV = 0.84;
  } else if (matName === 'WoodwardLanes_RestroomUpperPlaster') {
    tileU = 1.28;
    tileV = 1.28;
  } else if (matName === 'WoodwardLanes_RestroomCeilingPlaster') {
    tileU = 1.24;
    tileV = 1.24;
  } else if (
    matName === 'WoodwardLanes_WalnutBarPaneling' ||
    matName === 'WoodwardLanes_LaneCappingWalnut'
  ) {
    tileU = 1.44;
    tileV = 1.44;
  } else if (matName === 'WoodwardLanes_RetroFormicaTop') {
    tileU = 1.1;
    tileV = 1.1;
  } else {
    return;
  }
  const uv = geo.attributes.uv;
  const faceDims: Array<[number, number]> = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    const su = faceDims[f][0] / tileU;
    const sv = faceDims[f][1] / tileV;
    const base = f * 4;
    for (let v = 0; v < 4; v++) {
      uv.setXY(base + v, uv.getX(base + v) * su, uv.getY(base + v) * sv);
    }
  }
  uv.needsUpdate = true;
}

function addTileBox(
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
  const geo = new THREE.BoxGeometry(w, h, d);
  applyRestroomBoxUVs(geo, w, h, d, mat.name);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.name = name;
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

// =========================================================================
// SCULPTED PROCEDURAL GEOMETRIES (ExtrudeGeometry / LatheGeometry / TubeGeometry)
// =========================================================================

function createBeveledPanelGeometry(w: number, h: number, d: number, bevel = 0.012): THREE.ExtrudeGeometry {
  const hw = Math.max(0.01, w * 0.5 - bevel);
  const hh = Math.max(0.01, h * 0.5 - bevel);
  const r = Math.min(bevel * 1.4, hw * 0.35, hh * 0.35);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.004, d - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -(Math.max(0.004, d - bevel * 2)) * 0.5);
  return geo;
}

function createBullnoseStripGeometry(depth: number, height: number, length: number): THREE.ExtrudeGeometry {
  const hd = depth * 0.5;
  const hh = height * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hd, -hh);
  s.lineTo(hd - hh * 0.4, -hh);
  s.quadraticCurveTo(hd + hh * 0.4, 0, hd - hh * 0.4, hh);
  s.lineTo(-hd, hh);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -length * 0.5);
  return geo;
}

function createHollowFrameGeometry(
  outerW: number,
  outerH: number,
  borderW: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const hw = outerW * 0.5;
  const hh = outerH * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh);
  s.lineTo(hw, -hh);
  s.lineTo(hw, hh);
  s.lineTo(-hw, hh);
  s.closePath();

  const iw = Math.max(0.02, hw - borderW);
  const ih = Math.max(0.02, hh - borderW);
  const hole = new THREE.Path();
  hole.moveTo(-iw, -ih);
  hole.lineTo(iw, -ih);
  hole.lineTo(iw, ih);
  hole.lineTo(-iw, ih);
  hole.closePath();
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: Math.min(0.012, depth * 0.35),
    bevelSize: Math.min(0.01, borderW * 0.25),
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth * 0.5);
  return geo;
}

/** Sculpted porcelain toilet bowl + pedestal foot via LatheGeometry (elongated in Z after construction). */
function createToiletBowlGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.115, 0.0),
    new THREE.Vector2(0.122, 0.028),
    new THREE.Vector2(0.095, 0.09),
    new THREE.Vector2(0.088, 0.175),
    new THREE.Vector2(0.145, 0.265),
    new THREE.Vector2(0.184, 0.345),
    new THREE.Vector2(0.188, 0.388),
    new THREE.Vector2(0.172, 0.398),
    new THREE.Vector2(0.146, 0.394),
    new THREE.Vector2(0.132, 0.325),
    new THREE.Vector2(0.078, 0.225),
    new THREE.Vector2(0.036, 0.185),
    new THREE.Vector2(0.0, 0.182),
  ];
  const geo = new THREE.LatheGeometry(pts, 22);
  geo.scale(0.92, 1.0, 1.24);
  return geo;
}

/** Contoured open-ovoid toilet seat ring extruded & beveled. */
function createToiletSeatRingGeometry(): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  outer.absellipse(0, 0, 0.168, 0.222, 0, Math.PI * 2, false, 0);
  const inner = new THREE.Path();
  inner.absellipse(0, -0.008, 0.108, 0.152, 0, Math.PI * 2, true, 0);
  outer.holes.push(inner);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.translate(0, 0, -0.008);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Sculpted porcelain cistern tank body & stepped lid. */
function createToiletTankGeometry(): THREE.ExtrudeGeometry {
  return createBeveledPanelGeometry(0.41, 0.36, 0.175, 0.018);
}

function createToiletTankLidGeometry(): THREE.ExtrudeGeometry {
  return createBeveledPanelGeometry(0.435, 0.038, 0.198, 0.012);
}

/** Turned chrome flush escutcheon + bent lever arm. */
function createFlushLeverGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, 0.032),
    new THREE.Vector3(-0.048, -0.008, 0.038),
    new THREE.Vector3(-0.072, -0.014, 0.038),
  ]);
  return new THREE.TubeGeometry(curve, 12, 0.0065, 8, false);
}

/** Sculpted mid-century wall-hung porcelain urinal shield + deep projecting catch basin. */
function createUrinalBackShieldGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.18, -0.32);
  s.quadraticCurveTo(-0.20, 0.05, -0.175, 0.34);
  s.quadraticCurveTo(0.0, 0.42, 0.175, 0.34);
  s.quadraticCurveTo(0.20, 0.05, 0.18, -0.32);
  s.quadraticCurveTo(0.0, -0.39, -0.18, -0.32);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.10,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.05);
  return geo;
}

function createUrinalLipBasinGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.085),
    new THREE.Vector2(0.085, -0.075),
    new THREE.Vector2(0.165, -0.038),
    new THREE.Vector2(0.195, 0.015),
    new THREE.Vector2(0.192, 0.052),
    new THREE.Vector2(0.168, 0.056),
    new THREE.Vector2(0.145, 0.012),
    new THREE.Vector2(0.052, -0.028),
    new THREE.Vector2(0.0, -0.032),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.scale(0.95, 1.0, 1.18);
  return geo;
}

/** Chrome Sloan flushometer valve body & top supply pipe. */
function createFlushometerBodyGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.022, 0.0),
    new THREE.Vector2(0.022, 0.025),
    new THREE.Vector2(0.017, 0.032),
    new THREE.Vector2(0.017, 0.14),
    new THREE.Vector2(0.032, 0.155),
    new THREE.Vector2(0.034, 0.215),
    new THREE.Vector2(0.022, 0.232),
    new THREE.Vector2(0.0, 0.236),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Sculpted oval undermount/drop-in porcelain sink basin via LatheGeometry. */
function createOvalSinkBasinGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.135),
    new THREE.Vector2(0.075, -0.128),
    new THREE.Vector2(0.145, -0.095),
    new THREE.Vector2(0.188, -0.035),
    new THREE.Vector2(0.205, 0.012),
    new THREE.Vector2(0.214, 0.026),
    new THREE.Vector2(0.188, 0.028),
    new THREE.Vector2(0.168, -0.022),
    new THREE.Vector2(0.118, -0.088),
    new THREE.Vector2(0.042, -0.116),
    new THREE.Vector2(0.0, -0.118),
  ];
  const geo = new THREE.LatheGeometry(pts, 22);
  geo.scale(0.86, 1.0, 1.18);
  return geo;
}

/** Curved tubular chrome gooseneck bathroom faucet spout. */
function createGooseneckSpoutGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.095, 0.005),
    new THREE.Vector3(0, 0.168, 0.042),
    new THREE.Vector3(0, 0.172, 0.096),
    new THREE.Vector3(0, 0.132, 0.122),
  ]);
  return new THREE.TubeGeometry(curve, 18, 0.011, 10, false);
}

/** Turned chrome faucet wrist-blade handle / escutcheon pillar. */
function createFaucetHandleStemGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.022, 0.0),
    new THREE.Vector2(0.021, 0.008),
    new THREE.Vector2(0.013, 0.018),
    new THREE.Vector2(0.012, 0.038),
    new THREE.Vector2(0.017, 0.048),
    new THREE.Vector2(0.0, 0.052),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Wall-mounted teardrop chrome liquid soap dispenser reservoir. */
function createSoapDispenserBodyGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.022, 0.004),
    new THREE.Vector2(0.042, 0.032),
    new THREE.Vector2(0.045, 0.072),
    new THREE.Vector2(0.032, 0.104),
    new THREE.Vector2(0.014, 0.118),
    new THREE.Vector2(0.0, 0.122),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Ribbed opal mid-century milk-glass wall sconce globe via LatheGeometry. */
function createMilkGlassGlobeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.088),
    new THREE.Vector2(0.032, -0.082),
    new THREE.Vector2(0.068, -0.052),
    new THREE.Vector2(0.082, -0.012),
    new THREE.Vector2(0.076, 0.034),
    new THREE.Vector2(0.052, 0.068),
    new THREE.Vector2(0.032, 0.084),
    new THREE.Vector2(0.0, 0.086),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/** Streamlined cast-chrome 1950s hand dryer housing + rotary nozzle cone. */
function createHandDryerHousingGeometry(): THREE.ExtrudeGeometry {
  return createBeveledPanelGeometry(0.28, 0.23, 0.16, 0.032);
}

function createDryerNozzleGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.034, 0.0),
    new THREE.Vector2(0.034, 0.022),
    new THREE.Vector2(0.024, 0.046),
    new THREE.Vector2(0.018, 0.048),
    new THREE.Vector2(0.0, 0.048),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Curved chrome stall coat hook. */
function createCoatHookGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.015, 0.028),
    new THREE.Vector3(0, 0.012, 0.042),
    new THREE.Vector3(0, 0.028, 0.034),
  ]);
  return new THREE.TubeGeometry(curve, 10, 0.0055, 8, false);
}

/** Turned brass vanity stool pedestal + domed seat (matches arcade/bar stools!). */
function createVanityStoolSeatGeometry(radius = 0.185): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(radius * 0.94, 0.0),
    new THREE.Vector2(radius, 0.018),
    new THREE.Vector2(radius, 0.072),
    new THREE.Vector2(radius * 0.92, 0.094),
    new THREE.Vector2(radius * 0.56, 0.106),
    new THREE.Vector2(0.0, 0.108),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

function createVanityStoolPedestalGeometry(height = 0.44): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.20, 0.0),
    new THREE.Vector2(0.195, 0.016),
    new THREE.Vector2(0.11, 0.042),
    new THREE.Vector2(0.044, 0.088),
    new THREE.Vector2(0.028, 0.14),
    new THREE.Vector2(0.028, height - 0.02),
    new THREE.Vector2(0.075, height),
    new THREE.Vector2(0.0, height),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Sculpted raised ovoid toilet lid resting upright against the cistern tank. */
function createToiletLidGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.absellipse(0, 0, 0.168, 0.215, 0, Math.PI * 2, false, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.translate(0, 0, -0.007);
  return geo;
}

/** Curved braided chrome toilet water supply tube connecting wall angle-stop valve to cistern underside. */
function createToiletSupplyTubeGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.02, 0.06),
    new THREE.Vector3(0.035, 0.10, 0.085),
    new THREE.Vector3(0.055, 0.20, 0.062),
  ]);
  return new THREE.TubeGeometry(curve, 14, 0.006, 8, false);
}

/** Curved chrome urinal P-trap drain pipe returning neatly into the tile wall. */
function createUrinalPTrapGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.50, 0.15),
    new THREE.Vector3(0, 0.38, 0.15),
    new THREE.Vector3(0, 0.33, 0.125),
    new THREE.Vector3(0, 0.35, 0.08),
    new THREE.Vector3(0, 0.37, 0.0),
  ]);
  return new THREE.TubeGeometry(curve, 16, 0.019, 10, false);
}

/** Sculpted mid-century tapered ceramic planter pot for vanity greenery. */
function createPlanterPotGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.048, 0.0),
    new THREE.Vector2(0.068, 0.115),
    new THREE.Vector2(0.072, 0.126),
    new THREE.Vector2(0.062, 0.128),
    new THREE.Vector2(0.056, 0.108),
    new THREE.Vector2(0.0, 0.105),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Sculpted organic snake-plant leaf blade via ExtrudeGeometry. */
function createLeafBladeGeometry(height: number, width: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.32, 0);
  s.quadraticCurveTo(-width * 0.52, height * 0.55, 0, height);
  s.quadraticCurveTo(width * 0.52, height * 0.55, width * 0.32, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.004,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.002);
  return geo;
}

/** Sculpted mid-century apothecary lotion / cologne glass bottle. */
function createApothecaryBottleGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.035, 0.014),
    new THREE.Vector2(0.034, 0.092),
    new THREE.Vector2(0.016, 0.112),
    new THREE.Vector2(0.014, 0.132),
    new THREE.Vector2(0.018, 0.138),
    new THREE.Vector2(0.0, 0.140),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Mid-century spun-brass & opal glass drum ceiling luminaire dome. */
function createCeilingDrumDiffuserGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.095),
    new THREE.Vector2(0.09, -0.092),
    new THREE.Vector2(0.165, -0.072),
    new THREE.Vector2(0.195, -0.032),
    new THREE.Vector2(0.198, 0.0),
    new THREE.Vector2(0.184, 0.0),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

function createCeilingDrumCollarGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.185, -0.038),
    new THREE.Vector2(0.214, -0.038),
    new THREE.Vector2(0.222, -0.022),
    new THREE.Vector2(0.226, 0.004),
    new THREE.Vector2(0.194, 0.004),
    new THREE.Vector2(0.185, -0.024),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

/** Turned tubular steel stall pilaster foot shoe. */
function createStallShoeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.048, 0.0),
    new THREE.Vector2(0.048, 0.028),
    new THREE.Vector2(0.042, 0.072),
    new THREE.Vector2(0.036, 0.078),
    new THREE.Vector2(0.0, 0.078),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

function createCabinetBridgePullGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.052, 0.0),
    new THREE.Vector3(0, -0.048, 0.024),
    new THREE.Vector3(0, 0.0, 0.028),
    new THREE.Vector3(0, 0.048, 0.024),
    new THREE.Vector3(0, 0.052, 0.0),
  ]);
  return new THREE.TubeGeometry(curve, 14, 0.0055, 8, false);
}

function createSoapDishGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.044, 0.0),
    new THREE.Vector2(0.056, 0.007),
    new THREE.Vector2(0.058, 0.015),
    new THREE.Vector2(0.050, 0.016),
    new THREE.Vector2(0.036, 0.008),
    new THREE.Vector2(0.0, 0.006),
  ];
  const geo = new THREE.LatheGeometry(pts, 18);
  geo.scale(1.0, 1.0, 1.38);
  return geo;
}

function createWasteDomeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.168, 0.0),
    new THREE.Vector2(0.172, 0.022),
    new THREE.Vector2(0.166, 0.075),
    new THREE.Vector2(0.146, 0.135),
    new THREE.Vector2(0.105, 0.185),
    new THREE.Vector2(0.052, 0.214),
    new THREE.Vector2(0.0, 0.222),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

function createValetUrnGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.105, 0.0),
    new THREE.Vector2(0.112, 0.04),
    new THREE.Vector2(0.132, 0.18),
    new THREE.Vector2(0.138, 0.34),
    new THREE.Vector2(0.128, 0.48),
    new THREE.Vector2(0.142, 0.52),
    new THREE.Vector2(0.128, 0.53),
    new THREE.Vector2(0.116, 0.46),
    new THREE.Vector2(0.102, 0.06),
    new THREE.Vector2(0.0, 0.06),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

// =========================================================================
// COMPOSITE FIXTURE BUILDERS
// =========================================================================

interface RestroomGeos {
  toiletBowl: THREE.LatheGeometry;
  toiletSeat: THREE.ExtrudeGeometry;
  toiletLid: THREE.ExtrudeGeometry;
  toiletTank: THREE.ExtrudeGeometry;
  toiletTankLid: THREE.ExtrudeGeometry;
  toiletSupplyTube: THREE.TubeGeometry;
  flushLever: THREE.TubeGeometry;
  urinalShield: THREE.ExtrudeGeometry;
  urinalBasin: THREE.LatheGeometry;
  urinalPTrap: THREE.TubeGeometry;
  flushometerBody: THREE.LatheGeometry;
  sinkBasin: THREE.LatheGeometry;
  faucetSpout: THREE.TubeGeometry;
  faucetStem: THREE.LatheGeometry;
  soapBody: THREE.LatheGeometry;
  milkGlobe: THREE.LatheGeometry;
  handDryerHousing: THREE.ExtrudeGeometry;
  dryerNozzle: THREE.LatheGeometry;
  coatHook: THREE.TubeGeometry;
  stallShoe: THREE.LatheGeometry;
  tpHood: THREE.ExtrudeGeometry;
  tpRoll: THREE.LatheGeometry;
  bracketClip: THREE.ExtrudeGeometry;
  planterPot: THREE.LatheGeometry;
  leafTall: THREE.ExtrudeGeometry;
  leafShort: THREE.ExtrudeGeometry;
  bottle: THREE.LatheGeometry;
  drumDiffuser: THREE.LatheGeometry;
  drumCollar: THREE.LatheGeometry;
  bridgePull: THREE.TubeGeometry;
  soapDish: THREE.LatheGeometry;
  wasteDome: THREE.LatheGeometry;
  valetUrn: THREE.LatheGeometry;
}

function createSharedRestroomGeos(): RestroomGeos {
  const tpPts = [
    new THREE.Vector2(0.018, -0.048),
    new THREE.Vector2(0.052, -0.048),
    new THREE.Vector2(0.054, -0.042),
    new THREE.Vector2(0.054, 0.042),
    new THREE.Vector2(0.052, 0.048),
    new THREE.Vector2(0.018, 0.048),
  ];
  const tpRoll = new THREE.LatheGeometry(tpPts, 14);
  tpRoll.rotateZ(Math.PI / 2);

  return {
    toiletBowl: createToiletBowlGeometry(),
    toiletSeat: createToiletSeatRingGeometry(),
    toiletLid: createToiletLidGeometry(),
    toiletTank: createToiletTankGeometry(),
    toiletTankLid: createToiletTankLidGeometry(),
    toiletSupplyTube: createToiletSupplyTubeGeometry(),
    flushLever: createFlushLeverGeometry(),
    urinalShield: createUrinalBackShieldGeometry(),
    urinalBasin: createUrinalLipBasinGeometry(),
    urinalPTrap: createUrinalPTrapGeometry(),
    flushometerBody: createFlushometerBodyGeometry(),
    sinkBasin: createOvalSinkBasinGeometry(),
    faucetSpout: createGooseneckSpoutGeometry(),
    faucetStem: createFaucetHandleStemGeometry(),
    soapBody: createSoapDispenserBodyGeometry(),
    milkGlobe: createMilkGlassGlobeGeometry(),
    handDryerHousing: createHandDryerHousingGeometry(),
    dryerNozzle: createDryerNozzleGeometry(),
    coatHook: createCoatHookGeometry(),
    stallShoe: createStallShoeGeometry(),
    tpHood: createBeveledPanelGeometry(0.24, 0.125, 0.095, 0.014),
    tpRoll,
    bracketClip: createBeveledPanelGeometry(0.048, 0.068, 0.056, 0.005),
    planterPot: createPlanterPotGeometry(),
    leafTall: createLeafBladeGeometry(0.24, 0.036),
    leafShort: createLeafBladeGeometry(0.16, 0.030),
    bottle: createApothecaryBottleGeometry(),
    drumDiffuser: createCeilingDrumDiffuserGeometry(),
    drumCollar: createCeilingDrumCollarGeometry(),
    bridgePull: createCabinetBridgePullGeometry(),
    soapDish: createSoapDishGeometry(),
    wasteDome: createWasteDomeGeometry(),
    valetUrn: createValetUrnGeometry(),
  };
}

/** Builds a complete multi-part porcelain toilet (pedestal bowl, water pool, seat, raised lid, cistern, braided supply line & floor AO). */
function buildPorcelainToilet(
  mats: BowlingAlleyMaterials,
  geos: RestroomGeos,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const bowl = new THREE.Mesh(geos.toiletBowl, mats.sanitaryPorcelain);
  bowl.position.set(0, 0, 0.175);
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  g.add(bowl);

  // Dark glazed water well inside bowl for realistic interior depth
  const waterDisc = new THREE.Mesh(new THREE.CircleGeometry(0.072, 16), mats.restroomWaterPool);
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.set(0, 0.215, 0.185);
  g.add(waterDisc);

  const seat = new THREE.Mesh(geos.toiletSeat, mats.porcelainCream);
  seat.position.set(0, 0.408, 0.178);
  seat.castShadow = true;
  g.add(seat);

  // Raised contoured lid resting neatly against the cistern front
  const raisedLid = new THREE.Mesh(geos.toiletLid, mats.porcelainCream);
  raisedLid.position.set(0, 0.618, 0.018);
  raisedLid.rotation.x = -0.11;
  raisedLid.castShadow = true;
  g.add(raisedLid);

  // Chrome seat hinge posts
  const hingePostGeo = new THREE.CylinderGeometry(0.009, 0.011, 0.026, 8);
  for (const hx of [-0.072, 0.072]) {
    const post = new THREE.Mesh(hingePostGeo, mats.chromeMetal);
    post.position.set(hx, 0.416, 0.02);
    g.add(post);
  }

  const tank = new THREE.Mesh(geos.toiletTank, mats.sanitaryPorcelain);
  tank.position.set(0, 0.56, -0.095);
  tank.castShadow = true;
  tank.receiveShadow = true;
  g.add(tank);

  const lid = new THREE.Mesh(geos.toiletTankLid, mats.sanitaryPorcelain);
  lid.position.set(0, 0.748, -0.095);
  lid.castShadow = true;
  g.add(lid);

  const lever = new THREE.Mesh(geos.flushLever, mats.chromeMetal);
  lever.position.set(0.145, 0.675, -0.008);
  g.add(lever);

  // Chrome wall angle-stop shutoff valve + curved braided supply line
  const valveEsc = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 10), mats.chromeMetal);
  valveEsc.rotation.x = Math.PI / 2;
  valveEsc.position.set(-0.17, 0.21, -0.195);
  g.add(valveEsc);
  const supplyTube = new THREE.Mesh(geos.toiletSupplyTube, mats.chromeMetal);
  supplyTube.position.set(-0.17, 0.21, -0.19);
  g.add(supplyTube);

  const boltGeo = new THREE.CylinderGeometry(0.012, 0.014, 0.016, 8);
  for (const bx of [-0.075, 0.075]) {
    const cap = new THREE.Mesh(boltGeo, mats.sanitaryPorcelain);
    cap.position.set(bx, 0.012, 0.16);
    g.add(cap);
  }

  // Soft floor contact AO shadow disc grounding pedestal to terrazzo tile
  const aoDisc = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.68), mats.aoCircleMat);
  aoDisc.rotation.x = -Math.PI / 2;
  aoDisc.position.set(0, 0.004, 0.14);
  g.add(aoDisc);

  return g;
}

/** Builds a wall-hung mid-century porcelain urinal with chrome Sloan flushometer, supply flange & P-trap drain. */
function buildPorcelainUrinal(
  mats: BowlingAlleyMaterials,
  geos: RestroomGeos,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const shield = new THREE.Mesh(geos.urinalShield, mats.sanitaryPorcelain);
  shield.position.set(0, 0.92, 0.055);
  shield.castShadow = true;
  shield.receiveShadow = true;
  g.add(shield);

  const basin = new THREE.Mesh(geos.urinalBasin, mats.sanitaryPorcelain);
  basin.position.set(0, 0.56, 0.155);
  basin.castShadow = true;
  g.add(basin);

  const drainWell = new THREE.Mesh(new THREE.CircleGeometry(0.052, 14), mats.restroomWaterPool);
  drainWell.rotation.x = -Math.PI / 2;
  drainWell.position.set(0, 0.530, 0.168);
  g.add(drainWell);

  const strainer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.032, 0.008, 12),
    mats.chromeMetal,
  );
  strainer.position.set(0, 0.535, 0.17);
  g.add(strainer);

  // Bottom chrome P-trap returning cleanly into tiled wall + escutcheon collar
  const pTrap = new THREE.Mesh(geos.urinalPTrap, mats.chromeMetal);
  g.add(pTrap);
  const trapEsc = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 12), mats.chromeMetal);
  trapEsc.rotation.x = Math.PI / 2;
  trapEsc.position.set(0, 0.37, 0.004);
  g.add(trapEsc);

  // Chrome Sloan flushometer valve + vertical spud tube + wall supply flange + flush handle
  const spudPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.24, 10),
    mats.chromeMetal,
  );
  spudPipe.position.set(0, 1.38, 0.095);
  g.add(spudPipe);

  const valveBody = new THREE.Mesh(geos.flushometerBody, mats.chromeMetal);
  valveBody.position.set(0, 1.43, 0.095);
  valveBody.castShadow = true;
  g.add(valveBody);

  const supplyArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.095, 10),
    mats.chromeMetal,
  );
  supplyArm.rotation.x = Math.PI / 2;
  supplyArm.position.set(0, 1.615, 0.048);
  g.add(supplyArm);

  const topEsc = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.012, 12), mats.chromeMetal);
  topEsc.rotation.x = Math.PI / 2;
  topEsc.position.set(0, 1.615, 0.004);
  g.add(topEsc);

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.011, 0.068, 8),
    mats.chromeMetal,
  );
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0.052, 1.595, 0.095);
  g.add(handle);

  return g;
}

/** Builds a sculpted bathroom stall partition bank with chrome stirrup brackets, pilasters, brass plaques, toilets & TP dispensers. */
function buildStallBank(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  geos: RestroomGeos,
  opts: {
    backWallX: number;
    facingDir: 1 | -1; // +1 faces +X (Women's on West side), -1 faces -X (Men's on East side)
    tileY: number;
    startZ: number;
    stallCount: number;
    stallWidthZ: number;
    stallDepthX: number;
    includeSanitaryBin?: boolean;
    prefix: string;
  },
): void {
  const {
    backWallX,
    facingDir,
    tileY,
    startZ,
    stallCount,
    stallWidthZ,
    stallDepthX,
    includeSanitaryBin = false,
    prefix,
  } = opts;
  const frontX = backWallX + facingDir * stallDepthX;
  const totalLenZ = stallCount * stallWidthZ;

  // Overhead continuous chrome headrail bar along front pilasters + north wall anchor flange
  const headrail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, totalLenZ + 0.06, 12),
    mats.chromeMetal,
  );
  headrail.rotation.x = Math.PI / 2;
  headrail.position.set(frontX, tileY + 2.04, startZ + totalLenZ * 0.5);
  headrail.name = `${prefix}_Headrail`;
  parent.add(headrail);

  const headFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.014, 12), mats.chromeMetal);
  headFlange.rotation.x = Math.PI / 2;
  headFlange.position.set(frontX, tileY + 2.04, startZ + 0.008);
  parent.add(headFlange);

  // Overhead chrome return brace at South end connecting front pilaster cleanly back into tiled wet wall
  const southEndZ = startZ + totalLenZ;
  const returnBrace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, stallDepthX, 10),
    mats.chromeMetal,
  );
  returnBrace.rotation.z = Math.PI / 2;
  returnBrace.position.set(backWallX + facingDir * (stallDepthX * 0.5), tileY + 2.04, southEndZ);
  parent.add(returnBrace);
  const returnFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 12), mats.chromeMetal);
  returnFlange.rotation.z = Math.PI / 2;
  returnFlange.position.set(backWallX + facingDir * 0.008, tileY + 2.04, southEndZ);
  parent.add(returnFlange);

  // Divider spans stallDepthX along X and 0.028m thickness along Z (no rotateY!)
  const dividerPanelGeo = createBeveledPanelGeometry(stallDepthX - 0.06, 1.56, 0.028, 0.008);
  const divEdgeCapGeo = createBeveledPanelGeometry(stallDepthX - 0.04, 0.024, 0.036, 0.004);
  const endWallReliefFrameGeo = createHollowFrameGeometry(stallDepthX - 0.24, 1.32, 0.022, 0.014);
  const endWallBeltGeo = createBeveledPanelGeometry(stallDepthX - 0.14, 0.022, 0.016, 0.003);

  const pilasterGeo = createBeveledPanelGeometry(0.11, 2.02, 0.036, 0.007);
  pilasterGeo.rotateY(Math.PI / 2);
  const pilBootGeo = createBeveledPanelGeometry(0.128, 0.092, 0.048, 0.005);
  pilBootGeo.rotateY(Math.PI / 2);

  const doorW = Math.min(0.74, stallWidthZ - 0.34);
  const doorGeo = createBeveledPanelGeometry(doorW, 1.56, 0.026, 0.007);
  const doorCapGeo = createBeveledPanelGeometry(doorW + 0.006, 0.020, 0.032, 0.003);
  const plaqueGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.006, 14);
  plaqueGeo.rotateX(Math.PI / 2);
  plaqueGeo.scale(1.25, 0.85, 1.0);
  const binGeo = createBeveledPanelGeometry(0.20, 0.28, 0.10, 0.012);
  const indBoxGeo = createBeveledPanelGeometry(0.046, 0.072, 0.016, 0.003);
  const indLensGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.006, 12);
  indLensGeo.rotateX(Math.PI / 2);

  for (let i = 0; i <= stallCount; i++) {
    const pz = startZ + i * stallWidthZ;
    // Divider side panel between stalls & at south end (north end is the tiled rear wall)
    if (i > 0) {
      const divX = backWallX + facingDir * (stallDepthX * 0.5);
      const div = new THREE.Mesh(dividerPanelGeo, mats.stallPartitionTeal);
      div.position.set(divX, tileY + 1.08, pz);
      div.castShadow = true;
      div.receiveShadow = true;
      div.name = `${prefix}_Divider_${i}`;
      parent.add(div);

      // Brushed-chrome top & bottom U-channel edge caps framing every partition divider
      for (const cy of [1.862, 0.298]) {
        const cap = new THREE.Mesh(divEdgeCapGeo, mats.chromeMetal);
        cap.position.set(divX, tileY + cy, pz);
        parent.add(cap);
      }

      // Prominent visible South end-wall architectural relief trim & mid-century brass belt bar
      if (i === stallCount) {
        const relief = new THREE.Mesh(endWallReliefFrameGeo, mats.chromeMetal);
        relief.position.set(divX, tileY + 1.08, pz + 0.016);
        parent.add(relief);
        const belt = new THREE.Mesh(endWallBeltGeo, mats.brassAccent);
        belt.position.set(divX, tileY + 1.08, pz + 0.018);
        parent.add(belt);
      }

      // Chrome U-channel stirrup mounting brackets on rear wall & front pilaster edges
      for (const by of [0.46, 1.08, 1.70]) {
        const wallBrk = new THREE.Mesh(geos.bracketClip, mats.chromeMetal);
        wallBrk.position.set(backWallX + facingDir * 0.026, tileY + by, pz);
        parent.add(wallBrk);
        const pilBrk = new THREE.Mesh(geos.bracketClip, mats.chromeMetal);
        pilBrk.position.set(frontX - facingDir * 0.026, tileY + by, pz);
        parent.add(pilBrk);
      }
    }

    // Pilaster standing cleanly on stainless floor plinth boot + turned anchor shoe
    const pil = new THREE.Mesh(pilasterGeo, mats.stallPartitionTeal);
    pil.position.set(frontX, tileY + 1.03, pz);
    pil.castShadow = true;
    parent.add(pil);

    const pilBoot = new THREE.Mesh(pilBootGeo, mats.chromeMetal);
    pilBoot.position.set(frontX, tileY + 0.048, pz);
    parent.add(pilBoot);

    const shoe = new THREE.Mesh(geos.stallShoe, mats.chromeMetal);
    shoe.position.set(frontX, tileY, pz);
    parent.add(shoe);

    if (i < stallCount) {
      const centerZ = pz + stallWidthZ * 0.5;
      // Sculpted porcelain toilet flush against rear tiled wall
      const toilet = buildPorcelainToilet(mats, geos, `${prefix}_Toilet_${i + 1}`);
      toilet.position.set(backWallX + facingDir * 0.21, tileY, centerZ);
      toilet.rotation.y = facingDir > 0 ? Math.PI / 2 : -Math.PI / 2;
      parent.add(toilet);

      // Chrome dual-roll Toilet Paper Dispenser mounted on south divider partition (Divider_{i+1})
      const tpGroup = new THREE.Group();
      tpGroup.position.set(backWallX + facingDir * 0.62, tileY + 0.68, pz + stallWidthZ - 0.045);
      tpGroup.rotation.y = Math.PI;
      tpGroup.name = `${prefix}_TPDispenser_${i + 1}`;
      const hood = new THREE.Mesh(geos.tpHood, mats.chromeMetal);
      tpGroup.add(hood);
      const rollA = new THREE.Mesh(geos.tpRoll, mats.porcelainCream);
      rollA.position.set(-0.055, -0.025, 0.02);
      tpGroup.add(rollA);
      const rollB = new THREE.Mesh(geos.tpRoll, mats.porcelainCream);
      rollB.position.set(0.055, -0.025, 0.02);
      tpGroup.add(rollB);
      parent.add(tpGroup);

      // Compact stainless sanitary disposal bin inside each Women's stall
      if (includeSanitaryBin) {
        const bin = new THREE.Mesh(binGeo, mats.chromeMetal);
        bin.position.set(backWallX + facingDir * 0.36, tileY + 0.42, pz + stallWidthZ - 0.068);
        bin.name = `${prefix}_SanitaryBin_${i + 1}`;
        parent.add(bin);
      }

      // Short lock-wing pilaster + brushed-chrome floor plinth boot on each side of the stall door
      const wingW = Math.max(0.08, (stallWidthZ - doorW) * 0.5);
      const wingGeo = createBeveledPanelGeometry(wingW, 2.02, 0.036, 0.007);
      wingGeo.rotateY(Math.PI / 2);
      const wingBootGeo = createBeveledPanelGeometry(wingW + 0.012, 0.092, 0.048, 0.005);
      wingBootGeo.rotateY(Math.PI / 2);
      for (const side of [-1, 1]) {
        const wz = pz + (side < 0 ? wingW * 0.5 : stallWidthZ - wingW * 0.5);
        const wing = new THREE.Mesh(wingGeo, mats.stallPartitionTeal);
        wing.position.set(frontX, tileY + 1.03, wz);
        wing.castShadow = true;
        parent.add(wing);
        const wBoot = new THREE.Mesh(wingBootGeo, mats.chromeMetal);
        wBoot.position.set(frontX, tileY + 0.048, wz);
        parent.add(wBoot);
      }

      // Ajar beveled stall door swung inward slightly so toilets are cleanly visible!
      const hingeZ = pz + wingW;
      const doorPivot = new THREE.Group();
      doorPivot.position.set(frontX, tileY + 1.08, hingeZ);
      const swingRad = (i % 2 === 0 ? 0.62 : 0.44) * facingDir;
      doorPivot.rotation.y = -Math.PI / 2 - swingRad;
      doorPivot.name = `${prefix}_Door_${i + 1}`;

      const doorMesh = new THREE.Mesh(doorGeo, mats.stallPartitionTeal);
      doorMesh.position.set(doorW * 0.5, 0, 0);
      doorMesh.castShadow = true;
      doorMesh.receiveShadow = true;
      doorPivot.add(doorMesh);

      // Brushed-chrome top & bottom edge cap trim on stall door
      for (const dcy of [0.782, -0.782]) {
        const dCap = new THREE.Mesh(doorCapGeo, mats.chromeMetal);
        dCap.position.set(doorW * 0.5, dcy, 0);
        doorPivot.add(dCap);
      }

      // Polished brass oval stall number plaque on outer door face
      const outerSign = facingDir > 0 ? 1 : -1;
      const plaque = new THREE.Mesh(plaqueGeo, mats.brassAccent);
      plaque.position.set(doorW * 0.5, 0.44, outerSign * 0.017);
      doorPivot.add(plaque);

      // Outer chrome occupancy indicator latch escutcheon (Emerald VACANT / Crimson OCCUPIED lens) + sculpted pull handle
      const indBox = new THREE.Mesh(indBoxGeo, mats.chromeMetal);
      indBox.position.set(doorW - 0.075, -0.05, outerSign * 0.018);
      doorPivot.add(indBox);
      const indLens = new THREE.Mesh(indLensGeo, i === 1 ? mats.restroomOccupiedMat : mats.restroomVacantMat);
      indLens.position.set(doorW - 0.075, -0.036, outerSign * 0.026);
      doorPivot.add(indLens);

      const outerPull = new THREE.Mesh(geos.bridgePull, mats.chromeMetal);
      outerPull.position.set(doorW - 0.075, -0.18, outerSign * 0.014);
      if (outerSign < 0) outerPull.rotation.y = Math.PI;
      doorPivot.add(outerPull);

      // Chrome gravity hinges + interior slide latch + coat hook
      const hingeGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.065, 8);
      for (const hy of [-0.52, 0.52]) {
        const hinge = new THREE.Mesh(hingeGeo, mats.chromeMetal);
        hinge.position.set(0.006, hy, 0.018);
        doorPivot.add(hinge);
      }
      const latchBar = new THREE.Mesh(
        createBeveledPanelGeometry(0.088, 0.034, 0.020, 0.004),
        mats.chromeMetal,
      );
      latchBar.position.set(doorW - 0.06, -0.05, -outerSign * 0.02);
      doorPivot.add(latchBar);

      const hook = new THREE.Mesh(geos.coatHook, mats.chromeMetal);
      hook.position.set(doorW * 0.5, 0.58, -outerSign * 0.016);
      if (facingDir < 0) hook.rotation.y = Math.PI;
      doorPivot.add(hook);

      parent.add(doorPivot);
    }
  }
}

/** Builds a sculpted ceramic planter with arched snake-plant blades for vanity warmth. */
function buildVanityPlanter(
  mats: BowlingAlleyMaterials,
  geos: RestroomGeos,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  const pot = new THREE.Mesh(geos.planterPot, mats.porcelainCream);
  pot.castShadow = true;
  g.add(pot);

  // Brass rim ring around planter mouth
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.005, 8, 18), mats.brassAccent);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.122, 0);
  g.add(rim);

  // Sculpted snake-plant leaves fanning naturally
  const leafSpecs: Array<[boolean, number, number, number, number, number]> = [
    [true, 0.0, 0.0, 0.0, 0.08, 0.0],
    [true, 0.016, 0.012, 0.9, 0.18, 0.06],
    [true, -0.018, 0.014, 2.2, 0.16, -0.08],
    [false, 0.018, -0.016, 3.6, 0.24, 0.08],
    [false, -0.016, -0.014, 5.1, 0.22, -0.06],
  ];
  for (const [isTall, lx, lz, ry, rx, rz] of leafSpecs) {
    const leaf = new THREE.Mesh(isTall ? geos.leafTall : geos.leafShort, mats.evergreenShrub);
    leaf.position.set(lx, 0.10, lz);
    leaf.rotation.set(rx, ry, rz);
    g.add(leaf);
  }
  return g;
}

/** Builds a sculptural mid-century Formica + walnut vanity bank with oval basins, vanity shelf props, silvered mirror & wall-wash sconces. */
function buildVanityAssembly(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  geos: RestroomGeos,
  opts: {
    wallX: number;
    roomDir: 1 | -1; // +1 extends into +X (Men's on West wall), -1 extends into -X (Women's on East wall)
    tileY: number;
    centerZ: number;
    totalLenZ: number;
    sinkZs: number[];
    includePowderWing?: boolean;
    prefix: string;
  },
): void {
  const { wallX, roomDir, tileY, centerZ, totalLenZ, sinkZs, includePowderWing = false, prefix } = opts;
  const depthX = 0.60;
  const counterCenterX = wallX + roomDir * (depthX * 0.5);
  const mirrorX = wallX + roomDir * 0.018;

  // Slatted walnut vanity cabinet body (shorter on South end if powder bench knee-space requested!)
  const cabLen = includePowderWing ? totalLenZ - 1.35 : totalLenZ - 0.02;
  const cabCenterZ = includePowderWing ? centerZ - 0.675 : centerZ;

  // Recessed dark anodized toe-kick plinth matching cabinet footprint (leaves open knee-space under powder wing!)
  addTileBox(
    parent,
    depthX - 0.08,
    0.12,
    cabLen - 0.04,
    counterCenterX - roomDir * 0.03,
    tileY + 0.06,
    cabCenterZ,
    mats.darkAnodizedMetal,
    `${prefix}_ToeKick`,
  );

  addTileBox(
    parent,
    depthX - 0.04,
    0.66,
    cabLen,
    counterCenterX - roomDir * 0.015,
    tileY + 0.45,
    cabCenterZ,
    mats.walnutPanel,
    `${prefix}_Cabinet`,
  );

  // Brushed-brass toe-kick accent reveal strip along vanity base
  addTileBox(
    parent,
    0.016,
    0.022,
    cabLen - 0.04,
    wallX + roomDir * (depthX - 0.075),
    tileY + 0.014,
    cabCenterZ,
    mats.brassAccent,
    `${prefix}_ToeKickBrassStrip`,
    false,
    false,
  );

  // Sculpted cantilevered satin-walnut support corbel under Women's powder wing
  if (includePowderWing) {
    const corbel = new THREE.Mesh(createBeveledPanelGeometry(0.46, 0.24, 0.042, 0.008), mats.restroomWalnutTrim);
    corbel.position.set(wallX + roomDir * 0.26, tileY + 0.66, centerZ + totalLenZ * 0.5 - 0.08);
    parent.add(corbel);
  }

  // Recessed satin-walnut door frames + sculpted curved brass bridge-pulls on cabinet front
  const frontFaceX = wallX + roomDir * (depthX - 0.035);
  const doorFrameGeo = createHollowFrameGeometry(0.68, 0.54, 0.045, 0.022);
  doorFrameGeo.rotateY(roomDir > 0 ? Math.PI / 2 : -Math.PI / 2);
  const doorCount = Math.max(2, Math.floor(cabLen / 0.78));
  for (let d = 0; d < doorCount; d++) {
    const dz = cabCenterZ - cabLen * 0.5 + (d + 0.5) * (cabLen / doorCount);
    const frame = new THREE.Mesh(doorFrameGeo, mats.restroomWalnutTrim);
    frame.position.set(frontFaceX, tileY + 0.45, dz);
    parent.add(frame);
    const pull = new THREE.Mesh(geos.bridgePull, mats.brassAccent);
    pull.rotation.y = roomDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    pull.position.set(frontFaceX + roomDir * 0.010, tileY + 0.54, dz + (d % 2 === 0 ? 0.22 : -0.22));
    parent.add(pull);
  }

  // Bullnose cream Formica countertop deck + backsplash + apron trim
  addTileBox(
    parent,
    depthX,
    0.044,
    totalLenZ,
    counterCenterX,
    tileY + 0.802,
    centerZ,
    mats.formicaCounter,
    `${prefix}_FormicaTop`,
  );
  const bullnose = new THREE.Mesh(createBullnoseStripGeometry(0.046, 0.048, totalLenZ), mats.formicaCounter);
  if (roomDir < 0) bullnose.rotation.y = Math.PI;
  bullnose.position.set(wallX + roomDir * depthX, tileY + 0.802, centerZ);
  parent.add(bullnose);

  const brassEdgeTrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, totalLenZ, 8),
    mats.brassAccent,
  );
  brassEdgeTrim.rotation.x = Math.PI / 2;
  brassEdgeTrim.position.set(wallX + roomDir * (depthX + 0.015), tileY + 0.784, centerZ);
  parent.add(brassEdgeTrim);

  addTileBox(
    parent,
    0.032,
    0.14,
    totalLenZ,
    wallX + roomDir * 0.016,
    tileY + 0.894,
    centerZ,
    mats.formicaCounter,
    `${prefix}_Backsplash`,
  );

  // Sculpted Oval Porcelain Basins + Chrome Gooseneck Faucets + Hot/Cold Index Caps + Soap Dispensers
  const sinkX = wallX + roomDir * 0.34;
  const faucetX = wallX + roomDir * 0.125;
  const drainRingGeo = new THREE.TorusGeometry(0.022, 0.005, 8, 14);
  drainRingGeo.rotateX(Math.PI / 2);
  const overflowGeo = new THREE.TorusGeometry(0.010, 0.0025, 6, 12);
  overflowGeo.rotateY(Math.PI / 2);
  const escutcheonGeo = createBeveledPanelGeometry(0.18, 0.014, 0.048, 0.004);
  escutcheonGeo.rotateY(roomDir > 0 ? Math.PI / 2 : -Math.PI / 2);
  const indexCapGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.004, 10);

  for (let i = 0; i < sinkZs.length; i++) {
    const sz = sinkZs[i];
    const basin = new THREE.Mesh(geos.sinkBasin, mats.sanitaryPorcelain);
    basin.position.set(sinkX, tileY + 0.805, sz);
    basin.rotation.y = roomDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    basin.castShadow = true;
    parent.add(basin);

    // Subtle dark drain well & polished chrome drain ring + front overflow grommet
    const drainHole = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), mats.darkAnodizedMetal);
    drainHole.rotation.x = -Math.PI / 2;
    drainHole.position.set(sinkX, tileY + 0.691, sz);
    parent.add(drainHole);

    const drain = new THREE.Mesh(drainRingGeo, mats.chromeMetal);
    drain.position.set(sinkX, tileY + 0.692, sz);
    parent.add(drain);

    const overflow = new THREE.Mesh(overflowGeo, mats.chromeMetal);
    overflow.position.set(sinkX + roomDir * 0.148, tileY + 0.778, sz);
    parent.add(overflow);

    // Chrome faucet deckplate + arched gooseneck spout + twin handles with Red (Hot) / Blue (Cold) ceramic caps
    const plate = new THREE.Mesh(escutcheonGeo, mats.chromeMetal);
    plate.position.set(faucetX, tileY + 0.828, sz);
    parent.add(plate);

    const spout = new THREE.Mesh(geos.faucetSpout, mats.chromeMetal);
    spout.position.set(faucetX, tileY + 0.832, sz);
    spout.rotation.y = roomDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    spout.castShadow = true;
    parent.add(spout);

    for (const hSide of [-0.072, 0.072]) {
      const stem = new THREE.Mesh(geos.faucetStem, mats.chromeMetal);
      stem.position.set(faucetX, tileY + 0.832, sz + hSide);
      parent.add(stem);
      const blade = new THREE.Mesh(
        createBeveledPanelGeometry(0.048, 0.01, 0.016, 0.003),
        mats.chromeMetal,
      );
      blade.position.set(faucetX + roomDir * 0.012, tileY + 0.884, sz + hSide);
      parent.add(blade);
      const cap = new THREE.Mesh(indexCapGeo, hSide < 0 ? mats.porcelainRed : mats.handicapBlue);
      cap.position.set(faucetX, tileY + 0.890, sz + hSide);
      parent.add(cap);
    }

    // Wall-mounted chrome soap dispenser beside faucet
    const soap = new THREE.Mesh(geos.soapBody, mats.chromeMetal);
    soap.position.set(wallX + roomDir * 0.085, tileY + 0.98, sz + 0.28);
    soap.castShadow = true;
    parent.add(soap);
    const pumpNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.085, 8),
      mats.chromeMetal,
    );
    pumpNeck.rotation.z = Math.PI / 2;
    pumpNeck.position.set(wallX + roomDir * 0.042, tileY + 1.075, sz + 0.28);
    parent.add(pumpNeck);
  }

  // Cantilevered Brushed-Chrome & Glass Vanity Ledge Shelf beneath mirror (Y = tileY + 1.12)
  const mirrorW = totalLenZ - 0.36;
  const shelf = new THREE.Mesh(
    createBeveledPanelGeometry(0.115, 0.014, mirrorW - 0.14, 0.003),
    mats.storefrontGlass,
  );
  shelf.position.set(wallX + roomDir * 0.068, tileY + 1.105, centerZ);
  shelf.name = `${prefix}_GlassLedgeShelf`;
  parent.add(shelf);
  const shelfRail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, mirrorW - 0.16, 8),
    mats.brassAccent,
  );
  shelfRail.rotation.x = Math.PI / 2;
  shelfRail.position.set(wallX + roomDir * 0.124, tileY + 1.128, centerZ);
  parent.add(shelfRail);
  for (const bxFrac of [-0.42, 0.0, 0.42]) {
    const brk = new THREE.Mesh(createBeveledPanelGeometry(0.105, 0.022, 0.018, 0.003), mats.chromeMetal);
    brk.position.set(wallX + roomDir * 0.056, tileY + 1.090, centerZ + bxFrac * (mirrorW - 0.2));
    parent.add(brk);
  }

  // Mid-Century Countertop & Vanity Grooming Props (Planter, Tissue Box, Apothecary Bottles)
  const planter = buildVanityPlanter(mats, geos, `${prefix}_CounterPlanter`);
  planter.position.set(wallX + roomDir * 0.24, tileY + 0.824, centerZ - totalLenZ * 0.5 + 0.24);
  parent.add(planter);

  // Brass & Walnut Facial Tissue Dispenser Box on south vanity / powder wing corner
  const tissueZ = includePowderWing ? centerZ + totalLenZ * 0.5 - 0.42 : centerZ + totalLenZ * 0.5 - 0.28;
  const tissueBox = new THREE.Mesh(
    createBeveledPanelGeometry(0.14, 0.088, 0.23, 0.008),
    mats.restroomWalnutTrim,
  );
  tissueBox.position.set(wallX + roomDir * 0.24, tileY + 0.868, tissueZ);
  tissueBox.castShadow = true;
  parent.add(tissueBox);
  const tissueRim = new THREE.Mesh(createHollowFrameGeometry(0.16, 0.044, 0.012, 0.006), mats.brassAccent);
  tissueRim.rotation.x = Math.PI / 2;
  tissueRim.rotation.z = Math.PI / 2;
  tissueRim.position.set(wallX + roomDir * 0.24, tileY + 0.914, tissueZ);
  parent.add(tissueRim);
  const tissuePeak = new THREE.Mesh(geos.leafShort, mats.porcelainCream);
  tissuePeak.scale.set(1.6, 0.48, 1.4);
  tissuePeak.position.set(wallX + roomDir * 0.24, tileY + 0.905, tissueZ);
  tissuePeak.rotation.set(0.18, roomDir > 0 ? 0.5 : -0.5, 0.22);
  parent.add(tissuePeak);

  // Sculpted Amber & Emerald Apothecary Cologne/Lotion Bottles on countertop
  const bottleSpecs: Array<[number, number, THREE.Material]> = includePowderWing
    ? [
        [centerZ + totalLenZ * 0.5 - 0.96, 1.0, mats.bottleAmber],
        [centerZ + totalLenZ * 0.5 - 0.84, 0.82, mats.bottleGreen],
        [centerZ + totalLenZ * 0.5 - 0.74, 0.92, mats.bottleCobalt],
      ]
    : [
        [centerZ - totalLenZ * 0.5 + 0.44, 0.94, mats.bottleAmber],
        [centerZ + totalLenZ * 0.5 - 0.52, 0.86, mats.bottleGreen],
      ];
  for (const [bz, sc, bMat] of bottleSpecs) {
    const btl = new THREE.Mesh(geos.bottle, bMat);
    btl.scale.setScalar(sc);
    btl.position.set(wallX + roomDir * 0.16, tileY + 0.824, bz);
    parent.add(btl);
  }

  // Sculpted ceramic oval soap dish with contoured cream soap bar centered cleanly between basins 1 & 2
  const soapBarGeo = createBeveledPanelGeometry(0.056, 0.018, 0.084, 0.007);
  const soapZ = (sinkZs[0] + sinkZs[1]) * 0.5;
  const dish = new THREE.Mesh(geos.soapDish, mats.sanitaryPorcelain);
  dish.position.set(wallX + roomDir * 0.44, tileY + 0.824, soapZ);
  parent.add(dish);
  const bar = new THREE.Mesh(soapBarGeo, mats.restroomSoapMat);
  bar.position.set(wallX + roomDir * 0.44, tileY + 0.840, soapZ);
  bar.rotation.y = 0.16;
  parent.add(bar);

  // Brass valet tray holding 3 rolled cream linen hand towels centered cleanly between basins 2 & 3
  const trayZ = (sinkZs[1] + sinkZs[2]) * 0.5;
  const trayBase = new THREE.Mesh(createBeveledPanelGeometry(0.16, 0.010, 0.24, 0.003), mats.brassAccent);
  trayBase.position.set(wallX + roomDir * 0.42, tileY + 0.829, trayZ);
  parent.add(trayBase);
  const towelGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.13, 12);
  towelGeo.rotateZ(Math.PI / 2);
  for (const tzOff of [-0.06, 0.0, 0.06]) {
    const roll = new THREE.Mesh(towelGeo, mats.restroomSoapMat);
    roll.position.set(wallX + roomDir * 0.42, tileY + 0.856, trayZ + tzOff);
    parent.add(roll);
  }

  // Freestanding sculpted brass oval tabletop makeup mirror on Women's powder wing
  if (includePowderWing) {
    const mkGroup = new THREE.Group();
    mkGroup.position.set(wallX + roomDir * 0.34, tileY + 0.824, centerZ + totalLenZ * 0.5 - 0.72);
    mkGroup.rotation.y = roomDir > 0 ? Math.PI / 2 - 0.28 : -Math.PI / 2 + 0.28;
    mkGroup.name = `${prefix}_TabletopMakeupMirror`;
    const mkBase = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.016, 16), mats.brassAccent);
    mkBase.position.y = 0.008;
    mkGroup.add(mkBase);
    const mkStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.10, 10), mats.brassAccent);
    mkStem.position.y = 0.065;
    mkGroup.add(mkStem);
    const mkRing = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.009, 10, 24), mats.brassAccent);
    mkRing.scale.set(0.84, 1.12, 1.0);
    mkRing.position.y = 0.21;
    mkRing.rotation.x = -0.14;
    mkGroup.add(mkRing);
    const mkGlass = new THREE.Mesh(new THREE.CircleGeometry(0.088, 22), mats.vanityMirrorMat);
    mkGlass.scale.set(0.84, 1.12, 1.0);
    mkGlass.position.set(0, 0.21, 0.004);
    mkGlass.rotation.x = -0.14;
    mkGroup.add(mkGlass);
    parent.add(mkGroup);
  }

  // Broad Beveled Brass-Framed Silvered Vanity Mirror spanning the vanity wall
  const mirrorH = 1.08;
  const mirrorFrame = new THREE.Mesh(
    createHollowFrameGeometry(mirrorW, mirrorH, 0.044, 0.036),
    mats.brassAccent,
  );
  mirrorFrame.rotation.y = roomDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  mirrorFrame.position.set(mirrorX, tileY + 1.70, centerZ);
  mirrorFrame.name = `${prefix}_MirrorFrame`;
  parent.add(mirrorFrame);

  const mirrorPane = new THREE.Mesh(new THREE.PlaneGeometry(mirrorW - 0.06, mirrorH - 0.06), mats.vanityMirrorMat);
  mirrorPane.rotation.y = roomDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  mirrorPane.position.set(mirrorX + roomDir * 0.008, tileY + 1.70, centerZ);
  mirrorPane.name = `${prefix}_MirrorPane`;
  parent.add(mirrorPane);

  // Warm Mid-Century Milk-Glass Globe Sconces + Additive Warm Wall-Wash Scallops above Mirror
  const sconceCount = Math.max(3, sinkZs.length + 1);
  const backplateGeo = new THREE.CylinderGeometry(0.052, 0.058, 0.022, 14);
  backplateGeo.rotateZ(Math.PI / 2);
  const armGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.11, 8);
  armGeo.rotateZ(Math.PI / 2);
  const collarGeo = new THREE.CylinderGeometry(0.032, 0.038, 0.024, 12);
  const washPlaneGeo = new THREE.PlaneGeometry(0.68, 1.18);
  for (let s = 0; s < sconceCount; s++) {
    const sz = centerZ - mirrorW * 0.42 + (s / (sconceCount - 1)) * (mirrorW * 0.84);
    const bp = new THREE.Mesh(backplateGeo, mats.brassAccent);
    bp.position.set(wallX + roomDir * 0.012, tileY + 2.38, sz);
    parent.add(bp);
    const arm = new THREE.Mesh(armGeo, mats.brassAccent);
    arm.position.set(wallX + roomDir * 0.068, tileY + 2.38, sz);
    parent.add(arm);
    const collar = new THREE.Mesh(collarGeo, mats.brassAccent);
    collar.position.set(wallX + roomDir * 0.135, tileY + 2.30, sz);
    parent.add(collar);
    const globe = new THREE.Mesh(geos.milkGlobe, mats.milkGlassSconceMat);
    globe.position.set(wallX + roomDir * 0.135, tileY + 2.38, sz);
    parent.add(globe);

    // Soft additive warm wall-wash scallop glow on the wallpaper behind each globe sconce
    const wash = new THREE.Mesh(washPlaneGeo, mats.sconceWashMat);
    wash.rotation.y = roomDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    wash.position.set(wallX + roomDir * 0.016, tileY + 2.38, sz);
    parent.add(wash);
  }
}

/** Builds a framed mid-century art print or enamel notice in beveled walnut + inner brass fillet frame. */
function buildFramedWallArt(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  opts: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    width: number;
    height: number;
    artMat: THREE.Material;
    includeBrassLamp?: boolean;
    name: string;
  },
): void {
  const { x, y, z, rotY, width, height, artMat, includeBrassLamp = false, name } = opts;
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.name = name;

  const outerFrame = new THREE.Mesh(createHollowFrameGeometry(width, height, 0.036, 0.028), mats.restroomWalnutTrim);
  outerFrame.castShadow = true;
  g.add(outerFrame);

  const brassFillet = new THREE.Mesh(
    createHollowFrameGeometry(width - 0.056, height - 0.056, 0.012, 0.022),
    mats.brassAccent,
  );
  brassFillet.position.z = 0.005;
  g.add(brassFillet);

  const printFace = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.076, height - 0.076), artMat);
  printFace.position.z = 0.008;
  g.add(printFace);

  if (includeBrassLamp) {
    const lampHood = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, width * 0.52, 10), mats.brassAccent);
    lampHood.rotation.z = Math.PI / 2;
    lampHood.position.set(0, height * 0.5 + 0.06, 0.11);
    g.add(lampHood);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.11, 8), mats.brassAccent);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(0, height * 0.5 + 0.06, 0.055);
    g.add(stem);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.62, height * 0.34), mats.warmPoolGlowMat);
    glow.position.set(0, height * 0.28, 0.014);
    g.add(glow);
  }

  parent.add(g);
}

/** Builds a sculpted brushed-steel recessed HVAC return louver vent with angled slats. */
function buildHvacWallVent(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  x: number,
  y: number,
  z: number,
  rotY: number,
  w: number,
  h: number,
  name: string,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.name = name;

  const backing = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.03, h - 0.03), mats.darkAnodizedMetal);
  backing.position.z = 0.004;
  g.add(backing);

  const frame = new THREE.Mesh(createHollowFrameGeometry(w, h, 0.024, 0.018), mats.chromeMetal);
  frame.position.z = 0.008;
  g.add(frame);

  const slatCount = Math.max(4, Math.floor(h / 0.045));
  const slatGeo = createBeveledPanelGeometry(w - 0.045, 0.016, 0.012, 0.002);
  for (let s = 0; s < slatCount; s++) {
    const sy = -h * 0.5 + 0.035 + (s / (slatCount - 1)) * (h - 0.07);
    const slat = new THREE.Mesh(slatGeo, mats.chromeMetal);
    slat.position.set(0, sy, 0.011);
    slat.rotation.x = 0.42;
    g.add(slat);
  }

  parent.add(g);
}

/** Builds a sculpted 1950s chrome wall-mounted grooming vending dispenser ("FRESH UP · 10¢"). */
function buildGroomingVendingDispenser(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  wallX: number,
  roomDir: 1 | -1,
  tileY: number,
  zPos: number,
  name: string,
): void {
  const g = new THREE.Group();
  g.position.set(wallX + roomDir * 0.075, tileY + 1.38, zPos);
  g.rotation.y = roomDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.name = name;

  const body = new THREE.Mesh(createBeveledPanelGeometry(0.38, 0.56, 0.145, 0.016), mats.chromeMetal);
  body.castShadow = true;
  g.add(body);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.48), mats.restroomVendingMat);
  face.position.set(0, 0.008, 0.075);
  g.add(face);

  // Two turned brass pull-knobs & coin slot collar
  const knobGeo = new THREE.CylinderGeometry(0.016, 0.012, 0.032, 12);
  knobGeo.rotateX(Math.PI / 2);
  for (const kx of [-0.072, 0.072]) {
    const knob = new THREE.Mesh(knobGeo, mats.brassAccent);
    knob.position.set(kx, -0.095, 0.088);
    g.add(knob);
  }

  const chuteHood = new THREE.Mesh(createBeveledPanelGeometry(0.24, 0.045, 0.036, 0.005), mats.darkAnodizedMetal);
  chuteHood.position.set(0, -0.20, 0.076);
  g.add(chuteHood);

  parent.add(g);
}

/** Builds a recessed brushed-brass circular restroom floor drain with slotted concentric grate. */
function buildBrassFloorDrain(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  x: number,
  tileY: number,
  z: number,
  name: string,
): void {
  const g = new THREE.Group();
  g.position.set(x, tileY + 0.003, z);
  g.name = name;

  const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.004, 18), mats.darkAnodizedMetal);
  g.add(pit);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.009, 8, 20), mats.brassAccent);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.003;
  g.add(rim);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.005, 6, 16), mats.brassAccent);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.003;
  g.add(innerRing);

  const barGeo = new THREE.BoxGeometry(0.155, 0.005, 0.011);
  for (let a = 0; a < 4; a++) {
    const bar = new THREE.Mesh(barGeo, mats.brassAccent);
    bar.rotation.y = (a * Math.PI) / 4;
    bar.position.y = 0.0035;
    g.add(bar);
  }

  parent.add(g);
}

/** Builds a ribbed mid-century anti-slip charcoal rubber & brass-trimmed entry mat. */
function buildEntryRunnerMat(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  x: number,
  tileY: number,
  z: number,
  name: string,
): void {
  const g = new THREE.Group();
  g.position.set(x, tileY + 0.005, z);
  g.name = name;

  const base = new THREE.Mesh(createBeveledPanelGeometry(1.06, 0.010, 0.66, 0.003), mats.restroomRubberMat);
  base.receiveShadow = true;
  g.add(base);

  const border = new THREE.Mesh(createHollowFrameGeometry(1.08, 0.68, 0.022, 0.010), mats.brassAccent);
  border.rotation.x = Math.PI / 2;
  g.add(border);

  const ribGeo = new THREE.BoxGeometry(0.96, 0.004, 0.014);
  for (let r = -5; r <= 5; r++) {
    const rib = new THREE.Mesh(ribGeo, mats.darkAnodizedMetal);
    rib.position.set(0, 0.005, r * 0.052);
    g.add(rib);
  }

  parent.add(g);
}

/** Builds a plush mid-century walnut & teal-vinyl powder waiting bench for the Women's lounge wall. */
function buildPowderLoungeBench(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  wallX: number,
  tileY: number,
  zCenter: number,
  name: string,
): void {
  const g = new THREE.Group();
  g.position.set(wallX + 0.27, tileY, zCenter);
  g.name = name;

  // Sculpted walnut frame apron
  const frame = new THREE.Mesh(createBeveledPanelGeometry(0.42, 0.068, 1.24, 0.008), mats.restroomWalnutTrim);
  frame.position.set(0, 0.36, 0);
  frame.castShadow = true;
  g.add(frame);

  // Domed teal vinyl tufted bench cushion + cream piping border
  const cushion = new THREE.Mesh(createBeveledPanelGeometry(0.40, 0.092, 1.20, 0.024), mats.vinylTeal);
  cushion.position.set(0, 0.432, 0);
  cushion.castShadow = true;
  g.add(cushion);

  const piping = new THREE.Mesh(createHollowFrameGeometry(0.40, 1.20, 0.014, 0.014), mats.creamPipingMat);
  piping.rotation.x = Math.PI / 2;
  piping.position.set(0, 0.468, 0);
  g.add(piping);

  // Four tapered mid-century walnut legs with brass ferrules
  const legGeo = new THREE.CylinderGeometry(0.020, 0.013, 0.34, 10);
  const ferruleGeo = new THREE.CylinderGeometry(0.015, 0.013, 0.065, 10);
  for (const lx of [-0.15, 0.15]) {
    for (const lz of [-0.52, 0.52]) {
      const leg = new THREE.Mesh(legGeo, mats.restroomWalnutTrim);
      leg.position.set(lx, 0.17, lz);
      leg.rotation.z = lx > 0 ? -0.07 : 0.07;
      leg.castShadow = true;
      g.add(leg);
      const fer = new THREE.Mesh(ferruleGeo, mats.brassAccent);
      fer.position.set(lx * 1.08, 0.032, lz);
      g.add(fer);
    }
  }

  const ao = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 1.38), mats.aoCircleMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.set(0, 0.004, 0);
  g.add(ao);

  parent.add(g);
}

/** Builds a sculpted 1950s chrome-dome & baked-teal swing-top floor waste receptacle. */
function buildDomeWasteReceptacle(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  geos: RestroomGeos,
  x: number,
  tileY: number,
  z: number,
  rotY: number,
  name: string,
): void {
  const g = new THREE.Group();
  g.position.set(x, tileY, z);
  g.rotation.y = rotY;
  g.name = name;

  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.178, 0.042, 20), mats.restroomRubberMat);
  baseRing.position.y = 0.021;
  g.add(baseRing);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.164, 0.56, 20), mats.stallPartitionTeal);
  body.position.y = 0.32;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const brassBand = new THREE.Mesh(new THREE.TorusGeometry(0.169, 0.006, 8, 22), mats.brassAccent);
  brassBand.rotation.x = Math.PI / 2;
  brassBand.position.y = 0.595;
  g.add(brassBand);

  const dome = new THREE.Mesh(geos.wasteDome, mats.chromeMetal);
  dome.position.y = 0.60;
  dome.castShadow = true;
  g.add(dome);

  const pushFlap = new THREE.Mesh(createBeveledPanelGeometry(0.16, 0.095, 0.018, 0.004), mats.darkAnodizedMetal);
  pushFlap.position.set(0, 0.70, 0.138);
  pushFlap.rotation.x = -0.34;
  g.add(pushFlap);

  const ao = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), mats.aoCircleMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.004;
  g.add(ao);

  parent.add(g);
}

/** Builds a beveled satin-walnut wall-mounted coat & purse hook rail with 4 curved brass hooks. */
function buildWallCoatHookRail(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  geos: RestroomGeos,
  x: number,
  y: number,
  z: number,
  rotY: number,
  name: string,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.name = name;

  const board = new THREE.Mesh(createBeveledPanelGeometry(0.64, 0.105, 0.024, 0.006), mats.restroomWalnutTrim);
  board.castShadow = true;
  g.add(board);

  const inlay = new THREE.Mesh(createBeveledPanelGeometry(0.58, 0.012, 0.028, 0.002), mats.brassAccent);
  inlay.position.y = 0.028;
  g.add(inlay);

  for (const hx of [-0.22, -0.075, 0.075, 0.22]) {
    const hook = new THREE.Mesh(geos.coatHook, mats.brassAccent);
    hook.position.set(hx, -0.006, 0.012);
    g.add(hook);
  }

  parent.add(g);
}

/** Builds a sculpted ceramic & brass-ringed umbrella/handbag valet stand for the Women's powder lounge. */
function buildPowderValetStand(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  geos: RestroomGeos,
  x: number,
  tileY: number,
  z: number,
  name: string,
): void {
  const g = new THREE.Group();
  g.position.set(x, tileY, z);
  g.name = name;

  const urn = new THREE.Mesh(geos.valetUrn, mats.porcelainCream);
  urn.castShadow = true;
  urn.receiveShadow = true;
  g.add(urn);

  for (const ry of [0.12, 0.44]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.006, 8, 22), mats.brassAccent);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    g.add(ring);
  }

  const ao = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), mats.aoCircleMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.004;
  g.add(ao);

  parent.add(g);
}

/** Builds a recessed brushed-chrome concentric circular ceiling exhaust diffuser grille. */
function buildCeilingExhaustGrille(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  x: number,
  y: number,
  z: number,
  name: string,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.name = name;

  const well = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.012, 20), mats.darkAnodizedMetal);
  g.add(well);

  for (const r of [0.16, 0.11, 0.06]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 8, 22), mats.chromeMetal);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.006;
    g.add(ring);
  }

  parent.add(g);
}

/** Builds a recessed stainless-steel Paper Towel Dispenser & Waste Bin cabinet + chrome Jet Hand Dryer. */
function buildGroomingStation(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  geos: RestroomGeos,
  wallX: number,
  roomDir: 1 | -1,
  tileY: number,
  zTowel: number,
  zDryer: number,
  prefix: string,
): void {
  // 1. Stainless Paper Towel & Waste Unit with dark recessed chute cavities
  const cab = new THREE.Group();
  cab.position.set(wallX + roomDir * 0.065, tileY + 0.92, zTowel);
  cab.rotation.y = roomDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  cab.name = `${prefix}_TowelWasteUnit`;

  const flange = new THREE.Mesh(createBeveledPanelGeometry(0.42, 1.38, 0.13, 0.014), mats.chromeMetal);
  flange.castShadow = true;
  cab.add(flange);

  const trimBezel = new THREE.Mesh(createHollowFrameGeometry(0.38, 1.32, 0.018, 0.022), mats.brassAccent);
  trimBezel.position.set(0, 0, 0.062);
  cab.add(trimBezel);

  const towelSlot = new THREE.Mesh(createBeveledPanelGeometry(0.30, 0.065, 0.032, 0.005), mats.darkAnodizedMetal);
  towelSlot.position.set(0, 0.22, 0.068);
  cab.add(towelSlot);

  const paperLeaf = new THREE.Mesh(createBeveledPanelGeometry(0.22, 0.13, 0.012, 0.002), mats.porcelainCream);
  paperLeaf.position.set(0, 0.155, 0.078);
  paperLeaf.rotation.x = 0.20;
  cab.add(paperLeaf);

  const wasteFlap = new THREE.Mesh(createBeveledPanelGeometry(0.30, 0.24, 0.028, 0.006), mats.darkAnodizedMetal);
  wasteFlap.position.set(0, -0.34, 0.066);
  cab.add(wasteFlap);

  parent.add(cab);

  // 2. Streamlined 1950s Chrome Jet Hand Dryer
  const dryer = new THREE.Group();
  dryer.position.set(wallX + roomDir * 0.085, tileY + 1.24, zDryer);
  dryer.rotation.y = roomDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  dryer.name = `${prefix}_HandDryer`;

  const housing = new THREE.Mesh(geos.handDryerHousing, mats.chromeMetal);
  housing.castShadow = true;
  dryer.add(housing);

  const nozzle = new THREE.Mesh(geos.dryerNozzle, mats.chromeMetal);
  nozzle.rotation.x = -Math.PI / 2;
  nozzle.position.set(0, -0.055, 0.088);
  dryer.add(nozzle);

  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.014, 12), mats.brassAccent);
  button.rotation.x = Math.PI / 2;
  button.position.set(0.065, 0.02, 0.084);
  dryer.add(button);

  parent.add(dryer);
}

/** Builds a propped-ajar mid-century walnut & brass restroom entry door with frosted louver transom, undercut & closer arm. */
function buildAjarRestroomDoor(
  parent: THREE.Object3D,
  mats: BowlingAlleyMaterials,
  hingeX: number,
  tileY: number,
  doorwayZ: number,
  doorW: number,
  hingeSide: 'left' | 'right',
  name: string,
): void {
  const doorH = 2.20;
  const pivot = new THREE.Group();
  pivot.position.set(hingeX, tileY + 0.018, doorwayZ);
  // Prop open inward into the restroom (~70 deg) so camera sightline & WASD walkthrough are clear!
  pivot.rotation.y = hingeSide === 'left' ? 1.22 : -1.22;
  pivot.name = name;

  const dirSign = hingeSide === 'left' ? 1 : -1;
  const centerLocalX = dirSign * (doorW * 0.5);

  const slab = new THREE.Mesh(createBeveledPanelGeometry(doorW, doorH, 0.048, 0.006), mats.cappingWood);
  slab.position.set(centerLocalX, doorH * 0.5, 0);
  slab.castShadow = true;
  slab.receiveShadow = true;
  pivot.add(slab);

  // Brushed brass bottom kickplate on both faces
  const kick = new THREE.Mesh(createBeveledPanelGeometry(doorW - 0.06, 0.24, 0.056, 0.003), mats.brassAccent);
  kick.position.set(centerLocalX, 0.14, 0);
  pivot.add(kick);

  // Frosted mid-century architectural vision louver near eye level
  const visionFrame = new THREE.Mesh(createHollowFrameGeometry(0.32, 0.44, 0.028, 0.056), mats.brassAccent);
  visionFrame.position.set(centerLocalX + dirSign * 0.18, 1.56, 0);
  pivot.add(visionFrame);

  const visionPane = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 0.018), mats.storefrontGlass);
  visionPane.position.set(centerLocalX + dirSign * 0.18, 1.56, 0);
  pivot.add(visionPane);

  // Sculpted brass push-plate + pull handle
  const pushPlate = new THREE.Mesh(createBeveledPanelGeometry(0.11, 0.36, 0.062, 0.004), mats.brassAccent);
  pushPlate.position.set(centerLocalX + dirSign * (doorW * 0.36), 1.06, 0);
  pivot.add(pushPlate);

  const closerBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.32, 8),
    mats.darkAnodizedMetal,
  );
  closerBar.rotation.z = Math.PI / 2;
  closerBar.position.set(dirSign * 0.22, doorH - 0.08, -0.042);
  pivot.add(closerBar);

  parent.add(pivot);
}

// =========================================================================
// MAIN RESTROOM WING BUILDER
// =========================================================================

export function buildBowlingRestrooms(mats: BowlingAlleyMaterials): BuiltBowlingRestrooms {
  const restroomsGroup = new THREE.Group();
  restroomsGroup.name = 'Props_DetroitBowlingRestrooms';

  const restroomsCeilingGroup = new THREE.Group();
  restroomsCeilingGroup.name = 'Fixtures_RestroomsCeilingDeck';

  const geos = createSharedRestroomGeos();
  const concY = BOWLING_DIMS.concourseY; // 0.36
  const tileY = concY + 0.024; // 0.384 finished terrazzo mosaic floor top
  const wallTopY = 3.90;
  const wallH = wallTopY - concY; // 3.54m total wall height (clears East cove at 4.015 & HVAC at 4.41!)
  const wallMidY = concY + wallH * 0.5;
  const wainscotH = 1.52;
  const wainscotMidY = concY + wainscotH * 0.5;
  const upperH = wallH - wainscotH;
  const upperMidY = concY + wainscotH + upperH * 0.5;

  // Room footprint (North-East Wing: X = 12.40 .. 19.74, Z = -18.74 .. -5.82)
  const westOutX = 12.40;
  const westInX = 12.56;
  const centerWallX = 16.12;
  const centerHalfT = 0.09;
  const menRightInX = centerWallX - centerHalfT; // 16.03
  const womenLeftInX = centerWallX + centerHalfT; // 16.21
  const eastInX = 19.68;
  const eastOutX = 19.74;

  const northOutZ = -18.74;
  const northInZ = -18.58;
  const southInZ = -6.00;
  const southOutZ = -5.82;
  const suiteLenZ = southOutZ - northOutZ; // 12.92
  const suiteMidZ = (southOutZ + northOutZ) * 0.5; // -12.28
  const innerLenZ = southInZ - northInZ; // 12.58
  const innerMidZ = (southInZ + northInZ) * 0.5; // -12.29

  // 1. CONTINUOUS TERRAZZO MOSAIC FLOOR SLAB + ENTRY BRASS THRESHOLD STRIPS
  addTileBox(
    restroomsGroup,
    eastOutX - westOutX,
    0.024,
    suiteLenZ,
    (eastOutX + westOutX) * 0.5,
    concY + 0.012,
    suiteMidZ,
    mats.restroomFloorTile,
    'Restrooms_TerrazzoMosaicFloor',
    false,
    true,
  );

  // Bullnose brass floor threshold transition strips at Men's & Women's portals
  for (const [tx, tName] of [
    [13.70, 'MenThreshold'],
    [18.50, 'WomenThreshold'],
  ] as Array<[number, string]>) {
    addTileBox(
      restroomsGroup,
      1.32,
      0.016,
      0.09,
      tx,
      tileY + 0.002,
      -5.91,
      mats.brassAccent,
      `Restroom_${tName}`,
      false,
      true,
    );
  }

  // 2. PERIMETER & CENTER PLUMBING WET WALLS (Tiled Dado Wainscot + Painted Upper Plaster + Walnut Chair Rail)
  // West Perimeter Wall (separates Men's from Lane 12 walkway)
  addTileBox(restroomsGroup, 0.16, wainscotH, suiteLenZ, (westOutX + westInX) * 0.5, wainscotMidY, suiteMidZ, mats.restroomWallTile, 'Restroom_WestWall_Tile');
  addTileBox(restroomsGroup, 0.16, upperH, suiteLenZ, (westOutX + westInX) * 0.5, upperMidY, suiteMidZ, mats.restroomUpperWall, 'Restroom_WestWall_Upper');
  // Exterior West side walnut wainscot paneling facing Lane 12 aisle
  addTileBox(restroomsGroup, 0.03, wainscotH - 0.16, suiteLenZ - 0.08, westOutX - 0.015, concY + (wainscotH - 0.16) * 0.5, suiteMidZ, mats.walnutPanel, 'Restroom_WestOuterWalnut');

  // East Wall Furring Liner (clears East brick wall wainscot pilasters cleanly!)
  addTileBox(restroomsGroup, 0.06, wainscotH, innerLenZ, (eastInX + eastOutX) * 0.5, wainscotMidY, innerMidZ, mats.restroomWallTile, 'Restroom_EastWall_Tile');
  addTileBox(restroomsGroup, 0.06, upperH, innerLenZ, (eastInX + eastOutX) * 0.5, upperMidY, innerMidZ, mats.restroomUpperWall, 'Restroom_EastWall_Upper');

  // North Rear Wall
  const northWidth = eastOutX - westOutX;
  const northCenterX = (eastOutX + westOutX) * 0.5;
  addTileBox(restroomsGroup, northWidth, wainscotH, 0.16, northCenterX, wainscotMidY, (northOutZ + northInZ) * 0.5, mats.restroomWallTile, 'Restroom_NorthWall_Tile');
  addTileBox(restroomsGroup, northWidth, upperH, 0.16, northCenterX, upperMidY, (northOutZ + northInZ) * 0.5, mats.restroomUpperWall, 'Restroom_NorthWall_Upper');

  // Center Plumbing Wet Wall dividing MEN'S & WOMEN'S suites
  addTileBox(restroomsGroup, centerHalfT * 2, wainscotH, innerLenZ, centerWallX, wainscotMidY, innerMidZ, mats.restroomWallTile, 'Restroom_CenterWall_Tile');
  addTileBox(restroomsGroup, centerHalfT * 2, upperH, innerLenZ, centerWallX, upperMidY, innerMidZ, mats.restroomUpperWall, 'Restroom_CenterWall_Upper');

  // Walnut & Brass Cap Strips along interior tile wainscot top (Y = concY + 1.52)
  addTileBox(restroomsGroup, 0.028, 0.058, innerLenZ, westInX + 0.014, concY + wainscotH, innerMidZ, mats.restroomWalnutTrim, 'Men_WainscotCap_W');
  addTileBox(restroomsGroup, 0.028, 0.058, innerLenZ, menRightInX - 0.014, concY + wainscotH, innerMidZ, mats.restroomWalnutTrim, 'Men_WainscotCap_E');
  addTileBox(restroomsGroup, 0.028, 0.058, innerLenZ, womenLeftInX + 0.014, concY + wainscotH, innerMidZ, mats.restroomWalnutTrim, 'Women_WainscotCap_W');
  addTileBox(restroomsGroup, 0.028, 0.058, innerLenZ, eastInX - 0.014, concY + wainscotH, innerMidZ, mats.restroomWalnutTrim, 'Women_WainscotCap_E');
  addTileBox(restroomsGroup, menRightInX - westInX, 0.058, 0.028, (westInX + menRightInX) * 0.5, concY + wainscotH, northInZ + 0.014, mats.restroomWalnutTrim, 'Men_WainscotCap_N');
  addTileBox(restroomsGroup, eastInX - womenLeftInX, 0.058, 0.028, (womenLeftInX + eastInX) * 0.5, concY + wainscotH, northInZ + 0.014, mats.restroomWalnutTrim, 'Women_WainscotCap_N');

  // Brass inlay picture bead directly below the wainscot cap + Glazed Teal Ceramic Cove Baseboard at floor!
  for (const [bx, bLen, bZ, rotW, label] of [
    [westInX + 0.018, innerLenZ, innerMidZ, false, 'Men_W'],
    [menRightInX - 0.018, innerLenZ, innerMidZ, false, 'Men_E'],
    [womenLeftInX + 0.018, innerLenZ, innerMidZ, false, 'Women_W'],
    [eastInX - 0.018, innerLenZ, innerMidZ, false, 'Women_E'],
  ] as Array<[number, number, number, boolean, string]>) {
    void rotW;
    addTileBox(restroomsGroup, 0.012, 0.014, bLen, bx, concY + wainscotH - 0.036, bZ, mats.brassAccent, `BrassRail_${label}`, false, false);
    addTileBox(restroomsGroup, 0.026, 0.092, bLen, bx, tileY + 0.046, bZ, mats.restroomCoveBase, `CoveBase_${label}`, false, true);
    // Stepped Walnut + Brass Crown Molding at Ceiling Perimeter (Y = 3.80 .. 3.90)
    addTileBox(restroomsGroup, 0.075, 0.085, bLen, bx + (label.endsWith('_W') ? 0.02 : -0.02), wallTopY - 0.045, bZ, mats.restroomWalnutTrim, `CrownMolding_${label}`, false, true);
    addTileBox(restroomsGroup, 0.022, 0.018, bLen, bx + (label.endsWith('_W') ? 0.045 : -0.045), wallTopY - 0.095, bZ, mats.brassAccent, `CrownBrass_${label}`, false, false);
  }
  for (const [rx0, rx1, rName] of [
    [westInX, menRightInX, 'Men'],
    [womenLeftInX, eastInX, 'Women'],
  ] as Array<[number, number, string]>) {
    const rw = rx1 - rx0;
    const rcx = (rx0 + rx1) * 0.5;
    addTileBox(restroomsGroup, rw, 0.092, 0.026, rcx, tileY + 0.046, northInZ + 0.013, mats.restroomCoveBase, `${rName}_CoveBase_N`, false, true);
    addTileBox(restroomsGroup, rw, 0.085, 0.075, rcx, wallTopY - 0.045, northInZ + 0.038, mats.restroomWalnutTrim, `${rName}_CrownMolding_N`, false, true);
    addTileBox(restroomsGroup, rw, 0.018, 0.022, rcx, wallTopY - 0.095, northInZ + 0.065, mats.brassAccent, `${rName}_CrownBrass_N`, false, false);
    addTileBox(restroomsGroup, rw, 0.085, 0.075, rcx, wallTopY - 0.045, southInZ - 0.038, mats.restroomWalnutTrim, `${rName}_CrownMolding_S`, false, true);
  }

  // 3. SOUTH CORRIDOR PORTAL FACADE (Z = -6.00 .. -5.82) WITH OPEN DOORWAYS & GOOGIE SIGNAGE
  // Men's doorway opening: X = 13.05 .. 14.35 (door height concY .. concY + 2.24)
  // Women's doorway opening: X = 17.85 .. 19.15 (door height concY .. concY + 2.24)
  const doorTopY = tileY + 2.24; // 2.624
  const headerH = wallTopY - doorTopY;
  const headerMidY = doorTopY + headerH * 0.5;
  const wallCenterZ = (southOutZ + southInZ) * 0.5; // -5.91

  // Solid full-height facade piers flanking doorways
  const southPiers: Array<[number, number, string]> = [
    [12.40, 13.05, 'Portal_PierWest'],
    [14.35, 17.85, 'Portal_PierCenter'],
    [19.15, 19.74, 'Portal_PierEast'],
  ];
  for (const [x0, x1, pName] of southPiers) {
    const pw = x1 - x0;
    const px = (x0 + x1) * 0.5;
    addTileBox(restroomsGroup, pw, wainscotH, 0.18, px, wainscotMidY, wallCenterZ, mats.restroomWallTile, `${pName}_Tile`);
    addTileBox(restroomsGroup, pw, upperH, 0.18, px, upperMidY, wallCenterZ, mats.interiorDrywall, `${pName}_Upper`);
    // Outer corridor porcelain-teal accent wainscot face
    addTileBox(restroomsGroup, pw - 0.02, wainscotH - 0.08, 0.025, px, concY + (wainscotH - 0.08) * 0.5, southOutZ + 0.012, mats.porcelainTeal, `${pName}_CorridorTile`);
  }

  // Transom headers above both doorways
  for (const [dx0, dx1, hName] of [
    [13.05, 14.35, 'Portal_HeaderMen'],
    [17.85, 19.15, 'Portal_HeaderWomen'],
  ] as Array<[number, number, string]>) {
    addTileBox(restroomsGroup, dx1 - dx0, headerH, 0.18, (dx0 + dx1) * 0.5, headerMidY, wallCenterZ, mats.interiorDrywall, hName);
    // Molded walnut jambs & header casing around doorways
    addTileBox(restroomsGroup, 0.06, 2.26, 0.22, dx0 + 0.03, tileY + 1.13, wallCenterZ, mats.cappingWood, `${hName}_JambL`);
    addTileBox(restroomsGroup, 0.06, 2.26, 0.22, dx1 - 0.03, tileY + 1.13, wallCenterZ, mats.cappingWood, `${hName}_JambR`);
    addTileBox(restroomsGroup, dx1 - dx0 + 0.12, 0.08, 0.23, (dx0 + dx1) * 0.5, doorTopY + 0.04, wallCenterZ, mats.cappingWood, `${hName}_Lintel`);
  }

  // Continuous Architectural Walnut & Brass Fascia Cornice crowning the Restrooms Portal (flush with eastOutX)
  addTileBox(restroomsGroup, northWidth, 0.14, 0.24, northCenterX, wallTopY - 0.07, wallCenterZ + 0.03, mats.cappingWood, 'Portal_CrownCornice');
  addTileBox(restroomsGroup, northWidth, 0.03, 0.26, northCenterX, wallTopY - 0.14, wallCenterZ + 0.04, mats.brassAccent, 'Portal_CrownBrassTrim');

  // Illuminated "MEN" & "WOMEN" Brass-Framed Header Plaques above each doorway
  for (const [px, signMat, sName] of [
    [13.70, mats.menSignMat, 'Sign_MenPlaque'],
    [18.50, mats.womenSignMat, 'Sign_WomenPlaque'],
  ] as Array<[number, THREE.Material, string]>) {
    const housing = new THREE.Mesh(createBeveledPanelGeometry(0.92, 0.36, 0.065, 0.01), mats.brassAccent);
    housing.position.set(px, doorTopY + 0.34, southOutZ + 0.042);
    housing.name = `${sName}_Housing`;
    restroomsGroup.add(housing);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.29), signMat);
    face.position.set(px, doorTopY + 0.34, southOutZ + 0.078);
    face.name = sName;
    restroomsGroup.add(face);
  }

  // Double-Sided Illuminated Projecting Googie "RESTROOMS" Blade Sign over Center Pier
  const bladeGroup = new THREE.Group();
  bladeGroup.position.set(centerWallX, doorTopY + 0.52, southOutZ + 0.42);
  bladeGroup.name = 'Restrooms_NeonBladeSign';
  const bladeBracket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.54, 10),
    mats.brassAccent,
  );
  bladeBracket.rotation.x = Math.PI / 2;
  bladeBracket.position.set(0, 0, -0.22);
  bladeGroup.add(bladeBracket);
  const bladeCab = new THREE.Mesh(createBeveledPanelGeometry(1.54, 0.72, 0.12, 0.016), mats.darkAnodizedMetal);
  bladeGroup.add(bladeCab);
  const bladeTrim = new THREE.Mesh(createHollowFrameGeometry(1.56, 0.74, 0.036, 0.13), mats.brassAccent);
  bladeGroup.add(bladeTrim);
  const bladeFront = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.62), mats.restroomsSignMat);
  bladeFront.position.set(0, 0, 0.064);
  bladeGroup.add(bladeFront);
  const bladeBack = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.62), mats.restroomsSignMat);
  bladeBack.rotation.y = Math.PI;
  bladeBack.position.set(0, 0, -0.064);
  bladeGroup.add(bladeBack);
  restroomsGroup.add(bladeGroup);

  // Propped-Ajar Walnut & Brass Entry Doors (70° open inward so sightlines & walkthrough are unobstructed)
  buildAjarRestroomDoor(restroomsGroup, mats, 14.27, tileY, wallCenterZ, 1.16, 'right', 'Men_EntryDoor_Ajar');
  buildAjarRestroomDoor(restroomsGroup, mats, 17.93, tileY, wallCenterZ, 1.16, 'left', 'Women_EntryDoor_Ajar');

  // Floor-mounted chrome dome door-stops near ajar entry door swing tips
  const stopGeo = new THREE.CylinderGeometry(0.022, 0.028, 0.038, 12);
  for (const [sx, sz, sLabel] of [
    [14.08, -7.08, 'Men_DoorStop'],
    [18.12, -7.08, 'Women_DoorStop'],
  ] as Array<[number, number, string]>) {
    const stop = new THREE.Mesh(stopGeo, mats.chromeMetal);
    stop.position.set(sx, tileY + 0.019, sz);
    stop.name = sLabel;
    restroomsGroup.add(stop);
  }

  // 4. MEN'S ROOM INTERIOR (X = 12.56 .. 16.03, Z = -18.58 .. -6.00)
  // 4a. 3-Basin Sculpted Vanity Counter + Glass Shelf + Props + Silvered Mirror + Wall-Wash Sconces
  buildVanityAssembly(restroomsGroup, mats, geos, {
    wallX: westInX,
    roomDir: 1,
    tileY,
    centerZ: -9.95,
    totalLenZ: 3.70,
    sinkZs: [-11.05, -9.95, -8.85],
    prefix: 'MenVanity',
  });

  // 4b. Grooming Station (Stainless Towel/Waste Unit + Chrome Jet Hand Dryer) near South end of West Wall
  buildGroomingStation(restroomsGroup, mats, geos, westInX, 1, tileY, -7.45, -6.72, 'MenGrooming');

  // 4c. 3 Wall-Hung Mid-Century Porcelain Urinals + Privacy Partition Screens + Chrome Edge Trim & Brackets
  const urinalDividerGeo = createBeveledPanelGeometry(0.46, 1.24, 0.032, 0.008);
  const urinalCapTopGeo = createBeveledPanelGeometry(0.47, 0.022, 0.038, 0.004);
  const urinalCapFrontGeo = createBeveledPanelGeometry(0.022, 1.25, 0.038, 0.004);
  const urinalZs = [-17.45, -15.95, -14.45];
  for (let u = 0; u < urinalZs.length; u++) {
    const uz = urinalZs[u];
    const urinal = buildPorcelainUrinal(mats, geos, `Men_Urinal_${u + 1}`);
    urinal.position.set(westInX + 0.068, tileY, uz);
    urinal.rotation.y = Math.PI / 2;
    restroomsGroup.add(urinal);
    const uAo = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.56), mats.aoCircleMat);
    uAo.rotation.x = -Math.PI / 2;
    uAo.position.set(westInX + 0.28, tileY + 0.004, uz);
    restroomsGroup.add(uAo);
  }
  for (const divZ of [-18.18, -16.70, -15.20, -13.70]) {
    const uScreen = new THREE.Mesh(urinalDividerGeo, mats.stallPartitionTeal);
    uScreen.position.set(westInX + 0.25, tileY + 0.96, divZ);
    uScreen.castShadow = true;
    uScreen.name = `Men_UrinalPrivacyScreen_${divZ}`;
    restroomsGroup.add(uScreen);
    const uTopCap = new THREE.Mesh(urinalCapTopGeo, mats.chromeMetal);
    uTopCap.position.set(westInX + 0.25, tileY + 1.582, divZ);
    restroomsGroup.add(uTopCap);
    const uFrontCap = new THREE.Mesh(urinalCapFrontGeo, mats.chromeMetal);
    uFrontCap.position.set(westInX + 0.482, tileY + 0.96, divZ);
    restroomsGroup.add(uFrontCap);
    for (const by of [0.54, 1.38]) {
      const uBrk = new THREE.Mesh(geos.bracketClip, mats.chromeMetal);
      uBrk.position.set(westInX + 0.026, tileY + by, divZ);
      restroomsGroup.add(uBrk);
    }
  }

  // Men's Freestanding Chrome-Dome Swing-Top Waste Bin + Walnut & Brass Coat Hook Rail (in open West wall alcove)
  buildDomeWasteReceptacle(restroomsGroup, mats, geos, westInX + 0.24, tileY, -12.70, Math.PI / 2, 'Men_DomeWasteBin');
  buildWallCoatHookRail(restroomsGroup, mats, geos, westInX + 0.018, tileY + 1.66, -12.70, Math.PI / 2, 'Men_CoatHookRail');

  // 4d. 3 Men's Stall Partitions, Brackets, Brass Plaques, Toilets & TP Holders on East Center Wet Wall
  buildStallBank(restroomsGroup, mats, geos, {
    backWallX: menRightInX,
    facingDir: -1,
    tileY,
    startZ: -18.55,
    stallCount: 3,
    stallWidthZ: 1.46,
    stallDepthX: 1.44,
    prefix: 'MenStall',
  });

  // 4e. Men's Right Wall & North End Architectural Feature Accents (Art Prints, Vending Dispenser, HVAC Vent, Walnut Slats)
  buildFramedWallArt(restroomsGroup, mats, {
    x: menRightInX - 0.018,
    y: tileY + 2.12,
    z: -11.75,
    rotY: -Math.PI / 2,
    width: 0.66,
    height: 0.88,
    artMat: mats.restroomArtPrintMatA,
    includeBrassLamp: true,
    name: 'Men_FramedPoster_East',
  });
  buildGroomingVendingDispenser(restroomsGroup, mats, menRightInX, -1, tileY, -10.15, 'Men_FreshUpVending');
  buildFramedWallArt(restroomsGroup, mats, {
    x: menRightInX - 0.018,
    y: tileY + 2.08,
    z: -8.55,
    rotY: -Math.PI / 2,
    width: 0.50,
    height: 0.66,
    artMat: mats.restroomWashHandsMat,
    name: 'Men_WashHandsNotice_East',
  });
  buildHvacWallVent(restroomsGroup, mats, menRightInX - 0.012, tileY + 2.86, -10.15, -Math.PI / 2, 0.56, 0.28, 'Men_HvacVent_East');

  // North End Wall Walnut Accent Slats + Framed Mid-Century Poster centered down the Men's aisle!
  for (let s = -4; s <= 4; s++) {
    addTileBox(
      restroomsGroup,
      0.042,
      1.68,
      0.022,
      13.82 + s * 0.11,
      tileY + 2.42,
      northInZ + 0.012,
      mats.walnutPanel,
      `Men_NorthAccentSlat_${s}`,
      false,
      true,
    );
  }
  buildFramedWallArt(restroomsGroup, mats, {
    x: 13.82,
    y: tileY + 2.38,
    z: northInZ + 0.032,
    rotY: 0,
    width: 0.72,
    height: 0.96,
    artMat: mats.restroomArtPrintMatA,
    includeBrassLamp: true,
    name: 'Men_NorthFeaturePoster',
  });

  // Men's Brass Floor Drain & Anti-Slip Entry Runner Mat
  buildBrassFloorDrain(restroomsGroup, mats, 14.32, tileY, -10.25, 'Men_BrassFloorDrain');
  buildEntryRunnerMat(restroomsGroup, mats, 13.70, tileY, -6.72, 'Men_EntryRunnerMat');

  // 5. WOMEN'S ROOM INTERIOR (X = 16.21 .. 19.68, Z = -18.58 .. -6.00)
  // 5a. 4 Women's Stall Partitions, Brackets, Brass Plaques, Toilets, Sanitary Bins & TP Holders
  buildStallBank(restroomsGroup, mats, geos, {
    backWallX: womenLeftInX,
    facingDir: 1,
    tileY,
    startZ: -18.55,
    stallCount: 4,
    stallWidthZ: 1.38,
    stallDepthX: 1.42,
    includeSanitaryBin: true,
    prefix: 'WomenStall',
  });

  // 5b. 3-Basin Sculpted Vanity + Extended Sit-Down Powder Counter along East Wall (facing -X)
  buildVanityAssembly(restroomsGroup, mats, geos, {
    wallX: eastInX,
    roomDir: -1,
    tileY,
    centerZ: -9.95,
    totalLenZ: 4.50,
    sinkZs: [-11.55, -10.45, -9.35],
    includePowderWing: true,
    prefix: 'WomenVanity',
  });

  // Plush Mid-Century Chrome & Teal Powder Vanity Stool tucked beneath the Powder Shelf (Z = -8.18)
  const vStoolGrp = new THREE.Group();
  vStoolGrp.position.set(eastInX - 0.54, tileY, -8.18);
  vStoolGrp.name = 'Women_PowderVanityStool';
  const vSeat = new THREE.Mesh(createVanityStoolSeatGeometry(0.185), mats.vinylTeal);
  vSeat.position.set(0, 0.44, 0);
  vSeat.castShadow = true;
  vStoolGrp.add(vSeat);
  const vPiping = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.01, 8, 20), mats.creamPipingMat);
  vPiping.rotation.x = Math.PI / 2;
  vPiping.position.set(0, 0.515, 0);
  vStoolGrp.add(vPiping);
  const vPed = new THREE.Mesh(createVanityStoolPedestalGeometry(0.44), mats.chromeMetal);
  vPed.castShadow = true;
  vStoolGrp.add(vPed);
  const vAo = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), mats.aoCircleMat);
  vAo.rotation.x = -Math.PI / 2;
  vAo.position.set(0, 0.005, 0);
  vStoolGrp.add(vAo);
  restroomsGroup.add(vStoolGrp);

  // 5c. Grooming Station (Stainless Towel/Waste Unit + Chrome Jet Hand Dryer) + Wash Hands Notice
  buildGroomingStation(restroomsGroup, mats, geos, eastInX, -1, tileY, -13.10, -13.85, 'WomenGrooming');
  buildFramedWallArt(restroomsGroup, mats, {
    x: eastInX - 0.018,
    y: tileY + 2.08,
    z: -13.85,
    rotY: -Math.PI / 2,
    width: 0.46,
    height: 0.62,
    artMat: mats.restroomWashHandsMat,
    name: 'Women_WashHandsNotice_East',
  });

  // 5d. Women's West Lounge Wall: Full-Length Brass Dressing Mirror + Milk-Glass Sconces + Plush Powder Bench + Art Print
  const fullMirrorFrame = new THREE.Mesh(createHollowFrameGeometry(0.78, 1.72, 0.044, 0.036), mats.brassAccent);
  fullMirrorFrame.rotation.y = Math.PI / 2;
  fullMirrorFrame.position.set(womenLeftInX + 0.022, tileY + 1.24, -10.85);
  fullMirrorFrame.name = 'Women_FullLengthMirrorFrame';
  restroomsGroup.add(fullMirrorFrame);
  const fullMirrorPane = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 1.64), mats.vanityMirrorMat);
  fullMirrorPane.rotation.y = Math.PI / 2;
  fullMirrorPane.position.set(womenLeftInX + 0.030, tileY + 1.24, -10.85);
  fullMirrorPane.name = 'Women_FullLengthMirrorPane';
  restroomsGroup.add(fullMirrorPane);

  const flBpGeo = new THREE.CylinderGeometry(0.044, 0.048, 0.020, 12);
  flBpGeo.rotateZ(Math.PI / 2);
  const flArmGeo = new THREE.CylinderGeometry(0.010, 0.010, 0.09, 8);
  flArmGeo.rotateZ(Math.PI / 2);
  for (const dz of [-0.52, 0.52]) {
    const bp = new THREE.Mesh(flBpGeo, mats.brassAccent);
    bp.position.set(womenLeftInX + 0.012, tileY + 1.88, -10.85 + dz);
    restroomsGroup.add(bp);
    const arm = new THREE.Mesh(flArmGeo, mats.brassAccent);
    arm.position.set(womenLeftInX + 0.056, tileY + 1.88, -10.85 + dz);
    restroomsGroup.add(arm);
    const glb = new THREE.Mesh(geos.milkGlobe, mats.milkGlassSconceMat);
    glb.scale.setScalar(0.86);
    glb.position.set(womenLeftInX + 0.11, tileY + 1.88, -10.85 + dz);
    restroomsGroup.add(glb);
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.96), mats.sconceWashMat);
    wash.rotation.y = Math.PI / 2;
    wash.position.set(womenLeftInX + 0.016, tileY + 1.88, -10.85 + dz);
    restroomsGroup.add(wash);
  }

  buildPowderLoungeBench(restroomsGroup, mats, womenLeftInX, tileY, -8.55, 'Women_PowderLoungeBench');
  buildFramedWallArt(restroomsGroup, mats, {
    x: womenLeftInX + 0.018,
    y: tileY + 2.12,
    z: -8.55,
    rotY: Math.PI / 2,
    width: 0.66,
    height: 0.88,
    artMat: mats.restroomArtPrintMatB,
    includeBrassLamp: true,
    name: 'Women_FramedArt_West',
  });
  buildHvacWallVent(restroomsGroup, mats, womenLeftInX + 0.012, tileY + 2.86, -9.70, Math.PI / 2, 0.56, 0.28, 'Women_HvacVent_West');

  // North End Wall Walnut Accent Slats + Framed Powder Lounge Print centered down Women's aisle!
  for (let s = -4; s <= 4; s++) {
    addTileBox(
      restroomsGroup,
      0.042,
      1.68,
      0.022,
      18.62 + s * 0.11,
      tileY + 2.42,
      northInZ + 0.012,
      mats.walnutPanel,
      `Women_NorthAccentSlat_${s}`,
      false,
      true,
    );
  }
  buildFramedWallArt(restroomsGroup, mats, {
    x: 18.62,
    y: tileY + 2.38,
    z: northInZ + 0.032,
    rotY: 0,
    width: 0.72,
    height: 0.96,
    artMat: mats.restroomArtPrintMatB,
    includeBrassLamp: true,
    name: 'Women_NorthFeaturePoster',
  });

  // Women's Brass Floor Drain, Anti-Slip Entry Mat, Chrome-Dome Waste Bin, Coat Hook Rail & Powder Valet Stand
  buildBrassFloorDrain(restroomsGroup, mats, 17.98, tileY, -10.35, 'Women_BrassFloorDrain');
  buildEntryRunnerMat(restroomsGroup, mats, 18.50, tileY, -6.72, 'Women_EntryRunnerMat');
  buildDomeWasteReceptacle(restroomsGroup, mats, geos, eastInX - 0.24, tileY, -14.75, -Math.PI / 2, 'Women_DomeWasteBin');
  buildWallCoatHookRail(restroomsGroup, mats, geos, womenLeftInX + 0.018, tileY + 1.66, -7.08, Math.PI / 2, 'Women_CoatHookRail');
  buildPowderValetStand(restroomsGroup, mats, geos, womenLeftInX + 0.24, tileY, -9.78, 'Women_PowderValetStand');

  // 6. RESTROOM CEILING DECK, FRAMED ACOUSTIC COFFERS, EXHAUST GRILLES & SPUN-BRASS DRUM LUMINAIRES
  addTileBox(
    restroomsCeilingGroup,
    eastOutX - westOutX,
    0.08,
    suiteLenZ,
    northCenterX,
    wallTopY + 0.04,
    suiteMidZ,
    mats.restroomCeilingPlaster,
    'Restrooms_CeilingSoffitSlab',
    false,
    true,
  );
  // Transverse & longitudinal walnut ceiling coffer ribs dividing each room into 3 crisp mid-century acoustic bays
  for (const bz of [-10.1, -13.9]) {
    addTileBox(restroomsCeilingGroup, menRightInX - westInX, 0.06, 0.14, (westInX + menRightInX) * 0.5, wallTopY - 0.03, bz, mats.restroomWalnutTrim, `Men_CeilingRib_${bz}`, false, false);
    addTileBox(restroomsCeilingGroup, menRightInX - westInX, 0.014, 0.022, (westInX + menRightInX) * 0.5, wallTopY - 0.062, bz, mats.brassAccent, `Men_CeilingRibBrass_${bz}`, false, false);
    addTileBox(restroomsCeilingGroup, eastInX - womenLeftInX, 0.06, 0.14, (womenLeftInX + eastInX) * 0.5, wallTopY - 0.03, bz, mats.restroomWalnutTrim, `Women_CeilingRib_${bz}`, false, false);
    addTileBox(restroomsCeilingGroup, eastInX - womenLeftInX, 0.014, 0.022, (womenLeftInX + eastInX) * 0.5, wallTopY - 0.062, bz, mats.brassAccent, `Women_CeilingRibBrass_${bz}`, false, false);
  }
  for (const [lx, lLabel] of [
    [westInX + 0.42, 'Men_LongBeam_W'],
    [menRightInX - 0.42, 'Men_LongBeam_E'],
    [womenLeftInX + 0.42, 'Women_LongBeam_W'],
    [eastInX - 0.42, 'Women_LongBeam_E'],
  ] as Array<[number, string]>) {
    addTileBox(restroomsCeilingGroup, 0.075, 0.048, innerLenZ - 0.12, lx, wallTopY - 0.024, innerMidZ, mats.restroomWalnutTrim, lLabel, false, false);
  }
  // Spun-brass & milk-glass ceiling drum luminaires + brass finial knobs (3 per room)
  const finialGeo = new THREE.CylinderGeometry(0.012, 0.022, 0.024, 10);
  for (const cx of [14.30, 17.94]) {
    for (const cz of [-8.2, -12.0, -15.8]) {
      const collar = new THREE.Mesh(geos.drumCollar, mats.brassAccent);
      collar.position.set(cx, wallTopY - 0.004, cz);
      restroomsCeilingGroup.add(collar);
      const diffuser = new THREE.Mesh(geos.drumDiffuser, mats.milkGlassSconceMat);
      diffuser.position.set(cx, wallTopY - 0.004, cz);
      restroomsCeilingGroup.add(diffuser);
      const finial = new THREE.Mesh(finialGeo, mats.brassAccent);
      finial.position.set(cx, wallTopY - 0.102, cz);
      restroomsCeilingGroup.add(finial);
    }
  }
  // Recessed brushed-chrome ceiling exhaust fan diffusers above stall zones
  buildCeilingExhaustGrille(restroomsCeilingGroup, mats, 14.95, wallTopY - 0.006, -16.85, 'Men_CeilingExhaust');
  buildCeilingExhaustGrille(restroomsCeilingGroup, mats, 17.35, wallTopY - 0.006, -16.85, 'Women_CeilingExhaust');

  return {
    restroomsGroup,
    restroomsCeilingGroup,
  };
}
