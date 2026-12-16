import * as THREE from 'three';
import { FordPlantMaterials } from './fordPlantMaterials';

export type TruckBuildStage = 'biw_shell' | 'chassis_marriage' | 'trimmed' | 'finished';

/**
 * Shared geometry helpers ensuring bottom-center grounding & clean 3-12+ part composite silhouettes.
 */
function addShadowDisc(
  group: THREE.Group,
  mats: FordPlantMaterials,
  rx: number,
  rz: number,
  y = 0.015,
): void {
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 20), mats.aoCircleMat);
  disc.rotation.x = -Math.PI * 0.5;
  disc.scale.set(rx, rz, 1);
  disc.position.y = y;
  disc.name = `${group.name}_ContactAO`;
  group.add(disc);
}

/**
 * Multi-stage composite Ford F-Series crew-cab pickup truck (5.4m long x 2.02m wide x 1.92m tall).
 * Built with distinct ladder frame rails, axles, suspension coils, extruded cab silhouette,
 * sculpted pickup bed, grille + LED headlamps, windshield/side glazing, mirrors, and 4 alloy wheel assemblies.
 */
export function buildFordPickupTruck(
  mats: FordPlantMaterials,
  stage: TruckBuildStage,
  paintMat: THREE.MeshPhysicalMaterial,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const bodyMat = stage === 'biw_shell' ? mats.truckPrimerEcoat : paintMat;
  const wheelR = 0.42;
  const axleY = stage === 'biw_shell' ? 0.58 : wheelR;

  addShadowDisc(g, mats, 1.35, 3.05, 0.018);

  // 1. Primary Chassis Ladder Frame Rails & Crossmembers (visible in all stages)
  for (const fx of [-0.46, 0.46]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 4.95), mats.chassisFrameBlack);
    rail.position.set(fx, axleY + 0.08, 0);
    rail.castShadow = true;
    rail.receiveShadow = true;
    g.add(rail);
  }
  for (const cz of [-2.25, -1.35, 0.0, 1.45, 2.28]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.12, 0.14), mats.chassisFrameBlack);
    cross.position.set(0, axleY + 0.08, cz);
    g.add(cross);
  }

  // Front & rear live axles + differential pumpkin
  for (const az of [-1.62, 1.68]) {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.66, 12), mats.chassisFrameBlack);
    axle.rotation.z = Math.PI * 0.5;
    axle.position.set(0, axleY, az);
    g.add(axle);
  }
  const diff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mats.chassisFrameBlack);
  diff.position.set(0.08, axleY, 1.68);
  g.add(diff);

  // Engine block / EV drive unit sitting on front frame rails
  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.85), mats.conduitGalvanized);
  engineBlock.position.set(0, axleY + 0.34, -1.48);
  g.add(engineBlock);

  // 2. Sculpted Cab Lower Tub + Upper Greenhouse (ExtrudeGeometry side profile beveled)
  const cabShape = new THREE.Shape();
  // 2D shape: x maps to world Z (-2.42 front grille -> +0.30 rear cab), y maps to world Y
  cabShape.moveTo(-2.42, 0.58);
  cabShape.lineTo(-2.42, 1.24); // bold F-series vertical grille nose
  cabShape.lineTo(-1.34, 1.32); // sculpted hood line
  cabShape.lineTo(-0.82, 1.92); // raked windshield A-pillar
  cabShape.lineTo(0.24, 1.92); // crew cab roof
  cabShape.lineTo(0.3, 1.32); // rear cab window drop
  cabShape.lineTo(0.3, 0.58);
  cabShape.closePath();

  const cabGeo = new THREE.ExtrudeGeometry(cabShape, {
    depth: 1.84,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  // rotateY(-PI/2) maps (x, y, z) -> (-z, y, +x), keeping -2.42 at front (-Z) & +0.30 at rear (+Z)
  cabGeo.rotateY(-Math.PI * 0.5);
  cabGeo.translate(0.92, stage === 'biw_shell' ? 0.16 : 0.0, 0);
  const cabMesh = new THREE.Mesh(cabGeo, bodyMat);
  cabMesh.castShadow = true;
  cabMesh.receiveShadow = true;
  g.add(cabMesh);

  // Pickup Bed Sides, Tailgate & Tonneau Floor
  const bedOffsetY = stage === 'biw_shell' ? 0.16 : 0.0;
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.14, 2.08), mats.chassisFrameBlack);
  bedFloor.position.set(0, 0.66 + bedOffsetY, 1.38);
  g.add(bedFloor);

  for (const bx of [-0.88, 0.88]) {
    const bedSide = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 2.12), bodyMat);
    bedSide.position.set(bx, 1.0 + bedOffsetY, 1.38);
    bedSide.castShadow = true;
    bedSide.receiveShadow = true;
    g.add(bedSide);

    // Sculpted wheel-arch fender flares
    for (const fz of [-1.62, 1.68]) {
      const flare = new THREE.Mesh(
        new THREE.CylinderGeometry(0.49, 0.49, 0.14, 14, 1, false, 0, Math.PI),
        mats.chassisFrameBlack,
      );
      flare.rotation.z = Math.PI * 0.5;
      flare.rotation.x = Math.PI * 0.5;
      flare.position.set(bx * 1.08, axleY + 0.16, fz);
      g.add(flare);
    }
  }
  const tailgate = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.7, 0.14), bodyMat);
  tailgate.position.set(0, 1.0 + bedOffsetY, 2.38);
  tailgate.castShadow = true;
  g.add(tailgate);

  // 3. Glass & Trim (trimmed / finished stages)
  if (stage === 'trimmed' || stage === 'finished') {
    // Raked front windshield matching A-pillar slope (-1.34,1.32 -> -0.82,1.92)
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.72, 0.05), mats.truckGlass);
    windshield.position.set(0, 1.61, -1.07);
    windshield.rotation.x = -0.71;
    g.add(windshield);

    // Side cabin windows, B-pillar dividers & rear window
    for (const wx of [-0.96, 0.96]) {
      const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 1.02), mats.truckGlass);
      sideGlass.position.set(wx, 1.62, -0.3);
      g.add(sideGlass);

      const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.1), mats.chassisFrameBlack);
      bPillar.position.set(wx * 1.005, 1.62, -0.32);
      g.add(bPillar);

      // Chrome crew-cab door handles (front + rear doors)
      for (const hz of [-0.62, -0.04]) {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.14), mats.chromeHardware);
        handle.position.set(wx * 1.01, 1.15, hz);
        g.add(handle);
      }
    }
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.44, 0.05), mats.truckGlass);
    rearGlass.position.set(0, 1.61, 0.32);
    g.add(rearGlass);

    // Bold Ford front grille & chrome surround + Blue Oval badge
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.46, 0.1), mats.chassisFrameBlack);
    grille.position.set(0, 0.98, -2.47);
    g.add(grille);

    for (const barY of [0.88, 1.08]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 0.12), mats.chromeHardware);
      bar.position.set(0, barY, -2.48);
      g.add(bar);
    }
    const oval = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), mats.truckPaintBlue);
    oval.rotation.x = Math.PI * 0.5;
    oval.scale.set(1.45, 1.0, 0.72);
    oval.position.set(0, 0.98, -2.52);
    g.add(oval);

    // Front & rear bumpers + lower fog lamp bezels
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 0.2), mats.chromeHardware);
    frontBumper.position.set(0, 0.6, -2.5);
    g.add(frontBumper);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 0.18), mats.chromeHardware);
    rearBumper.position.set(0, 0.6, 2.48);
    g.add(rearBumper);

    const tailgateTrim = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.12, 0.04), mats.chromeHardware);
    tailgateTrim.position.set(0, 1.18, 2.46);
    g.add(tailgateTrim);

    // Side tow mirrors
    for (const mx of [-1.06, 1.06]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.14), mats.chassisFrameBlack);
      mirror.position.set(mx, 1.42, -0.78);
      g.add(mirror);
    }
  }

  // 4. Finished Stage: C-clamp LED headlamps, taillights & 4 wheel assemblies
  if (stage === 'finished' || stage === 'trimmed' || stage === 'chassis_marriage') {
    const wheelCoords: Array<[number, number]> = [
      [-0.92, -1.62],
      [0.92, -1.62],
      [-0.92, 1.68],
      [0.92, 1.68],
    ];
    for (const [wx, wz] of wheelCoords) {
      const wheelGrp = new THREE.Group();
      wheelGrp.position.set(wx, wheelR, wz);

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.28, 20), mats.tireRubber);
      tire.rotation.z = Math.PI * 0.5;
      tire.castShadow = true;
      wheelGrp.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.3, 14), mats.alloyRim);
      rim.rotation.z = Math.PI * 0.5;
      wheelGrp.add(rim);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.33, 10), mats.chassisFrameBlack);
      hub.rotation.z = Math.PI * 0.5;
      wheelGrp.add(hub);

      g.add(wheelGrp);
    }
  }

  if (stage === 'finished') {
    for (const hx of [-0.78, 0.78]) {
      const headlamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.08), mats.headlampLed);
      headlamp.position.set(hx, 0.98, -2.47);
      g.add(headlamp);

      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.08), mats.taillightRed);
      tail.position.set(hx * 1.1, 1.06, 2.45);
      g.add(tail);
    }
  }

  return g;
}

/**
 * 6-axis articulated FANUC-yellow industrial assembly robot on a bolted floor riser.
 */
export function buildArticulatedRobot(
  mats: FordPlantMaterials,
  endEffector: 'glass_suction' | 'weld_gun',
  baseAngle: number,
  armReachAngle: number,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.85, 0.85, 0.015);

  // Anchored heavy base plate & steel pedestal
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 1.05), mats.chassisFrameBlack);
  basePlate.position.y = 0.04;
  basePlate.receiveShadow = true;
  g.add(basePlate);

  const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.62, 16), mats.structuralSteel);
  riser.position.y = 0.39;
  riser.castShadow = true;
  g.add(riser);

  // Rotating turret waist (Axis 1)
  const turret = new THREE.Group();
  turret.position.y = 0.72;
  turret.rotation.y = baseAngle;
  g.add(turret);

  const waistDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.42, 16), mats.robotYellow);
  waistDrum.position.y = 0.21;
  waistDrum.castShadow = true;
  turret.add(waistDrum);

  const counterweight = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.56), mats.chassisFrameBlack);
  counterweight.position.set(0, 0.38, -0.34);
  turret.add(counterweight);

  // Shoulder clevis & lower arm (Axis 2)
  const shoulder = new THREE.Group();
  shoulder.position.set(0, 0.46, 0.06);
  shoulder.rotation.x = armReachAngle;
  turret.add(shoulder);

  const shoulderMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.64, 14), mats.chassisFrameBlack);
  shoulderMotor.rotation.z = Math.PI * 0.5;
  shoulder.add(shoulderMotor);

  const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.48, 0.32), mats.robotYellow);
  lowerArm.position.set(0, 0.74, 0);
  lowerArm.castShadow = true;
  shoulder.add(lowerArm);

  // Hydraulic counterbalance cylinder along lower arm
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.88, 10), mats.chromeHardware);
  piston.position.set(0.18, 0.48, -0.14);
  shoulder.add(piston);

  // Elbow & upper forearm (Axis 3)
  const elbow = new THREE.Group();
  elbow.position.set(0, 1.48, 0);
  elbow.rotation.x = 1.15 - armReachAngle * 0.75;
  shoulder.add(elbow);

  const elbowDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.44, 14), mats.chassisFrameBlack);
  elbowDrum.rotation.z = Math.PI * 0.5;
  elbow.add(elbowDrum);

  const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 1.38, 12), mats.robotYellow);
  forearm.rotation.x = Math.PI * 0.5;
  forearm.position.set(0, 0.06, 0.69);
  forearm.castShadow = true;
  elbow.add(forearm);

  // Flexible dress-pack cable conduit curving along upper arm
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, -0.25, -0.1),
    new THREE.Vector3(-0.24, 0.35, 0.32),
    new THREE.Vector3(-0.14, 0.14, 1.15),
  ]);
  const cableMesh = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 12, 0.036, 8, false), mats.tireRubber);
  elbow.add(cableMesh);

  // End-of-arm tooling (Axis 6 wrist)
  const wrist = new THREE.Group();
  wrist.position.set(0, 0.06, 1.38);
  elbow.add(wrist);

  const wristFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 12), mats.chassisFrameBlack);
  wristFlange.rotation.x = Math.PI * 0.5;
  wrist.add(wristFlange);

  if (endEffector === 'glass_suction') {
    // Vacuum suction spider frame holding an F-150 windshield pane
    const frameH = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.06), mats.alloyRim);
    frameH.position.set(0, 0, 0.14);
    wrist.add(frameH);
    const frameV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.06), mats.alloyRim);
    frameV.position.set(0, 0, 0.14);
    wrist.add(frameV);

    for (const sx of [-0.46, 0.46]) {
      for (const sy of [-0.18, 0.18]) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.04, 0.08, 10), mats.tireRubber);
        cup.rotation.x = Math.PI * 0.5;
        cup.position.set(sx, sy, 0.2);
        wrist.add(cup);
      }
    }
    const windshieldPane = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.64, 0.035), mats.truckGlass);
    windshieldPane.position.set(0, 0, 0.25);
    wrist.add(windshieldPane);
  } else {
    // Servo spot-weld C-gun with copper electrode arms
    const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.42), mats.structuralSteel);
    gunBody.position.set(0, 0, 0.22);
    wrist.add(gunBody);
    const upperTip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 8), mats.robotYellow);
    upperTip.position.set(0, 0.14, 0.42);
    wrist.add(upperTip);
    const lowerTip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 8), mats.robotYellow);
    lowerTip.position.set(0, -0.14, 0.42);
    wrist.add(lowerTip);
  }

  return g;
}

/**
 * Overhead Power-and-Free Monorail Carrier trolley with curved C-hook carrying a painted truck body shell.
 */
export function buildOverheadMonorailCarrier(
  mats: FordPlantMaterials,
  paintMat: THREE.MeshPhysicalMaterial,
  trackY: number,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Dual rail trolley trucks riding inside the I-beam flange
  for (const tz of [-0.85, 0.85]) {
    const trolley = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.34), mats.safetyYellow);
    trolley.position.set(0, trackY - 0.14, tz);
    g.add(trolley);
  }
  const loadBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 2.2), mats.structuralSteel);
  loadBar.position.set(0, trackY - 0.3, 0);
  g.add(loadBar);

  // Twin curved steel C-hooks dropping down to cradle the truck cab
  for (const hz of [-0.8, 0.8]) {
    const drop = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.95, 0.12), mats.robotYellow);
    drop.position.set(0.95, trackY - 1.32, hz);
    g.add(drop);
    const topArm = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.1, 0.12), mats.robotYellow);
    topArm.position.set(0.48, trackY - 0.36, hz);
    g.add(topArm);
    const cradle = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.12), mats.robotYellow);
    cradle.position.set(0.24, trackY - 2.26, hz);
    g.add(cradle);
  }

  // Sculpted Crew-Cab shell suspended inside the C-hook cradle
  const monoShape = new THREE.Shape();
  monoShape.moveTo(-1.15, 0.0);
  monoShape.lineTo(-1.15, 0.55);
  monoShape.lineTo(-0.78, 1.12);
  monoShape.lineTo(1.02, 1.12);
  monoShape.lineTo(1.12, 0.55);
  monoShape.lineTo(1.12, 0.0);
  monoShape.closePath();

  const monoGeo = new THREE.ExtrudeGeometry(monoShape, {
    depth: 1.78,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  monoGeo.rotateY(-Math.PI * 0.5);
  monoGeo.translate(0.89, trackY - 2.15, 0);
  const cabBody = new THREE.Mesh(monoGeo, paintMat);
  cabBody.castShadow = true;
  g.add(cabBody);

  // Dark window opening cutouts on monorail shell before glazing
  for (const wx of [-0.92, 0.92]) {
    const winCut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 1.05), mats.chassisFrameBlack);
    winCut.position.set(wx, trackY - 1.32, 0.12);
    g.add(winCut);
  }
  const frontCut = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 0.05), mats.chassisFrameBlack);
  frontCut.position.set(0, trackY - 1.32, -0.96);
  frontCut.rotation.x = -0.58;
  g.add(frontCut);

  return g;
}

/**
 * Articulated 1.75m Assembly Plant Worker / Quality Inspector in Ford navy, hi-vis vest, hard hat & safety boots.
 */
export function buildPlantWorker(
  mats: FordPlantMaterials,
  role: 'operator' | 'supervisor' | 'qa_tech',
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.34, 0.34, 0.015);

  const skinMat = role === 'qa_tech' ? mats.skinToneB : mats.skinToneA;
  const hatMat = role === 'supervisor' ? mats.hardHatWhite : mats.hardHatYellow;

  // Boots + Work Trousers
  for (const lx of [-0.1, 0.1]) {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.24), mats.bootDark);
    boot.position.set(lx, 0.05, 0.04);
    g.add(boot);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.06, 0.78, 10), mats.workerDenim);
    leg.position.set(lx, 0.47, 0);
    leg.castShadow = true;
    g.add(leg);
  }

  // Torso (Ford navy shirt + hi-vis vest overlay)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.155, 0.56, 12), mats.workerNavy);
  torso.position.set(0, 1.14, 0);
  torso.castShadow = true;
  g.add(torso);

  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.165, 0.44, 12), mats.vestHiVis);
  vest.position.set(0, 1.15, 0);
  g.add(vest);

  // Arms reaching forward toward torque station or tablet
  for (const ax of [-0.22, 0.22]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.52, 8), mats.workerNavy);
    arm.position.set(ax, 1.18, 0.14);
    arm.rotation.x = -0.68;
    g.add(arm);
  }

  if (role === 'qa_tech' || role === 'supervisor') {
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.18), mats.oeeMonitorMat);
    tablet.position.set(0, 1.04, 0.34);
    tablet.rotation.x = 0.35;
    g.add(tablet);
  } else {
    // DC electric pistol-grip torque wrench
    const tool = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.26), mats.chromeHardware);
    tool.position.set(0.16, 1.04, 0.36);
    g.add(tool);
  }

  // Head + Hard Hat with Brim
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), skinMat);
  head.position.set(0, 1.56, 0);
  head.castShadow = true;
  g.add(head);

  const hatDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hatMat,
  );
  hatDome.position.set(0, 1.61, 0);
  g.add(hatDome);

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.15, 0.022, 14), hatMat);
  brim.position.set(0, 1.61, 0.03);
  g.add(brim);

  return g;
}

/**
 * Autonomous Guided Vehicle (AGV) Tugger with blue safety projection disc & towed kitting parts cart.
 */
export function buildAgvTugger(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.65, 1.1, 0.015);

  // Projected blue floor safety warning spotlight ahead of AGV
  const blueSpot = new THREE.Mesh(new THREE.CircleGeometry(0.45, 16), mats.agvFloorSpotMat);
  blueSpot.rotation.x = -Math.PI * 0.5;
  blueSpot.position.set(0, 0.02, -1.55);
  g.add(blueSpot);

  // Tugger body chassis
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 1.65), mats.safetyYellow);
  deck.position.set(0, 0.2, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.12, 0.18), mats.chassisFrameBlack);
  bumper.position.set(0, 0.14, -0.84);
  g.add(bumper);

  // LIDAR laser scanner dome + upright mast
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.26), mats.structuralSteel);
  mast.position.set(0, 0.72, -0.48);
  mast.castShadow = true;
  g.add(mast);

  const lidar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 12), mats.beaconRedMat);
  lidar.position.set(0, 1.2, -0.48);
  g.add(lidar);

  for (const wx of [-0.42, 0.42]) {
    for (const wz of [-0.55, 0.55]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 12), mats.tireRubber);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(wx, 0.11, wz);
      g.add(wheel);
    }
  }

  return g;
}

/**
 * Rolling line-side kitting / subassembly parts cart carrying neatly stacked truck components.
 */
export function buildKittingCart(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.65, 0.95, 0.015);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 1.48), mats.structuralSteel);
  frame.position.set(0, 0.18, 0);
  g.add(frame);

  for (const cx of [-0.46, 0.46]) {
    for (const cz of [-0.68, 0.68]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 10), mats.tireRubber);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(cx, 0.075, cz);
      g.add(wheel);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.1, 0.05), mats.conduitGalvanized);
      post.position.set(cx, 0.74, cz);
      g.add(post);
    }
  }

  // Two slotted shelves loaded with molded automotive trim bins & harnesses
  for (const sy of [0.58, 1.05]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 1.42), mats.diamondPlate);
    shelf.position.set(0, sy, 0);
    g.add(shelf);

    for (const bz of [-0.42, 0.02, 0.45]) {
      const bin = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.28, 0.36),
        bz === 0.02 ? mats.truckPaintBlue : mats.chassisFrameBlack,
      );
      bin.position.set(0, sy + 0.16, bz);
      bin.castShadow = true;
      g.add(bin);
    }
  }

  return g;
}

/**
 * Heavy-duty line-side parts flow rack stocked with tote bins and wheel/tire sub-pallets.
 */
export function buildPartsFlowRack(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const rackW = 1.45;
  const rackH = 2.25;
  const rackD = 3.4;

  for (const px of [-rackW * 0.46, rackW * 0.46]) {
    for (const pz of [-rackD * 0.47, 0, rackD * 0.47]) {
      const upright = new THREE.Mesh(new THREE.BoxGeometry(0.08, rackH, 0.08), mats.safetyYellow);
      upright.position.set(px, rackH * 0.5, pz);
      upright.castShadow = true;
      g.add(upright);
    }
  }

  for (const sy of [0.36, 1.05, 1.72]) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(rackW, 0.06, rackD), mats.conduitGalvanized);
    deck.position.set(0, sy, 0);
    deck.rotation.z = 0.06; // gravity flow angle toward line
    g.add(deck);

    for (let i = 0; i < 4; i++) {
      const bz = -1.2 + i * 0.8;
      const tote = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 0.36, 0.62),
        (i + Math.round(sy)) % 2 === 0 ? mats.structuralSteel : mats.truckPaintBlue,
      );
      tote.position.set(0, sy + 0.22, bz);
      tote.castShadow = true;
      g.add(tote);
    }
  }

  return g;
}

/**
 * Overhead Jib Torque-Arm Ergonomic Station flanking the moving skillet conveyor.
 */
export function buildTorqueArmStation(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.5, 0.5, 0.015);

  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.65, 12), mats.safetyYellow);
  column.position.set(0, 1.825, 0);
  column.castShadow = true;
  g.add(column);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.48), mats.chassisFrameBlack);
  base.position.y = 0.03;
  g.add(base);

  // Articulated jib boom extending toward assembly skillet
  const boom = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.14, 0.12), mats.robotYellow);
  boom.position.set(0.9, 3.45, 0);
  boom.castShadow = true;
  g.add(boom);

  // Retractable tool balancer cable & digital torque display box
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.42, 0.2), mats.structuralSteel);
  box.position.set(0.18, 1.55, 0.12);
  g.add(box);

  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.02), mats.oeeMonitorMat);
  screen.position.set(0.18, 1.62, 0.23);
  g.add(screen);

  const balancer = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.45, 6), mats.chromeHardware);
  balancer.position.set(1.65, 2.7, 0);
  g.add(balancer);

  const nutrunner = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8), mats.alloyRim);
  nutrunner.position.set(1.65, 1.92, 0);
  g.add(nutrunner);

  return g;
}

/**
 * Hydraulic Powertrain Decking / Chassis-to-Body Marriage Lift Straddle Arch.
 */
export function buildPowertrainDeckingLift(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Four heavy hydraulic portal uprights spanning across the skillet line
  for (const px of [-2.85, 2.85]) {
    for (const pz of [-2.2, 2.2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.4, 0.28), mats.safetyYellow);
      post.position.set(px, 2.2, pz);
      post.castShadow = true;
      g.add(post);
    }
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 4.7), mats.structuralSteel);
    sideBeam.position.set(px, 4.35, 0);
    g.add(sideBeam);
  }

  for (const pz of [-2.2, 2.2]) {
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.36, 0.3), mats.structuralSteel);
    crossBeam.position.set(0, 4.35, pz);
    crossBeam.castShadow = true;
    g.add(crossBeam);
  }

  // Twin pneumatic scissor cradles lifting powertrain under the body shell
  for (const lx of [-0.62, 0.62]) {
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.65, 10), mats.chromeHardware);
    ram.position.set(lx, 0.45, 0);
    g.add(ram);
  }

  return g;
}

/**
 * 19m Enclosed Ford Rouge Freight Auto-Rack Railcar on twin steel rail bogies for the West Rail Spur.
 */
export function buildAutoRackRailcar(
  mats: FordPlantMaterials,
  carMat: THREE.Material,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const carLen = 19.2;
  const carW = 3.1;
  const deckY = 1.08;

  // Heavy underframe sill beam & end couplers
  const sill = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.34, carLen + 0.6), mats.chassisFrameBlack);
  sill.position.y = deckY;
  sill.castShadow = true;
  g.add(sill);

  // Twin steel railroad bogies (4 axles, 8 flanged steel wheels)
  for (const bz of [-6.8, 6.8]) {
    const bolster = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.28, 2.4), mats.chassisFrameBlack);
    bolster.position.set(0, 0.56, bz);
    g.add(bolster);
    for (const wz of [-0.85, 0.85]) {
      for (const wx of [-0.95, 0.95]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14), mats.alloyRim);
        wheel.rotation.z = Math.PI * 0.5;
        wheel.position.set(wx, 0.42, bz + wz);
        g.add(wheel);
      }
    }
  }

  // Enclosed corrugated steel auto-rack body & roof ribs
  const body = new THREE.Mesh(new THREE.BoxGeometry(carW, 4.15, carLen), carMat);
  body.position.y = deckY + 2.25;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(carW + 0.12, 0.26, carLen + 0.1), mats.corrugatedMetal);
  roofCap.position.y = deckY + 4.42;
  g.add(roofCap);

  // Vertical exterior steel stiffening ribs along both sides
  for (let rz = -8.4; rz <= 8.4; rz += 2.1) {
    for (const rx of [-carW * 0.5 - 0.04, carW * 0.5 + 0.04]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.1, 0.12), mats.structuralSteel);
      rib.position.set(rx, deckY + 2.25, rz);
      g.add(rib);
    }
  }

  // End safety ladders & yellow grab-iron markings
  for (const ez of [-carLen * 0.5 - 0.06, carLen * 0.5 + 0.06]) {
    const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.8, 0.08), mats.safetyYellow);
    ladder.position.set(0.9, deckY + 2.15, ez);
    g.add(ladder);
  }

  return g;
}

/**
 * Automated Wheel & Tire Subassembly Carousel Rack beside the chassis zone.
 */
export function buildTireStackCarousel(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.18, 16), mats.structuralSteel);
  base.position.y = 0.09;
  g.add(base);

  const centerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 2.55, 12), mats.safetyYellow);
  centerPost.position.y = 1.35;
  centerPost.castShadow = true;
  g.add(centerPost);

  for (const sy of [0.55, 1.32, 2.08]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.06, 16), mats.diamondPlate);
    ring.position.y = sy;
    g.add(ring);

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), mats.tireRubber);
      tire.position.set(Math.cos(ang) * 0.65, sy + 0.16, Math.sin(ang) * 0.65);
      tire.castShadow = true;
      g.add(tire);
    }
  }

  return g;
}

