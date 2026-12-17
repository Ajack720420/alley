import * as THREE from 'three';
import { BOWLING_DIMS, computeLaneLayout } from './bowlingAlleySpecs';
import { BowlingAlleyMaterials } from './bowlingAlleyMaterials';
import { createBowlingPinGeometry } from './buildBowlingExterior';

function applyMetricBoxUVs(
  geo: THREE.BoxGeometry,
  w: number,
  h: number,
  d: number,
  matName: string,
): void {
  let tileU = 0;
  let tileV = 0;
  if (
    matName === 'WoodwardLanes_WalnutBarPaneling' ||
    matName === 'WoodwardLanes_LaneCappingWalnut' ||
    matName === 'WoodwardLanes_BarMahoganyLacquer'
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
  const geo = new THREE.BoxGeometry(w, h, d);
  applyMetricBoxUVs(geo, w, h, d, mat.name);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.name = name;
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

/** Sculpted lathed liquor bottle profiles (0: tall slender gin/vodka, 1: broad-shouldered bourbon, 2: squat amber rum). */
function createLiquorBottleGeometries(): THREE.LatheGeometry[] {
  const tall = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.034, 0.0),
    new THREE.Vector2(0.035, 0.014),
    new THREE.Vector2(0.035, 0.185),
    new THREE.Vector2(0.03, 0.215),
    new THREE.Vector2(0.015, 0.245),
    new THREE.Vector2(0.013, 0.295),
    new THREE.Vector2(0.015, 0.308),
    new THREE.Vector2(0.011, 0.314),
    new THREE.Vector2(0.0, 0.314),
  ];
  const bourbon = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.041, 0.0),
    new THREE.Vector2(0.043, 0.018),
    new THREE.Vector2(0.044, 0.155),
    new THREE.Vector2(0.039, 0.182),
    new THREE.Vector2(0.018, 0.205),
    new THREE.Vector2(0.015, 0.258),
    new THREE.Vector2(0.018, 0.268),
    new THREE.Vector2(0.013, 0.275),
    new THREE.Vector2(0.0, 0.275),
  ];
  const squat = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.044, 0.0),
    new THREE.Vector2(0.047, 0.02),
    new THREE.Vector2(0.046, 0.115),
    new THREE.Vector2(0.035, 0.148),
    new THREE.Vector2(0.016, 0.172),
    new THREE.Vector2(0.014, 0.222),
    new THREE.Vector2(0.017, 0.232),
    new THREE.Vector2(0.012, 0.238),
    new THREE.Vector2(0.0, 0.238),
  ];
  return [
    new THREE.LatheGeometry(tall, 12),
    new THREE.LatheGeometry(bourbon, 12),
    new THREE.LatheGeometry(squat, 12),
  ];
}

/** Plush crowned mid-century barstool cushion profile via LatheGeometry. */
function createDomedBarstoolSeatGeometry(radius = 0.205): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(radius * 0.96, 0.0),
    new THREE.Vector2(radius, 0.014),
    new THREE.Vector2(radius, 0.072),
    new THREE.Vector2(radius * 0.92, 0.095),
    new THREE.Vector2(radius * 0.65, 0.108),
    new THREE.Vector2(0.0, 0.112),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/** Authentic curved Tiffany/billiard stained-glass dome profile via LatheGeometry. */
function createTiffanyShadeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.03, 0.23),
    new THREE.Vector2(0.085, 0.215),
    new THREE.Vector2(0.155, 0.165),
    new THREE.Vector2(0.21, 0.09),
    new THREE.Vector2(0.245, 0.015),
    new THREE.Vector2(0.252, 0.0),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Hand-spun mid-century industrial brass bell pendant shade profile via LatheGeometry. */
function createBarPendantShadeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.038, 0.26),
    new THREE.Vector2(0.056, 0.22),
    new THREE.Vector2(0.115, 0.175),
    new THREE.Vector2(0.205, 0.105),
    new THREE.Vector2(0.275, 0.025),
    new THREE.Vector2(0.292, 0.0),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

/** Authentic 1980s curved side-profile upright arcade cabinet body (ExtrudeGeometry). */
function createCurvedArcadeCabinetGeometry(): THREE.ExtrudeGeometry {
  // Side profile in (z -> x, y -> y) then rotated so front faces +Z
  const s = new THREE.Shape();
  s.moveTo(-0.36, 0.0); // Rear bottom
  s.lineTo(0.32, 0.0); // Front kick-plate bottom
  s.lineTo(0.36, 0.82); // Front coin-door panel
  s.lineTo(0.46, 0.88); // Jutting control panel nose
  s.lineTo(0.46, 0.96); // Control panel front lip
  s.lineTo(0.24, 1.02); // Recessed CRT lower ledge
  s.lineTo(0.16, 1.54); // Sloped CRT upper recess
  s.lineTo(0.37, 1.63); // Overhanging marquee underside
  s.lineTo(0.34, 1.84); // Angled marquee front top
  s.lineTo(-0.36, 1.84); // Rear top
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.7,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.35);
  // Rotate so shape's +X (cabinet front) faces +Z
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Sculpted championship trophy chalice profile (stem -> knop -> flared gold cup). */
function createTrophyChaliceGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.022, 0.022),
    new THREE.Vector2(0.014, 0.055),
    new THREE.Vector2(0.024, 0.072),
    new THREE.Vector2(0.015, 0.09),
    new THREE.Vector2(0.048, 0.125),
    new THREE.Vector2(0.064, 0.185),
    new THREE.Vector2(0.056, 0.192),
    new THREE.Vector2(0.042, 0.135),
    new THREE.Vector2(0.0, 0.125),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Sculpted low-profile rental bowling shoe upper (extruded side profile -> natural toe & heel collar). */
function createBowlingShoeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Side profile in Z (length 0.26m) & Y (height 0.09m)
  shape.moveTo(-0.13, 0.0);
  shape.lineTo(0.13, 0.0);
  shape.quadraticCurveTo(0.135, 0.032, 0.085, 0.042);
  shape.lineTo(0.02, 0.065);
  shape.lineTo(-0.04, 0.088);
  shape.quadraticCurveTo(-0.085, 0.072, -0.115, 0.086);
  shape.lineTo(-0.13, 0.05);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.092,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.046);
  // Orient toe facing forward (-Z toward front desk)
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Sculpted classic nonic/tulip pub pint glass via LatheGeometry. */
function createPintGlassGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.025, 0.0),
    new THREE.Vector2(0.027, 0.015),
    new THREE.Vector2(0.031, 0.075),
    new THREE.Vector2(0.0385, 0.112),
    new THREE.Vector2(0.039, 0.128),
    new THREE.Vector2(0.0365, 0.145),
    new THREE.Vector2(0.034, 0.145),
    new THREE.Vector2(0.0345, 0.115),
    new THREE.Vector2(0.024, 0.018),
    new THREE.Vector2(0.0, 0.016),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Sculpted waisted tavern beer pitcher via LatheGeometry. */
function createBeerPitcherGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.052, 0.0),
    new THREE.Vector2(0.058, 0.018),
    new THREE.Vector2(0.072, 0.072),
    new THREE.Vector2(0.074, 0.12),
    new THREE.Vector2(0.062, 0.172),
    new THREE.Vector2(0.069, 0.212),
    new THREE.Vector2(0.064, 0.214),
    new THREE.Vector2(0.056, 0.172),
    new THREE.Vector2(0.066, 0.112),
    new THREE.Vector2(0.048, 0.022),
    new THREE.Vector2(0.0, 0.02),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Sculpted curved glass pitcher handle via TubeGeometry. */
function createPitcherHandleGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.06, 0.19, 0),
    new THREE.Vector3(0.118, 0.185, 0),
    new THREE.Vector3(0.122, 0.11, 0),
    new THREE.Vector3(0.095, 0.055, 0),
    new THREE.Vector3(0.064, 0.048, 0),
  ]);
  return new THREE.TubeGeometry(curve, 14, 0.0085, 8, false);
}

/** Streamlined 1960s Brunswick/AMF ball return lower contoured pedestal (ExtrudeGeometry). */
function createBallReturnBaseGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // shapeX -> local +Z (-0.47 downlane nose, +0.47 bowler exit)
  s.moveTo(-0.49, 0.0);
  s.lineTo(0.49, 0.0);
  s.lineTo(0.49, 0.065);
  s.lineTo(0.44, 0.095);
  s.quadraticCurveTo(0.47, 0.28, 0.46, 0.51);
  s.lineTo(-0.46, 0.51);
  s.quadraticCurveTo(-0.48, 0.28, -0.44, 0.095);
  s.lineTo(-0.49, 0.065);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.49,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.245);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Streamlined aerodynamic teardrop ball return upper hood (ExtrudeGeometry). */
function createBallReturnHoodGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.45, 0.50);
  s.quadraticCurveTo(-0.46, 0.69, -0.22, 0.775);
  s.quadraticCurveTo(0.0, 0.81, 0.24, 0.775);
  s.quadraticCurveTo(0.45, 0.745, 0.46, 0.62);
  s.lineTo(0.46, 0.50);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.46,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.026,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -0.23);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Curved chrome racing rib hugging the aerodynamic ball return hood via TubeGeometry. */
function createBallReturnRibGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.535, -0.455),
    new THREE.Vector3(0, 0.72, -0.32),
    new THREE.Vector3(0, 0.808, -0.05),
    new THREE.Vector3(0, 0.795, 0.24),
    new THREE.Vector3(0, 0.725, 0.455),
  ]);
  return new THREE.TubeGeometry(curve, 16, 0.012, 8, false);
}

/** Sculpted flared chrome hand-dryer blower nozzle via LatheGeometry. */
function createBlowerNozzleGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.095, 0.0),
    new THREE.Vector2(0.088, 0.025),
    new THREE.Vector2(0.072, 0.068),
    new THREE.Vector2(0.068, 0.082),
    new THREE.Vector2(0.056, 0.084),
    new THREE.Vector2(0.052, 0.04),
    new THREE.Vector2(0.0, 0.04),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Sculpted tapered end-pillar for the ball return rack (ExtrudeGeometry). */
function createBallRackEndPostGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.085, 0.0);
  s.lineTo(0.085, 0.0);
  s.lineTo(0.075, 0.65);
  s.quadraticCurveTo(0.07, 0.71, 0.0, 0.715);
  s.quadraticCurveTo(-0.07, 0.71, -0.075, 0.65);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.17);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Sculpted mid-century flared trumpet/tulip chrome pedestal via LatheGeometry. */
function createTrumpetPedestalGeometry(height: number, baseR: number, stemR: number, topR: number): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(baseR, 0.0),
    new THREE.Vector2(baseR, 0.014),
    new THREE.Vector2(baseR * 0.9, 0.036),
    new THREE.Vector2(baseR * 0.62, 0.072),
    new THREE.Vector2(stemR * 1.45, 0.14),
    new THREE.Vector2(stemR * 1.12, 0.24),
    new THREE.Vector2(stemR, height * 0.55),
    new THREE.Vector2(stemR * 1.04, height - 0.09),
    new THREE.Vector2(topR * 0.72, height - 0.04),
    new THREE.Vector2(topR, height - 0.01),
    new THREE.Vector2(topR, height),
    new THREE.Vector2(0.0, height),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/** Beveled round tabletop with authentic mid-century bullnose rim via LatheGeometry. */
function createBullnoseTableTopGeometry(radius: number, thickness = 0.052): THREE.LatheGeometry {
  const half = thickness * 0.5;
  const pts = [
    new THREE.Vector2(0.0, -half),
    new THREE.Vector2(radius - 0.018, -half),
    new THREE.Vector2(radius - 0.004, -half + 0.008),
    new THREE.Vector2(radius, 0.0),
    new THREE.Vector2(radius - 0.004, half - 0.008),
    new THREE.Vector2(radius - 0.018, half),
    new THREE.Vector2(0.0, half),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

/** Contoured angled scoring console hood with overhanging glare visor (ExtrudeGeometry). */
function createScoringConsoleHeadGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // shapeX -> local +Z (facing bowler), shapeY -> local Y
  s.moveTo(-0.23, -0.055);
  s.lineTo(0.24, -0.055);
  s.lineTo(0.26, 0.015);
  s.lineTo(0.20, 0.058);
  s.lineTo(-0.18, 0.058);
  s.lineTo(-0.24, 0.11); // Overhanging anti-glare top brow
  s.lineTo(-0.26, 0.095);
  s.lineTo(-0.26, -0.03);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.31);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Bent tubular chrome cantilever sled frame for bowler pit benches via TubeGeometry. */
function createBenchSledLegGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.405, 0.21),
    new THREE.Vector3(0, 0.405, -0.19),
    new THREE.Vector3(0, 0.37, -0.225),
    new THREE.Vector3(0, 0.06, -0.225),
    new THREE.Vector3(0, 0.018, -0.18),
    new THREE.Vector3(0, 0.018, 0.19),
    new THREE.Vector3(0, 0.055, 0.225),
    new THREE.Vector3(0, 0.38, 0.225),
  ]);
  return new THREE.TubeGeometry(curve, 24, 0.017, 8, false);
}

/** Sculpted swept mid-century walnut armrest side profile for bowler benches (ExtrudeGeometry). */
function createSculptedArmrestGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // shapeX -> local +Z (-0.25 front nose toward lanes, +0.27 rear against backrest)
  s.moveTo(-0.24, 0.0);
  s.lineTo(0.26, 0.0);
  s.lineTo(0.27, 0.24);
  s.lineTo(0.18, 0.24);
  s.quadraticCurveTo(0.11, 0.145, -0.02, 0.145);
  s.lineTo(-0.21, 0.145);
  s.quadraticCurveTo(-0.27, 0.135, -0.265, 0.07);
  s.quadraticCurveTo(-0.26, 0.01, -0.24, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.048,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.024);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Ergonomic contoured bowler bench seat + angled lumbar backrest profile (ExtrudeGeometry). */
function createBowlerBenchShellGeometry(width = 1.06): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // shapeX -> local +Z (-0.24 front knee edge, +0.28 rear backrest)
  s.moveTo(-0.22, 0.0);
  s.lineTo(0.23, 0.0);
  s.quadraticCurveTo(0.28, 0.02, 0.30, 0.12);
  s.lineTo(0.35, 0.54);
  s.quadraticCurveTo(0.35, 0.59, 0.29, 0.59);
  s.quadraticCurveTo(0.23, 0.58, 0.22, 0.52);
  s.lineTo(0.17, 0.155);
  s.quadraticCurveTo(0.15, 0.125, 0.09, 0.125);
  s.lineTo(-0.21, 0.132);
  s.quadraticCurveTo(-0.27, 0.12, -0.27, 0.062);
  s.quadraticCurveTo(-0.265, 0.005, -0.22, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Chamfered dual-face overhead scoring monitor cabinet chassis (ExtrudeGeometry). */
function createOverheadMonitorShellGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Cross-section in (Z, Y) extruded along X = 2.12m
  s.moveTo(-0.11, -0.49);
  s.lineTo(0.11, -0.49);
  s.lineTo(0.155, -0.41);
  s.lineTo(0.155, 0.41);
  s.lineTo(0.11, 0.49);
  s.lineTo(-0.11, 0.49);
  s.lineTo(-0.155, 0.41);
  s.lineTo(-0.155, -0.41);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 2.12,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.022,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -1.06);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Turned brass mounting medallion / collar via LatheGeometry. */
function createTurnedCollarGeometry(outerR: number, innerR: number, height: number): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(innerR, 0.0),
    new THREE.Vector2(outerR, 0.0),
    new THREE.Vector2(outerR, height * 0.35),
    new THREE.Vector2(outerR * 0.78, height * 0.65),
    new THREE.Vector2(innerR * 1.18, height),
    new THREE.Vector2(innerR, height),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Sculpted Cobbler cocktail shaker (single-piece tapered base + rounded dome + jigger cap). */
function createCocktailShakerGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.029, 0.0),
    new THREE.Vector2(0.031, 0.01),
    new THREE.Vector2(0.042, 0.145),
    new THREE.Vector2(0.043, 0.156),
    new THREE.Vector2(0.036, 0.184),
    new THREE.Vector2(0.021, 0.205),
    new THREE.Vector2(0.022, 0.232),
    new THREE.Vector2(0.017, 0.238),
    new THREE.Vector2(0.0, 0.238),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Curved mid-century chrome bar napkin dispenser silhouette (ExtrudeGeometry). */
function createNapkinDispenserGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.048, 0.0);
  s.lineTo(0.048, 0.0);
  s.lineTo(0.046, 0.105);
  s.quadraticCurveTo(0.042, 0.132, 0.0, 0.138);
  s.quadraticCurveTo(-0.042, 0.132, -0.046, 0.105);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.068,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.034);
  return geo;
}

/** Turned tavern draft beer tower riser column via LatheGeometry. */
function createDraftRiserGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.088, 0.0),
    new THREE.Vector2(0.085, 0.022),
    new THREE.Vector2(0.068, 0.045),
    new THREE.Vector2(0.056, 0.075),
    new THREE.Vector2(0.052, 0.28),
    new THREE.Vector2(0.064, 0.315),
    new THREE.Vector2(0.054, 0.365),
    new THREE.Vector2(0.0, 0.365),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Sculpted gooseneck draft beer faucet spout via TubeGeometry. */
function createBeerFaucetGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(-0.075, 0.0, 0.0),
    new THREE.Vector3(-0.118, -0.012, 0.0),
    new THREE.Vector3(-0.128, -0.055, 0.0),
  ]);
  return new THREE.TubeGeometry(curve, 12, 0.011, 8, false);
}

/** Turned ornate wooden/ceramic draft beer tap handle via LatheGeometry. */
function createTapHandleGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.012, 0.0),
    new THREE.Vector2(0.015, 0.018),
    new THREE.Vector2(0.009, 0.045),
    new THREE.Vector2(0.014, 0.095),
    new THREE.Vector2(0.023, 0.155),
    new THREE.Vector2(0.024, 0.195),
    new THREE.Vector2(0.016, 0.225),
    new THREE.Vector2(0.02, 0.242),
    new THREE.Vector2(0.012, 0.254),
    new THREE.Vector2(0.0, 0.256),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Sculpted mahogany bar counter corbel bracket pilaster (ExtrudeGeometry). */
function createBarCorbelPilasterGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // shapeX -> protrudes toward +X (bar patrons), shapeY -> vertical height 0.94m
  s.moveTo(0.0, 0.0);
  s.lineTo(0.045, 0.0);
  s.lineTo(0.045, 0.72);
  s.quadraticCurveTo(0.075, 0.78, 0.135, 0.85);
  s.quadraticCurveTo(0.155, 0.90, 0.155, 0.94);
  s.lineTo(0.0, 0.94);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.0425);
  return geo;
}

/** Sculpted ergonomic Detroit diner booth banquette bench (ExtrudeGeometry). */
function createDinerBoothBenchGeometry(width = 1.72): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // shapeX -> local +Z (-0.29 front knee roll, +0.34 rear backrest)
  s.moveTo(-0.24, 0.0);
  s.lineTo(0.32, 0.0);
  s.lineTo(0.34, 1.06);
  s.quadraticCurveTo(0.33, 1.15, 0.25, 1.15);
  s.quadraticCurveTo(0.18, 1.14, 0.17, 1.04);
  s.lineTo(0.15, 0.49);
  s.quadraticCurveTo(0.12, 0.44, 0.04, 0.44);
  s.lineTo(-0.22, 0.445);
  s.quadraticCurveTo(-0.30, 0.435, -0.30, 0.365);
  s.quadraticCurveTo(-0.295, 0.30, -0.24, 0.29);
  s.lineTo(-0.24, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Sculpted contoured walnut aisle end-panel for diner booths (ExtrudeGeometry). */
function createDinerBoothEndCapGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // shapeX -> local +Z (-0.32 front knee to +0.36 back), shapeY -> 0..1.16m
  s.moveTo(-0.28, 0.0);
  s.lineTo(0.36, 0.0);
  s.lineTo(0.36, 1.10);
  s.quadraticCurveTo(0.35, 1.17, 0.26, 1.17);
  s.lineTo(0.16, 1.15);
  s.quadraticCurveTo(0.11, 0.72, -0.04, 0.56);
  s.lineTo(-0.24, 0.52);
  s.quadraticCurveTo(-0.32, 0.50, -0.32, 0.40);
  s.lineTo(-0.28, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.0275);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Rounded-corner beveled Formica diner tabletop (ExtrudeGeometry). */
function createRoundedRectTopGeometry(w: number, d: number, thickness: number, cornerR = 0.1): THREE.ExtrudeGeometry {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const r = Math.min(cornerR, hw * 0.4, hd * 0.4);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Tapered diner squeeze bottle (ketchup/mustard) with pointed nozzle via LatheGeometry. */
function createSqueezeBottleGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.025, 0.0),
    new THREE.Vector2(0.027, 0.012),
    new THREE.Vector2(0.026, 0.115),
    new THREE.Vector2(0.021, 0.132),
    new THREE.Vector2(0.022, 0.145),
    new THREE.Vector2(0.011, 0.165),
    new THREE.Vector2(0.004, 0.185),
    new THREE.Vector2(0.0, 0.186),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Sculpted contoured angled POS touchscreen terminal housing (ExtrudeGeometry). */
function createPosTerminalGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Cross-section in (Z, Y) extruded along X = 0.54m; screen faces -Z (toward bowler concourse)
  s.moveTo(-0.025, -0.18);
  s.lineTo(0.055, -0.18);
  s.quadraticCurveTo(0.09, -0.06, 0.08, 0.12);
  s.lineTo(0.025, 0.19);
  s.lineTo(-0.04, 0.19);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.54,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.27);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Curved cantilevered C-arm desk stand for POS terminals (ExtrudeGeometry). */
function createPosStandGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.11, 0.0);
  s.lineTo(0.11, 0.0);
  s.lineTo(0.10, 0.028);
  s.lineTo(0.05, 0.045);
  s.quadraticCurveTo(0.08, 0.16, 0.04, 0.25);
  s.lineTo(-0.02, 0.25);
  s.quadraticCurveTo(0.015, 0.15, -0.025, 0.042);
  s.lineTo(-0.10, 0.028);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.08);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Lathe-turned cupped chrome showcase ball riser for the Pro Shop vitrine. */
function createBallDisplayPedestalGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.082, 0.0),
    new THREE.Vector2(0.078, 0.018),
    new THREE.Vector2(0.052, 0.036),
    new THREE.Vector2(0.034, 0.072),
    new THREE.Vector2(0.045, 0.112),
    new THREE.Vector2(0.072, 0.142),
    new THREE.Vector2(0.062, 0.146),
    new THREE.Vector2(0.036, 0.122),
    new THREE.Vector2(0.0, 0.118),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Sculpted arched A-frame side standard for the 3-tier concourse House Ball Racks (ExtrudeGeometry). */
function createHouseBallRackEndFrameGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Cross-section in (Z, Y) extruded along X thickness = 0.042m
  s.moveTo(-0.27, 0.0);
  s.lineTo(0.27, 0.0);
  s.lineTo(0.21, 0.96);
  s.quadraticCurveTo(0.18, 1.03, 0.0, 1.04);
  s.quadraticCurveTo(-0.18, 1.03, -0.21, 0.96);
  s.closePath();

  // Open interior triangular cutout so light passes cleanly through the A-frame!
  const hole = new THREE.Path();
  hole.moveTo(-0.17, 0.09);
  hole.lineTo(0.17, 0.09);
  hole.lineTo(0.125, 0.88);
  hole.lineTo(-0.125, 0.88);
  hole.closePath();
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.021);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Classic carved Brunswick turned-baluster billiard table leg via LatheGeometry. */
function createPoolTableLegGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.068, 0.0),
    new THREE.Vector2(0.072, 0.025),
    new THREE.Vector2(0.056, 0.065),
    new THREE.Vector2(0.048, 0.115),
    new THREE.Vector2(0.078, 0.185),
    new THREE.Vector2(0.086, 0.255),
    new THREE.Vector2(0.058, 0.345),
    new THREE.Vector2(0.072, 0.385),
    new THREE.Vector2(0.054, 0.425),
    new THREE.Vector2(0.096, 0.515),
    new THREE.Vector2(0.104, 0.585),
    new THREE.Vector2(0.086, 0.65),
    new THREE.Vector2(0.092, 0.68),
    new THREE.Vector2(0.0, 0.68),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Molded beveled hardwood cushion rail for the regulation pool table (ExtrudeGeometry). */
function createPoolRailGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.07, -0.042);
  s.lineTo(0.07, -0.042);
  s.lineTo(0.072, 0.022);
  s.quadraticCurveTo(0.062, 0.048, 0.028, 0.048);
  s.lineTo(-0.045, 0.048);
  s.quadraticCurveTo(-0.072, 0.042, -0.072, 0.015);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -length * 0.5);
  return geo;
}

/** Contoured woven-leather billiard pocket drop basket via LatheGeometry. */
function createPoolPocketBasketGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.036, 0.006),
    new THREE.Vector2(0.052, 0.035),
    new THREE.Vector2(0.056, 0.082),
    new THREE.Vector2(0.066, 0.135),
    new THREE.Vector2(0.074, 0.16),
    new THREE.Vector2(0.062, 0.16),
    new THREE.Vector2(0.048, 0.04),
    new THREE.Vector2(0.0, 0.015),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Sculpted flared mushroom pinball pop bumper cap via LatheGeometry. */
function createPinballBumperGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.028, 0.016),
    new THREE.Vector2(0.048, 0.022),
    new THREE.Vector2(0.046, 0.034),
    new THREE.Vector2(0.032, 0.042),
    new THREE.Vector2(0.0, 0.045),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Authentic teardrop-tapered pinball bat flipper (ExtrudeGeometry). */
function createPinballFlipperGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.absarc(-0.045, 0, 0.018, Math.PI * 0.5, Math.PI * 1.5, false);
  s.lineTo(0.055, -0.009);
  s.absarc(0.055, 0, 0.009, -Math.PI * 0.5, Math.PI * 0.5, false);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Shaped scalloped-top walnut wall plaque for the pool cue rack (ExtrudeGeometry). */
function createCueRackBackboardGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.44, -0.70);
  s.lineTo(0.44, -0.70);
  s.lineTo(0.44, 0.56);
  s.quadraticCurveTo(0.32, 0.62, 0.22, 0.72);
  s.quadraticCurveTo(0.0, 0.80, -0.22, 0.72);
  s.quadraticCurveTo(-0.32, 0.62, -0.44, 0.56);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.025);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Stepped turned marble/ebony championship trophy plinth via LatheGeometry. */
function createTrophyPlinthGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.076, 0.0),
    new THREE.Vector2(0.076, 0.018),
    new THREE.Vector2(0.064, 0.024),
    new THREE.Vector2(0.062, 0.048),
    new THREE.Vector2(0.052, 0.058),
    new THREE.Vector2(0.0, 0.058),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Molded bullnose/ogee lacquered bar & counter top profile extruded along Z (ExtrudeGeometry). */
function createMoldedCounterTopGeometry(depthX: number, thickness: number, lengthZ: number): THREE.ExtrudeGeometry {
  const hx = depthX * 0.5;
  const hy = thickness * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hx, -hy);
  s.lineTo(hx - 0.024, -hy);
  s.quadraticCurveTo(hx + 0.008, -hy * 0.3, hx, hy * 0.15);
  s.quadraticCurveTo(hx + 0.004, hy, hx - 0.028, hy);
  s.lineTo(-hx + 0.022, hy);
  s.quadraticCurveTo(-hx, hy, -hx, hy - 0.02);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: lengthZ,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -lengthZ * 0.5);
  return geo;
}

/** Single-piece sculpted ergonomic padded oxblood leather bar armrest bolster (ExtrudeGeometry). */
function createPaddedBarArmrestGeometry(lengthZ: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.075, -0.055);
  s.lineTo(0.045, -0.055);
  s.quadraticCurveTo(0.095, -0.048, 0.10, 0.008);
  s.quadraticCurveTo(0.096, 0.068, 0.032, 0.072);
  s.lineTo(-0.055, 0.064);
  s.quadraticCurveTo(-0.082, 0.052, -0.075, -0.055);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: lengthZ,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -lengthZ * 0.5);
  return geo;
}

/** Stepped classical cove/ogee crown cornice molding extruded along Z (ExtrudeGeometry). */
function createOgeeCrownMoldingGeometry(depthX: number, height: number, lengthZ: number): THREE.ExtrudeGeometry {
  const hx = depthX * 0.5;
  const hy = height * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hx, -hy);
  s.lineTo(hx * 0.45, -hy);
  s.lineTo(hx * 0.52, -hy * 0.48);
  s.quadraticCurveTo(hx * 0.65, 0.0, hx * 0.94, hy * 0.45);
  s.lineTo(hx, hy * 0.62);
  s.lineTo(hx, hy);
  s.lineTo(-hx, hy);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: lengthZ,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -lengthZ * 0.5);
  return geo;
}

/** Stepped fluted architectural mahogany pilaster with molded front flutes (ExtrudeGeometry). */
function createFlutedPilasterGeometry(depthX: number, widthZ: number, heightY: number): THREE.ExtrudeGeometry {
  const hx = depthX * 0.5;
  const hz = widthZ * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hx, -hz);
  s.lineTo(hx * 0.55, -hz);
  s.lineTo(hx * 0.85, -hz * 0.72);
  s.lineTo(hx, -hz * 0.42);
  s.lineTo(hx * 0.82, -hz * 0.22);
  s.lineTo(hx, 0);
  s.lineTo(hx * 0.82, hz * 0.22);
  s.lineTo(hx, hz * 0.42);
  s.lineTo(hx * 0.85, hz * 0.72);
  s.lineTo(hx * 0.55, hz);
  s.lineTo(-hx, hz);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: heightY,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -heightY * 0.5);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Hollow beveled mitered frame molding (local front faces +Z, width along X, height along Y). */
function createRecessedFrameGeometry(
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

  const hole = new THREE.Path();
  const iw = Math.max(0.02, hw - borderW);
  const ih = Math.max(0.02, hh - borderW);
  hole.moveTo(-iw, -ih);
  hole.lineTo(iw, -ih);
  hole.lineTo(iw, ih);
  hole.lineTo(-iw, ih);
  hole.closePath();
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: Math.min(0.014, depth * 0.35),
    bevelSize: Math.min(0.012, borderW * 0.3),
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth * 0.5);
  return geo;
}

/** Molded double-stepped brass/mahogany handrail cap for the West & East lane divider balustrades (ExtrudeGeometry). */
function createLaneDividerHandrailGeometry(lengthZ: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.125, -0.045);
  s.lineTo(0.125, -0.045);
  s.lineTo(0.138, -0.008);
  s.quadraticCurveTo(0.138, 0.036, 0.088, 0.046);
  s.lineTo(-0.088, 0.046);
  s.quadraticCurveTo(-0.138, 0.036, -0.138, -0.008);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: lengthZ,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -lengthZ * 0.5);
  return geo;
}

/** Sculpted chamfered newel post cap for lane divider rail ends via LatheGeometry. */
function createNewelPostCapGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.12, 0.0),
    new THREE.Vector2(0.12, 0.028),
    new THREE.Vector2(0.095, 0.052),
    new THREE.Vector2(0.058, 0.072),
    new THREE.Vector2(0.078, 0.112),
    new THREE.Vector2(0.068, 0.145),
    new THREE.Vector2(0.025, 0.165),
    new THREE.Vector2(0.0, 0.168),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Mid-century Googie chamfered & stepped Front Desk overhead sign soffit housing (ExtrudeGeometry). */
function createGoogieSignFasciaGeometry(lengthX = 9.1): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Cross-section in (Z, Y) extruded along X = 9.1m; crisp angled eaves & recessed cove band
  s.moveTo(-0.46, -0.49);
  s.lineTo(0.46, -0.49);
  s.lineTo(0.55, -0.38);
  s.lineTo(0.55, 0.39);
  s.lineTo(0.49, 0.49);
  s.lineTo(-0.49, 0.49);
  s.lineTo(-0.55, 0.39);
  s.lineTo(-0.55, -0.38);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: lengthX,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.024,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -lengthX * 0.5);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Classic 1980s Williams/Bally tapered angled pinball machine headbox (ExtrudeGeometry). */
function createPinballBackboxGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Cross-section in (Z, Y) extruded along X = 0.70m; front backglass faces +Z
  s.moveTo(-0.135, -0.38);
  s.lineTo(0.115, -0.38);
  s.lineTo(0.14, -0.26); // Speaker panel chin lip
  s.lineTo(0.125, 0.35); // Slight backward rake on backglass
  s.lineTo(0.08, 0.395); // Beveled crown brow
  s.lineTo(-0.135, 0.395);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.70,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.35);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Single-piece rounded-corner hollow mahogany billiard 15-ball triangle rack (ExtrudeGeometry). */
function createPoolTriangleRackGeometry(): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  outer.moveTo(0.0, 0.205);
  outer.lineTo(0.19, -0.135);
  outer.lineTo(-0.19, -0.135);
  outer.closePath();

  const inner = new THREE.Path();
  inner.moveTo(0.0, 0.168);
  inner.lineTo(0.158, -0.114);
  inner.lineTo(-0.158, -0.114);
  inner.closePath();
  outer.holes.push(inner);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.014);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Faceted 4-point diamond rail sight inlay for the regulation pool table (ExtrudeGeometry). */
function createDiamondSightGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.015);
  s.lineTo(0.009, 0);
  s.lineTo(0, -0.015);
  s.lineTo(-0.009, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.0015,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.003);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Contoured curved rubber bowling shoe sole matching the extruded shoe silhouette (ExtrudeGeometry). */
function createShoeSoleGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Footprint in (X width, Z length)
  s.moveTo(-0.044, -0.128);
  s.quadraticCurveTo(0.0, -0.142, 0.044, -0.128);
  s.quadraticCurveTo(0.052, -0.04, 0.044, 0.045);
  s.quadraticCurveTo(0.042, 0.12, 0.0, 0.132);
  s.quadraticCurveTo(-0.042, 0.12, -0.044, 0.045);
  s.quadraticCurveTo(-0.052, -0.04, -0.044, -0.128);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.008);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Contoured arched rental bowling shoe vamp saddle stripe (ExtrudeGeometry). */
function createShoeVampStripeGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.052, 0.0);
  s.quadraticCurveTo(-0.054, 0.042, 0.0, 0.048);
  s.quadraticCurveTo(0.054, 0.042, 0.052, 0.0);
  s.lineTo(0.042, 0.0);
  s.quadraticCurveTo(0.042, 0.032, 0.0, 0.038);
  s.quadraticCurveTo(-0.042, 0.032, -0.042, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.026);
  return geo;
}

/** Pillow-ended sculpted upholstery channel-tuft bolster via LatheGeometry (zero sharp flat cylinder caps). */
function createTuftedBolsterGeometry(radius = 0.064, height = 0.44): THREE.LatheGeometry {
  const half = height * 0.5;
  const pts = [
    new THREE.Vector2(0.0, -half),
    new THREE.Vector2(radius * 0.55, -half + 0.008),
    new THREE.Vector2(radius * 0.9, -half + 0.032),
    new THREE.Vector2(radius, -half + 0.072),
    new THREE.Vector2(radius, half - 0.072),
    new THREE.Vector2(radius * 0.9, half - 0.032),
    new THREE.Vector2(radius * 0.55, half - 0.008),
    new THREE.Vector2(0.0, half),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Contoured golden lager volume hugging the inner wall of the tulip pint glass via LatheGeometry. */
function createPintLiquidGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.017),
    new THREE.Vector2(0.0235, 0.018),
    new THREE.Vector2(0.0275, 0.074),
    new THREE.Vector2(0.0342, 0.11),
    new THREE.Vector2(0.034, 0.117),
    new THREE.Vector2(0.0, 0.117),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Domed creamy beer foam meniscus crowning the tulip pint glass via LatheGeometry. */
function createPintFoamGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.116),
    new THREE.Vector2(0.034, 0.116),
    new THREE.Vector2(0.0345, 0.132),
    new THREE.Vector2(0.031, 0.142),
    new THREE.Vector2(0.018, 0.148),
    new THREE.Vector2(0.0, 0.15),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Contoured golden lager volume hugging the inner wall of the waisted beer pitcher via LatheGeometry. */
function createPitcherLiquidGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.021),
    new THREE.Vector2(0.047, 0.022),
    new THREE.Vector2(0.064, 0.075),
    new THREE.Vector2(0.065, 0.118),
    new THREE.Vector2(0.056, 0.162),
    new THREE.Vector2(0.0, 0.162),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Domed creamy foam head crowning the waisted beer pitcher via LatheGeometry. */
function createPitcherFoamGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.161),
    new THREE.Vector2(0.056, 0.161),
    new THREE.Vector2(0.058, 0.184),
    new THREE.Vector2(0.052, 0.198),
    new THREE.Vector2(0.028, 0.206),
    new THREE.Vector2(0.0, 0.208),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Classic pear-shaped Edison incandescent bulb via LatheGeometry (replaces raw SphereGeometry bulbs). */
function createEdisonBulbGeometry(scale = 1.0): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.065 * scale),
    new THREE.Vector2(0.028 * scale, -0.062 * scale),
    new THREE.Vector2(0.054 * scale, -0.042 * scale),
    new THREE.Vector2(0.062 * scale, -0.008 * scale),
    new THREE.Vector2(0.05 * scale, 0.028 * scale),
    new THREE.Vector2(0.026 * scale, 0.055 * scale),
    new THREE.Vector2(0.02 * scale, 0.078 * scale),
    new THREE.Vector2(0.0, 0.08 * scale),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Curved spun inner reflector liner hugging the bell pendant shade via LatheGeometry. */
function createBarPendantInnerGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.036, 0.245),
    new THREE.Vector2(0.052, 0.21),
    new THREE.Vector2(0.108, 0.168),
    new THREE.Vector2(0.195, 0.102),
    new THREE.Vector2(0.264, 0.024),
    new THREE.Vector2(0.278, 0.004),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

/** Tapered liquor bottle foil-neck capsule + ribbed cork/pourer stopper via LatheGeometry. */
function createBottleCapsuleGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.014, 0.0),
    new THREE.Vector2(0.0155, 0.0),
    new THREE.Vector2(0.015, 0.026),
    new THREE.Vector2(0.0175, 0.032),
    new THREE.Vector2(0.0175, 0.044),
    new THREE.Vector2(0.013, 0.048),
    new THREE.Vector2(0.0, 0.048),
  ];
  return new THREE.LatheGeometry(pts, 10);
}

/** Continuous rounded-corner tubular brass hanging glassware rack loop via TubeGeometry. */
function createCurvedBarRackLoopGeometry(widthX = 0.54, lengthZ = 3.64): THREE.TubeGeometry {
  const hx = widthX * 0.5;
  const hz = lengthZ * 0.5;
  const r = 0.085;
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-hx + r, 0, -hz),
      new THREE.Vector3(hx - r, 0, -hz),
      new THREE.Vector3(hx, 0, -hz + r),
      new THREE.Vector3(hx, 0, 0),
      new THREE.Vector3(hx, 0, hz - r),
      new THREE.Vector3(hx - r, 0, hz),
      new THREE.Vector3(-hx + r, 0, hz),
      new THREE.Vector3(-hx, 0, hz - r),
      new THREE.Vector3(-hx, 0, 0),
      new THREE.Vector3(-hx, 0, -hz + r),
    ],
    true,
    'centripetal',
    0.35,
  );
  return new THREE.TubeGeometry(curve, 56, 0.016, 10, true);
}

/** Cove-profiled recessed brass/anodized cabinetry toe-kick plinth extruded along Z (ExtrudeGeometry). */
function createCoveToeKickGeometry(depthX: number, height: number, lengthZ: number): THREE.ExtrudeGeometry {
  const hx = depthX * 0.5;
  const hy = height * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hx, -hy);
  s.lineTo(hx, -hy);
  s.lineTo(hx, -hy * 0.15);
  s.quadraticCurveTo(hx - 0.016, hy * 0.45, hx - 0.022, hy);
  s.lineTo(-hx + 0.022, hy);
  s.quadraticCurveTo(-hx + 0.016, hy * 0.45, -hx, -hy * 0.15);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: lengthZ,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -lengthZ * 0.5);
  return geo;
}

/** Bullnose beveled hardwood shelf plank for the floor-to-ceiling shoe cubby wall (ExtrudeGeometry). */
function createBullnoseShelfGeometry(widthX: number, thickness: number, depthZ: number): THREE.ExtrudeGeometry {
  const hz = depthZ * 0.5;
  const hy = thickness * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hz, -hy);
  s.lineTo(hz - 0.016, -hy);
  s.quadraticCurveTo(hz + 0.006, 0, hz - 0.016, hy);
  s.lineTo(-hz + 0.016, hy);
  s.quadraticCurveTo(-hz - 0.006, 0, -hz + 0.016, -hy);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: widthX,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -widthX * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Concave arcade cabinet pushbutton with flared bezel collar via LatheGeometry. */
function createArcadeButtonGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.025, 0.0),
    new THREE.Vector2(0.025, 0.007),
    new THREE.Vector2(0.02, 0.011),
    new THREE.Vector2(0.019, 0.022),
    new THREE.Vector2(0.015, 0.022),
    new THREE.Vector2(0.009, 0.018),
    new THREE.Vector2(0.0, 0.017),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Lathe-turned spring-barrel pinball shooter plunger with contoured grip knob. */
function createPinballPlungerGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.022, 0.0),
    new THREE.Vector2(0.022, 0.012),
    new THREE.Vector2(0.015, 0.018),
    new THREE.Vector2(0.011, 0.026),
    new THREE.Vector2(0.011, 0.072),
    new THREE.Vector2(0.019, 0.084),
    new THREE.Vector2(0.025, 0.098),
    new THREE.Vector2(0.023, 0.114),
    new THREE.Vector2(0.012, 0.124),
    new THREE.Vector2(0.0, 0.126),
  ];
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Scalloped 6-notch mahogany billiard cue-rack holder shelf (ExtrudeGeometry). */
function createNotchedCueShelfGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Cross-section in (X depth, Z width = 0.88m); front edge (-X facing room) has 6 semicircular cue notches!
  s.moveTo(0.07, -0.44);
  s.lineTo(0.07, 0.44);
  s.lineTo(-0.05, 0.44);
  s.quadraticCurveTo(-0.07, 0.44, -0.07, 0.415);
  for (let q = 5; q >= 0; q--) {
    const qz = -0.33 + q * 0.13;
    s.lineTo(-0.07, qz + 0.022);
    s.absarc(-0.048, qz, 0.022, Math.PI * 0.5, -Math.PI * 0.5, false);
  }
  s.lineTo(-0.07, -0.415);
  s.quadraticCurveTo(-0.07, -0.44, -0.05, -0.44);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.02);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Seamless lathe-turned two-piece billiard cue lower butt (rubber bumper -> Irish linen wrap -> joint shoulder). */
function createPoolCueButtGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.014, 0.0),
    new THREE.Vector2(0.016, 0.015),
    new THREE.Vector2(0.0155, 0.12),
    new THREE.Vector2(0.0135, 0.58),
    new THREE.Vector2(0.0125, 0.62),
    new THREE.Vector2(0.0, 0.62),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Tapered hard-rock blonde maple billiard cue upper shaft (joint -> pro-taper -> ferrule base). */
function createPoolCueShaftGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.62),
    new THREE.Vector2(0.0122, 0.62),
    new THREE.Vector2(0.0115, 0.65),
    new THREE.Vector2(0.0095, 1.05),
    new THREE.Vector2(0.0068, 1.38),
    new THREE.Vector2(0.0066, 1.406),
    new THREE.Vector2(0.0, 1.406),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Domed blue-chalked leather billiard cue tip & ferrule cap (LatheGeometry). */
function createPoolCueTipGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 1.404),
    new THREE.Vector2(0.0067, 1.404),
    new THREE.Vector2(0.0066, 1.416),
    new THREE.Vector2(0.0046, 1.427),
    new THREE.Vector2(0.0, 1.430),
  ];
  return new THREE.LatheGeometry(pts, 10);
}

/** Angled K66 tournament pool table rubber cushion bank extruded along Z (ExtrudeGeometry). */
function createPoolCushionBankGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.024, -0.022);
  s.lineTo(0.022, -0.016);
  s.lineTo(0.032, 0.008);
  s.lineTo(0.018, 0.024);
  s.lineTo(-0.024, 0.024);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -length * 0.5);
  return geo;
}

/** Turned beaded vintage brass lamp suspension rod via LatheGeometry (replaces raw straight cylinders). */
function createBeadedBrassRodGeometry(height = 2.55): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.012, 0.0)];
  const steps = 12;
  for (let i = 1; i < steps; i++) {
    const y = (i / steps) * height;
    pts.push(new THREE.Vector2(0.011, y - 0.024));
    pts.push(new THREE.Vector2(0.019, y));
    pts.push(new THREE.Vector2(0.011, y + 0.024));
  }
  pts.push(new THREE.Vector2(0.012, height));
  pts.push(new THREE.Vector2(0.0, height));
  return new THREE.LatheGeometry(pts, 10);
}

/** Domed upholstery center tuft button for mid-century barstools via LatheGeometry. */
function createUpholsteryButtonGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.018, 0.0),
    new THREE.Vector2(0.022, 0.006),
    new THREE.Vector2(0.016, 0.013),
    new THREE.Vector2(0.0, 0.015),
  ];
  return new THREE.LatheGeometry(pts, 10);
}

/** Contoured tapered bowling pin neck stripe collar hugging the exact Lathe pin profile (replaces raw CylinderGeometry). */
function createPinNeckStripeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0242, -0.012),
    new THREE.Vector2(0.0266, -0.008),
    new THREE.Vector2(0.0258, 0.008),
    new THREE.Vector2(0.0238, 0.012),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Wrap-around curved upholstery welt piping tracing the front bullnose edge & corners of bowler benches (TubeGeometry). */
function createWrapPipingGeometry(width = 1.06): THREE.TubeGeometry {
  const hw = width * 0.5;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-hw, -0.006, 0.075),
    new THREE.Vector3(-hw, 0.0, 0.015),
    new THREE.Vector3(-hw + 0.035, 0.0, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(hw - 0.035, 0.0, 0.0),
    new THREE.Vector3(hw, 0.0, 0.015),
    new THREE.Vector3(hw, -0.006, 0.075),
  ]);
  return new THREE.TubeGeometry(curve, 22, 0.0095, 8, false);
}

/** Lathe-turned decorative brass mid-rod turnbuckle coupler for suspended monitors, signs, and racks. */
function createTurnbuckleGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.021, -0.085),
    new THREE.Vector2(0.032, -0.070),
    new THREE.Vector2(0.036, -0.048),
    new THREE.Vector2(0.026, -0.025),
    new THREE.Vector2(0.034, 0.0),
    new THREE.Vector2(0.026, 0.025),
    new THREE.Vector2(0.036, 0.048),
    new THREE.Vector2(0.032, 0.070),
    new THREE.Vector2(0.021, 0.085),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Curved S-bend cast brass bar footrail wall-to-rail bracket via TubeGeometry. */
function createFootrailBracketGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.29, 0.025, 0.0),
    new THREE.Vector3(-0.18, 0.022, 0.0),
    new THREE.Vector3(-0.09, -0.018, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.0),
  ]);
  return new THREE.TubeGeometry(curve, 14, 0.017, 10, false);
}

/** Turned vintage brass cabinet door/drawer knob via LatheGeometry. */
function createCabinetKnobGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.017, 0.0),
    new THREE.Vector2(0.014, 0.008),
    new THREE.Vector2(0.009, 0.018),
    new THREE.Vector2(0.021, 0.028),
    new THREE.Vector2(0.020, 0.036),
    new THREE.Vector2(0.011, 0.041),
    new THREE.Vector2(0.0, 0.042),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Flanged chrome draft beer faucet shank collar mounting each faucet onto the T-bridge manifold (LatheGeometry). */
function createFaucetShankCollarGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.013, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.030, 0.014),
    new THREE.Vector2(0.022, 0.024),
    new THREE.Vector2(0.024, 0.036),
    new THREE.Vector2(0.017, 0.044),
    new THREE.Vector2(0.012, 0.046),
  ];
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.rotateZ(Math.PI / 2);
  return geo;
}

/** Sculpted folded corrugated Detroit square-pizza box lid with front tuck-tab bevel & thumb-notch (ExtrudeGeometry). */
function createPizzaBoxLidGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.18, -0.18);
  s.lineTo(0.18, -0.18);
  s.lineTo(0.18, 0.165);
  s.lineTo(0.14, 0.182);
  s.lineTo(0.036, 0.182);
  s.quadraticCurveTo(0.0, 0.162, -0.036, 0.182);
  s.lineTo(-0.14, 0.182);
  s.lineTo(-0.18, 0.165);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.007);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Continuous 1980s curved chrome/colored T-molding edge trim tracing the arcade cabinet front profile (TubeGeometry). */
function createArcadeTMoldingGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.01, 0.325),
    new THREE.Vector3(0, 0.82, 0.365),
    new THREE.Vector3(0, 0.88, 0.466),
    new THREE.Vector3(0, 0.96, 0.466),
    new THREE.Vector3(0, 1.02, 0.245),
    new THREE.Vector3(0, 1.54, 0.166),
    new THREE.Vector3(0, 1.63, 0.376),
    new THREE.Vector3(0, 1.84, 0.346),
    new THREE.Vector3(0, 1.845, -0.355),
  ]);
  return new THREE.TubeGeometry(curve, 36, 0.012, 8, false);
}

/** Tapered lathe-turned chrome arcade joystick shaft with lower dust-sleeve shoulder (LatheGeometry). */
function createJoystickShaftGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.015, 0.0),
    new THREE.Vector2(0.014, 0.018),
    new THREE.Vector2(0.011, 0.026),
    new THREE.Vector2(0.0095, 0.088),
    new THREE.Vector2(0.0115, 0.095),
    new THREE.Vector2(0.0, 0.095),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Authentic 1980s stamped angular V-channel tapered chrome steel pinball leg (ExtrudeGeometry). */
function createStampedPinballLegGeometry(): THREE.ExtrudeGeometry {
  // L-shaped stamped sheet-metal rib profile in (X, Z) extruded along height = 0.72m
  const s = new THREE.Shape();
  s.moveTo(-0.032, -0.032);
  s.lineTo(0.032, -0.032);
  s.lineTo(0.032, -0.014);
  s.lineTo(-0.014, -0.014);
  s.lineTo(-0.014, 0.032);
  s.lineTo(-0.032, 0.032);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  // Rotate so depth runs vertically from y = 0.05 up to y = 0.77
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.052, 0);
  return geo;
}

/** Threaded rubber-cupped pinball leg leveler foot via LatheGeometry. */
function createPinballLevelerFootGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.038, 0.012),
    new THREE.Vector2(0.026, 0.022),
    new THREE.Vector2(0.011, 0.026),
    new THREE.Vector2(0.011, 0.052),
    new THREE.Vector2(0.024, 0.056),
    new THREE.Vector2(0.0, 0.056),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Sculpted chamfered wrap-around brass pocket corner casting for the regulation pool table (ExtrudeGeometry). */
function createPoolCornerCastingGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.095, -0.095);
  s.lineTo(0.095, -0.095);
  s.lineTo(0.095, -0.028);
  s.quadraticCurveTo(0.032, -0.028, 0.018, 0.018);
  s.quadraticCurveTo(-0.028, 0.032, -0.028, 0.095);
  s.lineTo(-0.095, 0.095);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.105,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.0525);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Turned stepped brass chandelier crossbar with center medallion node & 3 shade bosses via LatheGeometry. */
function createTurnedCrossbarGeometry(length = 1.56): THREE.LatheGeometry {
  const half = length * 0.5;
  const r = 0.024;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -half),
    new THREE.Vector2(r, -half),
  ];
  for (const boss of [-0.58, -0.45, 0.0, 0.45, 0.58]) {
    const mult = boss === 0 ? 1.55 : 1.32;
    pts.push(new THREE.Vector2(r, boss - 0.036));
    pts.push(new THREE.Vector2(r * mult, boss - 0.016));
    pts.push(new THREE.Vector2(r * mult, boss + 0.016));
    pts.push(new THREE.Vector2(r, boss + 0.036));
  }
  pts.push(new THREE.Vector2(r, half));
  pts.push(new THREE.Vector2(0.0, half));
  const geo = new THREE.LatheGeometry(pts, 14);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Turned collared chrome corner mullion with top & bottom machined sockets for the Pro Shop vitrine (LatheGeometry). */
function createVitrineMullionGeometry(height = 0.54): THREE.LatheGeometry {
  const half = height * 0.5;
  const pts = [
    new THREE.Vector2(0.0, -half),
    new THREE.Vector2(0.028, -half),
    new THREE.Vector2(0.028, -half + 0.028),
    new THREE.Vector2(0.018, -half + 0.045),
    new THREE.Vector2(0.017, half - 0.045),
    new THREE.Vector2(0.028, half - 0.028),
    new THREE.Vector2(0.028, half),
    new THREE.Vector2(0.0, half),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Upside-down lathe-turned wine/cocktail stemware hanging from overhead bar stem rails (foot at y=0, rim at y=-0.205). */
function createHangingStemwareGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.035, -0.006),
    new THREE.Vector2(0.011, -0.012),
    new THREE.Vector2(0.0045, -0.022),
    new THREE.Vector2(0.0045, -0.088),
    new THREE.Vector2(0.014, -0.100),
    new THREE.Vector2(0.036, -0.132),
    new THREE.Vector2(0.040, -0.162),
    new THREE.Vector2(0.036, -0.195),
    new THREE.Vector2(0.033, -0.205),
    new THREE.Vector2(0.030, -0.205),
    new THREE.Vector2(0.035, -0.162),
    new THREE.Vector2(0.026, -0.124),
    new THREE.Vector2(0.0, -0.106),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Turned stepped brass-rimmed beverage coaster with shallow recessed drink well (LatheGeometry). */
function createCoasterGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.056, 0.0),
    new THREE.Vector2(0.058, 0.004),
    new THREE.Vector2(0.055, 0.008),
    new THREE.Vector2(0.049, 0.008),
    new THREE.Vector2(0.047, 0.005),
    new THREE.Vector2(0.0, 0.005),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/** Sculpted rounded-corner stainless cocktail garnish caddy tray for behind the bar (ExtrudeGeometry). */
function createGarnishCaddyGeometry(): THREE.ExtrudeGeometry {
  const w = 0.14;
  const l = 0.38;
  const r = 0.022;
  const hw = w * 0.5;
  const hl = l * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hl);
  s.lineTo(hw - r, -hl);
  s.quadraticCurveTo(hw, -hl, hw, -hl + r);
  s.lineTo(hw, hl - r);
  s.quadraticCurveTo(hw, hl, hw - r, hl);
  s.lineTo(-hw + r, hl);
  s.quadraticCurveTo(-hw, hl, -hw, hl - r);
  s.lineTo(-hw, -hl + r);
  s.quadraticCurveTo(-hw, -hl, -hw + r, -hl);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.072,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.008, 0);
  return geo;
}

/** Smooth S-curved brass gooseneck arm for Front Desk mid-century banker lamps (TubeGeometry). */
function createGooseneckStemGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.028, 0.0),
    new THREE.Vector3(0, 0.16, 0.025),
    new THREE.Vector3(0, 0.34, 0.015),
    new THREE.Vector3(0, 0.43, -0.055),
    new THREE.Vector3(0, 0.39, -0.135),
  ]);
  return new THREE.TubeGeometry(curve, 20, 0.0095, 10, false);
}

/** Hand-spun domed mid-century Front Desk banker/task lamp hood (LatheGeometry). */
function createDeskLampShadeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.108),
    new THREE.Vector2(0.024, 0.106),
    new THREE.Vector2(0.056, 0.092),
    new THREE.Vector2(0.092, 0.058),
    new THREE.Vector2(0.112, 0.012),
    new THREE.Vector2(0.114, 0.0),
    new THREE.Vector2(0.107, 0.0),
    new THREE.Vector2(0.086, 0.054),
    new THREE.Vector2(0.048, 0.084),
    new THREE.Vector2(0.0, 0.094),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/** Sculpted chrome Brannock foot-measuring shoe-sizer plate (ergonomic heel cup & forefoot taper via ExtrudeGeometry). */
function createBrannockSizerGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.042, -0.155);
  s.quadraticCurveTo(0.0, -0.175, 0.042, -0.155);
  s.lineTo(0.052, 0.06);
  s.quadraticCurveTo(0.056, 0.145, 0.012, 0.162);
  s.quadraticCurveTo(-0.044, 0.158, -0.048, 0.07);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.010,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.004, 0);
  return geo;
}

/** Beveled A-frame brass tabletop lane-rate tent sign for the Front Desk counter (ExtrudeGeometry). */
function createRateTentGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.055, 0.0);
  s.lineTo(-0.008, 0.142);
  s.quadraticCurveTo(0.0, 0.152, 0.008, 0.142);
  s.lineTo(0.055, 0.0);
  s.lineTo(0.044, 0.0);
  s.lineTo(0.0, 0.128);
  s.lineTo(-0.044, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.09);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Spun-brass recessed under-fascia circular downlight trim bezel for the Front Desk Googie soffit (LatheGeometry). */
function createDeskDownlightBezelGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.064, 0.0),
    new THREE.Vector2(0.092, 0.0),
    new THREE.Vector2(0.094, -0.011),
    new THREE.Vector2(0.088, -0.016),
    new THREE.Vector2(0.068, -0.016),
    new THREE.Vector2(0.058, 0.002),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/** Compact beveled tournament blue billiard chalk cube with rounded arrises (ExtrudeGeometry). */
function createBilliardChalkGeometry(): THREE.ExtrudeGeometry {
  const hs = 0.011;
  const r = 0.0025;
  const s = new THREE.Shape();
  s.moveTo(-hs + r, -hs);
  s.lineTo(hs - r, -hs);
  s.quadraticCurveTo(hs, -hs, hs, -hs + r);
  s.lineTo(hs, hs - r);
  s.quadraticCurveTo(hs, hs, hs - r, hs);
  s.lineTo(-hs + r, hs);
  s.quadraticCurveTo(-hs, hs, -hs, hs - r);
  s.lineTo(-hs, -hs + r);
  s.quadraticCurveTo(-hs, -hs, -hs + r, -hs);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.020,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.0025, 0);
  return geo;
}

/** Lathed vintage fluted amber-glass tavern votive candle cup (LatheGeometry). */
function createVotiveLanternGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.006),
    new THREE.Vector2(0.028, 0.006),
    new THREE.Vector2(0.036, 0.024),
    new THREE.Vector2(0.038, 0.068),
    new THREE.Vector2(0.035, 0.092),
    new THREE.Vector2(0.030, 0.092),
    new THREE.Vector2(0.032, 0.026),
    new THREE.Vector2(0.0, 0.018),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Lathed classic brass hotel & front-desk service bell dome with top plunger button (LatheGeometry). */
function createServiceBellDomeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.052, 0.008),
    new THREE.Vector2(0.050, 0.022),
    new THREE.Vector2(0.042, 0.038),
    new THREE.Vector2(0.024, 0.048),
    new THREE.Vector2(0.007, 0.051),
    new THREE.Vector2(0.007, 0.058),
    new THREE.Vector2(0.013, 0.059),
    new THREE.Vector2(0.013, 0.063),
    new THREE.Vector2(0.0, 0.064),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/** Turned glazed stoneware tavern bar-snack bowl with curved rolled rim (LatheGeometry). */
function createSnackBowlGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.048, 0.0),
    new THREE.Vector2(0.052, 0.008),
    new THREE.Vector2(0.076, 0.032),
    new THREE.Vector2(0.088, 0.058),
    new THREE.Vector2(0.086, 0.066),
    new THREE.Vector2(0.078, 0.066),
    new THREE.Vector2(0.066, 0.034),
    new THREE.Vector2(0.038, 0.012),
    new THREE.Vector2(0.0, 0.010),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/** Sculpted heraldic walnut-and-brass championship shield plaque for the Detroit League Trophy Case (ExtrudeGeometry). */
function createShieldPlaqueGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.082, 0.105);
  s.quadraticCurveTo(0.0, 0.122, 0.082, 0.105);
  s.lineTo(0.078, -0.015);
  s.quadraticCurveTo(0.058, -0.078, 0.0, -0.118);
  s.quadraticCurveTo(-0.058, -0.078, -0.078, -0.015);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.009);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Turned circular brass brewery medallion crown for atop each draft beer tap handle (LatheGeometry). */
function createTapMedallionGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.011, 0.0),
    new THREE.Vector2(0.021, 0.018),
    new THREE.Vector2(0.022, 0.032),
    new THREE.Vector2(0.018, 0.044),
    new THREE.Vector2(0.0, 0.048),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Turned heavy-bottom crystal rocks/old-fashioned cocktail tumbler for backbar display (LatheGeometry). */
function createRocksGlassGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.033, 0.0),
    new THREE.Vector2(0.036, 0.012),
    new THREE.Vector2(0.039, 0.088),
    new THREE.Vector2(0.036, 0.092),
    new THREE.Vector2(0.034, 0.088),
    new THREE.Vector2(0.031, 0.018),
    new THREE.Vector2(0.0, 0.016),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Sculpted vintage 1950s chrome dual-spindle malt & cocktail mixer body for the backbar (ExtrudeGeometry). */
function createMaltMixerBodyGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.08, 0.0);
  s.lineTo(0.08, 0.0);
  s.quadraticCurveTo(0.075, 0.035, 0.045, 0.052);
  s.lineTo(0.038, 0.34);
  s.quadraticCurveTo(0.045, 0.42, 0.095, 0.43);
  s.quadraticCurveTo(0.115, 0.43, 0.115, 0.405);
  s.lineTo(0.115, 0.355);
  s.quadraticCurveTo(0.085, 0.34, 0.015, 0.34);
  s.lineTo(-0.04, 0.34);
  s.quadraticCurveTo(-0.06, 0.34, -0.06, 0.28);
  s.lineTo(-0.045, 0.052);
  s.quadraticCurveTo(-0.075, 0.035, -0.08, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.010,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.08);
  return geo;
}

/** Turned fluted stainless malt-mixer cup resting beneath the spindle (LatheGeometry). */
function createMaltCupGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.046, 0.165),
    new THREE.Vector2(0.044, 0.168),
    new THREE.Vector2(0.030, 0.012),
    new THREE.Vector2(0.0, 0.010),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Sculpted Googie angled finned side-cheek accent bracket for overhead scoring monitors (ExtrudeGeometry). */
function createGoogieMonitorFinGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.04, -0.36);
  s.lineTo(0.08, -0.44);
  s.lineTo(0.14, 0.0);
  s.lineTo(0.08, 0.44);
  s.lineTo(-0.04, 0.36);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.021);
  return geo;
}

/** Curved S-scroll architectural walnut shelf corbel bracket supporting the Pro Shop 3-ball wall shelf (ExtrudeGeometry). */
function createShelfCorbelGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0.0, 0.0);
  s.lineTo(0.0, -0.22);
  s.quadraticCurveTo(-0.04, -0.22, -0.06, -0.14);
  s.quadraticCurveTo(-0.11, -0.06, -0.24, -0.035);
  s.lineTo(-0.26, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.021);
  return geo;
}

/** Curved brass swan-neck arm for Rental Shoe Wall museum-style crown gallery lights (TubeGeometry). */
function createGalleryLightArmGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.0, 0.0),
    new THREE.Vector3(0, 0.06, -0.10),
    new THREE.Vector3(0, 0.04, -0.24),
    new THREE.Vector3(0, -0.02, -0.30),
  ]);
  return new THREE.TubeGeometry(curve, 14, 0.009, 8, false);
}

/** Lathe-turned aerosol bowling-shoe disinfectant spray canister with contoured shoulder & nozzle cap (LatheGeometry). */
function createSprayCanGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.033, 0.165),
    new THREE.Vector2(0.022, 0.188),
    new THREE.Vector2(0.022, 0.225),
    new THREE.Vector2(0.018, 0.232),
    new THREE.Vector2(0.0, 0.232),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/** Tapered mid-century atomic sunburst clock ray blade (ExtrudeGeometry). */
function createSunburstRayGeometry(length = 0.28): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.011, 0.10);
  s.lineTo(0.011, 0.10);
  s.lineTo(0.004, length);
  s.lineTo(-0.004, length);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.002,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.006);
  return geo;
}

/** Mid-century Googie winged brass crest arch crowning each overhead scoring monitor (ExtrudeGeometry). */
function createMonitorCrownCrestGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.44, 0.0);
  s.lineTo(0.44, 0.0);
  s.lineTo(0.32, 0.032);
  s.quadraticCurveTo(0.14, 0.055, 0.0, 0.115);
  s.quadraticCurveTo(-0.14, 0.055, -0.32, 0.032);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.064,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.032);
  return geo;
}

/** Turned brass bowler rosin-powder bowl mounted beside each scoring console pedestal (LatheGeometry). */
function createRosinDishGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.058, 0.022),
    new THREE.Vector2(0.068, 0.046),
    new THREE.Vector2(0.062, 0.050),
    new THREE.Vector2(0.048, 0.024),
    new THREE.Vector2(0.0, 0.016),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Mid-century tapered chrome cocktail ice bucket with stepped rim collar (LatheGeometry). */
function createIceBucketGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.072, 0.0),
    new THREE.Vector2(0.078, 0.016),
    new THREE.Vector2(0.095, 0.165),
    new THREE.Vector2(0.102, 0.182),
    new THREE.Vector2(0.092, 0.188),
    new THREE.Vector2(0.084, 0.162),
    new THREE.Vector2(0.068, 0.02),
    new THREE.Vector2(0.0, 0.018),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/** Curved tubular chrome bale handle arching across the cocktail ice bucket (TubeGeometry). */
function createIceBucketHandleGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.098, 0.16, 0),
    new THREE.Vector3(-0.112, 0.245, 0),
    new THREE.Vector3(0.0, 0.295, 0),
    new THREE.Vector3(0.112, 0.245, 0),
    new THREE.Vector3(0.098, 0.16, 0),
  ]);
  return new THREE.TubeGeometry(curve, 18, 0.0065, 8, false);
}

/** Miniature angled brushed-brass Pro Shop ball-weight spec easel plaque (ExtrudeGeometry). */
function createMiniEaselGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.026, 0.0);
  s.lineTo(0.026, 0.0);
  s.lineTo(0.026, 0.009);
  s.lineTo(-0.010, 0.056);
  s.lineTo(-0.022, 0.050);
  s.lineTo(0.012, 0.009);
  s.lineTo(-0.026, 0.009);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.088,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.002,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.044);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Heirloom scalloped-end walnut billiard tally-bead wire frame backboard (ExtrudeGeometry). */
function createBeadScorerEndPostGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.032, -0.14);
  s.lineTo(0.032, -0.14);
  s.quadraticCurveTo(0.048, -0.07, 0.036, 0.0);
  s.quadraticCurveTo(0.048, 0.07, 0.032, 0.14);
  s.lineTo(-0.032, 0.14);
  s.quadraticCurveTo(-0.048, 0.07, -0.036, 0.0);
  s.quadraticCurveTo(-0.048, -0.07, -0.032, -0.14);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.026);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Builds a realistic 3-hole bowling ball (smooth high-subdivision sphere + 2 recessed finger holes + 1 thumb hole). */
function createBowlingBallGroup(
  ballGeo: THREE.SphereGeometry,
  ballMat: THREE.Material,
  fingerHoleGeo: THREE.CylinderGeometry,
  thumbHoleGeo: THREE.CylinderGeometry,
  holeMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const sphere = new THREE.Mesh(ballGeo, ballMat);
  sphere.castShadow = true;
  g.add(sphere);

  const gripSpecs: Array<[number, number, THREE.CylinderGeometry]> = [
    [-0.017, 0.018, fingerHoleGeo],
    [0.017, 0.018, fingerHoleGeo],
    [0.0, -0.026, thumbHoleGeo],
  ];
  const r = 0.1078;
  for (const [gx, gz, hGeo] of gripSpecs) {
    const gy = Math.sqrt(Math.max(0.001, r * r - gx * gx - gz * gz));
    const hole = new THREE.Mesh(hGeo, holeMat);
    hole.position.set(gx, gy, gz);
    hole.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(gx, gy, gz).normalize(),
    );
    g.add(hole);
  }
  return g;
}

/** Builds a realistic sculpted tulip pint glass filled with contoured golden Detroit lager & domed frothy foam head. */
function buildPintGlass(
  mats: BowlingAlleyMaterials,
  x: number,
  y: number,
  z: number,
  pintGeo: THREE.LatheGeometry,
  pintLiquidGeo: THREE.LatheGeometry,
  pintFoamGeo: THREE.LatheGeometry,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const outer = new THREE.Mesh(pintGeo, mats.bottleClear);
  g.add(outer);
  const beer = new THREE.Mesh(pintLiquidGeo, mats.beerLiquidMat);
  g.add(beer);
  const foam = new THREE.Mesh(pintFoamGeo, mats.beerFoamMat);
  g.add(foam);
  return g;
}

/**
 * Builds all 120 regulation lathed bowling pins (InstancedMesh), active bowling balls,
 * 6 shared ball return hoods + ball racks, sunken bowler banquette seating, scoring tables,
 * and 6 suspended dual-screen overhead scoring monitors.
 */
export function buildLanesAndBowlingGear(mats: BowlingAlleyMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Props_LanesGear_Pins_Returns_Seating';

  const lanes = computeLaneLayout();
  const headZ = BOWLING_DIMS.headPinZ; // -15.8

  // 1. Regulation 10-Pin Triangles via InstancedMesh (LatheGeometry + Red Neck Rings!)
  const pinOffsets: Array<[number, number]> = [
    [0, 0], // Pin 1 (head pin)
    [-0.152, -0.264], [0.152, -0.264], // Row 2
    [-0.305, -0.528], [0, -0.528], [0.305, -0.528], // Row 3
    [-0.457, -0.792], [-0.152, -0.792], [0.152, -0.792], [0.457, -0.792], // Row 4
  ];

  // Authentic mid-game variety across the 12 lanes!
  const standingMasks: Record<number, number[]> = {
    3: [6, 9], // Classic 7-10 split!
    5: [0, 1, 2, 4, 7, 8], // Live ball rolling toward pocket!
    8: [3, 6, 7], // Spare leave
  };

  const pinPositions: Array<[number, number, number]> = [];
  for (const lane of lanes) {
    const mask = standingMasks[lane.laneNumber];
    pinOffsets.forEach(([ox, oz], idx) => {
      if (!mask || mask.includes(idx)) {
        pinPositions.push([lane.centerX + ox, 0.015, headZ + oz]);
      }
    });
  }

  const pinGeo = createBowlingPinGeometry(0.381, 14);
  const pinInst = new THREE.InstancedMesh(pinGeo, mats.pinMapleWhite, pinPositions.length);
  pinInst.name = 'Instanced_RegulationBowlingPins';
  pinInst.castShadow = true;
  pinInst.receiveShadow = true;

  const stripeGeo = createPinNeckStripeGeometry();
  const stripeInst = new THREE.InstancedMesh(stripeGeo, mats.pinStripeRed, pinPositions.length * 2);
  stripeInst.name = 'Instanced_PinRedNeckStripes';

  const dummy = new THREE.Object3D();
  pinPositions.forEach(([px, py, pz], i) => {
    dummy.position.set(px, py, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pinInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, py + 0.258, pz);
    dummy.updateMatrix();
    stripeInst.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.set(px, py + 0.285, pz);
    dummy.updateMatrix();
    stripeInst.setMatrixAt(i * 2 + 1, dummy.matrix);
  });
  pinInst.computeBoundingSphere();
  stripeInst.computeBoundingSphere();
  group.add(pinInst);
  group.add(stripeInst);

  // Live bowling balls rolling down Lane 5 & Lane 2 (smooth high-subdivision spheres with 3 sculpted grip holes!)
  const ballGeo = new THREE.SphereGeometry(0.109, 22, 16);
  const fingerHoleGeo = new THREE.CylinderGeometry(0.011, 0.0095, 0.005, 10);
  const thumbHoleGeo = new THREE.CylinderGeometry(0.0135, 0.0115, 0.005, 10);
  const liveBall1 = createBowlingBallGroup(ballGeo, mats.ballRedPearl, fingerHoleGeo, thumbHoleGeo, mats.gutterDark);
  liveBall1.position.set(lanes[4].centerX + 0.08, 0.124, -9.2);
  liveBall1.rotation.set(0.45, 0.3, -0.25);
  liveBall1.name = 'Prop_LiveBall_Lane5';
  group.add(liveBall1);

  const liveBall2 = createBowlingBallGroup(ballGeo, mats.ballBlueSwirl, fingerHoleGeo, thumbHoleGeo, mats.gutterDark);
  liveBall2.position.set(lanes[1].centerX - 0.12, 0.124, -3.4);
  liveBall2.rotation.set(-0.35, 0.8, 0.4);
  liveBall2.name = 'Prop_LiveBall_Lane2';
  group.add(liveBall2);

  // 2. Shared Sculpted Geometries for the 6 Ball Returns, Scoring Consoles, Benches, Tables & Monitors
  const ballMats = [
    mats.ballRedPearl,
    mats.ballBlueSwirl,
    mats.ballPurpleGold,
    mats.ballEmerald,
    mats.ballBlackPro,
    mats.ballOrangeNeon,
  ];
  const scoreboardMats = [
    mats.overheadScoreboardMat,
    mats.overheadScoreboardMatB,
    mats.overheadScoreboardMatC,
  ];
  const returnBaseGeo = createBallReturnBaseGeometry();
  const returnHoodGeo = createBallReturnHoodGeometry();
  const returnRibGeo = createBallReturnRibGeometry();
  const blowerGeo = createBlowerNozzleGeometry();
  const rackEndPostGeo = createBallRackEndPostGeometry();
  const rackRailGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.88, 10);
  rackRailGeo.rotateX(Math.PI / 2);

  const consolePedGeo = createTrumpetPedestalGeometry(0.92, 0.185, 0.044, 0.092);
  const consoleHeadGeo = createScoringConsoleHeadGeometry();
  const consoleScreenBezelGeo = createRecessedFrameGeometry(0.57, 0.36, 0.024, 0.018);
  const consoleKeycapGeo = createRoundedRectTopGeometry(0.072, 0.042, 0.015, 0.008);
  const benchShellGeo = createBowlerBenchShellGeometry(1.04);
  const benchArmGeo = createSculptedArmrestGeometry();
  const benchSledGeo = createBenchSledLegGeometry();
  const benchPipingGeo = createWrapPipingGeometry(1.06);
  const channelPleatGeo = createTuftedBolsterGeometry(0.066, 0.43);
  const railFlangeGeo = createTurnedCollarGeometry(0.036, 0.022, 0.026);
  const pizzaLidGeo = createPizzaBoxLidGeometry();
  const turnbuckleGeo = createTurnbuckleGeometry();

  const pitTblTopGeo = createBullnoseTableTopGeometry(0.46, 0.052);
  const pitTblPedGeo = createTrumpetPedestalGeometry(0.70, 0.29, 0.042, 0.125);
  const pintGlassGeo = createPintGlassGeometry();
  const pintLiquidGeo = createPintLiquidGeometry();
  const pintFoamGeo = createPintFoamGeometry();
  const pitcherGeo = createBeerPitcherGeometry();
  const pitcherLiquidGeo = createPitcherLiquidGeometry();
  const pitcherFoamGeo = createPitcherFoamGeometry();
  const pitcherHandleGeo = createPitcherHandleGeometry();

  const overheadShellGeo = createOverheadMonitorShellGeometry();
  const overheadBezelGeo = createRecessedFrameGeometry(2.08, 0.90, 0.048, 0.032);
  const overheadGlowTubeGeo = new THREE.CylinderGeometry(0.018, 0.018, 2.08, 10);
  overheadGlowTubeGeo.rotateZ(Math.PI / 2);
  const monitorCollarGeo = createTurnedCollarGeometry(0.068, 0.024, 0.055);
  const monitorCeilFlangeGeo = createTurnedCollarGeometry(0.095, 0.024, 0.048);

  for (let p = 0; p < BOWLING_DIMS.lanePairCount; p++) {
    const pairScoreMat = scoreboardMats[p % scoreboardMats.length];
    const px = lanes[p * 2].pairCenterX;
    const pairGroup = new THREE.Group();
    pairGroup.name = `LanePair_${p + 1}_ReturnAndSeating`;

    // Sculpted Brunswick/AMF-style Streamlined Teardrop Ball Return Hood seated flush on maple approach deck (Y = +0.015)
    const retY = 0.033;
    const baseMesh = new THREE.Mesh(returnBaseGeo, mats.darkAnodizedMetal);
    baseMesh.position.set(px, retY, 4.42);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    baseMesh.name = `BallReturn_Base_${p}`;
    pairGroup.add(baseMesh);

    const hoodTop = new THREE.Mesh(returnHoodGeo, p % 2 === 0 ? mats.ballReturnTealMat : mats.ballReturnRedMat);
    hoodTop.position.set(px, retY, 4.42);
    hoodTop.castShadow = true;
    hoodTop.receiveShadow = true;
    hoodTop.name = `BallReturn_Hood_${p}`;
    pairGroup.add(hoodTop);

    // Beltline chrome bumper trim + twin contoured curved chrome racing ribs
    const beltTrim = new THREE.Mesh(createRoundedRectTopGeometry(0.57, 0.96, 0.042, 0.08), mats.chromeMetal);
    beltTrim.position.set(px, 0.505 + retY, 4.42);
    pairGroup.add(beltTrim);
    for (const ribX of [-0.145, 0.145]) {
      const rib = new THREE.Mesh(returnRibGeo, mats.chromeMetal);
      rib.position.set(px + ribX, retY, 4.42);
      pairGroup.add(rib);
    }
    // Recessed arched ball-exit throat + subtle cyan blower accent strip
    const throatRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.022, 8, 16, Math.PI), mats.chromeMetal);
    throatRing.position.set(px, 0.525 + retY, 4.885);
    pairGroup.add(throatRing);
    const throatCav = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.08, 14, 1, false, 0, Math.PI), mats.gutterDark);
    throatCav.rotation.z = Math.PI / 2;
    throatCav.rotation.y = Math.PI / 2;
    throatCav.position.set(px, 0.525 + retY, 4.86);
    pairGroup.add(throatCav);
    const blowerLedGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.24, 8);
    blowerLedGeo.rotateZ(Math.PI / 2);
    const blowerLed = new THREE.Mesh(blowerLedGeo, mats.neonCyanTube);
    blowerLed.position.set(px, 0.725 + retY, 4.885);
    blowerLed.name = `BallReturn_BlowerLED_${p}`;
    pairGroup.add(blowerLed);
    // Brushed-brass mid-century Woodward emblem medallion centered above the chrome exit arch
    const hoodBadge = new THREE.Mesh(createTurnedCollarGeometry(0.044, 0.032, 0.014), mats.brassAccent);
    hoodBadge.rotation.x = Math.PI / 2;
    hoodBadge.position.set(px, 0.655 + retY, 4.892);
    pairGroup.add(hoodBadge);

    // Sculpted chrome trumpet hand-dryer blower nozzle atop the teardrop crown
    const blower = new THREE.Mesh(blowerGeo, mats.chromeMetal);
    blower.position.set(px, 0.79 + retY, 4.40);
    pairGroup.add(blower);
    const blowerVent = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 12), mats.gutterDark);
    blowerVent.position.set(px, 0.855 + retY, 4.40);
    pairGroup.add(blowerVent);

    // Double-tier tubular chrome ball return rack extending into bowler pit with turned rail collars & rubber stop pad
    for (const tierY of [0.665, 0.325]) {
      for (const rx of [-0.14, 0.14]) {
        const rail = new THREE.Mesh(rackRailGeo, mats.chromeMetal);
        rail.position.set(px + rx, tierY, 5.78);
        pairGroup.add(rail);
        for (const [rzEnd, rotX] of [[4.86, Math.PI / 2], [6.60, -Math.PI / 2]] as Array<[number, number]>) {
          const rFlange = new THREE.Mesh(railFlangeGeo, mats.chromeMetal);
          rFlange.rotation.x = rotX;
          rFlange.position.set(px + rx, tierY, rzEnd);
          pairGroup.add(rFlange);
        }
      }
    }
    const endPost = new THREE.Mesh(rackEndPostGeo, mats.darkAnodizedMetal);
    endPost.position.set(px, 0.012, 6.68);
    endPost.castShadow = true;
    endPost.name = `BallRack_EndPost_${p}`;
    pairGroup.add(endPost);
    const endCap = new THREE.Mesh(createRoundedRectTopGeometry(0.38, 0.17, 0.032, 0.04), mats.chromeMetal);
    endCap.position.set(px, 0.722, 6.68);
    pairGroup.add(endCap);

    // Populate 8 glossy multicolored 3-hole bowling balls on each pair's rack!
    for (let b = 0; b < 8; b++) {
      const tierY = b < 5 ? 0.785 : 0.445;
      const bz = b < 5 ? 5.05 + b * 0.34 : 5.25 + (b - 5) * 0.38;
      const bMat = ballMats[(p * 3 + b) % ballMats.length];
      const ball = createBowlingBallGroup(ballGeo, bMat, fingerHoleGeo, thumbHoleGeo, mats.gutterDark);
      ball.position.set(px + ((b % 2) * 0.03 - 0.015), tierY, bz);
      ball.rotation.set(0.35 + (b % 3) * 0.28, p * 1.1 + b * 0.65, 0.22);
      pairGroup.add(ball);
    }

    // Sculpted Mid-Century Tulip-Pedestal Scoring Console & Hooded Visor Touchscreen with Recessed Bezel & Tactile Keycaps
    const pedMesh = new THREE.Mesh(consolePedGeo, mats.chromeMetal);
    pedMesh.position.set(px, 0.0, 6.95);
    pedMesh.castShadow = true;
    pairGroup.add(pedMesh);
    // Side-mounted curved chrome bracket + turned brass rosin-powder dish & bowler grip pouch
    const rosinArm = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 8), mats.chromeMetal);
    rosinArm.rotation.z = Math.PI / 2;
    rosinArm.position.set(px + 0.085, 0.72, 6.95);
    pairGroup.add(rosinArm);
    const rosinDish = new THREE.Mesh(createRosinDishGeometry(), mats.brassAccent);
    rosinDish.position.set(px + 0.168, 0.71, 6.95);
    rosinDish.name = `ScoringConsole_RosinCup_${p}`;
    pairGroup.add(rosinDish);
    const rosinPouch = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), mats.porcelainCream);
    rosinPouch.scale.set(1.1, 0.58, 0.95);
    rosinPouch.position.set(px + 0.168, 0.742, 6.95);
    pairGroup.add(rosinPouch);

    const headGroup = new THREE.Group();
    headGroup.position.set(px, 0.955, 6.95);
    headGroup.rotation.x = 0.42;
    const consoleHead = new THREE.Mesh(consoleHeadGeo, mats.darkAnodizedMetal);
    consoleHead.castShadow = true;
    headGroup.add(consoleHead);
    // Brushed chrome sculpted side trim cheeks
    for (const cx of [-0.322, 0.322]) {
      const cheek = new THREE.Mesh(createRoundedRectTopGeometry(0.022, 0.45, 0.115, 0.01), mats.chromeMetal);
      cheek.position.set(cx, 0.005, 0.0);
      headGroup.add(cheek);
    }
    const screenBezel = new THREE.Mesh(consoleScreenBezelGeo, mats.chromeMetal);
    screenBezel.rotation.x = -Math.PI / 2;
    screenBezel.position.set(0, 0.072, 0.005);
    headGroup.add(screenBezel);
    const touchScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.31), pairScoreMat);
    touchScreen.position.set(0, 0.075, 0.005);
    touchScreen.rotation.x = -Math.PI / 2;
    headGroup.add(touchScreen);
    for (let k = -2; k <= 2; k++) {
      const keyCap = new THREE.Mesh(consoleKeycapGeo, mats.neonCyanTube);
      keyCap.position.set(k * 0.088, 0.068, 0.195);
      headGroup.add(keyCap);
    }
    pairGroup.add(headGroup);

    // Sunken Bowler Pit Seating Booth (sculpted ergonomic benches + bent chrome sled tubing + carved walnut arms)
    const seatMat = p % 2 === 0 ? mats.vinylTeal : mats.vinylOrange;
    for (const side of [-1, 1]) {
      const sx = px + side * 1.16;
      const benchShell = new THREE.Mesh(benchShellGeo, seatMat);
      benchShell.position.set(sx, 0.38, 8.21);
      benchShell.castShadow = true;
      benchShell.receiveShadow = true;
      benchShell.name = `BowlerBench_Shell_${p}_${side}`;
      pairGroup.add(benchShell);

      // Curved wrap-around cream piping welt tracing the front bullnose edge & corners
      const pipingTube = new THREE.Mesh(benchPipingGeo, mats.creamPipingMat);
      pipingTube.position.set(sx, 0.512, 7.98);
      pairGroup.add(pipingTube);

      // 4 vertical mid-century channel-tuft bolsters across the contoured backrest
      for (let ch = 0; ch < 4; ch++) {
        const pleat = new THREE.Mesh(channelPleatGeo, seatMat);
        pleat.position.set(sx - 0.375 + ch * 0.25, 0.72, 8.415);
        pleat.rotation.x = -0.11;
        pleat.scale.set(1.75, 1, 0.52);
        pairGroup.add(pleat);
      }

      // Sculpted swept mid-century walnut side armrests
      for (const ax of [-0.545, 0.545]) {
        const arm = new THREE.Mesh(benchArmGeo, mats.cappingWood);
        arm.position.set(sx + ax, 0.44, 8.22);
        arm.castShadow = true;
        pairGroup.add(arm);
      }

      // Open bent tubular chrome cantilever sled frames (zero solid slab legs!)
      for (const lx of [-0.42, 0.42]) {
        const sled = new THREE.Mesh(benchSledGeo, mats.chromeMetal);
        sled.position.set(sx + lx, 0.0, 8.21);
        sled.castShadow = true;
        pairGroup.add(sled);
      }

      // Subtle floor contact AO under each bench
      const benchAo = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.78), mats.aoCircleMat);
      benchAo.rotation.x = -Math.PI / 2;
      benchAo.position.set(sx, 0.012, 8.24);
      pairGroup.add(benchAo);
    }

    // Round Speckled Formica bowler pit table with bullnose top & flared spun-chrome trumpet pedestal!
    const tblTop = new THREE.Mesh(pitTblTopGeo, mats.formicaCounter);
    tblTop.position.set(px, 0.72, 7.82);
    tblTop.castShadow = true;
    tblTop.receiveShadow = true;
    pairGroup.add(tblTop);
    const tblRim = new THREE.Mesh(new THREE.TorusGeometry(0.461, 0.013, 8, 24), mats.chromeMetal);
    tblRim.rotation.x = Math.PI / 2;
    tblRim.position.set(px, 0.72, 7.82);
    pairGroup.add(tblRim);
    const tblPed = new THREE.Mesh(pitTblPedGeo, mats.chromeMetal);
    tblPed.position.set(px, 0.0, 7.82);
    tblPed.castShadow = true;
    pairGroup.add(tblPed);
    const tblAo = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), mats.aoCircleMat);
    tblAo.rotation.x = -Math.PI / 2;
    tblAo.position.set(px, 0.012, 7.82);
    pairGroup.add(tblAo);

    // Sculpted waisted glass beer pitcher on dark walnut serving tray + tulip pint glasses on turned brass coasters
    const pitCoasterGeo = createCoasterGeometry();
    const pitTray = new THREE.Mesh(createRoundedRectTopGeometry(0.28, 0.24, 0.012, 0.035), mats.cappingWood);
    pitTray.position.set(px + 0.16, 0.752, 7.78);
    pitTray.receiveShadow = true;
    pairGroup.add(pitTray);
    const pitchGroup = new THREE.Group();
    pitchGroup.position.set(px + 0.16, 0.758, 7.78);
    const pitchGlass = new THREE.Mesh(pitcherGeo, mats.bottleClear);
    pitchGroup.add(pitchGlass);
    const pitchBeer = new THREE.Mesh(pitcherLiquidGeo, mats.beerLiquidMat);
    pitchGroup.add(pitchBeer);
    const pitchFoam = new THREE.Mesh(pitcherFoamGeo, mats.beerFoamMat);
    pitchGroup.add(pitchFoam);
    const pitchHandle = new THREE.Mesh(pitcherHandleGeo, mats.bottleClear);
    pitchGroup.add(pitchHandle);
    pairGroup.add(pitchGroup);
    for (const gx of [-0.18, -0.05]) {
      const pCoaster = new THREE.Mesh(pitCoasterGeo, mats.brassAccent);
      pCoaster.position.set(px + gx, 0.746, 7.94);
      pairGroup.add(pCoaster);
      pairGroup.add(buildPintGlass(mats, px + gx, 0.751, 7.94, pintGlassGeo, pintLiquidGeo, pintFoamGeo));
    }
    if (p % 2 === 1) {
      const pizzaBase = new THREE.Mesh(createRoundedRectTopGeometry(0.35, 0.35, 0.046, 0.014), mats.pizzaCardboardMat);
      pizzaBase.position.set(px - 0.13, 0.77, 7.66);
      pizzaBase.castShadow = true;
      pairGroup.add(pizzaBase);
      const pizzaLid = new THREE.Mesh(pizzaLidGeo, mats.pizzaCardboardMat);
      pizzaLid.position.set(px - 0.13, 0.797, 7.66);
      pairGroup.add(pizzaLid);
      const pizzaLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), mats.pizzaBoxTopMat);
      pizzaLabel.rotation.x = -Math.PI / 2;
      pizzaLabel.position.set(px - 0.13, 0.811, 7.66);
      pairGroup.add(pizzaLabel);
    }

    // 3. Suspended Overhead Dual-Screen Scoring Monitor (chamfered cabinet + hollow beveled bezels + turnbuckle rods + neon tube)
    const monGroup = new THREE.Group();
    monGroup.position.set(px, 3.55, 2.85);
    for (const rx of [-0.62, 0.62]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.16, 10), mats.darkAnodizedMetal);
      rod.position.set(rx, 1.07, 0);
      monGroup.add(rod);
      const turnbuckle = new THREE.Mesh(turnbuckleGeo, mats.brassAccent);
      turnbuckle.position.set(rx, 1.02, 0);
      monGroup.add(turnbuckle);
      const collar = new THREE.Mesh(monitorCollarGeo, mats.brassAccent);
      collar.position.set(rx, 0.495, 0);
      monGroup.add(collar);
      const ceilFlange = new THREE.Mesh(monitorCeilFlangeGeo, mats.darkAnodizedMetal);
      ceilFlange.rotation.x = Math.PI;
      ceilFlange.position.set(rx, 1.65, 0);
      monGroup.add(ceilFlange);
    }
    const monChassis = new THREE.Mesh(overheadShellGeo, mats.darkAnodizedMetal);
    monChassis.castShadow = true;
    monChassis.name = `OverheadScoreHousing_${p}`;
    monGroup.add(monChassis);
    const monTopTrim = new THREE.Mesh(createRoundedRectTopGeometry(2.18, 0.24, 0.03, 0.04), mats.brassAccent);
    monTopTrim.position.set(0, 0.515, 0);
    monGroup.add(monTopTrim);
    // Sculpted Googie winged brass crown crest centered atop each overhead scoring monitor
    const monCrest = new THREE.Mesh(createMonitorCrownCrestGeometry(), mats.brassAccent);
    monCrest.position.set(0, 0.528, 0);
    monGroup.add(monCrest);
    // Mid-century Googie finned brass cheek brackets flanking each overhead scoring monitor
    const monFinGeo = createGoogieMonitorFinGeometry();
    for (const fSide of [-1, 1]) {
      const fin = new THREE.Mesh(monFinGeo, mats.brassAccent);
      fin.position.set(fSide * 1.11, 0, 0);
      if (fSide < 0) fin.rotation.y = Math.PI;
      monGroup.add(fin);
    }
    const monBotGlow = new THREE.Mesh(overheadGlowTubeGeo, mats.neonCyanTube);
    monBotGlow.position.set(0, -0.522, 0);
    monGroup.add(monBotGlow);
    // Front & rear hollow beveled bezels + crisp glare-free scoreboards (unique league rosters per pair!)
    const bezelFront = new THREE.Mesh(overheadBezelGeo, mats.darkAnodizedMetal);
    bezelFront.position.set(0, 0, 0.174);
    monGroup.add(bezelFront);
    const screenFront = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 0.80), pairScoreMat);
    screenFront.position.set(0, 0, 0.184);
    monGroup.add(screenFront);
    const bezelBack = new THREE.Mesh(overheadBezelGeo, mats.darkAnodizedMetal);
    bezelBack.position.set(0, 0, -0.174);
    bezelBack.rotation.y = Math.PI;
    monGroup.add(bezelBack);
    const screenBack = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 0.80), pairScoreMat);
    screenBack.position.set(0, 0, -0.184);
    screenBack.rotation.y = Math.PI;
    monGroup.add(screenBack);

    pairGroup.add(monGroup);
    group.add(pairGroup);
  }

  return group;
}

/**
 * Builds the classic Detroit Wood-Paneled Bar & Grille ("THE GUTTER BALL LOUNGE")
 * along the West raised platform (x = -20.0 to -14.2, z = -10.0 to +18.2).
 */
export function buildDetroitBarAndLounge(mats: BowlingAlleyMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Props_DetroitBarAndGrilleLounge';
  const y0 = BOWLING_DIMS.concourseY; // 0.36

  // 1. Main Walnut-Paneled L-Shaped Bar Counter with Recessed Millwork Panels, Sculpted Corbel Pilasters, Cove Plinth & Lacquered Top
  addBox(group, 0.72, 1.08, 10.6, -16.6, y0 + 0.54, 10.9, mats.walnutPanel, 'Bar_FrontCounterBody');
  const barToeKick = new THREE.Mesh(createCoveToeKickGeometry(0.76, 0.115, 10.66), mats.darkAnodizedMetal);
  barToeKick.position.set(-16.6, y0 + 0.058, 10.9);
  barToeKick.name = 'Bar_FrontToeKick';
  group.add(barToeKick);
  // Sculpted mahogany corbel pilasters + beveled raised-panel wainscot bays between pilasters!
  const barCorbelGeo = createBarCorbelPilasterGeometry();
  const barBayFrameGeo = createRecessedFrameGeometry(1.12, 0.68, 0.068, 0.036);
  for (let bp = 0; bp < 8; bp++) {
    const bpz = 6.1 + bp * 1.37;
    const pil = new THREE.Mesh(barCorbelGeo, mats.cappingWood);
    pil.position.set(-16.25, y0 + 0.11, bpz);
    pil.castShadow = true;
    pil.name = `Bar_FrontPilaster_${bp}`;
    group.add(pil);
    if (bp < 7) {
      const bayPanel = new THREE.Mesh(barBayFrameGeo, mats.cappingWood);
      bayPanel.rotation.y = Math.PI / 2;
      bayPanel.position.set(-16.235, y0 + 0.53, bpz + 0.685);
      bayPanel.name = `Bar_WainscotBay_${bp}`;
      group.add(bayPanel);
    }
  }
  const barCoveTubeGeo = new THREE.CylinderGeometry(0.014, 0.014, 10.4, 8);
  barCoveTubeGeo.rotateX(Math.PI / 2);
  const barCoveTube = new THREE.Mesh(barCoveTubeGeo, mats.neonAmberTube);
  barCoveTube.position.set(-16.21, y0 + 1.03, 10.9);
  barCoveTube.name = 'Bar_UnderOverhangCove';
  group.add(barCoveTube);
  // Concealed warm tungsten under-bar cove filament & soft additive downward washes illuminating the walnut millwork bays
  const barWarmCoveGeo = new THREE.CylinderGeometry(0.008, 0.008, 10.3, 8);
  barWarmCoveGeo.rotateX(Math.PI / 2);
  const barWarmCove = new THREE.Mesh(barWarmCoveGeo, mats.warmLampEmissive);
  barWarmCove.position.set(-16.19, y0 + 1.046, 10.9);
  group.add(barWarmCove);
  const barBayWashGeo = new THREE.PlaneGeometry(1.18, 0.88);
  for (let wb = 0; wb < 7; wb++) {
    const wbz = 6.785 + wb * 1.37;
    const bayWash = new THREE.Mesh(barBayWashGeo, mats.sconceWashMat);
    bayWash.rotation.y = Math.PI / 2;
    bayWash.position.set(-16.205, y0 + 0.62, wbz);
    group.add(bayWash);
  }
  // Hand-rubbed molded bullnose mahogany bar countertop & single-piece sculpted oxblood leather bolster armrest
  const barTopMesh = new THREE.Mesh(createMoldedCounterTopGeometry(0.96, 0.082, 10.85), mats.barWoodLacquer);
  barTopMesh.position.set(-16.55, y0 + 1.1, 10.9);
  barTopMesh.castShadow = true;
  barTopMesh.receiveShadow = true;
  barTopMesh.name = 'Bar_PolishedTop';
  group.add(barTopMesh);
  const barArmrestMesh = new THREE.Mesh(createPaddedBarArmrestGeometry(10.85), mats.vinylOxblood);
  barArmrestMesh.position.set(-16.05, y0 + 1.105, 10.9);
  barArmrestMesh.castShadow = true;
  barArmrestMesh.name = 'Bar_PaddedArmrest';
  group.add(barArmrestMesh);
  // North bar return cleanly butt-jointed between Backbar_LowerCabinet (-19.225) and Bar_FrontCounterBody (-16.960)
  addBox(group, 2.265, 1.08, 0.72, -18.0925, y0 + 0.54, 5.95, mats.walnutPanel, 'Bar_NorthReturn');
  const northToeKick = new THREE.Mesh(createCoveToeKickGeometry(0.76, 0.115, 2.265), mats.darkAnodizedMetal);
  northToeKick.rotation.y = Math.PI / 2;
  northToeKick.position.set(-18.0925, y0 + 0.058, 5.95);
  group.add(northToeKick);
  const northBayGeo = createRecessedFrameGeometry(0.94, 0.68, 0.065, 0.036);
  for (const nbx of [-18.62, -17.56]) {
    const nBay = new THREE.Mesh(northBayGeo, mats.cappingWood);
    nBay.rotation.y = Math.PI;
    nBay.position.set(nbx, y0 + 0.53, 5.585);
    group.add(nBay);
  }
  const northReturnTop = new THREE.Mesh(createMoldedCounterTopGeometry(0.92, 0.082, 2.12), mats.barWoodLacquer);
  northReturnTop.rotation.y = Math.PI / 2;
  northReturnTop.position.set(-18.118, y0 + 1.1, 5.95);
  northReturnTop.castShadow = true;
  northReturnTop.receiveShadow = true;
  northReturnTop.name = 'Bar_NorthReturnTop';
  group.add(northReturnTop);
  // Classic gleaming brass footrail with domed end-caps + 6 curved S-bend brackets & turned floor posts
  const footRail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 10.5, 14), mats.brassAccent);
  footRail.rotation.x = Math.PI / 2;
  footRail.position.set(-15.95, y0 + 0.2, 10.9);
  group.add(footRail);
  const footEndCapGeo = createTurnedCollarGeometry(0.037, 0.012, 0.038);
  for (const endDir of [-1, 1]) {
    const endCap = new THREE.Mesh(footEndCapGeo, mats.brassAccent);
    endCap.rotation.x = endDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    endCap.position.set(-15.95, y0 + 0.2, 10.9 + endDir * 5.25);
    group.add(endCap);
  }
  const footBracketArmGeo = createFootrailBracketGeometry();
  const footPostGeo = createTurnedCollarGeometry(0.042, 0.02, 0.2);
  for (let br = 0; br < 6; br++) {
    const brz = 6.2 + br * 1.88;
    const arm = new THREE.Mesh(footBracketArmGeo, mats.brassAccent);
    arm.position.set(-15.95, y0 + 0.2, brz);
    group.add(arm);
    const legPost = new THREE.Mesh(footPostGeo, mats.brassAccent);
    legPost.position.set(-15.95, y0, brz);
    group.add(legPost);
  }
  // Vintage brass upholstery tack studs tracing the contoured oxblood armrest outer rim
  const tackGeo = new THREE.SphereGeometry(0.011, 8, 6);
  const tackInst = new THREE.InstancedMesh(tackGeo, mats.brassAccent, 42);
  tackInst.name = 'Instanced_BarArmrestBrassTacks';
  const tDummy = new THREE.Object3D();
  for (let tk = 0; tk < 42; tk++) {
    tDummy.position.set(-15.94, y0 + 1.11, 5.75 + tk * 0.25);
    tDummy.updateMatrix();
    tackInst.setMatrixAt(tk, tDummy.matrix);
  }
  tackInst.computeBoundingSphere();
  group.add(tackInst);

  // Gleaming 6-Tap Polished Chrome T-Bridge Draft Beer Tower (Lathe risers + flanged faucet collars + gooseneck Tube faucets + turned handles!)
  const towerX = -16.65;
  const towerZ = 10.6;
  const draftRiserGeo = createDraftRiserGeometry();
  const beerFaucetGeo = createBeerFaucetGeometry();
  const faucetCollarGeo = createFaucetShankCollarGeometry();
  const tapHandleGeo = createTapHandleGeometry();
  const bridgeCapGeo = createTurnedCollarGeometry(0.062, 0.015, 0.04);
  for (const rz of [-0.26, 0.26]) {
    const riser = new THREE.Mesh(draftRiserGeo, mats.chromeMetal);
    riser.position.set(towerX, y0 + 1.149, towerZ + rz);
    riser.castShadow = true;
    group.add(riser);
  }
  // Horizontal chrome T-bridge manifold + turned brass end-caps
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.74, 16), mats.chromeMetal);
  bridge.rotation.x = Math.PI / 2;
  bridge.position.set(towerX, y0 + 1.509, towerZ);
  group.add(bridge);
  for (const capSide of [-1, 1]) {
    const cap = new THREE.Mesh(bridgeCapGeo, mats.brassAccent);
    cap.rotation.x = capSide > 0 ? Math.PI / 2 : -Math.PI / 2;
    cap.position.set(towerX, y0 + 1.509, towerZ + capSide * 0.37);
    group.add(cap);
  }
  // Beveled stainless drip tray with dark perforated grate seated flush on bar top (y0 + 1.149)
  const dripTray = new THREE.Mesh(createRoundedRectTopGeometry(0.26, 0.84, 0.024, 0.03), mats.chromeMetal);
  dripTray.position.set(towerX - 0.18, y0 + 1.161, towerZ);
  group.add(dripTray);
  const dripGrate = new THREE.Mesh(createRoundedRectTopGeometry(0.21, 0.78, 0.028, 0.02), mats.darkAnodizedMetal);
  dripGrate.position.set(towerX - 0.18, y0 + 1.164, towerZ);
  group.add(dripGrate);
  const tapMedallionGeo = createTapMedallionGeometry();
  for (let t = 0; t < 6; t++) {
    const tz = towerZ - 0.25 + t * 0.1;
    // Flanged chrome shank collar + curved gooseneck beer faucet
    const fCollar = new THREE.Mesh(faucetCollarGeo, mats.chromeMetal);
    fCollar.position.set(towerX - 0.048, y0 + 1.509, tz);
    group.add(fCollar);
    const faucet = new THREE.Mesh(beerFaucetGeo, mats.chromeMetal);
    faucet.position.set(towerX - 0.03, y0 + 1.509, tz);
    group.add(faucet);
    // Turned tavern wood/brass/ceramic tap handle + crowned brass brewery medallion
    const handle = new THREE.Mesh(
      tapHandleGeo,
      t % 3 === 0 ? mats.cappingWood : t % 3 === 1 ? mats.brassAccent : mats.porcelainRed,
    );
    handle.position.set(towerX - 0.095, y0 + 1.524, tz);
    handle.rotation.z = 0.2;
    group.add(handle);
    const tapCrown = new THREE.Mesh(tapMedallionGeo, mats.brassAccent);
    tapCrown.position.set(towerX - 0.138, y0 + 1.734, tz);
    tapCrown.rotation.z = 0.2;
    group.add(tapCrown);
  }

  // 7 Spun-Chrome Trumpet-Pedestal Swivel Barstools with Plush Domed Cushions, Center Tuft Button & Turned Footring Hub
  const stoolSeatGeo = createDomedBarstoolSeatGeometry(0.208);
  const stoolButtonGeo = createUpholsteryButtonGeometry();
  const stoolSwivelCollarGeo = createTurnedCollarGeometry(0.115, 0.038, 0.048);
  const stoolHubGeo = createTurnedCollarGeometry(0.052, 0.035, 0.038);
  const stoolTrimGeo = new THREE.TorusGeometry(0.207, 0.012, 8, 22);
  const stoolPedGeo = createTrumpetPedestalGeometry(0.725, 0.255, 0.034, 0.092);
  const stoolRingGeo = new THREE.TorusGeometry(0.165, 0.013, 8, 22);
  const stoolSpokeXGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 0.315, 8);
  stoolSpokeXGeo.rotateZ(Math.PI / 2);
  const stoolSpokeZGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 0.315, 8);
  stoolSpokeZGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 7; i++) {
    const sz = 6.9 + i * 1.32;
    const sx = -15.42;
    const seat = new THREE.Mesh(stoolSeatGeo, mats.vinylOxblood);
    seat.position.set(sx, y0 + 0.725, sz);
    seat.castShadow = true;
    group.add(seat);
    const tuftBtn = new THREE.Mesh(stoolButtonGeo, mats.brassAccent);
    tuftBtn.position.set(sx, y0 + 0.832, sz);
    group.add(tuftBtn);
    const swivelCollar = new THREE.Mesh(stoolSwivelCollarGeo, mats.darkAnodizedMetal);
    swivelCollar.rotation.x = Math.PI;
    swivelCollar.position.set(sx, y0 + 0.726, sz);
    group.add(swivelCollar);
    const seatPipingTop = new THREE.Mesh(stoolTrimGeo, mats.creamPipingMat);
    seatPipingTop.rotation.x = Math.PI / 2;
    seatPipingTop.position.set(sx, y0 + 0.805, sz);
    group.add(seatPipingTop);
    const seatPipingBot = new THREE.Mesh(stoolTrimGeo, mats.chromeMetal);
    seatPipingBot.rotation.x = Math.PI / 2;
    seatPipingBot.position.set(sx, y0 + 0.73, sz);
    group.add(seatPipingBot);
    const ped = new THREE.Mesh(stoolPedGeo, mats.chromeMetal);
    ped.position.set(sx, y0, sz);
    ped.castShadow = true;
    group.add(ped);
    const ring = new THREE.Mesh(stoolRingGeo, mats.chromeMetal);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(sx, y0 + 0.26, sz);
    group.add(ring);
    const hub = new THREE.Mesh(stoolHubGeo, mats.chromeMetal);
    hub.position.set(sx, y0 + 0.242, sz);
    group.add(hub);
    const spokeX = new THREE.Mesh(stoolSpokeXGeo, mats.chromeMetal);
    spokeX.position.set(sx, y0 + 0.26, sz);
    group.add(spokeX);
    const spokeZ = new THREE.Mesh(stoolSpokeZGeo, mats.chromeMetal);
    spokeZ.position.set(sx, y0 + 0.26, sz);
    group.add(spokeZ);
    const stoolAo = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), mats.aoCircleMat);
    stoolAo.rotation.x = -Math.PI / 2;
    stoolAo.position.set(sx, y0 + 0.012, sz);
    group.add(stoolAo);
  }

  // Bar-top lived-in props: sculpted tulip pint glasses on turned brass coasters, curved napkin dispensers, Cobbler shaker & garnish caddy
  const barPintGeo = createPintGlassGeometry();
  const barPintLiquidGeo = createPintLiquidGeometry();
  const barPintFoamGeo = createPintFoamGeometry();
  const barCoasterGeo = createCoasterGeometry();
  const napkinGeo = createNapkinDispenserGeometry();
  const shakerGeo = createCocktailShakerGeometry();
  for (const bz of [7.9, 9.2, 12.1, 13.7]) {
    const coaster = new THREE.Mesh(barCoasterGeo, mats.brassAccent);
    coaster.position.set(-16.32, y0 + 1.149, bz);
    coaster.name = `Bar_Coaster_${bz}`;
    group.add(coaster);
    group.add(buildPintGlass(mats, -16.32, y0 + 1.154, bz, barPintGeo, barPintLiquidGeo, barPintFoamGeo));
    const caddy = new THREE.Mesh(napkinGeo, mats.chromeMetal);
    caddy.position.set(-16.46, y0 + 1.149, bz + 0.32);
    caddy.castShadow = true;
    caddy.name = `Bar_NapkinCaddy_${bz}`;
    group.add(caddy);
  }
  const shaker = new THREE.Mesh(shakerGeo, mats.chromeMetal);
  shaker.position.set(-16.72, y0 + 1.149, 11.8);
  shaker.castShadow = true;
  shaker.name = 'Bar_CocktailShaker';
  group.add(shaker);
  // Sculpted mid-century chrome cocktail ice bucket & bale handle behind the bar beside the shaker
  const iceBucketGroup = new THREE.Group();
  iceBucketGroup.position.set(-16.74, y0 + 1.149, 12.16);
  iceBucketGroup.name = 'Bar_CocktailIceBucket';
  const iceBucketMesh = new THREE.Mesh(createIceBucketGeometry(), mats.chromeMetal);
  iceBucketMesh.castShadow = true;
  iceBucketGroup.add(iceBucketMesh);
  iceBucketGroup.add(new THREE.Mesh(createIceBucketHandleGeometry(), mats.chromeMetal));
  const iceRim = new THREE.Mesh(new THREE.TorusGeometry(0.097, 0.007, 8, 20), mats.brassAccent);
  iceRim.rotation.x = Math.PI / 2;
  iceRim.position.set(0, 0.184, 0);
  iceBucketGroup.add(iceRim);
  group.add(iceBucketGroup);

  // Sculpted fluted amber-glass tavern votive candle lanterns & warm candlelight pools cleanly above the mahogany bar top (y0 + 1.149)
  const votiveCupGeo = createVotiveLanternGeometry();
  const votiveBaseGeo = createTurnedCollarGeometry(0.038, 0.028, 0.012);
  const votiveFlameGeo = new THREE.SphereGeometry(0.014, 10, 8);
  const votivePoolGeo = new THREE.PlaneGeometry(0.38, 0.38);
  votivePoolGeo.rotateX(-Math.PI / 2);
  for (const vz of [6.9, 10.05, 11.55, 14.65]) {
    const vBase = new THREE.Mesh(votiveBaseGeo, mats.brassAccent);
    vBase.position.set(-16.38, y0 + 1.149, vz);
    group.add(vBase);
    const vCup = new THREE.Mesh(votiveCupGeo, mats.bottleAmber);
    vCup.position.set(-16.38, y0 + 1.153, vz);
    vCup.name = `Bar_VotiveLantern_${vz}`;
    group.add(vCup);
    const vCore = new THREE.Mesh(votiveFlameGeo, mats.warmLampEmissive);
    vCore.scale.set(0.85, 1.35, 0.85);
    vCore.position.set(-16.38, y0 + 1.201, vz);
    group.add(vCore);
    const vPool = new THREE.Mesh(votivePoolGeo, mats.warmPoolGlowMat);
    vPool.position.set(-16.38, y0 + 1.152, vz);
    group.add(vPool);
  }
  const barPoolGeo = new THREE.PlaneGeometry(0.88, 0.88);
  barPoolGeo.rotateX(-Math.PI / 2);
  for (const pz of [8.5, 10.1, 11.7, 13.3]) {
    const bPool = new THREE.Mesh(barPoolGeo, mats.warmPoolGlowMat);
    bPool.position.set(-16.45, y0 + 1.153, pz);
    group.add(bPool);
  }

  // Bartender stainless garnish tray with sculpted lime, orange & maraschino garnish mounds behind the bar
  const garnishCaddy = new THREE.Mesh(createGarnishCaddyGeometry(), mats.chromeMetal);
  garnishCaddy.position.set(-16.76, y0 + 1.149, 11.35);
  garnishCaddy.castShadow = true;
  garnishCaddy.name = 'Bar_GarnishCaddy';
  group.add(garnishCaddy);
  const garnishSphereGeo = new THREE.SphereGeometry(0.022, 10, 8);
  const garnishMats = [mats.bottleGreen, mats.vinylOrange, mats.porcelainRed];
  for (let gIdx = 0; gIdx < 3; gIdx++) {
    const gz = 11.24 + gIdx * 0.11;
    for (const [ox, oz] of [[-0.018, -0.014], [0.018, -0.008], [0.0, 0.018]]) {
      const fruit = new THREE.Mesh(garnishSphereGeo, garnishMats[gIdx]);
      fruit.scale.set(1.0, 0.72, 1.0);
      fruit.position.set(-16.76 + ox, y0 + 1.221, gz + oz);
      group.add(fruit);
    }
  }

  // Open Architectural Brass Hanging Glassware Rack (seamless curved-corner tubular brass loop + stemware rails + 48 hanging stemware glasses!)
  const rackLoopMesh = new THREE.Mesh(createCurvedBarRackLoopGeometry(0.54, 3.64), mats.brassAccent);
  rackLoopMesh.position.set(-16.48, y0 + 3.68, 10.9);
  rackLoopMesh.name = 'Bar_GlasswareRackLoop';
  group.add(rackLoopMesh);
  const rackRailShortGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.52, 10);
  rackRailShortGeo.rotateZ(Math.PI / 2);
  const rackStemRailGeo = new THREE.CylinderGeometry(0.008, 0.008, 3.5, 8);
  rackStemRailGeo.rotateX(Math.PI / 2);
  const rackBellFlangeGeo = createTurnedCollarGeometry(0.055, 0.014, 0.045);
  for (const rzCross of [9.95, 10.9, 11.85]) {
    const cross = new THREE.Mesh(rackRailShortGeo, mats.brassAccent);
    cross.position.set(-16.48, y0 + 3.68, rzCross);
    group.add(cross);
  }
  for (let sr = -2; sr <= 2; sr++) {
    const sRail = new THREE.Mesh(rackStemRailGeo, mats.darkAnodizedMetal);
    sRail.position.set(-16.48 + sr * 0.095, y0 + 3.675, 10.9);
    group.add(sRail);
  }
  // 48 instanced upside-down stemmed wine/cocktail glasses suspended cleanly in the 4 rail slots, clear of crossbars & pendant cords
  const hangingStemGeo = createHangingStemwareGeometry();
  const stemBayZs = [9.38, 9.58, 9.78, 10.30, 10.50, 10.70, 11.10, 11.30, 11.50, 12.06, 12.26, 12.46];
  const stemwareInst = new THREE.InstancedMesh(hangingStemGeo, mats.bottleClear, stemBayZs.length * 4);
  stemwareInst.name = 'Instanced_BarHangingStemware';
  const stemDummy = new THREE.Object3D();
  let stemIdx = 0;
  for (let slot = 0; slot < 4; slot++) {
    const sx = -16.48 + (slot - 1.5) * 0.095;
    for (let zi = 0; zi < stemBayZs.length; zi++) {
      const sz = stemBayZs[zi];
      const scaleH = 0.94 + ((slot + zi) % 2) * 0.10;
      stemDummy.position.set(sx, y0 + 3.678, sz);
      stemDummy.rotation.set(0, ((slot * 17 + zi * 29) % 628) / 100, 0);
      stemDummy.scale.set(1, scaleH, 1);
      stemDummy.updateMatrix();
      stemwareInst.setMatrixAt(stemIdx++, stemDummy.matrix);
    }
  }
  stemwareInst.computeBoundingSphere();
  group.add(stemwareInst);

  const rackTurnbuckleGeo = createTurnbuckleGeometry();
  for (const rz of [9.15, 12.65]) {
    const hangRod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.16, 10), mats.brassAccent);
    hangRod.position.set(-16.48, y0 + 4.26, rz);
    group.add(hangRod);
    const tb = new THREE.Mesh(rackTurnbuckleGeo, mats.brassAccent);
    tb.scale.setScalar(0.72);
    tb.position.set(-16.48, y0 + 4.26, rz);
    group.add(tb);
    const botFlange = new THREE.Mesh(rackBellFlangeGeo, mats.brassAccent);
    botFlange.position.set(-16.48, y0 + 3.685, rz);
    group.add(botFlange);
    const topFlange = new THREE.Mesh(rackBellFlangeGeo, mats.brassAccent);
    topFlange.rotation.x = Math.PI;
    topFlange.position.set(-16.48, y0 + 4.84, rz);
    group.add(topFlange);
  }

  // 2. Tiered Backlit Walnut Liquor Back-Bar with Recessed Lower Cabinet Doors, Brass Knobs, Fluted Pilasters & Ogee Crown (x = -19.55)
  addBox(group, 0.65, 1.0, 9.8, -19.55, y0 + 0.5, 10.9, mats.walnutPanel, 'Backbar_LowerCabinet');
  const backLowerKick = new THREE.Mesh(createCoveToeKickGeometry(0.69, 0.10, 9.84), mats.darkAnodizedMetal);
  backLowerKick.position.set(-19.55, y0 + 0.05, 10.9);
  group.add(backLowerKick);
  const backDoorFrameGeo = createRecessedFrameGeometry(0.96, 0.68, 0.06, 0.032);
  const backKnobGeo = createCabinetKnobGeometry();
  for (let bd = 0; bd < 8; bd++) {
    const bdz = 6.72 + bd * 1.19;
    const bDoor = new THREE.Mesh(backDoorFrameGeo, mats.cappingWood);
    bDoor.rotation.y = Math.PI / 2;
    bDoor.position.set(-19.22, y0 + 0.54, bdz);
    group.add(bDoor);
    const bKnob = new THREE.Mesh(backKnobGeo, mats.brassAccent);
    bKnob.rotation.z = -Math.PI / 2;
    bKnob.position.set(-19.205, y0 + 0.68, bdz + (bd % 2 === 0 ? 0.34 : -0.34));
    group.add(bKnob);
  }
  const backLowerTop = new THREE.Mesh(createMoldedCounterTopGeometry(0.68, 0.056, 9.84), mats.barWoodLacquer);
  backLowerTop.position.set(-19.54, y0 + 1.01, 10.9);
  backLowerTop.receiveShadow = true;
  backLowerTop.name = 'Backbar_LowerTop';
  group.add(backLowerTop);
  // Working backbar counter craft: vintage chrome dual-spindle malt mixer on open south backbar bay (clear of Shelf 0!) & crystal rocks glasses on front lip
  const maltMixer = new THREE.Group();
  maltMixer.position.set(-19.46, y0 + 1.046, 15.56);
  maltMixer.name = 'Backbar_VintageMaltMixer';
  const mixerBody = new THREE.Mesh(createMaltMixerBodyGeometry(), mats.chromeMetal);
  mixerBody.castShadow = true;
  maltMixer.add(mixerBody);
  const maltCupGeo = createMaltCupGeometry();
  for (const mz of [-0.045, 0.045]) {
    const mCup = new THREE.Mesh(maltCupGeo, mats.chromeMetal);
    mCup.position.set(0.075, 0.055, mz);
    maltMixer.add(mCup);
  }
  group.add(maltMixer);

  const rocksGeo = createRocksGlassGeometry();
  const rocksInst = new THREE.InstancedMesh(rocksGeo, mats.bottleClear, 16);
  rocksInst.name = 'Instanced_BackbarRocksTumblers';
  const rDummy = new THREE.Object3D();
  let rIdx = 0;
  for (const clusterZ of [9.65, 12.15]) {
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        rDummy.position.set(-19.35 + row * 0.088, y0 + 1.046, clusterZ + col * 0.095);
        rDummy.rotation.set(0, 0, 0);
        rDummy.scale.set(1, 1, 1);
        rDummy.updateMatrix();
        rocksInst.setMatrixAt(rIdx++, rDummy.matrix);
      }
    }
  }
  rocksInst.computeBoundingSphere();
  group.add(rocksInst);

  addBox(group, 0.12, 2.35, 9.6, -19.84, y0 + 2.15, 10.9, mats.walnutPanel, 'Backbar_UpperPanel');
  // Smoked tavern mirror recessed behind liquor shelves in beveled chamfered glass plate with fluted pilasters & classical ogee crown cornice
  const smokedMirrorMesh = new THREE.Mesh(createRoundedRectTopGeometry(1.56, 8.72, 0.024, 0.015), mats.barMirrorMat);
  smokedMirrorMesh.rotation.z = Math.PI / 2;
  smokedMirrorMesh.position.set(-19.77, y0 + 1.88, 10.9);
  smokedMirrorMesh.name = 'Backbar_SmokedTavernMirror';
  group.add(smokedMirrorMesh);
  const mirrorCrown = new THREE.Mesh(createOgeeCrownMoldingGeometry(0.14, 0.12, 9.05), mats.cappingWood);
  mirrorCrown.position.set(-19.73, y0 + 2.7, 10.9);
  mirrorCrown.name = 'Backbar_MirrorCrown';
  group.add(mirrorCrown);
  const backPilasterGeo = createFlutedPilasterGeometry(0.10, 0.13, 1.70);
  const mirrorGlobeGeo = new THREE.SphereGeometry(0.064, 14, 12);
  const mirrorArmGeo = createTurnedCollarGeometry(0.032, 0.014, 0.09);
  const pilasterCapGeo = createTurnedCollarGeometry(0.052, 0.018, 0.062);
  for (const pz of [6.5, 9.42, 12.38, 15.3]) {
    const bPil = new THREE.Mesh(backPilasterGeo, mats.cappingWood);
    bPil.position.set(-19.75, y0 + 1.86, pz);
    bPil.castShadow = true;
    bPil.name = `Backbar_MirrorPilaster_${pz}`;
    group.add(bPil);
    // Turned brass finial crowning every fluted pilaster & symmetrical Art-Deco milk-glass sconce quartet
    const pCap = new THREE.Mesh(pilasterCapGeo, mats.brassAccent);
    pCap.position.set(-19.73, y0 + 2.74, pz);
    group.add(pCap);
    const mArm = new THREE.Mesh(mirrorArmGeo, mats.brassAccent);
    mArm.rotation.z = -Math.PI / 2;
    mArm.position.set(-19.68, y0 + 2.46, pz);
    group.add(mArm);
    const mGlobe = new THREE.Mesh(mirrorGlobeGeo, mats.warmLampEmissive);
    mGlobe.position.set(-19.58, y0 + 2.52, pz);
    mGlobe.name = `Backbar_MirrorGlobe_${pz}`;
    group.add(mGlobe);
  }
  // 3 Illuminated Bullnose Liquor Shelves with warm cylindrical amber rail, cream cove diffuser & backlit mirror glow wash
  const liquorShelfGeo = createMoldedCounterTopGeometry(0.34, 0.044, 8.8);
  const shelfLedGeo = new THREE.CylinderGeometry(0.012, 0.012, 8.6, 8);
  shelfLedGeo.rotateX(Math.PI / 2);
  const shelfGlowTubeGeo = new THREE.CylinderGeometry(0.007, 0.007, 8.55, 8);
  shelfGlowTubeGeo.rotateX(Math.PI / 2);
  const shelfMirrorWashGeo = new THREE.PlaneGeometry(8.4, 0.38);
  for (let s = 0; s < 3; s++) {
    const sy = y0 + 1.25 + s * 0.44;
    const shelfMesh = new THREE.Mesh(liquorShelfGeo, mats.cappingWood);
    shelfMesh.position.set(-19.58, sy, 10.9);
    shelfMesh.receiveShadow = true;
    shelfMesh.name = `Backbar_Shelf_${s}`;
    group.add(shelfMesh);
    const shelfLed = new THREE.Mesh(shelfLedGeo, mats.neonAmberTube);
    shelfLed.position.set(-19.73, sy + 0.032, 10.9);
    shelfLed.name = `Backbar_ShelfLED_${s}`;
    group.add(shelfLed);
    const shelfGlow = new THREE.Mesh(shelfGlowTubeGeo, mats.warmLampEmissive);
    shelfGlow.position.set(-19.65, sy + 0.026, 10.9);
    shelfGlow.name = `Backbar_ShelfWarmGlow_${s}`;
    group.add(shelfGlow);
    // Warm amber uplight wash kissing the smoked tavern mirror behind each bottle tier so bottles gleam in silhouette
    const mirrorWash = new THREE.Mesh(shelfMirrorWashGeo, mats.warmPoolGlowMat);
    mirrorWash.rotation.y = Math.PI / 2;
    mirrorWash.position.set(-19.752, sy + 0.21, 10.9);
    mirrorWash.name = `Backbar_ShelfMirrorWash_${s}`;
    group.add(mirrorWash);
  }

  // Sculpted Lathed Liquor Bottles — 3 Distinct Silhouettes + Tapered Foil-Neck Capsules!
  const bottleGeos = createLiquorBottleGeometries();
  const labelGeo = new THREE.CylinderGeometry(0.043, 0.043, 0.082, 12, 1, true);
  const capGeo = createBottleCapsuleGeometry();
  const bottleMats = [mats.bottleAmber, mats.bottleGreen, mats.bottleCobalt, mats.bottleClear];
  const labelInst = new THREE.InstancedMesh(labelGeo, mats.bottleLabelMat, 60);
  const capInst = new THREE.InstancedMesh(capGeo, mats.brassAccent, 60);
  labelInst.name = 'Instanced_BackbarBottleLabels';
  capInst.name = 'Instanced_BackbarBottleCaps';
  const dummy = new THREE.Object3D();
  let bIdx = 0;
  for (let shapeIdx = 0; shapeIdx < 3; shapeIdx++) {
    const inst = new THREE.InstancedMesh(bottleGeos[shapeIdx], bottleMats[shapeIdx], 18);
    inst.name = `Instanced_BackbarBottles_S${shapeIdx}`;
    const labelYOff = shapeIdx === 0 ? 0.105 : shapeIdx === 1 ? 0.092 : 0.068;
    const capYOff = shapeIdx === 0 ? 0.302 : shapeIdx === 1 ? 0.264 : 0.228;
    const labelRadScale = shapeIdx === 0 ? 0.85 : shapeIdx === 1 ? 1.04 : 1.1;
    for (let k = 0; k < 18; k++) {
      const shelf = (k + shapeIdx) % 3;
      const col = Math.floor(k / 3);
      const jitterZ = (((k * 13 + shapeIdx * 7) % 11) - 5) * 0.014;
      const jitterX = (((k * 5 + shapeIdx * 3) % 7) - 3) * 0.012;
      const bz = 7.05 + col * 1.28 + shapeIdx * 0.37 + jitterZ;
      const by = y0 + 1.275 + shelf * 0.44;
      const hScale = 0.9 + ((k * 7 + shapeIdx * 3) % 5) * 0.048;
      dummy.position.set(-19.54 + jitterX, by, bz);
      dummy.rotation.set(0, ((k * 37) % 628) / 100, 0);
      dummy.scale.set(1, hScale, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(k, dummy.matrix);

      dummy.position.set(-19.54 + jitterX, by + labelYOff * hScale, bz);
      dummy.scale.set(labelRadScale, hScale * 0.92, labelRadScale);
      dummy.updateMatrix();
      labelInst.setMatrixAt(bIdx, dummy.matrix);

      dummy.position.set(-19.54 + jitterX, by + capYOff * hScale, bz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      capInst.setMatrixAt(bIdx, dummy.matrix);
      bIdx++;
    }
    inst.computeBoundingSphere();
    group.add(inst);
  }
  labelInst.count = bIdx;
  capInst.count = bIdx;
  labelInst.computeBoundingSphere();
  capInst.computeBoundingSphere();
  group.add(labelInst);
  group.add(capInst);

  // Backlit "GUTTER BALL GRILLE & DRAFT BAR" Menu Board + Hollow Beveled Shadow-Box Framed Neon Beer Signs!
  // Elevated cleanly above the hanging brass bar pendants for unobstructed tavern sightlines.
  const menuOuterFrame = new THREE.Mesh(createRecessedFrameGeometry(3.42, 1.54, 0.11, 0.11), mats.brassAccent);
  menuOuterFrame.rotation.y = Math.PI / 2;
  menuOuterFrame.position.set(-19.792, y0 + 3.61, 10.9);
  menuOuterFrame.name = 'Bar_MenuTrim';
  group.add(menuOuterFrame);
  const menuInnerFrame = new THREE.Mesh(createRecessedFrameGeometry(3.32, 1.44, 0.06, 0.13), mats.darkAnodizedMetal);
  menuInnerFrame.rotation.y = Math.PI / 2;
  menuInnerFrame.position.set(-19.782, y0 + 3.61, 10.9);
  menuInnerFrame.name = 'Bar_MenuFrame';
  group.add(menuInnerFrame);
  const menuFace = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.36), mats.barMenuBoardMat);
  menuFace.position.set(-19.792, y0 + 3.61, 10.9);
  menuFace.rotation.y = Math.PI / 2;
  group.add(menuFace);

  const neonShadowBoxGeo = createRecessedFrameGeometry(1.88, 1.0, 0.075, 0.10);
  for (const [nIdx, nz] of [14.55, 7.25].entries()) {
    const sBox = new THREE.Mesh(neonShadowBoxGeo, mats.darkAnodizedMetal);
    sBox.rotation.y = Math.PI / 2;
    sBox.position.set(-19.797, y0 + 3.51, nz);
    sBox.name = `Bar_NeonShadowBox_${nz}`;
    group.add(sBox);
    const neonBeer = new THREE.Mesh(
      new THREE.PlaneGeometry(1.74, 0.86),
      nIdx === 0 ? mats.neonBeerSignMat : mats.neonBeerSignMatB,
    );
    neonBeer.position.set(-19.807, y0 + 3.51, nz);
    neonBeer.rotation.y = Math.PI / 2;
    group.add(neonBeer);
  }

  // Hand-Spun Vintage Brass Bell Bar Pendant Lamps with Curved Inner Reflectors & Pear-Shaped Edison Bulbs!
  const shadeGeo = createBarPendantShadeGeometry();
  const shadeInnerGeo = createBarPendantInnerGeometry();
  const shadeRimGeo = new THREE.TorusGeometry(0.292, 0.011, 8, 22);
  const edisonBulbGeo = createEdisonBulbGeometry(1.0);
  const socketGeo = createTurnedCollarGeometry(0.048, 0.016, 0.08);
  const canopyGeo = createTurnedCollarGeometry(0.085, 0.014, 0.045);
  for (const pz of [8.5, 10.1, 11.7, 13.3]) {
    const canopy = new THREE.Mesh(canopyGeo, mats.darkAnodizedMetal);
    canopy.rotation.x = Math.PI;
    canopy.position.set(-16.5, y0 + 4.84, pz);
    group.add(canopy);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.44, 8), mats.darkAnodizedMetal);
    cord.position.set(-16.5, y0 + 3.61, pz);
    group.add(cord);
    const socket = new THREE.Mesh(socketGeo, mats.brassAccent);
    socket.position.set(-16.5, y0 + 2.38, pz);
    group.add(socket);
    const shade = new THREE.Mesh(shadeGeo, mats.brassAccent);
    shade.position.set(-16.5, y0 + 2.14, pz);
    group.add(shade);
    const shadeInner = new THREE.Mesh(shadeInnerGeo, mats.brassPendantInnerMat);
    shadeInner.position.set(-16.5, y0 + 2.14, pz);
    group.add(shadeInner);
    const rim = new THREE.Mesh(shadeRimGeo, mats.darkAnodizedMetal);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-16.5, y0 + 2.14, pz);
    group.add(rim);
    const bulb = new THREE.Mesh(edisonBulbGeo, mats.warmLampEmissive);
    bulb.position.set(-16.5, y0 + 2.23, pz);
    group.add(bulb);
  }

  // 3. Three Cozy Sculpted Oxblood-Vinyl Detroit Diner Booths along the West Lounge Wall (z = -6.5 to +2.8)
  const boothBenchGeo = createDinerBoothBenchGeometry(1.72);
  const boothEndCapGeo = createDinerBoothEndCapGeometry();
  const boothTableTopGeo = createRoundedRectTopGeometry(1.56, 0.88, 0.056, 0.12);
  const boothTableRimGeo = createRoundedRectTopGeometry(1.59, 0.91, 0.034, 0.13);
  const boothPedGeo = createTrumpetPedestalGeometry(0.715, 0.28, 0.052, 0.145);
  const squeezeBottleGeo = createSqueezeBottleGeometry();
  const boothPleatGeo = createTuftedBolsterGeometry(0.064, 0.56);
  for (let b = 0; b < 3; b++) {
    const bz = -5.4 + b * 3.6;
    for (const dir of [-1, 1]) {
      const bench = new THREE.Mesh(boothBenchGeo, mats.vinylOxblood);
      bench.position.set(-18.75, y0 + 0.014, bz + dir * 0.94);
      if (dir < 0) bench.rotation.y = Math.PI;
      bench.castShadow = true;
      bench.receiveShadow = true;
      bench.name = `LoungeBooth_Bench_${b}_${dir}`;
      group.add(bench);

      // 5 vertical channel-tufted upholstery bolsters across each booth backrest
      for (let ch = 0; ch < 5; ch++) {
        const pleat = new THREE.Mesh(boothPleatGeo, mats.vinylOxblood);
        pleat.position.set(-19.41 + ch * 0.33, y0 + 0.784, bz + dir * 1.09);
        pleat.scale.set(2.15, 1, 0.45);
        group.add(pleat);
      }

      // Sculpted contoured walnut aisle end-cap panel
      const endCap = new THREE.Mesh(boothEndCapGeo, mats.cappingWood);
      endCap.position.set(-17.87, y0 + 0.014, bz + dir * 0.94);
      if (dir < 0) endCap.rotation.y = Math.PI;
      endCap.castShadow = true;
      endCap.name = `LoungeBooth_EndCap_${b}_${dir}`;
      group.add(endCap);
    }
    const dTblTop = new THREE.Mesh(boothTableTopGeo, mats.formicaCounter);
    dTblTop.position.set(-18.75, y0 + 0.74, bz);
    dTblTop.castShadow = true;
    dTblTop.receiveShadow = true;
    group.add(dTblTop);
    const dTblRim = new THREE.Mesh(boothTableRimGeo, mats.chromeMetal);
    dTblRim.position.set(-18.75, y0 + 0.735, bz);
    group.add(dTblRim);
    const dTblPed = new THREE.Mesh(boothPedGeo, mats.darkAnodizedMetal);
    dTblPed.position.set(-18.75, y0, bz);
    dTblPed.castShadow = true;
    group.add(dTblPed);
    // Lathe-turned diner squeeze bottles (ketchup + mustard) + fluted amber votive candle lantern & warm booth wall-washer seated flush on tabletop!
    const ketchup = new THREE.Mesh(squeezeBottleGeo, mats.porcelainRed);
    ketchup.position.set(-19.25, y0 + 0.777, bz - 0.12);
    group.add(ketchup);
    const mustard = new THREE.Mesh(squeezeBottleGeo, mats.parkingStripeYellow);
    mustard.position.set(-19.25, y0 + 0.777, bz + 0.04);
    group.add(mustard);
    const boothVBase = new THREE.Mesh(votiveBaseGeo, mats.brassAccent);
    boothVBase.position.set(-19.22, y0 + 0.777, bz + 0.22);
    group.add(boothVBase);
    const boothVCup = new THREE.Mesh(votiveCupGeo, mats.bottleAmber);
    boothVCup.position.set(-19.22, y0 + 0.781, bz + 0.22);
    group.add(boothVCup);
    const boothVCore = new THREE.Mesh(votiveFlameGeo, mats.warmLampEmissive);
    boothVCore.scale.set(0.85, 1.35, 0.85);
    boothVCore.position.set(-19.22, y0 + 0.827, bz + 0.22);
    group.add(boothVCore);
    const boothTblGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.62), mats.warmPoolGlowMat);
    boothTblGlow.rotation.x = -Math.PI / 2;
    boothTblGlow.position.set(-18.92, y0 + 0.780, bz);
    group.add(boothTblGlow);
    // Petite diner-booth warm wall-washer glow above each Formica table (clear below TVs & posters)
    const boothWallWash = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.05), mats.sconceWashMat);
    boothWallWash.rotation.y = Math.PI / 2;
    boothWallWash.position.set(-19.845, y0 + 1.56, bz);
    group.add(boothWallWash);
  }

  // Live Detroit Sports Flat-Screen TVs flush against West brick wall (-19.86) above the Diner Booths & Bar Corner!
  const tvBezelGeo = createRecessedFrameGeometry(1.84, 1.08, 0.075, 0.085);
  for (const [tvIdx, tvZ] of [-1.8, 3.4].entries()) {
    const tvFrame = new THREE.Mesh(tvBezelGeo, mats.darkAnodizedMetal);
    tvFrame.rotation.y = Math.PI / 2;
    tvFrame.position.set(-19.805, y0 + 2.75, tvZ);
    tvFrame.name = `Bar_SportsTVFrame_${tvZ}`;
    group.add(tvFrame);
    const tvFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 0.96),
      tvIdx === 0 ? mats.sportsTvMat : mats.sportsTvMatB,
    );
    tvFace.position.set(-19.815, y0 + 2.75, tvZ);
    tvFace.rotation.y = Math.PI / 2;
    group.add(tvFace);
  }
  // Framed Vintage Detroit Bowling Posters flush against West dark brick wall (-19.86)
  const posterFrameGeo = createRecessedFrameGeometry(0.88, 1.24, 0.065, 0.055);
  for (const [pIdx, pz] of [-5.4, 0.8].entries()) {
    const pFrame = new THREE.Mesh(posterFrameGeo, mats.cappingWood);
    pFrame.rotation.y = Math.PI / 2;
    pFrame.position.set(-19.819, y0 + 2.55, pz);
    pFrame.name = `WestPoster_Frame_${pz}`;
    group.add(pFrame);
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.12),
      pIdx % 2 === 0 ? mats.vintagePosterMat : mats.vintagePosterMatB,
    );
    poster.position.set(-19.829, y0 + 2.55, pz);
    poster.rotation.y = Math.PI / 2;
    group.add(poster);
  }

  // Sculpted Walnut & Molded Brass-Handrail Safety Balustrade with Recessed Millwork Bays separating West Bar from Lane 1!
  addBox(group, 0.18, 0.88, 22.8, -14.25, y0 + 0.44, -2.2, mats.walnutPanel, 'WestLounge_LaneDividerWall');
  const westRailPlinth = new THREE.Mesh(createCoveToeKickGeometry(0.24, 0.11, 22.86), mats.darkAnodizedMetal);
  westRailPlinth.position.set(-14.25, y0 + 0.055, -2.2);
  group.add(westRailPlinth);
  const westRailCap = new THREE.Mesh(createLaneDividerHandrailGeometry(22.9), mats.brassAccent);
  westRailCap.position.set(-14.25, y0 + 0.91, -2.2);
  westRailCap.castShadow = true;
  westRailCap.name = 'WestLounge_LaneDividerCap';
  group.add(westRailCap);
  const newelCapGeo = createNewelPostCapGeometry();
  const dividerPilGeo = createFlutedPilasterGeometry(0.24, 0.14, 0.86);
  const dividerBayGeo = createRecessedFrameGeometry(5.1, 0.56, 0.068, 0.035);
  const westPostZs = [-13.55, -7.85, -2.2, 3.45, 9.15];
  for (let wi = 0; wi < westPostZs.length; wi++) {
    const nz = westPostZs[wi];
    const dPost = new THREE.Mesh(dividerPilGeo, mats.cappingWood);
    dPost.position.set(-14.25, y0 + 0.43, nz);
    dPost.castShadow = true;
    group.add(dPost);
    if (wi < westPostZs.length - 1) {
      const bayZ = (nz + westPostZs[wi + 1]) * 0.5;
      for (const sideX of [-14.345, -14.155]) {
        const bay = new THREE.Mesh(dividerBayGeo, mats.cappingWood);
        bay.rotation.y = sideX > -14.25 ? Math.PI / 2 : -Math.PI / 2;
        bay.position.set(sideX, y0 + 0.48, bayZ);
        group.add(bay);
      }
    }
    if (nz === 9.15 || nz === -13.55) {
      const finial = new THREE.Mesh(newelCapGeo, mats.brassAccent);
      finial.position.set(-14.25, y0 + 0.95, nz);
      group.add(finial);
    }
  }

  return group;
}

/**
 * Builds the Front Shoe Rental Counter, Pro Shop Display, Floor-to-Ceiling Shoe Cubby Wall,
 * House Ball Racks, Retro Arcade Cabinets, Regulation Pool Table, and Detroit League Trophy Case!
 */
export function buildFrontDeskArcadeAndProShop(mats: BowlingAlleyMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Props_FrontDesk_ShoeWall_Arcade_Pool';
  const y0 = BOWLING_DIMS.concourseY; // 0.36

  // =========================================================================
  // 1. FRONT DESK & LANE CONTROL COUNTER (South-East Concourse x = 4.5 to 14.5, z = 15.6)
  // =========================================================================
  addBox(group, 8.8, 1.06, 0.95, 9.6, y0 + 0.53, 15.6, mats.walnutPanel, 'FrontDesk_MainCounter');
  const deskToeKick = new THREE.Mesh(createCoveToeKickGeometry(1.0, 0.12, 8.86), mats.darkAnodizedMetal);
  deskToeKick.rotation.y = Math.PI / 2;
  deskToeKick.position.set(9.6, y0 + 0.06, 15.6);
  deskToeKick.name = 'FrontDesk_ToeKick';
  group.add(deskToeKick);
  // Sculpted mahogany corbel pilasters + recessed raised-panel millwork bays + warm under-lip LED cove on Front Counter!
  const deskCorbelGeo = createBarCorbelPilasterGeometry();
  const deskBayGeo = createRecessedFrameGeometry(1.08, 0.66, 0.065, 0.036);
  for (let dp = 0; dp < 7; dp++) {
    const dpx = 5.65 + dp * 1.32;
    const pil = new THREE.Mesh(deskCorbelGeo, mats.cappingWood);
    pil.rotation.y = Math.PI / 2;
    pil.position.set(dpx, y0 + 0.11, 15.13);
    pil.castShadow = true;
    pil.name = `FrontDesk_Pilaster_${dp}`;
    group.add(pil);
    if (dp < 6) {
      const dBay = new THREE.Mesh(deskBayGeo, mats.cappingWood);
      dBay.rotation.y = Math.PI;
      dBay.position.set(dpx + 0.66, y0 + 0.52, 15.115);
      dBay.name = `FrontDesk_MillworkBay_${dp}`;
      group.add(dBay);
    }
  }
  const deskCoveGeo = new THREE.CylinderGeometry(0.013, 0.013, 8.65, 8);
  deskCoveGeo.rotateZ(Math.PI / 2);
  const deskCove = new THREE.Mesh(deskCoveGeo, mats.neonAmberTube);
  deskCove.position.set(9.6, y0 + 1.01, 15.11);
  deskCove.name = 'FrontDesk_UnderCove';
  group.add(deskCove);
  const deskTopMesh = new THREE.Mesh(createRoundedRectTopGeometry(9.05, 1.15, 0.075, 0.06), mats.formicaCounter);
  deskTopMesh.position.set(9.6, y0 + 1.08, 15.6);
  deskTopMesh.castShadow = true;
  deskTopMesh.receiveShadow = true;
  deskTopMesh.name = 'FrontDesk_FormicaTop';
  group.add(deskTopMesh);
  const deskChromeEdge = new THREE.Mesh(createRoundedRectTopGeometry(9.09, 1.19, 0.036, 0.065), mats.chromeMetal);
  deskChromeEdge.position.set(9.6, y0 + 1.075, 15.6);
  deskChromeEdge.name = 'FrontDesk_ChromeEdge';
  group.add(deskChromeEdge);
  // Return counter wing cleanly butt-jointed behind FrontDesk_MainCounter (z = 16.075..19.300) with zero coplanar overlap
  addBox(group, 0.95, 1.06, 3.225, 5.675, y0 + 0.53, 17.6875, mats.walnutPanel, 'FrontDesk_WestReturn');
  const westToeKick = new THREE.Mesh(createCoveToeKickGeometry(1.0, 0.12, 3.255), mats.darkAnodizedMetal);
  westToeKick.position.set(5.675, y0 + 0.06, 17.6875);
  westToeKick.name = 'FrontDesk_WestToeKick';
  group.add(westToeKick);
  const westRetBayGeo = createRecessedFrameGeometry(1.22, 0.66, 0.065, 0.036);
  for (const wbz of [16.88, 18.48]) {
    const wBay = new THREE.Mesh(westRetBayGeo, mats.cappingWood);
    wBay.rotation.y = -Math.PI / 2;
    wBay.position.set(5.195, y0 + 0.52, wbz);
    group.add(wBay);
  }
  const westRetTop = new THREE.Mesh(createRoundedRectTopGeometry(1.12, 3.18, 0.075, 0.06), mats.formicaCounter);
  westRetTop.position.set(5.64, y0 + 1.08, 17.785);
  westRetTop.castShadow = true;
  westRetTop.receiveShadow = true;
  westRetTop.name = 'FrontDesk_WestReturnTop';
  group.add(westRetTop);
  const westRetEdge = new THREE.Mesh(createRoundedRectTopGeometry(1.16, 3.16, 0.036, 0.065), mats.chromeMetal);
  westRetEdge.position.set(5.64, y0 + 1.075, 17.795);
  westRetEdge.name = 'FrontDesk_WestChromeEdge';
  group.add(westRetEdge);

  // Foreground right-return check-in vignette seated flush on WestReturnTop (y0 + 1.129)
  const retShoeGeo = createBowlingShoeGeometry();
  const retSoleGeo = createShoeSoleGeometry();
  const retStripeGeo = createShoeVampStripeGeometry();
  for (const [sOffX, sOffZ, sYaw] of [[-0.07, 0.0, 0.42], [0.06, 0.08, 0.25]] as Array<[number, number, number]>) {
    const rShoe = new THREE.Group();
    rShoe.position.set(5.58 + sOffX, y0 + 1.135, 16.58 + sOffZ);
    rShoe.rotation.y = sYaw;
    rShoe.add(new THREE.Mesh(retShoeGeo, mats.shoeRedBlue));
    rShoe.add(new THREE.Mesh(retSoleGeo, mats.beerFoamMat));
    rShoe.add(new THREE.Mesh(retStripeGeo, mats.creamPipingMat));
    group.add(rShoe);
  }
  const sprayCan = new THREE.Mesh(createSprayCanGeometry(), mats.porcelainTeal);
  sprayCan.position.set(5.76, y0 + 1.129, 16.96);
  sprayCan.castShadow = true;
  sprayCan.name = 'FrontDesk_ShoeSanitizerSpray';
  group.add(sprayCan);
  const sprayCap = new THREE.Mesh(createTurnedCollarGeometry(0.022, 0.018, 0.028), mats.chromeMetal);
  sprayCap.position.set(5.76, y0 + 1.342, 16.96);
  group.add(sprayCap);

  const clipboard = new THREE.Group();
  clipboard.position.set(5.56, y0 + 1.146, 17.48);
  clipboard.rotation.y = 0.26;
  clipboard.name = 'FrontDesk_LeagueClipboard';
  clipboard.add(new THREE.Mesh(createRoundedRectTopGeometry(0.24, 0.34, 0.010, 0.012), mats.cappingWood));
  const clipSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.28), mats.rateTentCardMat);
  clipSheet.rotation.x = -Math.PI / 2;
  clipSheet.position.set(0, 0.018, 0.01);
  clipboard.add(clipSheet);
  const clipClamp = new THREE.Mesh(createRoundedRectTopGeometry(0.095, 0.036, 0.016, 0.006), mats.brassAccent);
  clipClamp.position.set(0, 0.022, -0.145);
  clipboard.add(clipClamp);
  group.add(clipboard);

  // Sculpted Mid-Century Googie Chamfered "LANE CONTROL · SHOE RENTAL" Overhead Fascia Soffit + brass framing & turnbuckle rods
  const googieFascia = new THREE.Mesh(createGoogieSignFasciaGeometry(9.12), mats.darkAnodizedMetal);
  googieFascia.position.set(9.6, y0 + 3.45, 15.8);
  googieFascia.castShadow = true;
  googieFascia.name = 'FrontDesk_SignHeaderBox';
  group.add(googieFascia);
  const signTrimGeo = createRoundedRectTopGeometry(9.2, 1.02, 0.038, 0.06);
  const signBotTrim = new THREE.Mesh(signTrimGeo, mats.brassAccent);
  signBotTrim.position.set(9.6, y0 + 2.94, 15.8);
  signBotTrim.name = 'FrontDesk_SignBottomTrim';
  group.add(signBotTrim);
  const signTopTrim = new THREE.Mesh(signTrimGeo, mats.brassAccent);
  signTopTrim.position.set(9.6, y0 + 3.96, 15.8);
  group.add(signTopTrim);
  const deskRodFlangeGeo = createTurnedCollarGeometry(0.068, 0.025, 0.045);
  const deskTurnbuckleGeo = createTurnbuckleGeometry();
  for (const rx of [6.0, 9.6, 13.2]) {
    const sRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 10), mats.darkAnodizedMetal);
    sRod.position.set(rx, y0 + 4.41, 15.8);
    group.add(sRod);
    const sTb = new THREE.Mesh(deskTurnbuckleGeo, mats.brassAccent);
    sTb.position.set(rx, y0 + 4.41, 15.8);
    group.add(sTb);
    const sFlange = new THREE.Mesh(deskRodFlangeGeo, mats.brassAccent);
    sFlange.position.set(rx, y0 + 3.97, 15.8);
    group.add(sFlange);
    const sCeilFlange = new THREE.Mesh(deskRodFlangeGeo, mats.darkAnodizedMetal);
    sCeilFlange.rotation.x = Math.PI;
    sCeilFlange.position.set(rx, y0 + 4.84, 15.8);
    group.add(sCeilFlange);
  }
  const deskSign = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 0.84), mats.shoeDeskSignMat);
  deskSign.position.set(9.6, y0 + 3.45, 15.218);
  deskSign.rotation.y = Math.PI;
  group.add(deskSign);
  const deskSignFront = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 0.84), mats.shoeDeskSignMat);
  deskSignFront.position.set(9.6, y0 + 3.45, 16.382);
  group.add(deskSignFront);

  // 4 Recessed Spun-Brass Under-Fascia Googie Counter Downlight Cans illuminating the Front Desk top
  const deskDownBezelGeo = createDeskDownlightBezelGeometry();
  const deskDownLensGeo = new THREE.CircleGeometry(0.062, 16);
  deskDownLensGeo.rotateX(Math.PI / 2);
  for (const dlx of [6.6, 8.6, 10.6, 12.6]) {
    const dlBezel = new THREE.Mesh(deskDownBezelGeo, mats.brassAccent);
    dlBezel.position.set(dlx, y0 + 2.922, 15.8);
    dlBezel.name = `FrontDesk_DownlightBezel_${dlx}`;
    group.add(dlBezel);
    const dlLens = new THREE.Mesh(deskDownLensGeo, mats.warmLampEmissive);
    dlLens.position.set(dlx, y0 + 2.915, 15.8);
    group.add(dlLens);
  }

  // Dual Sculpted Contoured Lane-Control POS Touchscreen Terminals on Curved C-Arm Stands + Leather Blotters & Rate Tents
  const posBodyGeo = createPosTerminalGeometry();
  const posStandGeo = createPosStandGeometry();
  const posBezelGeo = createRecessedFrameGeometry(0.515, 0.335, 0.022, 0.02);
  const blotterGeo = createRoundedRectTopGeometry(0.56, 0.34, 0.008, 0.024);
  const rateTentGeo = createRateTentGeometry();
  const rateCardGeo = new THREE.PlaneGeometry(0.155, 0.115);
  for (const [tIdx, mx] of [7.8, 11.4].entries()) {
    const stand = new THREE.Mesh(posStandGeo, mats.darkAnodizedMetal);
    stand.position.set(mx, y0 + 1.129, 15.69);
    stand.castShadow = true;
    stand.name = `DeskPOS_Stand_${mx}`;
    group.add(stand);

    const terminal = new THREE.Mesh(posBodyGeo, mats.darkAnodizedMetal);
    terminal.position.set(mx, y0 + 1.407, 15.66);
    terminal.castShadow = true;
    terminal.name = `DeskPOS_Frame_${mx}`;
    group.add(terminal);

    const topTrim = new THREE.Mesh(createRoundedRectTopGeometry(0.55, 0.065, 0.018, 0.012), mats.chromeMetal);
    topTrim.position.set(mx, y0 + 1.612, 15.655);
    group.add(topTrim);

    const posBezel = new THREE.Mesh(posBezelGeo, mats.chromeMetal);
    posBezel.position.set(mx, y0 + 1.407, 15.616);
    posBezel.rotation.y = Math.PI;
    posBezel.rotation.x = 0.04;
    group.add(posBezel);

    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.29), mats.deskPosScreenMat);
    scr.position.set(mx, y0 + 1.407, 15.610);
    scr.rotation.y = Math.PI;
    scr.rotation.x = 0.04;
    group.add(scr);

    // Beveled oxblood leather desk blotter pad resting flush on FrontDesk_FormicaTop (y0 + 1.129)
    const blotter = new THREE.Mesh(blotterGeo, mats.vinylOxblood);
    blotter.position.set(mx, y0 + 1.142, 15.34);
    blotter.receiveShadow = true;
    blotter.name = `FrontDesk_Blotter_${mx}`;
    group.add(blotter);

    // Angled brass tabletop lane-rate tent sign beside each POS terminal
    const tentGroup = new THREE.Group();
    tentGroup.position.set(mx + 0.85, y0 + 1.129, 15.42);
    tentGroup.rotation.y = tIdx === 0 ? -0.22 : 0.22;
    tentGroup.name = `FrontDesk_RateTent_${mx}`;
    const tentFrame = new THREE.Mesh(rateTentGeo, mats.brassAccent);
    tentFrame.castShadow = true;
    tentGroup.add(tentFrame);
    const tentCard = new THREE.Mesh(rateCardGeo, mats.rateTentCardMat);
    tentCard.position.set(0, 0.072, -0.029);
    tentCard.rotation.y = Math.PI;
    tentCard.rotation.x = 0.36;
    tentGroup.add(tentCard);
    group.add(tentGroup);
  }

  // Pair of Sculpted Mid-Century Brass Gooseneck Banker Desk Lamps seated flush at y0 + 1.129 + warm desk pools cleanly above countertop
  const deskLampBaseGeo = createTurnedCollarGeometry(0.088, 0.022, 0.036);
  const deskLampStemGeo = createGooseneckStemGeometry();
  const deskLampShadeGeo = createDeskLampShadeGeometry();
  const deskLampBulbGeo = createEdisonBulbGeometry(0.54);
  const deskLampPoolGeo = new THREE.PlaneGeometry(0.68, 0.68);
  deskLampPoolGeo.rotateX(-Math.PI / 2);
  for (const [lIdx, lx] of [6.25, 12.95].entries()) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, y0 + 1.129, 15.72);
    lamp.rotation.y = lIdx === 0 ? 0.24 : -0.24;
    lamp.name = `FrontDesk_BankerLamp_${lx}`;
    const base = new THREE.Mesh(deskLampBaseGeo, mats.brassAccent);
    base.castShadow = true;
    lamp.add(base);
    const stem = new THREE.Mesh(deskLampStemGeo, mats.brassAccent);
    stem.castShadow = true;
    lamp.add(stem);
    const hood = new THREE.Mesh(deskLampShadeGeo, mats.porcelainTeal);
    hood.position.set(0, 0.315, -0.155);
    hood.rotation.x = 0.38;
    hood.castShadow = true;
    lamp.add(hood);
    const hoodRim = new THREE.Mesh(new THREE.TorusGeometry(0.111, 0.006, 8, 20), mats.brassAccent);
    hoodRim.rotation.x = Math.PI / 2 + 0.38;
    hoodRim.position.set(0, 0.315, -0.155);
    lamp.add(hoodRim);
    const lBulb = new THREE.Mesh(deskLampBulbGeo, mats.warmLampEmissive);
    lBulb.position.set(0, 0.348, -0.145);
    lamp.add(lBulb);
    const lPool = new THREE.Mesh(deskLampPoolGeo, mats.warmPoolGlowMat);
    lPool.position.set(0, 0.005, -0.18);
    lamp.add(lPool);
    group.add(lamp);
  }

  // Sculpted Chrome Brannock Shoe-Sizer, Vintage Brass Service Bell, Fountain Pen Stand & Bowling-Ball Sizing Cradle seated flush at y0 + 1.129
  const brannock = new THREE.Group();
  brannock.position.set(9.55, y0 + 1.129, 15.38);
  brannock.rotation.y = 0.28;
  brannock.name = 'FrontDesk_BrannockShoeSizer';
  const brannockPlate = new THREE.Mesh(createBrannockSizerGeometry(), mats.chromeMetal);
  brannockPlate.castShadow = true;
  brannock.add(brannockPlate);
  const brannockHeelLip = new THREE.Mesh(createTurnedCollarGeometry(0.044, 0.036, 0.022), mats.darkAnodizedMetal);
  brannockHeelLip.position.set(0, 0.012, -0.132);
  brannock.add(brannockHeelLip);
  const brannockSlider = new THREE.Mesh(createRoundedRectTopGeometry(0.055, 0.024, 0.016, 0.006), mats.brassAccent);
  brannockSlider.position.set(0.042, 0.022, 0.025);
  brannock.add(brannockSlider);
  group.add(brannock);

  const serviceBell = new THREE.Group();
  serviceBell.position.set(9.12, y0 + 1.129, 15.36);
  serviceBell.name = 'FrontDesk_ServiceBell';
  serviceBell.add(new THREE.Mesh(createTurnedCollarGeometry(0.058, 0.050, 0.012), mats.darkAnodizedMetal));
  const bellDome = new THREE.Mesh(createServiceBellDomeGeometry(), mats.brassAccent);
  bellDome.castShadow = true;
  serviceBell.add(bellDome);
  group.add(serviceBell);

  const penStand = new THREE.Group();
  penStand.position.set(10.30, y0 + 1.129, 15.46);
  penStand.name = 'FrontDesk_PenStand';
  penStand.add(new THREE.Mesh(createTurnedCollarGeometry(0.044, 0.016, 0.018), mats.cappingWood));
  const penSocket = new THREE.Mesh(createTurnedCollarGeometry(0.012, 0.007, 0.024), mats.brassAccent);
  penSocket.position.set(0, 0.016, 0);
  penStand.add(penSocket);
  const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0035, 0.145, 8), mats.darkAnodizedMetal);
  penBody.position.set(0.024, 0.088, 0.012);
  penBody.rotation.set(0.18, 0, -0.34);
  penStand.add(penBody);
  group.add(penStand);

  const ballSizerCup = new THREE.Mesh(createTurnedCollarGeometry(0.095, 0.068, 0.042), mats.cappingWood);
  ballSizerCup.position.set(9.96, y0 + 1.129, 15.44);
  ballSizerCup.name = 'FrontDesk_BallSizingCradle';
  group.add(ballSizerCup);
  const ballSizerRim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.007, 8, 20), mats.brassAccent);
  ballSizerRim.rotation.x = Math.PI / 2;
  ballSizerRim.position.set(9.96, y0 + 1.171, 15.44);
  group.add(ballSizerRim);

  const deskAo = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.8), mats.aoCircleMat);
  deskAo.rotation.x = -Math.PI / 2;
  deskAo.position.set(9.6, y0 + 0.012, 15.5);
  group.add(deskAo);

  // Grounded Plush Crimson Woven Counter Runner Mat framed in Visible Charcoal Border & Mitered Brushed-Brass Trim flush on y0
  const runnerMatBody = new THREE.Mesh(createRoundedRectTopGeometry(7.55, 1.14, 0.014, 0.04), mats.crimsonVelvetMat);
  runnerMatBody.scale.set(1, 0.35, 1);
  runnerMatBody.position.set(9.75, y0 + 0.007, 14.22);
  runnerMatBody.receiveShadow = true;
  runnerMatBody.name = 'FrontDesk_CounterRunnerMat';
  group.add(runnerMatBody);
  const runnerInnerBorder = new THREE.Mesh(createRecessedFrameGeometry(7.32, 0.92, 0.045, 0.016), mats.tireRubber);
  runnerInnerBorder.rotation.x = -Math.PI / 2;
  runnerInnerBorder.scale.set(1, 1, 0.4);
  runnerInnerBorder.position.set(9.75, y0 + 0.011, 14.22);
  group.add(runnerInnerBorder);
  const runnerBrassFrame = new THREE.Mesh(createRecessedFrameGeometry(7.66, 1.24, 0.055, 0.018), mats.brassAccent);
  runnerBrassFrame.rotation.x = -Math.PI / 2;
  runnerBrassFrame.scale.set(1, 1, 0.45);
  runnerBrassFrame.position.set(9.75, y0 + 0.011, 14.22);
  runnerBrassFrame.name = 'FrontDesk_CounterRunnerBrassTrim';
  group.add(runnerBrassFrame);

  // Pro Shop Sculpted Vitrine Display Counter beside the front desk (x = 16.4, z = 15.6) with cove plinth, recessed walnut bays & beveled glass panes
  const proKick = new THREE.Mesh(createCoveToeKickGeometry(0.92, 0.095, 2.78), mats.darkAnodizedMetal);
  proKick.rotation.y = Math.PI / 2;
  proKick.position.set(16.4, y0 + 0.048, 15.6);
  group.add(proKick);
  const proBase = new THREE.Mesh(createRoundedRectTopGeometry(2.8, 0.92, 0.44, 0.04), mats.walnutPanel);
  proBase.position.set(16.4, y0 + 0.32, 15.6);
  proBase.castShadow = true;
  proBase.receiveShadow = true;
  proBase.name = 'ProShop_CaseBase';
  group.add(proBase);
  const proBayGeo = createRecessedFrameGeometry(0.78, 0.30, 0.042, 0.028);
  for (const pbx of [15.52, 16.4, 17.28]) {
    const pBay = new THREE.Mesh(proBayGeo, mats.cappingWood);
    pBay.rotation.y = Math.PI;
    pBay.position.set(pbx, y0 + 0.32, 15.132);
    group.add(pBay);
  }
  const proAo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.55), mats.aoCircleMat);
  proAo.rotation.x = -Math.PI / 2;
  proAo.position.set(16.4, y0 + 0.012, 15.55);
  group.add(proAo);
  const proVelvet = new THREE.Mesh(createRoundedRectTopGeometry(2.72, 0.84, 0.025, 0.03), mats.crimsonVelvetMat);
  proVelvet.position.set(16.4, y0 + 0.565, 15.6);
  proVelvet.receiveShadow = true;
  proVelvet.name = 'ProShop_VelvetDeck';
  group.add(proVelvet);
  // Warm interior vitrine downlight spotlight cleanly above crimson velvet deck (y0 + 0.589)
  const proVelvetGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.72), mats.warmPoolGlowMat);
  proVelvetGlow.rotation.x = -Math.PI / 2;
  proVelvetGlow.position.set(16.4, y0 + 0.592, 15.6);
  group.add(proVelvetGlow);
  // 4 Separate beveled tempered showcase glass panes (replaces solid BoxGeometry block!)
  const proLongGlassGeo = createRoundedRectTopGeometry(2.76, 0.50, 0.014, 0.01);
  proLongGlassGeo.rotateX(Math.PI / 2);
  for (const gz of [-0.455, 0.455]) {
    const pane = new THREE.Mesh(proLongGlassGeo, mats.glassShowcaseMat);
    pane.position.set(16.4, y0 + 0.82, 15.6 + gz);
    pane.name = gz < 0 ? 'ProShop_GlassVitrine' : 'ProShop_GlassVitrineBack';
    group.add(pane);
  }
  const proShortGlassGeo = createRoundedRectTopGeometry(0.90, 0.50, 0.014, 0.01);
  proShortGlassGeo.rotateX(Math.PI / 2);
  proShortGlassGeo.rotateY(Math.PI / 2);
  for (const gx of [-1.385, 1.385]) {
    const sidePane = new THREE.Mesh(proShortGlassGeo, mats.glassShowcaseMat);
    sidePane.position.set(16.4 + gx, y0 + 0.82, 15.6);
    group.add(sidePane);
  }
  const proTopCap = new THREE.Mesh(createRoundedRectTopGeometry(2.86, 0.96, 0.038, 0.045), mats.chromeMetal);
  proTopCap.position.set(16.4, y0 + 1.09, 15.6);
  proTopCap.name = 'ProShop_TopFrame';
  group.add(proTopCap);
  const proLedTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.66, 8), mats.warmLampEmissive);
  proLedTube.rotation.z = Math.PI / 2;
  proLedTube.position.set(16.4, y0 + 1.05, 15.16);
  proLedTube.name = 'ProShop_VitrineLED';
  group.add(proLedTube);
  const proMullionGeo = createVitrineMullionGeometry(0.54);
  for (const [cx, cz] of [[-1.39, -0.45], [1.39, -0.45], [-1.39, 0.45], [1.39, 0.45]]) {
    const mullion = new THREE.Mesh(proMullionGeo, mats.chromeMetal);
    mullion.position.set(16.4 + cx, y0 + 0.82, 15.6 + cz);
    mullion.name = `ProShop_Corner_${cx}_${cz}`;
    group.add(mullion);
  }
  // 4 Pro-Grade Showcase 3-Hole Bowling Balls on Sculpted Turned Chrome Cupped Pedestals + Brushed-Brass Weight Spec Easels flush at y0 + 0.589
  const proBallGeo = new THREE.SphereGeometry(0.109, 22, 16);
  const rackFingerGeo = new THREE.CylinderGeometry(0.011, 0.0095, 0.005, 10);
  const rackThumbGeo = new THREE.CylinderGeometry(0.0135, 0.0115, 0.005, 10);
  const proMats = [mats.ballRedPearl, mats.ballPurpleGold, mats.ballEmerald, mats.ballOrangeNeon];
  const proPedGeo = createBallDisplayPedestalGeometry();
  const cradleRingGeo = new THREE.TorusGeometry(0.068, 0.01, 8, 18);
  const proEaselGeo = createMiniEaselGeometry();
  for (let pb = 0; pb < 4; pb++) {
    const pbx = 15.45 + pb * 0.62;
    const ped = new THREE.Mesh(proPedGeo, mats.chromeMetal);
    ped.position.set(pbx, y0 + 0.589, 15.6);
    group.add(ped);
    const cradle = new THREE.Mesh(cradleRingGeo, mats.brassAccent);
    cradle.rotation.x = Math.PI / 2;
    cradle.position.set(pbx, y0 + 0.733, 15.6);
    group.add(cradle);
    const ball = createBowlingBallGroup(proBallGeo, proMats[pb], rackFingerGeo, rackThumbGeo, mats.gutterDark);
    ball.position.set(pbx, y0 + 0.821, 15.6);
    ball.rotation.set(0.32, pb * 1.1, 0.18);
    group.add(ball);
    const easel = new THREE.Mesh(proEaselGeo, mats.brassAccent);
    easel.position.set(pbx, y0 + 0.589, 15.32);
    easel.name = `ProShop_BallEasel_${pb}`;
    group.add(easel);
  }
  // Glowing Red EXIT Sign in Beveled Die-Cast Recessed Frame above the East Lobby corridor
  const exitFrame = new THREE.Mesh(createRecessedFrameGeometry(0.54, 0.28, 0.04, 0.075), mats.darkAnodizedMetal);
  exitFrame.position.set(16.4, y0 + 3.9, 19.64);
  exitFrame.name = 'Lobby_ExitBox';
  group.add(exitFrame);
  const exitFace = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.21), mats.exitSignMat);
  exitFace.position.set(16.4, y0 + 3.9, 19.63);
  exitFace.rotation.y = Math.PI;
  group.add(exitFace);

  // Backlit Brass-and-Walnut "PRO SHOP · CUSTOM BALL DRILLING" Wall Sign & 3-Ball Display Shelf flush against East Brick Pier (X = +19.86)
  const proSignOuter = new THREE.Mesh(createRecessedFrameGeometry(2.38, 0.92, 0.085, 0.085), mats.brassAccent);
  proSignOuter.rotation.y = -Math.PI / 2;
  proSignOuter.position.set(19.805, y0 + 2.58, 17.85);
  proSignOuter.name = 'ProShop_WallSignFrame';
  group.add(proSignOuter);
  const proSignFace = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 0.78), mats.proShopSignMat);
  proSignFace.rotation.y = -Math.PI / 2;
  proSignFace.position.set(19.795, y0 + 2.58, 17.85);
  group.add(proSignFace);
  const proWallShelf = new THREE.Mesh(createMoldedCounterTopGeometry(0.32, 0.044, 1.92), mats.cappingWood);
  proWallShelf.position.set(19.692, y0 + 1.66, 17.85);
  proWallShelf.castShadow = true;
  proWallShelf.name = 'ProShop_WallBallShelf';
  group.add(proWallShelf);
  // Sculpted S-scroll walnut shelf corbel brackets anchoring the 3-ball shelf flush into the East brick pier
  const proCorbelGeo = createShelfCorbelGeometry();
  for (const cbz of [17.12, 17.85, 18.58]) {
    const corbel = new THREE.Mesh(proCorbelGeo, mats.cappingWood);
    corbel.position.set(19.852, y0 + 1.64, cbz);
    corbel.castShadow = true;
    group.add(corbel);
  }
  const proShelfMats = [mats.ballBlueSwirl, mats.ballOrangeNeon, mats.ballRedPearl];
  for (let sb = 0; sb < 3; sb++) {
    const sbz = 17.25 + sb * 0.60;
    const sCradle = new THREE.Mesh(cradleRingGeo, mats.brassAccent);
    sCradle.rotation.x = Math.PI / 2;
    sCradle.position.set(19.672, y0 + 1.69, sbz);
    group.add(sCradle);
    const sBall = createBowlingBallGroup(proBallGeo, proShelfMats[sb], rackFingerGeo, rackThumbGeo, mats.gutterDark);
    sBall.position.set(19.672, y0 + 1.792, sbz);
    sBall.rotation.set(0.28, -Math.PI / 2 + sb * 0.45, 0.14);
    group.add(sBall);
  }

  // Iconic Floor-to-Ceiling Wooden Rental Shoe Cubby Wall with Bullnose Hardwood Shelves, Beveled Stiles, Ogee Crown & Brass Gallery Lights!
  addBox(group, 8.4, 2.75, 0.45, 11.0, y0 + 1.375, 18.95, mats.walnutPanel, 'RentalShoeWall_Backing');
  const shoeWallCrown = new THREE.Mesh(createOgeeCrownMoldingGeometry(0.58, 0.14, 8.62), mats.cappingWood);
  shoeWallCrown.rotation.y = -Math.PI / 2;
  shoeWallCrown.position.set(11.0, y0 + 2.78, 18.85);
  shoeWallCrown.name = 'RentalShoeWall_CrownCornice';
  group.add(shoeWallCrown);
  // 4 Sculpted Curved Brass Swan-Neck Museum Gallery Picture Lights illuminating the Rental Shoe Cubbies
  const galleryArmGeo = createGalleryLightArmGeometry();
  const galleryHoodGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.44, 12, 1, false, 0, Math.PI * 1.25);
  galleryHoodGeo.rotateZ(Math.PI / 2);
  const galleryBulbGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.38, 8);
  galleryBulbGeo.rotateZ(Math.PI / 2);
  const galleryFlangeGeo = createTurnedCollarGeometry(0.036, 0.012, 0.025);
  const galleryWashGeo = new THREE.PlaneGeometry(1.95, 1.05);
  for (const glx of [7.6, 9.85, 12.15, 14.4]) {
    const gLight = new THREE.Group();
    gLight.position.set(glx, y0 + 2.79, 18.58);
    gLight.name = `ShoeWall_GalleryLight_${glx}`;
    const gFlange = new THREE.Mesh(galleryFlangeGeo, mats.brassAccent);
    gFlange.rotation.x = -Math.PI / 2;
    gLight.add(gFlange);
    gLight.add(new THREE.Mesh(galleryArmGeo, mats.brassAccent));
    const gHood = new THREE.Mesh(galleryHoodGeo, mats.brassAccent);
    gHood.position.set(0, -0.025, -0.31);
    gHood.rotation.x = -0.55;
    gLight.add(gHood);
    const gBulb = new THREE.Mesh(galleryBulbGeo, mats.warmLampEmissive);
    gBulb.position.set(0, -0.035, -0.30);
    gLight.add(gBulb);
    group.add(gLight);
    // Warm golden gallery-lamp down-wash softly bathing the upper rental shoe cubbies
    const gWash = new THREE.Mesh(galleryWashGeo, mats.warmPoolGlowMat);
    gWash.rotation.y = Math.PI;
    gWash.position.set(glx, y0 + 2.25, 18.615);
    group.add(gWash);
  }
  const shoeWashTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 8.2, 8), mats.warmLampEmissive);
  shoeWashTube.rotation.z = Math.PI / 2;
  shoeWashTube.position.set(11.0, y0 + 2.66, 18.62);
  shoeWashTube.name = 'RentalShoeWall_WashLED';
  group.add(shoeWashTube);
  const shoeShelfHGeo = createBullnoseShelfGeometry(8.4, 0.048, 0.48);
  for (let row = 0; row <= 6; row++) {
    const sh = new THREE.Mesh(shoeShelfHGeo, mats.cappingWood);
    sh.position.set(11.0, y0 + 0.18 + row * 0.4, 18.88);
    sh.receiveShadow = true;
    sh.name = `ShoeShelf_H_${row}`;
    group.add(sh);
  }
  const shoeShelfVGeo = createBullnoseShelfGeometry(2.45, 0.04, 0.46);
  shoeShelfVGeo.rotateZ(Math.PI / 2);
  for (let col = 0; col <= 12; col++) {
    const sv = new THREE.Mesh(shoeShelfVGeo, mats.cappingWood);
    sv.position.set(6.82 + col * 0.695, y0 + 1.38, 18.88);
    sv.name = `ShoeShelf_V_${col}`;
    group.add(sv);
  }
  // Brass cubby size index plates along shelves + Sculpted Two-Tone Vintage Bowling Shoes with contoured soles & vamp stripes!
  const plateGeo = createRoundedRectTopGeometry(0.085, 0.012, 0.026, 0.004);
  plateGeo.rotateX(Math.PI / 2);
  const plateInst = new THREE.InstancedMesh(plateGeo, mats.brassAccent, 72);
  plateInst.name = 'Instanced_ShoeCubbySizePlates';
  const shoeGeo = createBowlingShoeGeometry();
  const soleGeo = createShoeSoleGeometry();
  const stripeGeo = createShoeVampStripeGeometry();
  const shoeInstA = new THREE.InstancedMesh(shoeGeo, mats.shoeRedBlue, 72);
  const shoeInstB = new THREE.InstancedMesh(shoeGeo, mats.shoeTanClassic, 72);
  const soleInst = new THREE.InstancedMesh(soleGeo, mats.beerFoamMat, 144);
  const stripeInst = new THREE.InstancedMesh(stripeGeo, mats.creamPipingMat, 144);
  shoeInstA.name = 'Instanced_RentalShoesRed';
  shoeInstB.name = 'Instanced_RentalShoesBlue';
  soleInst.name = 'Instanced_RentalShoeSoles';
  stripeInst.name = 'Instanced_RentalShoeStripes';
  const dummy = new THREE.Object3D();
  let idxA = 0;
  let idxB = 0;
  let idxS = 0;
  let idxP = 0;
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 12; col++) {
      const cx = 7.16 + col * 0.695;
      const cy = y0 + 0.215 + row * 0.4;
      // Brass size plate centered on cubby front lip
      dummy.position.set(cx, y0 + 0.18 + row * 0.4, 18.635);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      if (idxP < 72) plateInst.setMatrixAt(idxP++, dummy.matrix);

      // Leave 7 realistic rented-out empty cubbies where bowlers are currently playing!
      const isRentedOut = (row * 13 + col * 7) % 11 === 0;
      if (isRentedOut) continue;

      for (const pairOff of [-0.1, 0.1]) {
        const yawJitter = (((row * 7 + col * 11 + (pairOff > 0 ? 3 : 0)) % 9) - 4) * 0.028;
        const zJitter = (((row * 5 + col * 3) % 5) - 2) * 0.012;
        dummy.position.set(cx + pairOff, cy + 0.014, 18.78 + zJitter);
        dummy.rotation.set(0, yawJitter, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        if ((row + col) % 2 === 0 && idxA < 72) {
          shoeInstA.setMatrixAt(idxA++, dummy.matrix);
        } else if (idxB < 72) {
          shoeInstB.setMatrixAt(idxB++, dummy.matrix);
        }
        dummy.position.set(cx + pairOff, cy + 0.008, 18.78 + zJitter);
        dummy.updateMatrix();
        if (idxS < 144) soleInst.setMatrixAt(idxS, dummy.matrix);
        dummy.position.set(cx + pairOff, cy + 0.016, 18.79 + zJitter);
        dummy.updateMatrix();
        if (idxS < 144) stripeInst.setMatrixAt(idxS, dummy.matrix);
        idxS++;
      }
    }
  }
  plateInst.count = idxP;
  shoeInstA.count = idxA;
  shoeInstB.count = idxB;
  soleInst.count = idxS;
  stripeInst.count = idxS;
  plateInst.computeBoundingSphere();
  shoeInstA.computeBoundingSphere();
  shoeInstB.computeBoundingSphere();
  soleInst.computeBoundingSphere();
  stripeInst.computeBoundingSphere();
  group.add(plateInst);
  group.add(shoeInstA);
  group.add(shoeInstB);
  group.add(soleInst);
  group.add(stripeInst);

  // =========================================================================
  // 2. THREE SCULPTED OPEN-RAIL HOUSE BALL RACKS ALONG THE CONCOURSE RAIL (z = 9.9)
  // =========================================================================
  const ballGeo = new THREE.SphereGeometry(0.109, 20, 14);
  const ballMats = [
    mats.ballRedPearl,
    mats.ballBlueSwirl,
    mats.ballPurpleGold,
    mats.ballEmerald,
    mats.ballOrangeNeon,
    mats.ballBlackPro,
  ];
  const houseRackEndGeo = createHouseBallRackEndFrameGeometry();
  const houseRackRailGeo = new THREE.CylinderGeometry(0.018, 0.018, 2.24, 10);
  houseRackRailGeo.rotateZ(Math.PI / 2);
  for (const rx of [-9.5, -1.6, 6.2]) {
    const rack = new THREE.Group();
    rack.position.set(rx, y0, 10.05);
    // Open arched A-frame chrome side standards
    for (const ex of [-1.12, 1.12]) {
      const endFrame = new THREE.Mesh(houseRackEndGeo, mats.chromeMetal);
      endFrame.position.set(ex, 0.0, 0);
      endFrame.castShadow = true;
      endFrame.name = `HouseRack_EndFrame_${rx}_${ex}`;
      rack.add(endFrame);
    }
    // 3 Tiers of twin tubular steel/chrome cradle rails (light passes through; 3-hole balls cradle authentically!)
    const tierYs = [0.19, 0.55, 0.91];
    for (let tier = 0; tier < 3; tier++) {
      const ty = tierYs[tier];
      for (const rz of [-0.088, 0.088]) {
        const rail = new THREE.Mesh(houseRackRailGeo, mats.darkAnodizedMetal);
        rail.position.set(0, ty, rz);
        rail.castShadow = true;
        rack.add(rail);
      }
      for (let b = 0; b < 7; b++) {
        const ball = createBowlingBallGroup(
          ballGeo,
          ballMats[(tier * 2 + b) % ballMats.length],
          rackFingerGeo,
          rackThumbGeo,
          mats.gutterDark,
        );
        ball.position.set(-0.9 + b * 0.3, ty + 0.091, 0);
        ball.rotation.set(0.4 + tier * 0.25, b * 0.85, 0.2);
        rack.add(ball);
      }
    }
    group.add(rack);
  }

  // =========================================================================
  // 3. CLASSIC SCULPTED 1980s CURVED-PROFILE ARCADE CABINETS (East Wall x = 19.1, z = -4.5 to +6.5)
  // =========================================================================
  const cabGeo = createCurvedArcadeCabinetGeometry();
  const arcadeTMoldGeo = createArcadeTMoldingGeometry();
  const cabColors = [mats.arcadeCabinetRedMat, mats.arcadeCabinetTealMat, mats.vinylOrange, mats.darkAnodizedMetal, mats.arcadeCabinetRedMat];
  const arcadeScreens = [mats.arcadeScreenMatA, mats.arcadeScreenMatB, mats.arcadeScreenMatC];
  const arcadeMarquees = [mats.arcadeMarqueeMatA, mats.arcadeMarqueeMatB, mats.arcadeMarqueeMatC];
  const arcadeCoinDoorGeo = createRoundedRectTopGeometry(0.34, 0.38, 0.036, 0.02);
  arcadeCoinDoorGeo.rotateX(Math.PI / 2);
  const arcadeCoinBtnGeo = createRoundedRectTopGeometry(0.044, 0.052, 0.018, 0.008);
  arcadeCoinBtnGeo.rotateX(Math.PI / 2);
  const arcadeReturnPocketGeo = createRecessedFrameGeometry(0.095, 0.068, 0.015, 0.022);
  const arcadeSpeakerGrilleGeo = createRoundedRectTopGeometry(0.54, 0.042, 0.016, 0.01);
  arcadeSpeakerGrilleGeo.rotateX(Math.PI / 2);
  const arcadeCtrlDeckGeo = createRoundedRectTopGeometry(0.66, 0.24, 0.026, 0.02);
  const arcadeStickWasherGeo = createTurnedCollarGeometry(0.034, 0.012, 0.012);
  const arcadeStickShaftGeo = createJoystickShaftGeometry();
  const arcadeButtonGeo = createArcadeButtonGeometry();
  const arcadeCrtBezelGeo = createRecessedFrameGeometry(0.62, 0.52, 0.055, 0.045);
  const arcadeMarqBezelGeo = createRecessedFrameGeometry(0.68, 0.21, 0.032, 0.04);
  for (let a = 0; a < 5; a++) {
    const az = -3.6 + a * 1.45;
    const cab = new THREE.Group();
    cab.position.set(19.15, y0 + 0.01, az);
    cab.rotation.y = -Math.PI / 2;
    cab.name = `ArcadeCabinet_${a + 1}`;
    const bodyMat = cabColors[a % cabColors.length];
    // Sculpted 1980s curved arcade cabinet chassis + continuous curved T-molding trim along both cheeks!
    const hull = new THREE.Mesh(cabGeo, bodyMat);
    hull.castShadow = true;
    hull.receiveShadow = true;
    cab.add(hull);
    const tMoldMat = a % 2 === 0 ? mats.chromeMetal : mats.brassAccent;
    for (const tx of [-0.354, 0.354]) {
      const tMold = new THREE.Mesh(arcadeTMoldGeo, tMoldMat);
      tMold.position.set(tx, 0, 0);
      cab.add(tMold);
    }
    // Beveled front coin door + beveled glowing amber quarter-reject buttons + recessed coin-return cup
    const coinDoor = new THREE.Mesh(arcadeCoinDoorGeo, mats.darkAnodizedMetal);
    coinDoor.position.set(0, 0.42, 0.365);
    coinDoor.name = `Arcade_CoinDoor_${a}`;
    cab.add(coinDoor);
    for (const qx of [-0.06, 0.06]) {
      const cBtn = new THREE.Mesh(arcadeCoinBtnGeo, mats.neonAmberTube);
      cBtn.position.set(qx, 0.47, 0.39);
      cBtn.name = `Arcade_CoinSlot_${a}_${qx}`;
      cab.add(cBtn);
    }
    const returnPocket = new THREE.Mesh(arcadeReturnPocketGeo, mats.chromeMetal);
    returnPocket.position.set(0, 0.31, 0.386);
    cab.add(returnPocket);
    // Beveled control deck overlay + dust-washer + tapered lathe joystick + 3 concave arcade action pushbuttons
    const ctrlDeck = new THREE.Mesh(arcadeCtrlDeckGeo, mats.darkAnodizedMetal);
    ctrlDeck.position.set(0, 0.96, 0.34);
    ctrlDeck.name = `Arcade_ControlOverlay_${a}`;
    cab.add(ctrlDeck);
    const washer = new THREE.Mesh(arcadeStickWasherGeo, mats.darkAnodizedMetal);
    washer.position.set(-0.16, 0.974, 0.36);
    cab.add(washer);
    const stick = new THREE.Mesh(arcadeStickShaftGeo, mats.chromeMetal);
    stick.position.set(-0.16, 0.974, 0.36);
    cab.add(stick);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), mats.neonRedTube);
    knob.position.set(-0.16, 1.068, 0.36);
    cab.add(knob);
    for (let btn = 0; btn < 3; btn++) {
      const bMesh = new THREE.Mesh(
        arcadeButtonGeo,
        btn === 0 ? mats.neonCyanTube : btn === 1 ? mats.neonAmberTube : mats.neonRedTube,
      );
      bMesh.position.set(0.04 + btn * 0.07, 0.975, 0.36 + (btn === 1 ? -0.025 : 0.01));
      cab.add(bMesh);
    }
    // Hollow recessed beveled sloped CRT bezel + glowing varied retro game screen + upper speaker grille bar
    const crtBezel = new THREE.Mesh(arcadeCrtBezelGeo, mats.darkAnodizedMetal);
    crtBezel.position.set(0, 1.29, 0.235);
    crtBezel.rotation.x = -0.16;
    cab.add(crtBezel);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.43), arcadeScreens[a % arcadeScreens.length]);
    scr.position.set(0, 1.29, 0.232);
    scr.rotation.x = -0.16;
    cab.add(scr);
    const spkGrille = new THREE.Mesh(arcadeSpeakerGrilleGeo, mats.chromeMetal);
    spkGrille.position.set(0, 1.585, 0.285);
    spkGrille.rotation.x = 0.55;
    cab.add(spkGrille);
    // Hollow beveled overhanging illuminated retro arcade marquee bezel + art
    const marqBezel = new THREE.Mesh(arcadeMarqBezelGeo, mats.darkAnodizedMetal);
    marqBezel.position.set(0, 1.73, 0.368);
    marqBezel.rotation.x = -0.14;
    cab.add(marqBezel);
    const marqArt = new THREE.Mesh(new THREE.PlaneGeometry(0.63, 0.175), arcadeMarquees[a % arcadeMarquees.length]);
    marqArt.position.set(0, 1.73, 0.365);
    marqArt.rotation.x = -0.14;
    cab.add(marqArt);
    // Soft CRT floor glow spill bouncing onto the dark carpet in front of each arcade cabinet
    const floorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.05),
      a % 2 === 0 ? mats.arcadeGlowCyanMat : mats.arcadeGlowAmberMat,
    );
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.set(0, 0.005, 0.85);
    cab.add(floorGlow);
    group.add(cab);
  }

  // 2 Classic Retro Pinball Machines flanking the upright arcade row (Stamped V-Channel Legs + Angled Headboxes + Real 3D Playfield!)
  const pinLegGeo = createStampedPinballLegGeometry();
  const pinFootGeo = createPinballLevelerFootGeometry();
  const pinCabGeo = createRoundedRectTopGeometry(0.68, 1.32, 0.22, 0.025);
  const pinLockdownGeo = createRoundedRectTopGeometry(0.71, 0.085, 0.036, 0.018);
  const pinCoinDoorGeo = createRoundedRectTopGeometry(0.28, 0.2, 0.03, 0.016);
  pinCoinDoorGeo.rotateX(Math.PI / 2);
  const pinBackboxGeo = createPinballBackboxGeometry();
  const pinBackBezelGeo = createRecessedFrameGeometry(0.68, 0.70, 0.042, 0.036);
  const pinBumperGeo = createPinballBumperGeometry();
  const pinFlipperGeo = createPinballFlipperGeometry();
  const slingShape = new THREE.Shape();
  slingShape.moveTo(-0.026, -0.08);
  slingShape.lineTo(0.034, 0.075);
  slingShape.lineTo(-0.026, 0.075);
  slingShape.closePath();
  const pinSlingGeo = new THREE.ExtrudeGeometry(slingShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  pinSlingGeo.rotateX(Math.PI / 2);

  const pinSideRailGeo = createRoundedRectTopGeometry(0.032, 1.32, 0.028, 0.008);
  const pinPlungerGeo = createPinballPlungerGeometry();
  for (let pm = 0; pm < 2; pm++) {
    const pz = 4.15 + pm * 1.45;
    const pin = new THREE.Group();
    pin.position.set(18.85, y0, pz);
    pin.rotation.y = -Math.PI / 2;
    pin.name = `PinballMachine_${pm + 1}`;
    const bodyCol = pm === 0 ? mats.arcadeCabinetTealMat : mats.arcadeCabinetRedMat;
    // 4 Authentic Stamped Angular V-Channel Chrome Pinball Legs + Rubber-Cupped Threaded Leveler Feet!
    const pinLegCorners: Array<[number, number, number]> = [
      [-0.31, -0.56, -Math.PI / 2],
      [0.31, -0.56, Math.PI],
      [-0.31, 0.56, 0],
      [0.31, 0.56, Math.PI / 2],
    ];
    for (const [lx, lz, lyaw] of pinLegCorners) {
      const leg = new THREE.Mesh(pinLegGeo, mats.chromeMetal);
      leg.position.set(lx, 0.0, lz);
      leg.rotation.y = lyaw;
      leg.castShadow = true;
      pin.add(leg);
      const foot = new THREE.Mesh(pinFootGeo, mats.darkAnodizedMetal);
      foot.position.set(lx, 0.0, lz);
      pin.add(foot);
    }
    // Sloped beveled playfield cabinet + stainless side rails + molded lockdown bar + coin door with amber buttons + turned spring plunger
    const pfBody = new THREE.Mesh(pinCabGeo, bodyCol);
    pfBody.position.set(0, 0.88, 0);
    pfBody.rotation.x = 0.09;
    pfBody.castShadow = true;
    pin.add(pfBody);
    for (const srx of [-0.34, 0.34]) {
      const sRail = new THREE.Mesh(pinSideRailGeo, mats.chromeMetal);
      sRail.position.set(srx, 1.0, 0);
      sRail.rotation.x = 0.09;
      pin.add(sRail);
    }
    const lockBar = new THREE.Mesh(pinLockdownGeo, mats.chromeMetal);
    lockBar.position.set(0, 0.94, 0.65);
    pin.add(lockBar);
    const pCoinDoor = new THREE.Mesh(pinCoinDoorGeo, mats.darkAnodizedMetal);
    pCoinDoor.position.set(0, 0.78, 0.67);
    pCoinDoor.name = `Pinball_CoinDoor_${pm}`;
    pin.add(pCoinDoor);
    for (const qx of [-0.055, 0.055]) {
      const pBtn = new THREE.Mesh(arcadeCoinBtnGeo, mats.neonAmberTube);
      pBtn.scale.setScalar(0.82);
      pBtn.position.set(qx, 0.805, 0.69);
      pin.add(pBtn);
    }
    const plunger = new THREE.Mesh(pinPlungerGeo, mats.chromeMetal);
    plunger.position.set(0.24, 0.79, 0.66);
    pin.add(plunger);

    // Dedicated top-down illuminated Pinball Playfield + Sculpted Mushroom Bumpers, Triangular Slingshots, Bat Flippers & Steel Ball!
    const pfGroup = new THREE.Group();
    pfGroup.position.set(0, 1.005, 0);
    pfGroup.rotation.x = 0.09;
    const pfScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 1.18), mats.pinballPlayfieldMat);
    pfScreen.rotation.x = -Math.PI / 2;
    pfGroup.add(pfScreen);
    const bumpSpecs: Array<[number, number, THREE.Material]> = [
      [-0.1, -0.26, mats.neonRedTube],
      [0.08, -0.26, mats.neonCyanTube],
      [-0.01, -0.12, mats.neonAmberTube],
    ];
    for (const [bx, bz, bMat] of bumpSpecs) {
      const cap = new THREE.Mesh(pinBumperGeo, bMat);
      cap.position.set(bx, 0.002, bz);
      pfGroup.add(cap);
    }
    for (const sSide of [-1, 1]) {
      const sling = new THREE.Mesh(pinSlingGeo, mats.neonAmberTube);
      sling.position.set(sSide < 0 ? -0.18 : 0.14, 0.028, 0.26);
      if (sSide > 0) sling.scale.x = -1;
      pfGroup.add(sling);
    }
    for (const [fx, ry, mirror] of [[-0.1, -0.45, 1], [0.06, 0.45, -1]] as Array<[number, number, number]>) {
      const flip = new THREE.Mesh(pinFlipperGeo, mats.creamPipingMat);
      flip.position.set(fx, 0.026, 0.42);
      flip.rotation.y = ry;
      flip.scale.x = mirror;
      pfGroup.add(flip);
    }
    const steelBall = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), mats.chromeMetal);
    steelBall.position.set(0.04, 0.018, 0.06);
    pfGroup.add(steelBall);
    const pfGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.24), mats.glassShowcaseMat);
    pfGlass.rotation.x = -Math.PI / 2;
    pfGlass.position.set(0, 0.052, 0);
    pfGroup.add(pfGlass);
    pin.add(pfGroup);

    // Sculpted 1980s tapered angled Pinball Backbox + hollow beveled frame + dedicated Pinball Backglass Art
    const backBox = new THREE.Mesh(pinBackboxGeo, bodyCol);
    backBox.position.set(0, 1.38, -0.54);
    backBox.castShadow = true;
    backBox.name = `Pinball_Backbox_${pm}`;
    pin.add(backBox);
    const backBezel = new THREE.Mesh(pinBackBezelGeo, mats.darkAnodizedMetal);
    backBezel.position.set(0, 1.40, -0.39);
    backBezel.rotation.x = -0.024;
    backBezel.name = `Pinball_BackBezel_${pm}`;
    pin.add(backBezel);
    const backGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.64),
      pm === 0 ? mats.pinballBackglassMatA : mats.pinballBackglassMatB,
    );
    backGlass.position.set(0, 1.40, -0.386);
    backGlass.rotation.x = -0.024;
    pin.add(backGlass);
    const pinFloorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.28),
      pm === 0 ? mats.arcadeGlowCyanMat : mats.arcadeGlowAmberMat,
    );
    pinFloorGlow.rotation.x = -Math.PI / 2;
    pinFloorGlow.position.set(0, 0.015, 0.55);
    pin.add(pinFloorGlow);
    group.add(pin);
  }

  // Wall-Mounted Sculpted Scalloped-Top Walnut Pool Cue Rack flush on East Brick Wall (X = +19.86)
  const cueRackBoard = new THREE.Mesh(createCueRackBackboardGeometry(), mats.cappingWood);
  cueRackBoard.position.set(19.825, y0 + 1.75, 7.15);
  cueRackBoard.castShadow = true;
  cueRackBoard.name = 'PoolCueRack_Board';
  group.add(cueRackBoard);

  // Iconic 1954 Mid-Century Atomic Starburst Brass & Walnut Billiard Hall Wall Clock flush on East Brick Wall above the Pool Cue Rack!
  const clockGroup = new THREE.Group();
  clockGroup.position.set(19.862, y0 + 3.12, 7.15);
  clockGroup.rotation.y = -Math.PI / 2;
  clockGroup.name = 'Prop_SunburstWallClock';
  const clockBezel = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.014, 10, 24), mats.brassAccent);
  clockBezel.position.set(0, 0, 0.022);
  clockGroup.add(clockBezel);
  const clockDial = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.114, 0.018, 22), mats.porcelainCream);
  clockDial.rotation.x = Math.PI / 2;
  clockDial.position.set(0, 0, 0.018);
  clockGroup.add(clockDial);
  const clockRayLongGeo = createSunburstRayGeometry(0.31);
  const clockRayShortGeo = createSunburstRayGeometry(0.23);
  const clockDotGeo = new THREE.SphereGeometry(0.0085, 8, 6);
  for (let h = 0; h < 12; h++) {
    const ang = (h / 12) * Math.PI * 2;
    const ray = new THREE.Mesh(
      h % 2 === 0 ? clockRayLongGeo : clockRayShortGeo,
      h % 2 === 0 ? mats.brassAccent : mats.cappingWood,
    );
    ray.rotation.z = ang;
    ray.position.set(0, 0, 0.010);
    clockGroup.add(ray);
    const dot = new THREE.Mesh(clockDotGeo, mats.brassAccent);
    dot.position.set(Math.sin(ang) * 0.088, Math.cos(ang) * 0.088, 0.029);
    clockGroup.add(dot);
  }
  const hourHand = new THREE.Mesh(createRoundedRectTopGeometry(0.012, 0.056, 0.004, 0.004), mats.darkAnodizedMetal);
  hourHand.rotation.x = Math.PI / 2;
  hourHand.rotation.z = -0.85;
  hourHand.position.set(0.016, 0.014, 0.032);
  clockGroup.add(hourHand);
  const minHand = new THREE.Mesh(createRoundedRectTopGeometry(0.009, 0.082, 0.004, 0.003), mats.darkAnodizedMetal);
  minHand.rotation.x = Math.PI / 2;
  minHand.rotation.z = 0.35;
  minHand.position.set(-0.012, 0.026, 0.035);
  clockGroup.add(minHand);
  const clockHub = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), mats.brassAccent);
  clockHub.position.set(0, 0, 0.037);
  clockGroup.add(clockHub);
  group.add(clockGroup);
  // Subtle warm brick halo behind the 1954 Sunburst Wall Clock so its brass rays pop cleanly
  const clockWash = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), mats.warmPoolGlowMat);
  clockWash.rotation.y = -Math.PI / 2;
  clockWash.position.set(19.852, y0 + 3.12, 7.15);
  group.add(clockWash);

  // Heirloom Walnut & Brass 2-Wire Billiard Tally-Bead Score Counter flush on East brick pier with clean clearance above Pinball #2
  const scorerGroup = new THREE.Group();
  scorerGroup.position.set(19.830, y0 + 2.34, 5.68);
  scorerGroup.name = 'Prop_BilliardBeadScorer';
  const scorerEndGeo = createBeadScorerEndPostGeometry();
  for (const ez of [-0.42, 0.42]) {
    const endPost = new THREE.Mesh(scorerEndGeo, mats.cappingWood);
    endPost.position.set(0, 0, ez);
    endPost.castShadow = true;
    scorerGroup.add(endPost);
  }
  const scorerWireGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.84, 8);
  scorerWireGeo.rotateX(Math.PI / 2);
  const scorerBeadGeo = new THREE.SphereGeometry(0.019, 12, 8);
  for (const [rowIdx, wy] of [0.055, -0.055].entries()) {
    const wire = new THREE.Mesh(scorerWireGeo, mats.brassAccent);
    wire.position.set(-0.024, wy, 0);
    scorerGroup.add(wire);
    for (let bi = 0; bi < 7; bi++) {
      // Natural mid-game bead tally split: scored beads slid left, remaining beads right
      const isScored = bi < (rowIdx === 0 ? 4 : 3);
      const bz = isScored ? -0.34 + bi * 0.044 : 0.14 + (bi - (rowIdx === 0 ? 4 : 3)) * 0.044;
      const bead = new THREE.Mesh(
        scorerBeadGeo,
        bi % 2 === 0 ? mats.barWoodLacquer : mats.porcelainCream,
      );
      bead.scale.set(0.85, 0.85, 1.18);
      bead.position.set(-0.024, wy, bz);
      scorerGroup.add(bead);
    }
  }
  group.add(scorerGroup);

  // Pair of Vintage Chrome & Oxblood Arcade Stools positioned at clean seated distance in front of Arcade Cabinets #2 & #4
  const arcStoolSeatGeo = createDomedBarstoolSeatGeometry(0.185);
  const arcStoolPedGeo = createTrumpetPedestalGeometry(0.58, 0.21, 0.030, 0.082);
  const arcStoolBtnGeo = createUpholsteryButtonGeometry();
  for (const [sIdx, [asx, asz]] of ([[18.14, -2.15], [18.14, 0.75]] as Array<[number, number]>).entries()) {
    const stoolGrp = new THREE.Group();
    stoolGrp.position.set(asx, y0, asz);
    stoolGrp.name = `Arcade_Stool_${sIdx + 1}`;
    const aSeat = new THREE.Mesh(arcStoolSeatGeo, mats.vinylOxblood);
    aSeat.position.set(0, 0.58, 0);
    aSeat.castShadow = true;
    stoolGrp.add(aSeat);
    const aBtn = new THREE.Mesh(arcStoolBtnGeo, mats.brassAccent);
    aBtn.position.set(0, 0.684, 0);
    stoolGrp.add(aBtn);
    const aPipe = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.010, 8, 18), mats.creamPipingMat);
    aPipe.rotation.x = Math.PI / 2;
    aPipe.position.set(0, 0.652, 0);
    stoolGrp.add(aPipe);
    const aPed = new THREE.Mesh(arcStoolPedGeo, mats.chromeMetal);
    aPed.castShadow = true;
    stoolGrp.add(aPed);
    const aRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.011, 8, 18), mats.chromeMetal);
    aRing.rotation.x = Math.PI / 2;
    aRing.position.set(0, 0.20, 0);
    stoolGrp.add(aRing);
    const aAo = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), mats.aoCircleMat);
    aAo.rotation.x = -Math.PI / 2;
    aAo.position.set(0, 0.012, 0);
    stoolGrp.add(aAo);
    group.add(stoolGrp);
  }
  const cueRestGeo = createNotchedCueShelfGeometry();
  const cueBotRest = new THREE.Mesh(cueRestGeo, mats.cappingWood);
  cueBotRest.position.set(19.765, y0 + 1.05, 7.15);
  group.add(cueBotRest);
  const cueTopClip = new THREE.Mesh(cueRestGeo, mats.cappingWood);
  cueTopClip.position.set(19.765, y0 + 2.25, 7.15);
  group.add(cueTopClip);
  const cueButtGeo = createPoolCueButtGeometry();
  const cueShaftGeo = createPoolCueShaftGeometry();
  const cueTipGeo = createPoolCueTipGeometry();
  const cueJointRingGeo = createTurnedCollarGeometry(0.0145, 0.011, 0.026);
  const cueClipCollarGeo = createTurnedCollarGeometry(0.0155, 0.011, 0.022);
  for (let q = 0; q < 6; q++) {
    const qz = 6.82 + q * 0.13;
    const butt = new THREE.Mesh(cueButtGeo, q % 2 === 0 ? mats.barWoodLacquer : mats.vinylOxblood);
    butt.position.set(19.735, y0 + 1.07, qz);
    group.add(butt);
    const joint = new THREE.Mesh(cueJointRingGeo, mats.brassAccent);
    joint.position.set(19.735, y0 + 1.68, qz);
    group.add(joint);
    const shaft = new THREE.Mesh(cueShaftGeo, mats.formicaCounter);
    shaft.position.set(19.735, y0 + 1.07, qz);
    group.add(shaft);
    const tip = new THREE.Mesh(cueTipGeo, mats.handicapBlue);
    tip.position.set(19.735, y0 + 1.07, qz);
    group.add(tip);
    const topBrassClip = new THREE.Mesh(cueClipCollarGeo, mats.brassAccent);
    topBrassClip.position.set(19.735, y0 + 2.24, qz);
    group.add(topBrassClip);
  }
  const eastPosterFrameGeo = createRecessedFrameGeometry(0.88, 1.24, 0.065, 0.055);
  for (const [pIdx, pz] of [-2.4, 1.4, 13.0].entries()) {
    const pFrame = new THREE.Mesh(eastPosterFrameGeo, mats.cappingWood);
    pFrame.rotation.y = -Math.PI / 2;
    pFrame.position.set(19.819, y0 + 2.75, pz);
    pFrame.name = `EastPoster_Frame_${pz}`;
    group.add(pFrame);
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.12),
      pIdx % 2 === 0 ? mats.vintagePosterMatB : mats.vintagePosterMat,
    );
    poster.position.set(19.829, y0 + 2.75, pz);
    poster.rotation.y = -Math.PI / 2;
    group.add(poster);
  }

  // High-Top Pub Cocktail Table (bullnose mahogany top + tall spun-chrome trumpet pedestal) + 2 Plush Domed Teal Stools
  const pubTblTop = new THREE.Mesh(createBullnoseTableTopGeometry(0.42, 0.052), mats.barWoodLacquer);
  pubTblTop.position.set(14.6, y0 + 1.06, 8.2);
  pubTblTop.castShadow = true;
  group.add(pubTblTop);
  const pubTblApron = new THREE.Mesh(createTurnedCollarGeometry(0.385, 0.04, 0.042), mats.cappingWood);
  pubTblApron.rotation.x = Math.PI;
  pubTblApron.position.set(14.6, y0 + 1.035, 8.2);
  group.add(pubTblApron);
  const pubTblRim = new THREE.Mesh(new THREE.TorusGeometry(0.421, 0.013, 8, 24), mats.brassAccent);
  pubTblRim.rotation.x = Math.PI / 2;
  pubTblRim.position.set(14.6, y0 + 1.06, 8.2);
  group.add(pubTblRim);
  const pubTblGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), mats.warmPoolGlowMat);
  pubTblGlow.rotation.x = -Math.PI / 2;
  pubTblGlow.position.set(14.6, y0 + 1.088, 8.2);
  group.add(pubTblGlow);
  // Lived-in tabletop drinks on turned brass coasters + chrome diner napkin caddy on the foreground pub table
  const pubPintGeo = createPintGlassGeometry();
  const pubPintLiquidGeo = createPintLiquidGeometry();
  const pubPintFoamGeo = createPintFoamGeometry();
  const pubCoasterGeo = createCoasterGeometry();
  for (const [dx, dz] of [[-0.15, -0.09], [0.14, 0.11]]) {
    const pCoaster = new THREE.Mesh(pubCoasterGeo, mats.brassAccent);
    pCoaster.position.set(14.6 + dx, y0 + 1.086, 8.2 + dz);
    group.add(pCoaster);
    group.add(buildPintGlass(mats, 14.6 + dx, y0 + 1.091, 8.2 + dz, pubPintGeo, pubPintLiquidGeo, pubPintFoamGeo));
  }
  const pubNapkinCaddy = new THREE.Mesh(createNapkinDispenserGeometry(), mats.chromeMetal);
  pubNapkinCaddy.position.set(14.66, y0 + 1.086, 8.05);
  pubNapkinCaddy.rotation.y = -0.55;
  pubNapkinCaddy.castShadow = true;
  pubNapkinCaddy.name = 'PubTable_NapkinCaddy';
  group.add(pubNapkinCaddy);
  // Glazed stoneware bar-snack bowl with golden baked pretzel nuggets between the two pint glasses
  const snackBowl = new THREE.Mesh(createSnackBowlGeometry(), mats.darkAnodizedMetal);
  snackBowl.position.set(14.54, y0 + 1.086, 8.28);
  snackBowl.castShadow = true;
  snackBowl.name = 'PubTable_SnackBowl';
  group.add(snackBowl);
  const snackNuggetGeo = new THREE.TorusGeometry(0.014, 0.0055, 6, 10);
  for (const [nx, ny, nz, rx, ry] of [
    [-0.022, 0.048, -0.014, 0.5, 0.4],
    [0.020, 0.050, -0.018, 1.1, 1.2],
    [0.002, 0.054, 0.016, 0.7, 2.1],
    [-0.018, 0.056, 0.020, 1.3, 0.8],
    [0.024, 0.046, 0.014, 0.4, 1.7],
    [0.0, 0.062, -0.002, 0.9, 0.3],
  ] as Array<[number, number, number, number, number]>) {
    const nugget = new THREE.Mesh(snackNuggetGeo, mats.pizzaCardboardMat);
    nugget.position.set(14.54 + nx, y0 + 1.086 + ny, 8.28 + nz);
    nugget.rotation.set(rx, ry, 0.3);
    group.add(nugget);
  }
  const pubPed = new THREE.Mesh(createTrumpetPedestalGeometry(1.035, 0.275, 0.036, 0.115), mats.chromeMetal);
  pubPed.position.set(14.6, y0, 8.2);
  pubPed.castShadow = true;
  group.add(pubPed);
  const pubFootRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.013, 8, 20), mats.chromeMetal);
  pubFootRing.rotation.x = Math.PI / 2;
  pubFootRing.position.set(14.6, y0 + 0.3, 8.2);
  group.add(pubFootRing);
  const pubHubGeo = createTurnedCollarGeometry(0.052, 0.036, 0.038);
  const pubHub = new THREE.Mesh(pubHubGeo, mats.chromeMetal);
  pubHub.position.set(14.6, y0 + 0.282, 8.2);
  group.add(pubHub);
  const pubSpokeXGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 0.34, 8);
  pubSpokeXGeo.rotateZ(Math.PI / 2);
  const pubSpokeZGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 0.34, 8);
  pubSpokeZGeo.rotateX(Math.PI / 2);
  const pubSpokeX = new THREE.Mesh(pubSpokeXGeo, mats.chromeMetal);
  pubSpokeX.position.set(14.6, y0 + 0.3, 8.2);
  group.add(pubSpokeX);
  const pubSpokeZ = new THREE.Mesh(pubSpokeZGeo, mats.chromeMetal);
  pubSpokeZ.position.set(14.6, y0 + 0.3, 8.2);
  group.add(pubSpokeZ);
  const pubTblAo = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), mats.aoCircleMat);
  pubTblAo.rotation.x = -Math.PI / 2;
  pubTblAo.position.set(14.6, y0 + 0.012, 8.2);
  group.add(pubTblAo);

  const pubStoolGeo = createDomedBarstoolSeatGeometry(0.195);
  const pubButtonGeo = createUpholsteryButtonGeometry();
  const pubSwivelGeo = createTurnedCollarGeometry(0.105, 0.034, 0.045);
  const pubStoolHubGeo = createTurnedCollarGeometry(0.048, 0.032, 0.036);
  const pubStoolPedGeo = createTrumpetPedestalGeometry(0.71, 0.225, 0.032, 0.088);
  const psSpokeXGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.28, 8);
  psSpokeXGeo.rotateZ(Math.PI / 2);
  const psSpokeZGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.28, 8);
  psSpokeZGeo.rotateX(Math.PI / 2);
  for (const [sx, sz] of [[13.95, 8.2], [15.25, 8.2]]) {
    const sSeat = new THREE.Mesh(pubStoolGeo, mats.vinylTeal);
    sSeat.position.set(sx, y0 + 0.71, sz);
    sSeat.castShadow = true;
    group.add(sSeat);
    const sBtn = new THREE.Mesh(pubButtonGeo, mats.brassAccent);
    sBtn.position.set(sx, y0 + 0.816, sz);
    group.add(sBtn);
    const sSwivel = new THREE.Mesh(pubSwivelGeo, mats.darkAnodizedMetal);
    sSwivel.rotation.x = Math.PI;
    sSwivel.position.set(sx, y0 + 0.712, sz);
    group.add(sSwivel);
    const sPipingTop = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.011, 8, 20), mats.creamPipingMat);
    sPipingTop.rotation.x = Math.PI / 2;
    sPipingTop.position.set(sx, y0 + 0.785, sz);
    group.add(sPipingTop);
    const sPiping = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.013, 8, 18), mats.chromeMetal);
    sPiping.rotation.x = Math.PI / 2;
    sPiping.position.set(sx, y0 + 0.715, sz);
    group.add(sPiping);
    const sPed = new THREE.Mesh(pubStoolPedGeo, mats.chromeMetal);
    sPed.position.set(sx, y0, sz);
    sPed.castShadow = true;
    group.add(sPed);
    const sRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 8, 18), mats.chromeMetal);
    sRing.rotation.x = Math.PI / 2;
    sRing.position.set(sx, y0 + 0.24, sz);
    group.add(sRing);
    const sHub = new THREE.Mesh(pubStoolHubGeo, mats.chromeMetal);
    sHub.position.set(sx, y0 + 0.222, sz);
    group.add(sHub);
    const spX = new THREE.Mesh(psSpokeXGeo, mats.chromeMetal);
    spX.position.set(sx, y0 + 0.24, sz);
    group.add(spX);
    const spZ = new THREE.Mesh(psSpokeZGeo, mats.chromeMetal);
    spZ.position.set(sx, y0 + 0.24, sz);
    group.add(spZ);
    const pubStoolAo = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), mats.aoCircleMat);
    pubStoolAo.rotation.x = -Math.PI / 2;
    pubStoolAo.position.set(sx, y0 + 0.012, sz);
    group.add(pubStoolAo);
  }

  // =========================================================================
  // 4. REGULATION POOL TABLE & OVERHEAD CURVED TIFFANY BILLIARD LAMP (East Lounge x = 15.6, z = 4.4)
  // =========================================================================
  const pool = new THREE.Group();
  pool.position.set(15.6, y0, 4.4);
  pool.name = 'Prop_PoolTable_DetroitLounge';
  const poolAo = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.3), mats.aoCircleMat);
  poolAo.rotation.x = -Math.PI / 2;
  poolAo.position.set(0, 0.012, 0);
  pool.add(poolAo);
  // 4 Carved Classic Brunswick Turned-Baluster Billiard Legs with Turned Brass Foot Cups
  const poolLegGeo = createPoolTableLegGeometry();
  const poolFootCupGeo = createTurnedCollarGeometry(0.078, 0.052, 0.075);
  for (const [lx, lz] of [[-0.64, -1.2], [0.64, -1.2], [-0.64, 1.2], [0.64, 1.2]]) {
    const legUpper = new THREE.Mesh(poolLegGeo, mats.cappingWood);
    legUpper.position.set(lx, 0.02, lz);
    legUpper.castShadow = true;
    pool.add(legUpper);
    const legFoot = new THREE.Mesh(poolFootCupGeo, mats.brassAccent);
    legFoot.position.set(lx, 0.0, lz);
    pool.add(legFoot);
  }
  const poolApron = new THREE.Mesh(createRoundedRectTopGeometry(1.56, 2.74, 0.21, 0.06), mats.walnutPanel);
  poolApron.position.set(0, 0.76, 0);
  poolApron.castShadow = true;
  poolApron.name = 'Pool_Apron';
  pool.add(poolApron);
  // Sculpted recessed mahogany cabinet apron panels on all 4 sides of the pool table
  const poolSidePanelGeo = createRecessedFrameGeometry(2.22, 0.135, 0.024, 0.022);
  for (const pxSide of [-1, 1]) {
    const pSide = new THREE.Mesh(poolSidePanelGeo, mats.cappingWood);
    pSide.rotation.y = pxSide > 0 ? Math.PI / 2 : -Math.PI / 2;
    pSide.position.set(pxSide * 0.782, 0.76, 0);
    pool.add(pSide);
  }
  const poolEndPanelGeo = createRecessedFrameGeometry(1.14, 0.135, 0.024, 0.022);
  for (const pzSide of [-1, 1]) {
    const pEnd = new THREE.Mesh(poolEndPanelGeo, mats.cappingWood);
    if (pzSide < 0) pEnd.rotation.y = Math.PI;
    pEnd.position.set(0, 0.76, pzSide * 1.372);
    pool.add(pEnd);
  }
  // Brushed Emerald Tournament Felt playing bed (beveled slab) + sculpted angled K66 tournament cushion banks
  const poolFeltMesh = new THREE.Mesh(createRoundedRectTopGeometry(1.32, 2.5, 0.052, 0.02), mats.poolFeltGreen);
  poolFeltMesh.position.set(0, 0.88, 0);
  poolFeltMesh.receiveShadow = true;
  poolFeltMesh.name = 'Pool_EmeraldFelt';
  pool.add(poolFeltMesh);
  // Focused warm Tiffany Billiard Lamp spotlight pool illuminating the center of the emerald felt
  const feltSpot = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.15), mats.poolFeltSpotlightMat);
  feltSpot.rotation.x = -Math.PI / 2;
  feltSpot.position.set(0, 0.908, 0);
  feltSpot.name = 'Pool_TiffanyFeltSpot';
  pool.add(feltSpot);
  const sideCushionGeo = createPoolCushionBankGeometry(1.12);
  const endCushionGeo = createPoolCushionBankGeometry(1.18);
  for (const cxSide of [-1, 1]) {
    for (const czOff of [-0.63, 0.63]) {
      const bank = new THREE.Mesh(sideCushionGeo, mats.poolFeltGreen);
      bank.position.set(cxSide * 0.642, 0.916, czOff);
      if (cxSide > 0) bank.rotation.y = Math.PI;
      pool.add(bank);
    }
  }
  for (const czSide of [-1, 1]) {
    const endBank = new THREE.Mesh(endCushionGeo, mats.poolFeltGreen);
    endBank.rotation.y = czSide < 0 ? -Math.PI / 2 : Math.PI / 2;
    endBank.position.set(0, 0.916, czSide * 1.242);
    pool.add(endBank);
  }
  // Molded beveled lacquered mahogany cushion rails + brass maker's nameplate + wrap-around corner castings + sculpted leather gullies!
  const poolRailLongGeo = createPoolRailGeometry(2.74);
  const poolRailShortGeo = createPoolRailGeometry(1.58);
  for (const [rx, name] of [[-0.73, 'Pool_Rail_W'], [0.73, 'Pool_Rail_E']] as Array<[number, string]>) {
    const rail = new THREE.Mesh(poolRailLongGeo, mats.barWoodLacquer);
    rail.position.set(rx, 0.91, 0);
    rail.castShadow = true;
    rail.name = name;
    pool.add(rail);
  }
  for (const [rz, name] of [[-1.33, 'Pool_Rail_N'], [1.33, 'Pool_Rail_S']] as Array<[number, string]>) {
    const rail = new THREE.Mesh(poolRailShortGeo, mats.barWoodLacquer);
    rail.rotation.y = Math.PI / 2;
    rail.position.set(0, 0.91, rz);
    rail.castShadow = true;
    rail.name = name;
    pool.add(rail);
  }
  const makerPlaque = new THREE.Mesh(createRoundedRectTopGeometry(0.16, 0.048, 0.008, 0.022), mats.brassAccent);
  makerPlaque.position.set(0, 0.962, 1.33);
  makerPlaque.name = 'Pool_MakerNameplate';
  pool.add(makerPlaque);
  const cornerCastGeo = createPoolCornerCastingGeometry();
  const cornerCastSpecs: Array<[number, number, number]> = [
    [-0.725, -1.325, 0],
    [0.725, -1.325, -Math.PI / 2],
    [-0.725, 1.325, Math.PI / 2],
    [0.725, 1.325, Math.PI],
  ];
  for (const [cx, cz, cyaw] of cornerCastSpecs) {
    const cCast = new THREE.Mesh(cornerCastGeo, mats.brassAccent);
    cCast.rotation.y = cyaw;
    cCast.position.set(cx, 0.912, cz);
    pool.add(cCast);
  }
  const pocketRimGeo = createTurnedCollarGeometry(0.082, 0.055, 0.095);
  const pocketJawGeo = new THREE.TorusGeometry(0.062, 0.012, 8, 16);
  const pocketBasketGeo = createPoolPocketBasketGeometry();
  for (const [px, pz] of [[-0.72, -1.32], [0.72, -1.32], [-0.72, 0], [0.72, 0], [-0.72, 1.32], [0.72, 1.32]]) {
    const pocketCast = new THREE.Mesh(pocketRimGeo, mats.brassAccent);
    pocketCast.position.set(px, 0.865, pz);
    pool.add(pocketCast);
    const pocketJaw = new THREE.Mesh(pocketJawGeo, mats.vinylOxblood);
    pocketJaw.rotation.x = Math.PI / 2;
    pocketJaw.position.set(px * 0.94, 0.955, pz * 0.96);
    pool.add(pocketJaw);
    const pocketHole = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.112, 14), mats.gutterDark);
    pocketHole.position.set(px * 0.94, 0.91, pz * 0.96);
    pool.add(pocketHole);
    const dropBag = new THREE.Mesh(pocketBasketGeo, mats.vinylOxblood);
    dropBag.position.set(px, 0.715, pz);
    pool.add(dropBag);
  }
  // Inlaid 4-point faceted cream diamond rail sights
  const diamondSightGeo = createDiamondSightGeometry();
  for (const sx of [-0.73, 0.73]) {
    for (const sz of [-0.94, -0.62, -0.31, 0.31, 0.62, 0.94]) {
      const sight = new THREE.Mesh(diamondSightGeo, mats.beerFoamMat);
      sight.position.set(sx, 0.963, sz);
      sight.name = `PoolSight_${sx}_${sz}`;
      pool.add(sight);
    }
  }
  // Crisp Tournament 15-Ball Tight Rack (smooth high-subdivision spheres!) + Single-Piece Hollow Mahogany Triangle + Cue Ball
  const pBallGeo = new THREE.SphereGeometry(0.031, 18, 14);
  const cueBall = new THREE.Mesh(pBallGeo, mats.pinMapleWhite);
  cueBall.position.set(0, 0.94, 0.72);
  pool.add(cueBall);
  const rackMatOrder = [
    mats.ballOrangeNeon,
    mats.ballBlueSwirl, mats.ballRedPearl,
    mats.ballPurpleGold, mats.ballBlackPro, mats.ballEmerald,
    mats.ballRedPearl, mats.ballOrangeNeon, mats.ballBlueSwirl, mats.ballPurpleGold,
    mats.ballEmerald, mats.ballRedPearl, mats.ballOrangeNeon, mats.ballBlueSwirl, mats.ballPurpleGold,
  ];
  let rbIdx = 0;
  for (let row = 0; row < 5; row++) {
    for (let c = 0; c <= row; c++) {
      const pb = new THREE.Mesh(pBallGeo, rackMatOrder[rbIdx++ % rackMatOrder.length]);
      pb.position.set((c - row * 0.5) * 0.064, 0.94, -0.4 - row * 0.056);
      pool.add(pb);
    }
  }
  const poolTriangle = new THREE.Mesh(createPoolTriangleRackGeometry(), mats.cappingWood);
  poolTriangle.position.set(0, 0.928, -0.535);
  poolTriangle.name = 'Pool_TriangleRack';
  pool.add(poolTriangle);

  // Two-piece resting billiard cue laid naturally along the West mahogany rail + 2 beveled blue tournament chalk cubes
  const restingCue = new THREE.Group();
  restingCue.position.set(-0.73, 0.976, 0.88);
  restingCue.rotation.set(-Math.PI / 2, 0, -0.04);
  restingCue.name = 'Pool_RestingCue';
  restingCue.add(new THREE.Mesh(cueButtGeo, mats.barWoodLacquer));
  const restJoint = new THREE.Mesh(cueJointRingGeo, mats.brassAccent);
  restJoint.position.set(0, 0.61, 0);
  restingCue.add(restJoint);
  restingCue.add(new THREE.Mesh(cueShaftGeo, mats.formicaCounter));
  restingCue.add(new THREE.Mesh(cueTipGeo, mats.handicapBlue));
  pool.add(restingCue);

  const chalkGeo = createBilliardChalkGeometry();
  for (const [cx, cz, cyaw] of [[-0.73, 1.09, 0.35], [0.73, -1.06, -0.42]] as Array<[number, number, number]>) {
    const chalk = new THREE.Mesh(chalkGeo, mats.handicapBlue);
    chalk.position.set(cx, 0.962, cz);
    chalk.rotation.y = cyaw;
    chalk.name = `Pool_Chalk_${cx}_${cz}`;
    pool.add(chalk);
  }

  // Overhead vintage 3-dome Curved Tiffany Billiard Lamp with turned stepped brass crossbar, beaded link-rods & Edison bulbs
  const poolLampBar = new THREE.Mesh(createTurnedCrossbarGeometry(1.56), mats.brassAccent);
  poolLampBar.position.set(0, 2.28, 0);
  pool.add(poolLampBar);
  const lampFinialGeo = createTurnedCollarGeometry(0.036, 0.008, 0.055);
  for (const fSide of [-1, 1]) {
    const endFinial = new THREE.Mesh(lampFinialGeo, mats.brassAccent);
    endFinial.rotation.x = fSide > 0 ? Math.PI / 2 : -Math.PI / 2;
    endFinial.position.set(0, 2.28, fSide * 0.78);
    pool.add(endFinial);
  }
  const lampCanopy = new THREE.Mesh(createRoundedRectTopGeometry(0.16, 1.16, 0.036, 0.06), mats.brassAccent);
  lampCanopy.position.set(0, 4.812, 0);
  pool.add(lampCanopy);
  const lampMedallionGeo = createTurnedCollarGeometry(0.052, 0.014, 0.048);
  const beadedRodGeo = createBeadedBrassRodGeometry(2.52);
  for (const rz of [-0.45, 0.45]) {
    const chain = new THREE.Mesh(beadedRodGeo, mats.brassAccent);
    chain.position.set(0, 2.28, rz);
    pool.add(chain);
    const botMed = new THREE.Mesh(lampMedallionGeo, mats.brassAccent);
    botMed.position.set(0, 2.295, rz);
    pool.add(botMed);
    const topMed = new THREE.Mesh(lampMedallionGeo, mats.brassAccent);
    topMed.rotation.x = Math.PI;
    topMed.position.set(0, 4.81, rz);
    pool.add(topMed);
  }
  const tiffanyGeo = createTiffanyShadeGeometry();
  const domeCrownGeo = createTurnedCollarGeometry(0.062, 0.028, 0.055);
  const tiffanyBulbGeo = createEdisonBulbGeometry(1.05);
  for (const lz of [-0.58, 0, 0.58]) {
    const dome = new THREE.Mesh(tiffanyGeo, mats.tiffanyGlassMat);
    dome.position.set(0, 2.04, lz);
    pool.add(dome);
    const domeCrown = new THREE.Mesh(domeCrownGeo, mats.brassAccent);
    domeCrown.position.set(0, 2.24, lz);
    pool.add(domeCrown);
    const domeRim = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.012, 8, 22), mats.brassAccent);
    domeRim.rotation.x = Math.PI / 2;
    domeRim.position.set(0, 2.04, lz);
    pool.add(domeRim);
    const glow = new THREE.Mesh(tiffanyBulbGeo, mats.warmLampEmissive);
    glow.position.set(0, 2.12, lz);
    pool.add(glow);
  }
  group.add(pool);

  // =========================================================================
  // 5. OPEN CRYSTAL-GLASS DETROIT LEAGUE TROPHY CASE (East Wall x = 19.35, z = 9.6)
  // =========================================================================
  const trophy = new THREE.Group();
  trophy.position.set(19.35, y0, 9.6);
  trophy.name = 'Prop_DetroitLeagueTrophyCase';
  const trophyAo = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 3.6), mats.aoCircleMat);
  trophyAo.rotation.x = -Math.PI / 2;
  trophyAo.position.set(-0.18, 0.012, 0);
  trophy.add(trophyAo);
  // Heirloom Walnut Trophy Case with Cove Plinth, Recessed Cabinet Doors & Knobs, Fluted Pilasters & Classical Ogee Crown Cornice
  const trophyToeKick = new THREE.Mesh(createCoveToeKickGeometry(0.66, 0.095, 3.22), mats.darkAnodizedMetal);
  trophyToeKick.position.set(0.02, 0.048, 0);
  trophy.add(trophyToeKick);
  const trophyBase = new THREE.Mesh(createRoundedRectTopGeometry(0.66, 3.24, 0.44, 0.03), mats.walnutPanel);
  trophyBase.position.set(0, 0.30, 0);
  trophyBase.castShadow = true;
  trophyBase.receiveShadow = true;
  trophyBase.name = 'TrophyCase_BasePedestal';
  trophy.add(trophyBase);
  const trophyDoorGeo = createRecessedFrameGeometry(0.92, 0.30, 0.046, 0.028);
  const trophyKnobGeo = createCabinetKnobGeometry();
  for (const [dIdx, dz] of [-1.02, 0, 1.02].entries()) {
    const tDoor = new THREE.Mesh(trophyDoorGeo, mats.cappingWood);
    tDoor.rotation.y = -Math.PI / 2;
    tDoor.position.set(-0.335, 0.30, dz);
    trophy.add(tDoor);
    const tKnob = new THREE.Mesh(trophyKnobGeo, mats.brassAccent);
    tKnob.rotation.z = Math.PI / 2;
    tKnob.position.set(-0.345, 0.30, dz + (dIdx === 0 ? 0.32 : dIdx === 2 ? -0.32 : 0.0));
    trophy.add(tKnob);
  }
  const trophyWaistMold = new THREE.Mesh(createRoundedRectTopGeometry(0.71, 3.30, 0.045, 0.035), mats.cappingWood);
  trophyWaistMold.position.set(-0.01, 0.545, 0);
  trophy.add(trophyWaistMold);
  const trophyCrown = new THREE.Mesh(createOgeeCrownMoldingGeometry(0.76, 0.18, 3.38), mats.cappingWood);
  trophyCrown.rotation.y = Math.PI;
  trophyCrown.position.set(-0.02, 2.36, 0);
  trophyCrown.castShadow = true;
  trophyCrown.name = 'TrophyCase_CrownCornice';
  trophy.add(trophyCrown);
  const trophyPilasterGeo = createFlutedPilasterGeometry(0.64, 0.13, 1.72);
  for (const [sz, name] of [[-1.56, 'TrophyCase_SideNorth'], [1.56, 'TrophyCase_SideSouth']] as Array<[number, string]>) {
    const sidePil = new THREE.Mesh(trophyPilasterGeo, mats.walnutPanel);
    sidePil.rotation.y = Math.PI;
    sidePil.position.set(0, 1.4, sz);
    sidePil.castShadow = true;
    sidePil.name = name;
    trophy.add(sidePil);
  }
  const velvetBackMesh = new THREE.Mesh(createRoundedRectTopGeometry(1.74, 3.06, 0.06, 0.015), mats.crimsonVelvetMat);
  velvetBackMesh.rotation.z = Math.PI / 2;
  velvetBackMesh.position.set(0.27, 1.4, 0);
  velvetBackMesh.name = 'TrophyCase_VelvetBack';
  trophy.add(velvetBackMesh);
  const trophyBackFrame = new THREE.Mesh(createRecessedFrameGeometry(3.04, 1.72, 0.07, 0.045), mats.cappingWood);
  trophyBackFrame.rotation.y = -Math.PI / 2;
  trophyBackFrame.position.set(0.225, 1.4, 0);
  trophy.add(trophyBackFrame);
  const trophyLightTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.86, 8), mats.warmLampEmissive);
  trophyLightTube.rotation.x = Math.PI / 2;
  trophyLightTube.position.set(-0.1, 2.235, 0);
  trophyLightTube.name = 'TrophyCase_LightStrip';
  trophy.add(trophyLightTube);
  // Warm interior museum showcase wash illuminating the crimson velvet backing & golden trophies
  const trophyVelvetWash = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 1.56), mats.warmPoolGlowMat);
  trophyVelvetWash.rotation.y = -Math.PI / 2;
  trophyVelvetWash.position.set(0.232, 1.44, 0);
  trophyVelvetWash.name = 'TrophyCase_VelvetWarmWash';
  trophy.add(trophyVelvetWash);
  // Turned beaded brass center mullion with collars + beveled crystal-clear showcase glass
  const trophyMullion = new THREE.Mesh(createBeadedBrassRodGeometry(1.72), mats.brassAccent);
  trophyMullion.position.set(-0.31, 0.54, 0);
  trophyMullion.name = 'TrophyCase_CenterMullion';
  trophy.add(trophyMullion);
  const mullCollarGeo = createTurnedCollarGeometry(0.032, 0.016, 0.036);
  const mullBotCollar = new THREE.Mesh(mullCollarGeo, mats.brassAccent);
  mullBotCollar.position.set(-0.31, 0.565, 0);
  trophy.add(mullBotCollar);
  const mullTopCollar = new THREE.Mesh(mullCollarGeo, mats.brassAccent);
  mullTopCollar.rotation.x = Math.PI;
  mullTopCollar.position.set(-0.31, 2.26, 0);
  trophy.add(mullTopCollar);
  const trophyGlassMesh = new THREE.Mesh(createRoundedRectTopGeometry(1.70, 2.96, 0.014, 0.012), mats.glassShowcaseMat);
  trophyGlassMesh.rotation.z = Math.PI / 2;
  trophyGlassMesh.position.set(-0.31, 1.4, 0);
  trophyGlassMesh.name = 'TrophyCase_Glass';
  trophy.add(trophyGlassMesh);
  const chaliceGeo = createTrophyChaliceGeometry();
  const trophyPlinthGeo = createTrophyPlinthGeometry();
  const miniPinFinialGeo = createBowlingPinGeometry(0.088, 10);
  const handleGeo = new THREE.TorusGeometry(0.036, 0.006, 6, 12, Math.PI);
  const shelfBeadGeo = new THREE.CylinderGeometry(0.011, 0.011, 2.96, 8);
  shelfBeadGeo.rotateX(Math.PI / 2);
  const trophyGlassShelfGeo = createRoundedRectTopGeometry(0.49, 2.94, 0.02, 0.014);
  const plaqueGeo = createRoundedRectTopGeometry(0.072, 0.026, 0.008, 0.004);
  plaqueGeo.rotateX(Math.PI / 2);
  plaqueGeo.rotateY(Math.PI / 2);
  const shelfLedFilamentGeo = new THREE.CylinderGeometry(0.006, 0.006, 2.84, 8);
  shelfLedFilamentGeo.rotateX(Math.PI / 2);
  const shieldPlaqueGeo = createShieldPlaqueGeometry();
  const shieldEmblemGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.012, 14);
  shieldEmblemGeo.rotateZ(Math.PI / 2);
  for (const [py, pz] of [
    [1.04, -0.81], [1.04, 0.81],
    [1.56, -0.81], [1.56, 0.81],
  ] as Array<[number, number]>) {
    const shield = new THREE.Mesh(shieldPlaqueGeo, mats.cappingWood);
    shield.position.set(0.215, py, pz);
    trophy.add(shield);
    const emblem = new THREE.Mesh(shieldEmblemGeo, mats.brassAccent);
    emblem.position.set(0.20, py + 0.015, pz);
    trophy.add(emblem);
  }
  for (let s = 0; s < 3; s++) {
    const sy = 0.72 + s * 0.52;
    // Beveled tempered showcase glass shelves with round brass front bead trim & tucked warm LED filament!
    const gShelf = new THREE.Mesh(trophyGlassShelfGeo, mats.glassShowcaseMat);
    gShelf.position.set(-0.01, sy, 0);
    gShelf.name = `TrophyShelf_${s}`;
    trophy.add(gShelf);
    const sBead = new THREE.Mesh(shelfBeadGeo, mats.brassAccent);
    sBead.position.set(-0.255, sy, 0);
    sBead.name = `TrophyShelfTrim_${s}`;
    trophy.add(sBead);
    const sLed = new THREE.Mesh(shelfLedFilamentGeo, mats.warmLampEmissive);
    sLed.position.set(-0.235, sy - 0.012, 0);
    trophy.add(sLed);
    // Curated championship Detroit league trophies (turned plinths + beveled plaques + sculpted chalices + bowling-pin finials!)
    for (let t = -2; t <= 2; t++) {
      const tz = t * 0.54;
      const scaleH = t === 0 ? 1.24 : Math.abs(t) === 1 ? 0.96 : 0.82;
      const baseH = 0.058 * scaleH;
      const plinth = new THREE.Mesh(trophyPlinthGeo, mats.darkAnodizedMetal);
      plinth.position.set(-0.02, sy + 0.011, tz);
      plinth.scale.set(1, scaleH, 1);
      plinth.name = `TrophyBase_${s}_${t}`;
      trophy.add(plinth);
      const plaque = new THREE.Mesh(plaqueGeo, mats.brassAccent);
      plaque.position.set(-0.082, sy + 0.011 + baseH * 0.52, tz);
      plaque.name = `TrophyPlaque_${s}_${t}`;
      trophy.add(plaque);
      const cup = new THREE.Mesh(chaliceGeo, mats.brassAccent);
      cup.position.set(-0.02, sy + 0.011 + baseH, tz);
      cup.scale.set(0.95 + (t === 0 ? 0.16 : 0), scaleH, 0.95 + (t === 0 ? 0.16 : 0));
      trophy.add(cup);
      if (Math.abs(t) <= 1) {
        for (const hSide of [-1, 1]) {
          const hLoop = new THREE.Mesh(handleGeo, mats.brassAccent);
          hLoop.rotation.y = Math.PI / 2;
          hLoop.rotation.z = hSide > 0 ? -Math.PI / 2 : Math.PI / 2;
          hLoop.position.set(-0.02, sy + 0.011 + baseH + 0.145 * scaleH, tz + hSide * 0.056 * (t === 0 ? 1.15 : 0.98));
          trophy.add(hLoop);
        }
      }
      const finial = new THREE.Mesh(miniPinFinialGeo, mats.chromeMetal);
      finial.position.set(-0.02, sy + 0.011 + baseH + 0.132 * scaleH, tz);
      finial.scale.setScalar(scaleH);
      trophy.add(finial);
    }
  }
  group.add(trophy);

  // Sculpted Walnut & Molded Brass-Handrail Safety Balustrade with Recessed Millwork Bays separating East Arcade from Lane 12
  addBox(group, 0.18, 0.88, 22.8, 12.1, y0 + 0.44, -2.2, mats.walnutPanel, 'EastArcade_LaneDividerWall');
  const eastRailPlinth = new THREE.Mesh(createCoveToeKickGeometry(0.24, 0.11, 22.86), mats.darkAnodizedMetal);
  eastRailPlinth.position.set(12.1, y0 + 0.055, -2.2);
  group.add(eastRailPlinth);
  const eastRailCap = new THREE.Mesh(createLaneDividerHandrailGeometry(22.9), mats.brassAccent);
  eastRailCap.position.set(12.1, y0 + 0.91, -2.2);
  eastRailCap.castShadow = true;
  eastRailCap.name = 'EastArcade_LaneDividerCap';
  group.add(eastRailCap);
  const eastNewelGeo = createNewelPostCapGeometry();
  const eastDivPilGeo = createFlutedPilasterGeometry(0.24, 0.14, 0.86);
  const eastDivBayGeo = createRecessedFrameGeometry(5.1, 0.56, 0.068, 0.035);
  const eastPostZs = [-13.55, -7.85, -2.2, 3.45, 9.15];
  for (let ei = 0; ei < eastPostZs.length; ei++) {
    const nz = eastPostZs[ei];
    const dPost = new THREE.Mesh(eastDivPilGeo, mats.cappingWood);
    dPost.rotation.y = Math.PI;
    dPost.position.set(12.1, y0 + 0.43, nz);
    dPost.castShadow = true;
    group.add(dPost);
    if (ei < eastPostZs.length - 1) {
      const bayZ = (nz + eastPostZs[ei + 1]) * 0.5;
      for (const sideX of [12.005, 12.195]) {
        const bay = new THREE.Mesh(eastDivBayGeo, mats.cappingWood);
        bay.rotation.y = sideX > 12.1 ? Math.PI / 2 : -Math.PI / 2;
        bay.position.set(sideX, y0 + 0.48, bayZ);
        group.add(bay);
      }
    }
    if (nz === 9.15 || nz === -13.55) {
      const finial = new THREE.Mesh(eastNewelGeo, mats.brassAccent);
      finial.position.set(12.1, y0 + 0.95, nz);
      group.add(finial);
    }
  }

  return group;
}
