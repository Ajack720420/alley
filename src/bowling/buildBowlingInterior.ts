import * as THREE from 'three';
import { BOWLING_DIMS, computeLaneLayout } from './bowlingAlleySpecs';
import { BowlingAlleyMaterials } from './bowlingAlleyMaterials';
import {
  buildDetroitBarAndLounge,
  buildFrontDeskArcadeAndProShop,
  buildLanesAndBowlingGear,
} from './buildBowlingProps';
import { buildBowlingRestrooms } from './buildBowlingRestrooms';

export interface BuiltBowlingInterior {
  interiorRoot: THREE.Group;
  ceilingFixturesGroup: THREE.Group;
  lanesAndGearGroup: THREE.Group;
  barAndLoungeGroup: THREE.Group;
  arcadeAndDeskGroup: THREE.Group;
}

function applyMetricBoxUVs(
  geo: THREE.BoxGeometry,
  w: number,
  h: number,
  d: number,
  matName: string,
): void {
  let tileU = 0;
  let tileV = 0;
  if (matName === 'WoodwardLanes_InteriorPaintedBrick') {
    tileU = 1.8;
    tileV = 1.0;
  } else if (matName === 'WoodwardLanes_DetroitBowlingCarpet') {
    tileU = 3.2;
    tileV = 3.2;
  } else if (
    matName === 'WoodwardLanes_WalnutBarPaneling' ||
    matName === 'WoodwardLanes_LaneCappingWalnut' ||
    matName === 'WoodwardLanes_BarMahoganyLacquer'
  ) {
    tileU = 1.44;
    tileV = 1.44;
  } else if (matName === 'WoodwardLanes_AcousticCeiling') {
    tileU = 1.2;
    tileV = 1.2;
  } else if (matName === 'WoodwardLanes_RetroFormicaTop') {
    tileU = 1.1;
    tileV = 1.1;
  } else {
    return;
  }
  const uv = geo.attributes.uv;
  // BoxGeometry face order: +X (d,h), -X (d,h), +Y (w,d), -Y (w,d), +Z (w,h), -Z (w,h)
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

/** Structural rolled-steel I-beam cross-section for open-web Detroit roof trusses (ExtrudeGeometry). */
function createSteelIBeamGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const hw = 0.095;
  const hh = 0.135;
  const ft = 0.038;
  const wt = 0.022;
  s.moveTo(-hw, -hh);
  s.lineTo(hw, -hh);
  s.lineTo(hw, -hh + ft);
  s.lineTo(wt, -hh + ft + 0.014);
  s.lineTo(wt, hh - ft - 0.014);
  s.lineTo(hw, hh - ft);
  s.lineTo(hw, hh);
  s.lineTo(-hw, hh);
  s.lineTo(-hw, hh - ft);
  s.lineTo(-wt, hh - ft - 0.014);
  s.lineTo(-wt, -hh + ft + 0.014);
  s.lineTo(-hw, -hh + ft);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -length * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Chamfered trapezoidal optical foul-line sensor pod (ExtrudeGeometry). */
function createFoulSensorPodGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.11, 0.0);
  s.lineTo(0.11, 0.0);
  s.lineTo(0.085, 0.115);
  s.lineTo(-0.085, 0.115);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.11);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Curved beveled pinsetter sweep rake shield (ExtrudeGeometry). */
function createPinRakeShieldGeometry(width: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.06, -0.055);
  s.lineTo(0.05, -0.055);
  s.quadraticCurveTo(0.08, 0.0, 0.055, 0.062);
  s.lineTo(-0.045, 0.062);
  s.quadraticCurveTo(-0.07, 0.005, -0.06, -0.055);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Sculpted Brunswick/AMF crowned trapezoid-arch hardwood lane capping rail (ExtrudeGeometry). */
function createLaneCappingGeometry(width: number, height: number, length: number): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh);
  s.lineTo(hw, -hh);
  s.lineTo(hw, hh * 0.15);
  s.quadraticCurveTo(hw * 0.92, hh * 0.85, hw * 0.48, hh);
  s.lineTo(-hw * 0.48, hh);
  s.quadraticCurveTo(-hw * 0.92, hh * 0.85, -hw, hh * 0.15);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -length * 0.5);
  return geo;
}

/** Molded ogee walnut wainscot chair-rail cap running along Z (ExtrudeGeometry). */
function createWainscotChairRailGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.06, -0.036);
  s.lineTo(0.052, -0.036);
  s.quadraticCurveTo(0.068, -0.012, 0.056, 0.012);
  s.quadraticCurveTo(0.072, 0.028, 0.045, 0.038);
  s.lineTo(-0.06, 0.038);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -length * 0.5);
  return geo;
}

/** Beveled fluted wainscot pilaster stile for InstancedMesh along interior walls (ExtrudeGeometry). */
function createBeveledStileGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.022, -0.038);
  s.lineTo(0.014, -0.038);
  s.lineTo(0.024, -0.024);
  s.lineTo(0.024, 0.024);
  s.lineTo(0.014, 0.038);
  s.lineTo(-0.022, 0.038);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 1.18,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.59);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Bullnose curved brass stair-nosing profile spanning X (ExtrudeGeometry). */
function createBullnoseNosingGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.026, -0.014);
  s.lineTo(0.024, -0.014);
  s.lineTo(0.024, 0.014);
  s.lineTo(-0.014, 0.014);
  s.quadraticCurveTo(-0.032, 0.012, -0.032, -0.004);
  s.quadraticCurveTo(-0.032, -0.014, -0.026, -0.014);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -length * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Sculpted stepped-chamfer walnut ceiling acoustic valence beam spanning X (ExtrudeGeometry). */
function createAcousticBaffleGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.088, 0.19);
  s.lineTo(0.088, 0.19);
  s.lineTo(0.088, -0.11);
  s.lineTo(0.102, -0.145);
  s.lineTo(0.072, -0.195);
  s.lineTo(-0.072, -0.195);
  s.lineTo(-0.102, -0.145);
  s.lineTo(-0.088, -0.11);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -length * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Beveled recessed hollow ceiling troffer bezel frame (ExtrudeGeometry with cutout). */
function createTrofferBezelGeometry(w: number, d: number): THREE.ExtrudeGeometry {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, -hd);
  s.lineTo(hw, -hd);
  s.lineTo(hw, hd);
  s.lineTo(-hw, hd);
  s.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-hw + 0.08, -hd + 0.065);
  hole.lineTo(hw - 0.08, -hd + 0.065);
  hole.lineTo(hw - 0.08, hd - 0.065);
  hole.lineTo(-hw + 0.08, hd - 0.065);
  hole.closePath();
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.048,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.024);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Chamfered mid-century angled end-fin framing the pinsetter skyline mural (ExtrudeGeometry). */
function createMaskingSideFinGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Cross-section in (Z, Y) extruded along X = 0.16m
  s.moveTo(-0.12, -1.73);
  s.lineTo(0.08, -1.73);
  s.lineTo(0.14, -1.56);
  s.lineTo(0.14, 1.56);
  s.lineTo(0.08, 1.73);
  s.lineTo(-0.12, 1.73);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.08);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Gently undulating vertical cloth league banner geometry (curved drape instead of flat plane). */
function createDrapedBannerGeometry(w: number, h: number): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(w, h, 14, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const tDown = (h * 0.5 - y) / h; // 0 at top rod, 1 at bottom hem
    const wave = Math.sin((x / w) * Math.PI * 3.0) * 0.018 * tDown;
    pos.setZ(i, wave);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Turned brass banner rod end-finial via LatheGeometry. */
function createBannerFinialGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.022, 0.0),
    new THREE.Vector2(0.028, 0.014),
    new THREE.Vector2(0.018, 0.028),
    new THREE.Vector2(0.036, 0.052),
    new THREE.Vector2(0.032, 0.072),
    new THREE.Vector2(0.012, 0.088),
    new THREE.Vector2(0.0, 0.092),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Beveled pin-deck impact cushion pad behind each 10-pin rack (ExtrudeGeometry). */
function createPinCushionGeometry(width: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.08, -0.44);
  s.lineTo(0.065, -0.44);
  s.quadraticCurveTo(0.095, 0.0, 0.065, 0.44);
  s.lineTo(-0.08, 0.44);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Molded classical ogee baseboard plinth trim running along Z (ExtrudeGeometry). */
function createBaseboardMoldingGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.055, -0.065);
  s.lineTo(0.055, -0.065);
  s.lineTo(0.055, 0.012);
  s.quadraticCurveTo(0.046, 0.026, 0.034, 0.038);
  s.quadraticCurveTo(0.038, 0.056, 0.012, 0.065);
  s.lineTo(-0.055, 0.065);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -length * 0.5);
  return geo;
}

/** Flush beveled anodized aluminum foul-line transition threshold spanning X (ExtrudeGeometry). */
function createFoulStripGeometry(width: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.022, -0.004);
  s.lineTo(0.022, -0.004);
  s.lineTo(0.015, 0.004);
  s.lineTo(-0.015, 0.004);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Chamfered extruded aluminum parabolic linear fixture shroud spanning X (ExtrudeGeometry). */
function createLinearFixtureHousingGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.115, 0.048);
  s.lineTo(0.115, 0.048);
  s.lineTo(0.128, -0.005);
  s.lineTo(0.105, -0.046);
  s.lineTo(0.082, -0.046);
  s.lineTo(0.078, 0.014);
  s.lineTo(-0.078, 0.014);
  s.lineTo(-0.082, -0.046);
  s.lineTo(-0.105, -0.046);
  s.lineTo(-0.128, -0.005);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -length * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Arched frosted polycarbonate linear diffuser lens spanning X (ExtrudeGeometry). */
function createCurvedDiffuserLensGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.076, 0.012);
  s.lineTo(0.076, 0.012);
  s.quadraticCurveTo(0.062, -0.028, 0.0, -0.032);
  s.quadraticCurveTo(-0.062, -0.028, -0.076, 0.012);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -length * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Sculpted double-curved parabolic aluminum glare louver blade for InstancedMesh (ExtrudeGeometry). */
function createParabolicLouverGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.095, 0.028);
  s.lineTo(0.095, 0.028);
  s.quadraticCurveTo(0.072, -0.006, 0.056, -0.028);
  s.lineTo(-0.056, -0.028);
  s.quadraticCurveTo(-0.072, -0.006, -0.095, 0.028);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.002,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.008);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Crowned prismatic concourse ceiling troffer diffuser lens (ExtrudeGeometry). */
function createCrownedTrofferLensGeometry(w: number, d: number): THREE.ExtrudeGeometry {
  const hd = d * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hd, 0.014);
  s.lineTo(hd, 0.014);
  s.quadraticCurveTo(hd * 0.72, -0.022, 0.0, -0.026);
  s.quadraticCurveTo(-hd * 0.72, -0.022, -hd, 0.014);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: w,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -w * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Curved parabolic pin-deck floodlight reflector hood spanning X (ExtrudeGeometry). */
function createPinFloodHoodGeometry(length: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.15, -0.042);
  s.quadraticCurveTo(-0.12, 0.045, 0.0, 0.052);
  s.quadraticCurveTo(0.12, 0.045, 0.15, -0.042);
  s.lineTo(0.122, -0.042);
  s.quadraticCurveTo(0.095, 0.022, 0.0, 0.028);
  s.quadraticCurveTo(-0.095, 0.022, -0.122, -0.042);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -length * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Curved steel clevis saddle strap hugging the top of the 0.28m spiral HVAC duct up to the ceiling (ExtrudeGeometry). */
function createHvacClevisHangerGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.12, 0.27);
  s.quadraticCurveTo(-0.035, 0.305, -0.032, 0.34);
  s.lineTo(-0.032, 0.476);
  s.lineTo(0.032, 0.476);
  s.lineTo(0.032, 0.34);
  s.quadraticCurveTo(0.035, 0.305, 0.12, 0.27);
  s.lineTo(0.105, 0.252);
  s.quadraticCurveTo(0.0, 0.292, -0.105, 0.252);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.046,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.023);
  return geo;
}

/** Sculpted beveled steel air-supply diffuser register collar mounted on the spiral HVAC ducts (ExtrudeGeometry). */
function createHvacDiffuserCollarGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.34, -0.085);
  s.lineTo(0.34, -0.085);
  s.lineTo(0.36, -0.062);
  s.lineTo(0.36, 0.062);
  s.lineTo(0.34, 0.085);
  s.lineTo(-0.34, 0.085);
  s.lineTo(-0.36, 0.062);
  s.lineTo(-0.36, -0.062);
  s.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-0.29, -0.048);
  hole.lineTo(0.29, -0.048);
  hole.lineTo(0.29, 0.048);
  hole.lineTo(-0.29, 0.048);
  hole.closePath();
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.0225);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Contoured sunken-pit stair tread with subtle bullnose overhang and recessed kick riser (ExtrudeGeometry). */
function createPitStepGeometry(lengthX: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Cross-section in (Z, Y) extruded along X; tread top at +0.09, bottom at -0.09
  s.moveTo(-0.175, -0.09);
  s.lineTo(0.19, -0.09);
  s.lineTo(0.19, 0.09);
  s.lineTo(-0.185, 0.09);
  s.quadraticCurveTo(-0.202, 0.088, -0.202, 0.068);
  s.quadraticCurveTo(-0.20, 0.052, -0.18, 0.048);
  s.lineTo(-0.175, -0.09);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: lengthX,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -lengthX * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Hollow beveled architectural wainscot panel frame for InstancedMesh along West & East walls (ExtrudeGeometry). */
function createWainscotPanelBayGeometry(bayW = 2.08, bayH = 0.88): THREE.ExtrudeGeometry {
  const hw = bayW * 0.5;
  const hh = bayH * 0.5;
  const border = 0.065;
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh);
  s.lineTo(hw, -hh);
  s.lineTo(hw, hh);
  s.lineTo(-hw, hh);
  s.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-hw + border, -hh + border);
  hole.lineTo(hw - border, -hh + border);
  hole.lineTo(hw - border, hh - border);
  hole.lineTo(-hw + border, hh - border);
  hole.closePath();
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.012);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Sculpted stepped-brow chamfered aluminum structural surround for the Pinsetter Masking Mural (ExtrudeGeometry). */
function createMaskingSurroundGeometry(widthX: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Cross-section in (Z, Y) extruded along X; front face at +0.18 faces bowlers (+Z)
  s.moveTo(-0.18, -1.725);
  s.lineTo(0.145, -1.725);
  s.lineTo(0.185, -1.66);
  s.lineTo(0.185, 1.64);
  s.lineTo(0.215, 1.70); // Subtle upper cornice brow overhang
  s.lineTo(0.175, 1.745);
  s.lineTo(-0.18, 1.745);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: widthX,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -widthX * 0.5);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Turned porcelain/anodized architectural neon glass-tube standoff bracket via LatheGeometry. */
function createNeonStandoffGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.030, 0.014),
    new THREE.Vector2(0.016, 0.028),
    new THREE.Vector2(0.012, 0.095),
    new THREE.Vector2(0.022, 0.115),
    new THREE.Vector2(0.026, 0.132),
    new THREE.Vector2(0.015, 0.142),
    new THREE.Vector2(0.0, 0.142),
  ];
  return new THREE.LatheGeometry(pts, 10);
}

/** Tapered rubber/anodized electrode end-boot capping glass neon tube ends via LatheGeometry. */
function createNeonEndBootGeometry(tubeR = 0.042): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(tubeR * 1.18, 0.0),
    new THREE.Vector2(tubeR * 1.24, 0.028),
    new THREE.Vector2(tubeR * 1.12, 0.085),
    new THREE.Vector2(tubeR * 0.72, 0.12),
    new THREE.Vector2(0.0, 0.125),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/** Turned brass banner suspension rod with decorative stepped ring collars via LatheGeometry. */
function createBannerRodGeometry(length = 1.46): THREE.LatheGeometry {
  const half = length * 0.5;
  const r = 0.021;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -half),
    new THREE.Vector2(r, -half),
  ];
  for (const ringPos of [-0.60, -0.30, 0.0, 0.30, 0.60]) {
    pts.push(new THREE.Vector2(r, ringPos - 0.022));
    pts.push(new THREE.Vector2(r * 1.45, ringPos - 0.010));
    pts.push(new THREE.Vector2(r * 1.45, ringPos + 0.010));
    pts.push(new THREE.Vector2(r, ringPos + 0.022));
  }
  pts.push(new THREE.Vector2(r, half));
  pts.push(new THREE.Vector2(0.0, half));
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.rotateZ(Math.PI / 2);
  return geo;
}

/** Architectural walnut-and-brass cove valance ledge running below upper wall neon tubes (ExtrudeGeometry). */
function createNeonCoveValanceGeometry(lengthZ: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.02, -0.095);
  s.lineTo(0.115, -0.095);
  s.quadraticCurveTo(0.155, -0.072, 0.165, -0.015);
  s.lineTo(0.165, 0.055);
  s.lineTo(0.132, 0.055);
  s.lineTo(0.125, -0.028);
  s.lineTo(-0.02, -0.036);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: lengthZ,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -lengthZ * 0.5);
  return geo;
}

/** Mid-century stepped oval-bevel brass wall sconce backplate (ExtrudeGeometry). */
function createSconceBackplateGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.055, -0.14);
  s.quadraticCurveTo(0.0, -0.175, 0.055, -0.14);
  s.lineTo(0.068, 0.0);
  s.lineTo(0.055, 0.14);
  s.quadraticCurveTo(0.0, 0.175, -0.055, 0.14);
  s.lineTo(-0.068, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.013);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Mid-century double-ended hourglass brass wall-washer sconce body via LatheGeometry. */
function createSconceDoubleConeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.088, -0.215),
    new THREE.Vector2(0.092, -0.20),
    new THREE.Vector2(0.062, -0.115),
    new THREE.Vector2(0.038, -0.032),
    new THREE.Vector2(0.048, -0.014),
    new THREE.Vector2(0.048, 0.014),
    new THREE.Vector2(0.038, 0.032),
    new THREE.Vector2(0.062, 0.115),
    new THREE.Vector2(0.092, 0.20),
    new THREE.Vector2(0.088, 0.215),
    new THREE.Vector2(0.076, 0.215),
    new THREE.Vector2(0.032, 0.025),
    new THREE.Vector2(0.032, -0.025),
    new THREE.Vector2(0.076, -0.215),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/** Recessed architectural circular spun-brass ceiling downlight trim ring via LatheGeometry. */
function createRecessedCanBezelGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.072, -0.018),
    new THREE.Vector2(0.118, -0.018),
    new THREE.Vector2(0.122, -0.006),
    new THREE.Vector2(0.108, 0.008),
    new THREE.Vector2(0.084, 0.012),
    new THREE.Vector2(0.076, 0.045),
    new THREE.Vector2(0.068, 0.045),
    new THREE.Vector2(0.068, -0.008),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

export function buildBowlingInterior(mats: BowlingAlleyMaterials): BuiltBowlingInterior {
  const interiorRoot = new THREE.Group();
  interiorRoot.name = 'WoodwardLanes_Interior_Root';

  const staticArch = new THREE.Group();
  staticArch.name = 'Static_Interior_ArchitectureAndLanes';

  const lanes = computeLaneLayout();
  const concY = BOWLING_DIMS.concourseY; // 0.36

  // =========================================================================
  // 1. MULTI-LEVEL FLOORING (Sunken Bowler Pit + Raised Concourse & Wings + Steps)
  // =========================================================================
  // Sunken Bowler Pit patterned carpet floor (y = 0.0, z = 5.8 to 9.4, x = -14.2 to +12.1)
  addBox(staticArch, 26.6, 0.06, 3.8, -1.05, -0.03, 7.6, mats.bowlingCarpet, 'Floor_SunkenBowlerPitCarpet', false, true);

  // Raised Concourse Floor (y = 0.36, z = 9.2 to 20.0, full 40m width)
  addBox(staticArch, 40.0, concY, 10.8, 0, concY / 2, 14.6, mats.bowlingCarpet, 'Floor_RaisedConcourseCarpet', false, true);

  // Raised West Bar & Grille Platform (x = -20.0 to -14.2, z = -19.0 to 9.2)
  addBox(staticArch, 5.8, concY, 28.2, -17.1, concY / 2, -4.9, mats.bowlingCarpet, 'Floor_WestBarPlatform', false, true);

  // Raised East Arcade & Pro Shop Wing (x = 12.1 to 20.0, z = -19.0 to 9.2)
  addBox(staticArch, 7.9, concY, 28.2, 16.05, concY / 2, -4.9, mats.bowlingCarpet, 'Floor_EastArcadePlatform', false, true);

  // Crisp 2-Step Contoured Carpeted Stairs + Bullnose Brass Nosing connecting Raised Concourse down to Sunken Bowler Pit!
  const lowerTread = new THREE.Mesh(createPitStepGeometry(26.2), mats.bowlingCarpet);
  lowerTread.position.set(-1.05, 0.09, 9.02);
  lowerTread.receiveShadow = true;
  lowerTread.name = 'PitSteps_LowerTread';
  staticArch.add(lowerTread);
  const nosingGeo = createBullnoseNosingGeometry(26.2);
  const nosingLower = new THREE.Mesh(nosingGeo, mats.brassAccent);
  nosingLower.position.set(-1.05, 0.185, 8.85);
  nosingLower.name = 'PitSteps_BrassNosingLower';
  staticArch.add(nosingLower);
  const nosingUpper = new THREE.Mesh(nosingGeo, mats.brassAccent);
  nosingUpper.position.set(-1.05, 0.365, 9.22);
  nosingUpper.name = 'PitSteps_BrassNosingUpper';
  staticArch.add(nosingUpper);

  // Interior Painted Brick Walls & Walnut Wainscoting Accent with Molded Ogee Chair-Rail, Beveled Pilaster Stiles & Raised Millwork Bays
  addBox(staticArch, 0.14, 5.3, 39.0, -19.93, 2.65, 0.5, mats.interiorDrywall, 'IntWall_WestMain', false, true);
  addBox(staticArch, 0.14, 5.3, 39.0, 19.93, 2.65, 0.5, mats.interiorDrywall, 'IntWall_EastMain', false, true);
  addBox(staticArch, 0.08, 1.35, 38.2, -19.84, concY + 0.675, 0.7, mats.walnutPanel, 'IntWainscot_West');
  const chairRailGeo = createWainscotChairRailGeometry(38.2);
  const wainscotCapW = new THREE.Mesh(chairRailGeo, mats.cappingWood);
  wainscotCapW.position.set(-19.82, concY + 1.36, 0.7);
  wainscotCapW.name = 'IntWainscotCap_West';
  staticArch.add(wainscotCapW);
  const baseboardGeo = createBaseboardMoldingGeometry(38.2);
  const baseboardW = new THREE.Mesh(baseboardGeo, mats.darkAnodizedMetal);
  baseboardW.position.set(-19.83, concY + 0.065, 0.7);
  baseboardW.name = 'IntBaseboard_West';
  staticArch.add(baseboardW);
  addBox(staticArch, 0.08, 1.35, 38.2, 19.84, concY + 0.675, 0.7, mats.walnutPanel, 'IntWainscot_East');
  const wainscotCapE = new THREE.Mesh(chairRailGeo, mats.cappingWood);
  wainscotCapE.rotation.y = Math.PI;
  wainscotCapE.position.set(19.82, concY + 1.36, 0.7);
  wainscotCapE.name = 'IntWainscotCap_East';
  staticArch.add(wainscotCapE);
  const baseboardE = new THREE.Mesh(baseboardGeo, mats.darkAnodizedMetal);
  baseboardE.rotation.y = Math.PI;
  baseboardE.position.set(19.83, concY + 0.065, 0.7);
  baseboardE.name = 'IntBaseboard_East';
  staticArch.add(baseboardE);
  const stileGeo = createBeveledStileGeometry();
  const stileInst = new THREE.InstancedMesh(stileGeo, mats.cappingWood, 32);
  stileInst.name = 'Instanced_WainscotPilasterStiles';
  const wainscotBayGeo = createWainscotPanelBayGeometry(2.06, 0.88);
  const wainscotBayInst = new THREE.InstancedMesh(wainscotBayGeo, mats.cappingWood, 32);
  wainscotBayInst.name = 'Instanced_WainscotPanelBays';
  const sDummy = new THREE.Object3D();
  let sIdx = 0;
  let bIdx = 0;
  for (let sz = -17.5; sz <= 18.5 && sIdx < 30; sz += 2.4) {
    sDummy.position.set(-19.79, concY + 0.72, sz);
    sDummy.rotation.set(0, 0, 0);
    sDummy.updateMatrix();
    stileInst.setMatrixAt(sIdx++, sDummy.matrix);
    sDummy.position.set(19.79, concY + 0.72, sz);
    sDummy.rotation.set(0, Math.PI, 0);
    sDummy.updateMatrix();
    stileInst.setMatrixAt(sIdx++, sDummy.matrix);
    if (sz + 2.4 <= 18.5 && bIdx < 30) {
      const bayMidZ = sz + 1.2;
      sDummy.position.set(-19.795, concY + 0.71, bayMidZ);
      sDummy.rotation.set(0, 0, 0);
      sDummy.updateMatrix();
      wainscotBayInst.setMatrixAt(bIdx++, sDummy.matrix);
      sDummy.position.set(19.795, concY + 0.71, bayMidZ);
      sDummy.rotation.set(0, Math.PI, 0);
      sDummy.updateMatrix();
      wainscotBayInst.setMatrixAt(bIdx++, sDummy.matrix);
    }
  }
  stileInst.count = sIdx;
  stileInst.computeBoundingSphere();
  staticArch.add(stileInst);
  wainscotBayInst.count = bIdx;
  wainscotBayInst.computeBoundingSphere();
  staticArch.add(wainscotBayInst);

  // =========================================================================
  // 2. 12 FULL-LENGTH REGULATION OILED MAPLE LANES, GUTTERS, DIVIDERS & APPROACH
  // =========================================================================
  const laneLen = BOWLING_DIMS.foulLineZ - BOWLING_DIMS.pinDeckBackZ; // 20.6m total bed (60ft + pin deck)
  const laneMidZ = (BOWLING_DIMS.foulLineZ + BOWLING_DIMS.pinDeckBackZ) / 2; // -7.9
  const approachLen = BOWLING_DIMS.approachEndZ - BOWLING_DIMS.foulLineZ; // 3.4m
  const approachMidZ = (BOWLING_DIMS.approachEndZ + BOWLING_DIMS.foulLineZ) / 2; // +4.1

  // Dark sub-floor under all 12 lanes so zero seams ever show beneath gutters
  addBox(staticArch, 26.8, 0.12, 24.4, -1.05, -0.09, -6.2, mats.gutterDark, 'SubFloor_LanesBase', false, true);

  // True concave U-channel fiberglass gutter geometry (curves cleanly downward below lane rim!)
  const gutterRadius = BOWLING_DIMS.gutterWidth * 0.5;
  const gutterTroughGeo = new THREE.CylinderGeometry(
    gutterRadius,
    gutterRadius,
    laneLen,
    10,
    1,
    true,
    -Math.PI / 2,
    Math.PI,
  );
  gutterTroughGeo.rotateX(Math.PI / 2);

  const foulStripGeo = createFoulStripGeometry(BOWLING_DIMS.laneWidth + BOWLING_DIMS.gutterWidth * 2);
  const gutterLedTubeGeo = new THREE.CylinderGeometry(0.011, 0.011, laneLen - 1.2, 8);
  gutterLedTubeGeo.rotateX(Math.PI / 2);

  for (const lane of lanes) {
    // High-gloss 39-board maple bowling lane bed
    addBox(
      staticArch,
      BOWLING_DIMS.laneWidth,
      0.04,
      laneLen,
      lane.centerX,
      -0.005,
      laneMidZ,
      mats.mapleLane,
      `MapleLane_${lane.laneNumber}`,
      false,
      true,
    );

    // Flush beveled anodized aluminum foul-line transition threshold at foulLineZ
    const foulStrip = new THREE.Mesh(foulStripGeo, mats.darkAnodizedMetal);
    foulStrip.position.set(lane.centerX, 0.017, BOWLING_DIMS.foulLineZ);
    foulStrip.name = `FoulLineStrip_${lane.laneNumber}`;
    staticArch.add(foulStrip);

    // Sculpted concave left & right fiberglass gutters + cylindrical glowing LED gutter light-pipe tubes!
    for (const side of [-1, 1]) {
      const gx = lane.centerX + side * (BOWLING_DIMS.laneWidth / 2 + BOWLING_DIMS.gutterWidth / 2);
      const trough = new THREE.Mesh(gutterTroughGeo, mats.gutterDark);
      trough.position.set(gx, 0.014, laneMidZ);
      trough.receiveShadow = true;
      trough.name = `Gutter_L${lane.laneNumber}_${side < 0 ? 'W' : 'E'}`;
      staticArch.add(trough);
      const ledTube = new THREE.Mesh(gutterLedTubeGeo, mats.gutterLedStrip);
      ledTube.position.set(gx + side * 0.1, 0.012, laneMidZ + 0.4);
      ledTube.name = `GutterLED_L${lane.laneNumber}_${side < 0 ? 'W' : 'E'}`;
      staticArch.add(ledTube);
    }

    // Approach Maple Deck (seamless full-pair-width smooth maple in front of foul line)
    const inPairSpan = lanes.length > 1 ? Math.abs(lanes[1].centerX - lanes[0].centerX) : 1.78;
    addBox(
      staticArch,
      inPairSpan + 0.01,
      0.04,
      approachLen,
      lane.centerX,
      -0.005,
      approachMidZ,
      mats.approachMaple,
      `ApproachDeck_${lane.laneNumber}`,
      false,
      true,
    );
  }

  // Seamless maple approach bridge boards between lane pairs so zero carpet gaps interrupt the approach deck!
  const inPairSpan = lanes.length > 1 ? Math.abs(lanes[1].centerX - lanes[0].centerX) : 1.78;
  for (let p = 0; p < BOWLING_DIMS.lanePairCount - 1; p++) {
    const leftEdgeX = lanes[p * 2 + 1].centerX + inPairSpan * 0.5;
    const rightEdgeX = lanes[(p + 1) * 2].centerX - inPairSpan * 0.5;
    const gapW = rightEdgeX - leftEdgeX;
    if (gapW > 0.01) {
      addBox(
        staticArch,
        gapW + 0.015,
        0.04,
        approachLen,
        (leftEdgeX + rightEdgeX) * 0.5,
        -0.005,
        approachMidZ,
        mats.approachMaple,
        `ApproachDeck_PairBridge_${p + 1}`,
        false,
        true,
      );
    }
  }

  // Sculpted Crowned Walnut Capping Dividers with Round Chrome Top Bead + Optical Foul-Detector Pods between Lane Pairs
  const foulSensorPodGeo = createFoulSensorPodGeometry();
  const returnCappingGeo = createLaneCappingGeometry(0.22, 0.135, laneLen - 0.8);
  const pairDividerGeo = createLaneCappingGeometry(0.24, 0.155, laneLen - 0.5);
  const cappingBeadGeo = new THREE.CylinderGeometry(0.016, 0.016, laneLen - 0.85, 8);
  cappingBeadGeo.rotateX(Math.PI / 2);
  const dividerBeadGeo = new THREE.CylinderGeometry(0.018, 0.018, laneLen - 0.55, 8);
  dividerBeadGeo.rotateX(Math.PI / 2);
  const foulLedGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.095, 8);
  foulLedGeo.rotateZ(Math.PI / 2);
  for (let p = 0; p < BOWLING_DIMS.lanePairCount; p++) {
    const pairX = lanes[p * 2].pairCenterX;
    // Center crowned ball-return channel capping between the two lanes of a pair
    const retCap = new THREE.Mesh(returnCappingGeo, mats.cappingWood);
    retCap.position.set(pairX, 0.032, laneMidZ + 0.3);
    retCap.receiveShadow = true;
    retCap.name = `BallReturnChannel_Pair${p + 1}`;
    staticArch.add(retCap);
    const retTrim = new THREE.Mesh(cappingBeadGeo, mats.chromeMetal);
    retTrim.position.set(pairX, 0.108, laneMidZ + 0.3);
    retTrim.name = `BallReturnChannelTrim_Pair${p + 1}`;
    staticArch.add(retTrim);

    // Sculpted chamfered optical foul-line detector pod at foul line
    const foulPod = new THREE.Mesh(foulSensorPodGeo, mats.darkAnodizedMetal);
    foulPod.position.set(pairX, 0.085, BOWLING_DIMS.foulLineZ);
    foulPod.castShadow = true;
    foulPod.name = `FoulSensor_${p}`;
    staticArch.add(foulPod);
    const foulLed = new THREE.Mesh(foulLedGeo, mats.neonRedTube);
    foulLed.position.set(pairX, 0.155, BOWLING_DIMS.foulLineZ + 0.098);
    foulLed.name = `FoulSensorLED_${p}`;
    staticArch.add(foulLed);
    // Brushed chrome optical foul-beam emitter eye rings flanking each foul-line detector pod
    for (const sideEye of [-1, 1]) {
      const eyeRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.022, 0.0055, 8, 14),
        mats.chromeMetal,
      );
      eyeRing.rotation.y = Math.PI / 2;
      eyeRing.position.set(pairX + sideEye * 0.114, 0.145, BOWLING_DIMS.foulLineZ);
      staticArch.add(eyeRing);
    }

    // Sculpted crowned outer capping divider between pairs
    if (p < BOWLING_DIMS.lanePairCount - 1) {
      const midDivX = (pairX + lanes[(p + 1) * 2].pairCenterX) / 2;
      const divCap = new THREE.Mesh(pairDividerGeo, mats.cappingWood);
      divCap.position.set(midDivX, 0.042, laneMidZ + 0.2);
      divCap.receiveShadow = true;
      divCap.name = `PairDivider_${p + 1}`;
      staticArch.add(divCap);
      const divTrim = new THREE.Mesh(dividerBeadGeo, mats.chromeMetal);
      divTrim.position.set(midDivX, 0.128, laneMidZ + 0.2);
      divTrim.name = `PairDividerTrim_${p + 1}`;
      staticArch.add(divTrim);
    }
  }

  // =========================================================================
  // 3. BACKLIT DETROIT SKYLINE PINSETTER MASKING UNIT & ILLUMINATED PIN DECKS
  // =========================================================================
  const lanesTotalW = 24.4;
  const lanesCenterX = BOWLING_DIMS.lanesOriginX; // -1.6
  const maskZ = BOWLING_DIMS.maskingFrontZ; // -15.45

  // Illuminated Pin-Deck Back Wall & Sculpted Beveled Rubber Impact Cushions behind all 12 pin decks (z = -18.3)
  addBox(staticArch, lanesTotalW + 1.8, 5.2, 0.3, lanesCenterX, 2.6, -18.55, mats.darkAnodizedMetal, 'Pinsetter_BackPitWall');
  const pinRakeGeo = createPinRakeShieldGeometry(BOWLING_DIMS.laneWidth + 0.04);
  const pinCushionGeo = createPinCushionGeometry(BOWLING_DIMS.laneWidth + 0.08);
  const rakeTrimGeo = new THREE.CylinderGeometry(0.01, 0.01, BOWLING_DIMS.laneWidth + 0.02, 8);
  rakeTrimGeo.rotateZ(Math.PI / 2);
  for (const lane of lanes) {
    // Sculpted beveled rubber impact cushion curtain behind pins
    const cushion = new THREE.Mesh(pinCushionGeo, mats.gutterDark);
    cushion.position.set(lane.centerX, 0.52, -17.35);
    cushion.receiveShadow = true;
    cushion.name = `PinCushion_${lane.laneNumber}`;
    staticArch.add(cushion);
    // Sculpted curved pinsetter sweep rake shield suspended over pin deck (Lane 11 lowered mid-cycle!)
    const rakeY = lane.laneNumber === 11 ? 0.55 : 1.08;
    const rakeMesh = new THREE.Mesh(pinRakeGeo, mats.darkAnodizedMetal);
    rakeMesh.position.set(lane.centerX, rakeY, -15.42);
    rakeMesh.castShadow = true;
    rakeMesh.name = `PinRake_${lane.laneNumber}`;
    staticArch.add(rakeMesh);
    const rakeTrim = new THREE.Mesh(rakeTrimGeo, mats.brassAccent);
    rakeTrim.position.set(lane.centerX, rakeY, -15.34);
    rakeTrim.name = `PinRakeTrim_${lane.laneNumber}`;
    staticArch.add(rakeTrim);
  }

  // Dramatic Full-Width Backlit Pinsetter Masking Mural (y = 1.38 to 4.75, z = -15.45) with Sculpted Stepped-Brow Surround
  const maskingSurround = new THREE.Mesh(createMaskingSurroundGeometry(lanesTotalW + 1.38), mats.darkAnodizedMetal);
  maskingSurround.position.set(lanesCenterX, 3.1, maskZ - 0.2);
  maskingSurround.name = 'PinMasking_StructuralBox';
  staticArch.add(maskingSurround);
  const muralFace = new THREE.Mesh(new THREE.PlaneGeometry(lanesTotalW + 0.6, 3.18), mats.pinMaskingMuralMat);
  muralFace.position.set(lanesCenterX, 3.1, maskZ + 0.01);
  muralFace.name = 'PinMasking_DetroitSkylineMural';
  staticArch.add(muralFace);
  // Sculpted chamfered vertical end-fins framing the mural cleanly
  const maskSideFinGeo = createMaskingSideFinGeometry();
  const sideCapW = new THREE.Mesh(maskSideFinGeo, mats.darkAnodizedMetal);
  sideCapW.position.set(lanesCenterX - (lanesTotalW + 0.6) / 2 - 0.1, 3.1, maskZ - 0.03);
  sideCapW.name = 'PinMasking_SideCapW';
  staticArch.add(sideCapW);
  const sideCapE = new THREE.Mesh(maskSideFinGeo, mats.darkAnodizedMetal);
  sideCapE.position.set(lanesCenterX + (lanesTotalW + 0.6) / 2 + 0.1, 3.1, maskZ - 0.03);
  sideCapE.name = 'PinMasking_SideCapE';
  staticArch.add(sideCapE);

  // True Cylindrical Glass Neon Accent Tubes with Tapered Electrode End-Boots framing the top & bottom of the masking unit!
  const maskTopNeonGeo = new THREE.CylinderGeometry(0.042, 0.042, lanesTotalW + 1.5, 12);
  maskTopNeonGeo.rotateZ(Math.PI / 2);
  const maskTopNeon = new THREE.Mesh(maskTopNeonGeo, mats.neonRedTube);
  maskTopNeon.position.set(lanesCenterX, 4.78, maskZ + 0.05);
  maskTopNeon.name = 'PinMasking_TopNeonRed';
  staticArch.add(maskTopNeon);
  const maskBotNeonGeo = new THREE.CylinderGeometry(0.038, 0.038, lanesTotalW + 1.5, 12);
  maskBotNeonGeo.rotateZ(Math.PI / 2);
  const maskBotNeon = new THREE.Mesh(maskBotNeonGeo, mats.neonCyanTube);
  maskBotNeon.position.set(lanesCenterX, 1.42, maskZ + 0.05);
  maskBotNeon.name = 'PinMasking_BotNeonCyan';
  staticArch.add(maskBotNeon);
  const maskBootGeo = createNeonEndBootGeometry(0.042);
  const maskHalfSpan = (lanesTotalW + 1.5) * 0.5;
  for (const ny of [4.78, 1.42]) {
    for (const side of [-1, 1]) {
      const boot = new THREE.Mesh(maskBootGeo, mats.darkAnodizedMetal);
      boot.rotation.z = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      boot.position.set(lanesCenterX + side * maskHalfSpan, ny, maskZ + 0.05);
      staticArch.add(boot);
    }
  }

  // Continuous curved parabolic Pin-Deck Floodlight hood + cylindrical lamp tube right behind the masking lip!
  const pinFloodHood = new THREE.Mesh(createPinFloodHoodGeometry(lanesTotalW), mats.darkAnodizedMetal);
  pinFloodHood.position.set(lanesCenterX, 1.36, maskZ - 0.42);
  pinFloodHood.name = 'PinDeck_FloodReflectorHood';
  staticArch.add(pinFloodHood);
  const pinFloodTubeGeo = new THREE.CylinderGeometry(0.034, 0.034, lanesTotalW - 0.2, 10);
  pinFloodTubeGeo.rotateZ(Math.PI / 2);
  const pinFloodTube = new THREE.Mesh(pinFloodTubeGeo, mats.pinDeckFloodEmissive);
  pinFloodTube.position.set(lanesCenterX, 1.33, maskZ - 0.42);
  pinFloodTube.name = 'PinDeck_RecessedFloodBar';
  staticArch.add(pinFloodTube);

  interiorRoot.add(staticArch);

  // =========================================================================
  // 4. CEILING BAFFLES, EXPOSED TRUSSES, LIGHTING TROFFERS & DETROIT LEAGUE BANNERS
  // =========================================================================
  const ceilingFixturesGroup = new THREE.Group();
  ceilingFixturesGroup.name = 'Fixtures_CeilingBaffles_Trusses_Banners';

  // Acoustic drop ceiling plane (y = 5.25)
  addBox(ceilingFixturesGroup, 39.8, 0.12, 38.8, 0, BOWLING_DIMS.ceilingY + 0.08, 0.5, mats.acousticCeiling, 'Ceiling_AcousticGrid', false, true);

  // Exposed dark steel rolled I-beam roof trusses + sculpted walnut baffles + parabolic linear shrouds, curved lenses & beveled troffers!
  const louverGeo = createParabolicLouverGeometry();
  const louverInst = new THREE.InstancedMesh(louverGeo, mats.darkAnodizedMetal, 140);
  louverInst.name = 'Instanced_LaneLightParabolicLouvers';
  const lDummy = new THREE.Object3D();
  let lIdx = 0;
  const roofIBeamGeo = createSteelIBeamGeometry(39.6);
  const acousticBaffleGeo = createAcousticBaffleGeometry(24.2);
  const baffleBrassBeadGeo = new THREE.CylinderGeometry(0.014, 0.014, 24.15, 8);
  baffleBrassBeadGeo.rotateZ(Math.PI / 2);
  const linearHousingGeo = createLinearFixtureHousingGeometry(23.0);
  const linearLensGeo = createCurvedDiffuserLensGeometry(22.8);
  const trofferBezelGeo = createTrofferBezelGeometry(3.32, 0.5);
  const trofferLensGeo = createCrownedTrofferLensGeometry(3.16, 0.38);
  for (const tz of [-13.0, -8.2, -3.4, 1.4, 6.2, 11.2, 16.2]) {
    const beam = new THREE.Mesh(roofIBeamGeo, mats.ceilingTrussSteel);
    beam.position.set(0, BOWLING_DIMS.ceilingY - 0.16, tz);
    beam.name = `RoofTruss_Beam_${tz}`;
    ceilingFixturesGroup.add(beam);
    // Sculpted stepped-chamfer walnut acoustic baffle valence + brass bottom accent bead + chamfered parabolic shroud + curved frosted diffuser!
    if (tz <= 6.5) {
      const baffle = new THREE.Mesh(acousticBaffleGeo, mats.walnutPanel);
      baffle.position.set(lanesCenterX, 4.78, tz);
      baffle.name = `LaneAcousticBaffle_${tz}`;
      ceilingFixturesGroup.add(baffle);
      const baffleBead = new THREE.Mesh(baffleBrassBeadGeo, mats.brassAccent);
      baffleBead.position.set(lanesCenterX, 4.582, tz);
      baffleBead.name = `LaneBaffleBrassBead_${tz}`;
      ceilingFixturesGroup.add(baffleBead);
      const housing = new THREE.Mesh(linearHousingGeo, mats.darkAnodizedMetal);
      housing.position.set(lanesCenterX, 4.615, tz + 0.18);
      housing.name = `LaneLightHousing_${tz}`;
      ceilingFixturesGroup.add(housing);
      const lens = new THREE.Mesh(linearLensGeo, mats.warmLampEmissive);
      lens.position.set(lanesCenterX, 4.585, tz + 0.18);
      lens.name = `LaneLinearLight_${tz}`;
      ceilingFixturesGroup.add(lens);
      for (let lx = lanesCenterX - 11.0; lx <= lanesCenterX + 11.0 && lIdx < 140; lx += 0.92) {
        lDummy.position.set(lx, 4.575, tz + 0.18);
        lDummy.updateMatrix();
        louverInst.setMatrixAt(lIdx++, lDummy.matrix);
      }
    } else {
      // Concourse beveled recessed linear LED troffers with hollow anodized bezel frames & crowned prismatic diffusers
      for (const lx of [-12.0, -3.0, 6.0, 14.0]) {
        const tBezel = new THREE.Mesh(trofferBezelGeo, mats.darkAnodizedMetal);
        tBezel.position.set(lx, BOWLING_DIMS.ceilingY - 0.035, tz);
        tBezel.name = `ConcourseTrofferFrame_${lx}_${tz}`;
        ceilingFixturesGroup.add(tBezel);
        const tLens = new THREE.Mesh(trofferLensGeo, mats.warmLampEmissive);
        tLens.position.set(lx, BOWLING_DIMS.ceilingY - 0.04, tz);
        tLens.name = `ConcourseTroffer_${lx}_${tz}`;
        ceilingFixturesGroup.add(tLens);
      }
    }
  }
  louverInst.count = lIdx;
  louverInst.computeBoundingSphere();
  ceilingFixturesGroup.add(louverInst);

  // Twin Galvanized Spiral HVAC Ducts with fabricated seam flanges, curved steel clevis saddle hangers & air-supply diffuser collars
  const ductGeo = new THREE.CylinderGeometry(0.28, 0.28, 35.0, 16);
  ductGeo.rotateX(Math.PI / 2);
  const flangeGeo = new THREE.TorusGeometry(0.295, 0.018, 6, 16);
  const clevisHangerGeo = createHvacClevisHangerGeometry();
  const hvacDiffuserGeo = createHvacDiffuserCollarGeometry();
  const hvacLouverBarGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.56, 6);
  hvacLouverBarGeo.rotateX(Math.PI / 2);
  for (const dx of [-15.2, 14.4]) {
    const duct = new THREE.Mesh(ductGeo, mats.hvacDuct);
    duct.position.set(dx, 4.72, 1.0);
    duct.name = `Ceiling_SpiralHVAC_${dx < 0 ? 'W' : 'E'}`;
    ceilingFixturesGroup.add(duct);
    for (let fz = -14.0; fz <= 16.0; fz += 3.0) {
      const ring = new THREE.Mesh(flangeGeo, mats.darkAnodizedMetal);
      ring.position.set(dx, 4.72, fz);
      ceilingFixturesGroup.add(ring);
      const hanger = new THREE.Mesh(clevisHangerGeo, mats.ceilingTrussSteel);
      hanger.position.set(dx, 4.72, fz);
      hanger.name = `HVACStrap_${dx}_${fz}`;
      ceilingFixturesGroup.add(hanger);
    }
    const inwardDir = dx < 0 ? 1 : -1;
    for (const dz of [-9.5, -3.5, 2.5, 8.5, 14.5]) {
      const diffGroup = new THREE.Group();
      diffGroup.position.set(dx + inwardDir * 0.225, 4.54, dz);
      diffGroup.rotation.z = inwardDir * -0.58;
      diffGroup.name = `HVACDiffuser_${dx < 0 ? 'W' : 'E'}_${dz}`;
      diffGroup.add(new THREE.Mesh(hvacDiffuserGeo, mats.darkAnodizedMetal));
      for (const lvOff of [-0.026, 0.0, 0.026]) {
        const vane = new THREE.Mesh(hvacLouverBarGeo, mats.hvacDuct);
        vane.position.set(inwardDir * 0.012, lvOff, 0);
        diffGroup.add(vane);
      }
      ceilingFixturesGroup.add(diffGroup);
    }
  }

  // 4 Iconic Hanging Detroit "300 CLUB · MOTOR CITY CLASSIC LEAGUE" Draped Cloth Banners on Turned Ringed Brass Rods with Finials
  const bannerClothGeo = createDrapedBannerGeometry(1.32, 1.16);
  const bannerRodGeo = createBannerRodGeometry(1.46);
  const bannerFinialGeo = createBannerFinialGeometry();
  for (const [bx, bz] of [
    [-10.2, 9.8],
    [-3.4, 9.8],
    [3.4, 9.8],
    [10.2, 9.8],
  ]) {
    const banner = new THREE.Mesh(bannerClothGeo, mats.leagueBannerMat);
    banner.position.set(bx, 4.34, bz);
    banner.name = `LeagueBanner_${bx}`;
    const bannerBack = new THREE.Mesh(bannerClothGeo, mats.leagueBannerMat);
    bannerBack.position.set(bx, 4.34, bz - 0.022);
    bannerBack.rotation.y = Math.PI;
    ceilingFixturesGroup.add(banner);
    ceilingFixturesGroup.add(bannerBack);
    const rod = new THREE.Mesh(bannerRodGeo, mats.brassAccent);
    rod.position.set(bx, 4.94, bz - 0.01);
    rod.name = `BannerRod_${bx}`;
    ceilingFixturesGroup.add(rod);
    for (const fSide of [-1, 1]) {
      const finial = new THREE.Mesh(bannerFinialGeo, mats.brassAccent);
      finial.rotation.z = fSide > 0 ? -Math.PI / 2 : Math.PI / 2;
      finial.position.set(bx + fSide * 0.72, 4.94, bz - 0.01);
      ceilingFixturesGroup.add(finial);
    }
  }

  // True Cylindrical Glass Neon Ribbon Coves running along the West & East Upper Interior Walls
  // Framed inside sculpted walnut-and-brass architectural uplight cove valances + turned standoffs & electrode boots!
  const wallNeonGeo = new THREE.CylinderGeometry(0.036, 0.036, 32.0, 12);
  wallNeonGeo.rotateX(Math.PI / 2);
  const westNeon = new THREE.Mesh(wallNeonGeo, mats.neonAmberTube);
  westNeon.position.set(-19.79, 4.15, 0.5);
  westNeon.name = 'IntNeon_WestAmber';
  ceilingFixturesGroup.add(westNeon);
  const eastNeon = new THREE.Mesh(wallNeonGeo, mats.neonMagentaTube);
  eastNeon.position.set(19.79, 4.15, 0.5);
  eastNeon.name = 'IntNeon_EastMagenta';
  ceilingFixturesGroup.add(eastNeon);

  const coveValanceGeo = createNeonCoveValanceGeometry(32.5);
  const coveBrassStripGeo = new THREE.CylinderGeometry(0.011, 0.011, 32.5, 8);
  coveBrassStripGeo.rotateX(Math.PI / 2);
  const westCove = new THREE.Mesh(coveValanceGeo, mats.cappingWood);
  westCove.position.set(-19.86, 4.11, 0.5);
  westCove.name = 'IntNeonCove_WestValance';
  ceilingFixturesGroup.add(westCove);
  const westCoveTrim = new THREE.Mesh(coveBrassStripGeo, mats.brassAccent);
  westCoveTrim.position.set(-19.695, 4.165, 0.5);
  ceilingFixturesGroup.add(westCoveTrim);
  const eastCove = new THREE.Mesh(coveValanceGeo, mats.cappingWood);
  eastCove.rotation.y = Math.PI;
  eastCove.position.set(19.86, 4.11, 0.5);
  eastCove.name = 'IntNeonCove_EastValance';
  ceilingFixturesGroup.add(eastCove);
  const eastCoveTrim = new THREE.Mesh(coveBrassStripGeo, mats.brassAccent);
  eastCoveTrim.position.set(19.695, 4.165, 0.5);
  ceilingFixturesGroup.add(eastCoveTrim);

  const wallBootGeo = createNeonEndBootGeometry(0.036);
  for (const wx of [-19.79, 19.79]) {
    for (const endDir of [-1, 1]) {
      const wBoot = new THREE.Mesh(wallBootGeo, mats.darkAnodizedMetal);
      wBoot.rotation.x = endDir > 0 ? Math.PI / 2 : -Math.PI / 2;
      wBoot.position.set(wx, 4.15, 0.5 + endDir * 16.0);
      ceilingFixturesGroup.add(wBoot);
    }
  }
  const standoffGeo = createNeonStandoffGeometry();
  for (let nz = -14.5; nz <= 15.5; nz += 3.0) {
    const sw = new THREE.Mesh(standoffGeo, mats.darkAnodizedMetal);
    sw.rotation.z = -Math.PI / 2;
    sw.position.set(-19.93, 4.15, nz);
    ceilingFixturesGroup.add(sw);
    const se = new THREE.Mesh(standoffGeo, mats.darkAnodizedMetal);
    se.rotation.z = Math.PI / 2;
    se.position.set(19.93, 4.15, nz);
    ceilingFixturesGroup.add(se);
  }

  // Sculpted Mid-Century Double-Cone Brass Architectural Wall-Washer Sconces along West & East Brick Piers
  const sconceBackGeo = createSconceBackplateGeometry();
  const sconceConeGeo = createSconceDoubleConeGeometry();
  const sconceArmGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.11, 10);
  sconceArmGeo.rotateZ(Math.PI / 2);
  const sconceLensGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.016, 14);
  const sconceRimGeo = new THREE.TorusGeometry(0.088, 0.006, 8, 18);
  sconceRimGeo.rotateX(Math.PI / 2);
  const sconceWashGeo = new THREE.PlaneGeometry(1.18, 2.12);
  const sconceSpecs: Array<{ x: number; dir: number; zs: number[] }> = [
    { x: -19.86, dir: 1, zs: [-11.8, -8.2, -3.7, 5.25, 16.6] },
    { x: 19.86, dir: -1, zs: [-4.65, -0.5, 4.35, 15.6] },
  ];
  for (const wall of sconceSpecs) {
    for (const sz of wall.zs) {
      const sGroup = new THREE.Group();
      sGroup.position.set(wall.x, 2.95, sz);
      sGroup.name = `WallSconce_${wall.dir > 0 ? 'W' : 'E'}_${sz}`;
      // Silky additive double-parabolic tungsten light scallop washing the brick pier above & below each sconce
      const wash = new THREE.Mesh(sconceWashGeo, mats.sconceWashMat);
      wash.position.set(wall.dir * 0.015, 0, 0);
      wash.rotation.y = wall.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      wash.name = `WallSconceWash_${wall.dir > 0 ? 'W' : 'E'}_${sz}`;
      sGroup.add(wash);
      const bp = new THREE.Mesh(sconceBackGeo, mats.darkAnodizedMetal);
      if (wall.dir < 0) bp.rotation.y = Math.PI;
      sGroup.add(bp);
      const arm = new THREE.Mesh(sconceArmGeo, mats.brassAccent);
      arm.position.set(wall.dir * 0.06, 0, 0);
      sGroup.add(arm);
      const cone = new THREE.Mesh(sconceConeGeo, mats.brassAccent);
      cone.position.set(wall.dir * 0.13, 0, 0);
      cone.castShadow = true;
      sGroup.add(cone);
      for (const ly of [-0.205, 0.205]) {
        const lens = new THREE.Mesh(sconceLensGeo, mats.warmLampEmissive);
        lens.position.set(wall.dir * 0.13, ly, 0);
        sGroup.add(lens);
        const rim = new THREE.Mesh(sconceRimGeo, mats.darkAnodizedMetal);
        rim.position.set(wall.dir * 0.13, ly > 0 ? 0.222 : -0.222, 0);
        sGroup.add(rim);
      }
      ceilingFixturesGroup.add(sGroup);
    }
  }

  // Recessed Circular Spun-Brass Ceiling Downlight Cans over Bar Lounge, Front Desk & East Arcade Wing (InstancedMesh)
  const canBezelGeo = createRecessedCanBezelGeometry();
  const canLensGeo = new THREE.CylinderGeometry(0.066, 0.066, 0.014, 14);
  const canCoords: Array<[number, number]> = [
    // West Bar & Diner Booths aisle
    [-17.4, -5.4], [-17.4, -1.8], [-17.4, 1.8], [-17.4, 6.2], [-17.4, 9.8], [-17.4, 13.4], [-17.4, 16.8],
    // Front Desk & Pro Shop concourse wash
    [6.6, 13.4], [9.6, 13.4], [12.6, 13.4], [16.4, 13.8], [16.4, 17.2],
    // East Arcade, Pool & Trophy Case wing
    [17.6, -2.5], [17.6, 1.2], [17.6, 5.0], [17.6, 9.6], [14.6, 8.2],
  ];
  const canBezelInst = new THREE.InstancedMesh(canBezelGeo, mats.brassAccent, canCoords.length);
  canBezelInst.name = 'Instanced_CeilingDownlightBezels';
  const canLensInst = new THREE.InstancedMesh(canLensGeo, mats.warmLampEmissive, canCoords.length);
  canLensInst.name = 'Instanced_CeilingDownlightLenses';
  const cDummy = new THREE.Object3D();
  canCoords.forEach(([cx, cz], idx) => {
    cDummy.position.set(cx, BOWLING_DIMS.ceilingY + 0.002, cz);
    cDummy.rotation.set(0, 0, 0);
    cDummy.updateMatrix();
    canBezelInst.setMatrixAt(idx, cDummy.matrix);
    cDummy.position.set(cx, BOWLING_DIMS.ceilingY + 0.014, cz);
    cDummy.updateMatrix();
    canLensInst.setMatrixAt(idx, cDummy.matrix);
  });
  canBezelInst.computeBoundingSphere();
  canLensInst.computeBoundingSphere();
  ceilingFixturesGroup.add(canBezelInst);
  ceilingFixturesGroup.add(canLensInst);

  interiorRoot.add(ceilingFixturesGroup);

  // =========================================================================
  // 5. COMPOSITE HERO PROP GROUPS (Lanes/Pins/Seating, Bar Lounge, Front Desk/Arcade)
  // =========================================================================
  const lanesAndGearGroup = buildLanesAndBowlingGear(mats);
  const barAndLoungeGroup = buildDetroitBarAndLounge(mats);
  const arcadeAndDeskGroup = buildFrontDeskArcadeAndProShop(mats);
  const { restroomsGroup, restroomsCeilingGroup } = buildBowlingRestrooms(mats);

  arcadeAndDeskGroup.add(restroomsGroup);
  ceilingFixturesGroup.add(restroomsCeilingGroup);

  interiorRoot.add(lanesAndGearGroup);
  interiorRoot.add(barAndLoungeGroup);
  interiorRoot.add(arcadeAndDeskGroup);

  return {
    interiorRoot,
    ceilingFixturesGroup,
    lanesAndGearGroup,
    barAndLoungeGroup,
    arcadeAndDeskGroup,
  };
}
