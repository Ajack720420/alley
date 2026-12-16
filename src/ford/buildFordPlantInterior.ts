import * as THREE from 'three';
import { FORD_DIMS } from './fordPlantSpecs';
import { FordPlantMaterials } from './fordPlantMaterials';
import {
  buildAgvTugger,
  buildArticulatedRobot,
  buildFordPickupTruck,
  buildKittingCart,
  buildOverheadMonorailCarrier,
  buildPartsFlowRack,
  buildPlantWorker,
  buildPowertrainDeckingLift,
  buildTireStackCarousel,
  buildTorqueArmStation,
} from './fordPlantProps';

export interface BuiltFordInterior {
  interiorRoot: THREE.Group;
  highBayFixturesGroup: THREE.Group;
  vehiclesGroup: THREE.Group;
  robotsAndWorkersGroup: THREE.Group;
  mezzanineAndGearGroup: THREE.Group;
}

export function buildFordPlantInterior(mats: FordPlantMaterials): BuiltFordInterior {
  const interiorRoot = new THREE.Group();
  interiorRoot.name = 'FordPlant_Interior_Root';

  const highBayFixturesGroup = new THREE.Group();
  highBayFixturesGroup.name = 'Static_Interior_HighBayFixturesAndMEP';
  interiorRoot.add(highBayFixturesGroup);

  const vehiclesGroup = new THREE.Group();
  vehiclesGroup.name = 'Props_AssemblyLine_Vehicles';
  interiorRoot.add(vehiclesGroup);

  const robotsAndWorkersGroup = new THREE.Group();
  robotsAndWorkersGroup.name = 'Props_Robotics_And_PlantWorkers';
  interiorRoot.add(robotsAndWorkersGroup);

  const mezzanineAndGearGroup = new THREE.Group();
  mezzanineAndGearGroup.name = 'Props_CatwalkMezzanine_And_Logistics';
  interiorRoot.add(mezzanineAndGearGroup);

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
  // 1. 110M SEALED EPOXY ASSEMBLY FLOOR + DUAL-LINE OSHA WALKWAY STRIPING
  // =========================================================================
  const floor = new THREE.Mesh(new THREE.BoxGeometry(109.6, 0.16, 109.6), mats.epoxyFloor);
  floor.position.set(0, -0.08, 0);
  floor.receiveShadow = true;
  floor.name = 'Interior_SealedEpoxyFloor';
  interiorRoot.add(floor);

  // Continuous OSHA Yellow/Black safety walkway ribbons flanking Line 1, Line 2 & Logistics aisles
  for (const tx of [-24.5, -11.4, -4.6, 4.6, 11.4, 24.5]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 102.0), mats.safetyTape);
    strip.rotation.x = -Math.PI * 0.5;
    strip.position.set(tx, 0.012, 0);
    interiorRoot.add(strip);
  }
  // Cross-aisle pedestrian crossings across the 102m floor
  for (const cz of [-26.0, -6.0, 14.0, 34.0]) {
    for (const cx of [-18.0, 0.0, 18.0]) {
      const cross = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 0.26), mats.safetyTape);
      cross.rotation.x = -Math.PI * 0.5;
      cross.position.set(cx, 0.014, cz);
      interiorRoot.add(cross);
    }
  }

  // =========================================================================
  // 2. STRUCTURAL H-COLUMNS, WARREN STEEL ROOF TRUSSES, DUCTS & HIGH-BAY LEDS
  // =========================================================================
  const colTopY = FORD_DIMS.eaveY; // 13.0m
  for (const cx of FORD_DIMS.columnRowXs) {
    for (const cz of FORD_DIMS.columnRowZs) {
      addBox(interiorRoot, 0.44, colTopY, 0.1, cx, colTopY * 0.5, cz, mats.structuralSteel);
      addBox(interiorRoot, 0.1, colTopY, 0.44, cx, colTopY * 0.5, cz, mats.structuralSteel);
      addBox(interiorRoot, 0.56, 1.35, 0.56, cx, 0.675, cz, mats.safetyYellow);
    }

    // Longitudinal Steel Crane & Truss Girders along 109m Z
    addBox(highBayFixturesGroup, 0.34, 0.54, 108.8, cx, FORD_DIMS.trussBottomY + 0.27, 0, mats.structuralSteel);
  }

  // Mount Safety Standard Wall Posters onto aisle columns (clear of central 36m span)
  for (const [px, pz, rotY] of [
    [-17.71, 13.5, Math.PI * 0.5],
    [17.71, -13.5, -Math.PI * 0.5],
    [-17.71, 0.0, Math.PI * 0.5],
  ] as const) {
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.96), mats.safetyPosterMat);
    poster.position.set(px, 2.3, pz);
    poster.rotation.y = rotY;
    interiorRoot.add(poster);
  }

  // Full-Span (108m) Warren Steel Roof Trusses across every Z column row
  const trussBottomY = FORD_DIMS.trussBottomY; // 11.4m
  const trussTopY = FORD_DIMS.eaveY - 0.15; // 12.85m
  for (const tz of FORD_DIMS.columnRowZs) {
    addBox(highBayFixturesGroup, 108.0, 0.2, 0.22, 0, trussBottomY, tz, mats.trussSteelLight);
    addBox(highBayFixturesGroup, 108.0, 0.2, 0.22, 0, trussTopY, tz, mats.trussSteelLight);
    for (let x = -50.4; x <= 50.4; x += 4.2) {
      addBox(highBayFixturesGroup, 0.11, trussTopY - trussBottomY, 0.12, x, (trussBottomY + trussTopY) * 0.5, tz, mats.trussSteelLight, false);
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.7, 0.1), mats.trussSteelLight);
      diag.position.set(x + 2.1, (trussBottomY + trussTopY) * 0.5, tz);
      diag.rotation.z = Math.round(x) % 8 === 0 ? 0.96 : -0.96;
      highBayFixturesGroup.add(diag);
    }
  }

  // Exposed Spiral Galvanized HVAC Ducts & Red Fire-Suppression Mains
  for (const dx of [-44.0, -22.0, 22.0, 44.0]) {
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 104.0, 14), mats.hvacDuct);
    duct.rotation.x = Math.PI * 0.5;
    duct.position.set(dx, 10.45, 0);
    highBayFixturesGroup.add(duct);
  }
  for (const fx of [-48.0, -29.0, -13.5, 0.0, 13.5, 29.0, 48.0]) {
    const firePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 105.0, 10), mats.firePipeRed);
    firePipe.rotation.x = Math.PI * 0.5;
    firePipe.position.set(fx, 10.95, 0);
    highBayFixturesGroup.add(firePipe);
  }

  // 28 Overhead LED High-Bay Fixtures (matching buildFordPlantLightAnchors positions!)
  const highBayY = trussBottomY - 0.35;
  const addHighBayFixture = (hx: number, hz: number) => {
    const housing = addBox(highBayFixturesGroup, 1.85, 0.18, 3.6, hx, highBayY + 0.1, hz, mats.structuralSteel, false);
    housing.name = `Fixture_HighBay_${Math.round(hx)}_${Math.round(hz)}`;
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 3.35), mats.highBayLedMat);
    lens.rotation.x = Math.PI * 0.5;
    lens.position.set(hx, highBayY, hz);
    highBayFixturesGroup.add(lens);
  };
  for (const hx of [-11.5, 0.0, 11.5]) {
    for (const hz of [-42.0, -25.0, -8.0, 9.0, 26.0, 42.0]) {
      addHighBayFixture(hx, hz);
    }
  }
  for (const bx of [-36.0, 36.0]) {
    for (const bz of [-40.0, -20.0, 0.0, 20.0, 40.0]) {
      addHighBayFixture(bx, bz);
    }
  }

  // 3 Overhead Power-and-Free Monorail Carrier I-Beam Tracks (Y = 7.4m)
  for (const mx of [-29.0, -15.2, 15.2]) {
    addBox(highBayFixturesGroup, 0.26, 0.38, 100.0, mx, FORD_DIMS.monorailY, 0, mats.safetyYellow);
    for (let hz = -44.0; hz <= 44.0; hz += 11.0) {
      addBox(highBayFixturesGroup, 0.12, 3.8, 0.12, mx, FORD_DIMS.monorailY + 2.0, hz, mats.structuralSteel, false);
    }
  }

  // Dual Illuminated LED Andon Production Scoreboard Gantry spanning Line 1 & Line 2 (Z = -12.0, Y = 7.6m)
  addBox(highBayFixturesGroup, 24.0, 0.3, 0.3, 0, 8.95, -12.0, mats.structuralSteel);
  for (const gx of [-11.4, 0.0, 11.4]) {
    addBox(highBayFixturesGroup, 0.16, 2.5, 0.16, gx, 10.2, -12.0, mats.structuralSteel, false);
  }
  for (const lineX of [FORD_DIMS.line1X, FORD_DIMS.line2X]) {
    addBox(highBayFixturesGroup, 9.4, 2.2, 0.28, lineX, 7.6, -12.0, mats.chassisFrameBlack);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.0), mats.andonBoardMat);
    front.position.set(lineX, 7.6, -11.84);
    highBayFixturesGroup.add(front);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.0), mats.andonBoardMat);
    back.rotation.y = Math.PI;
    back.position.set(lineX, 7.6, -12.16);
    highBayFixturesGroup.add(back);
  }

  // =========================================================================
  // 3. DUAL 102M MOVING SKILLET CONVEYOR LINES & DUAL LED QUALITY LIGHT TUNNELS
  // =========================================================================
  const skilletY = FORD_DIMS.skilletDeckY; // 0.16m
  const qtStart = FORD_DIMS.qualityTunnelStartZ; // -49.5
  const qtEnd = FORD_DIMS.qualityTunnelEndZ; // -35.5
  const qtLen = qtEnd - qtStart; // 14.0m
  const qtCenterZ = (qtStart + qtEnd) * 0.5; // -42.5
  const qtWidth = 6.4;
  const qtHeight = 4.4;

  for (const [idx, lineX] of [FORD_DIMS.line1X, FORD_DIMS.line2X].entries()) {
    const skilletDeck = addBox(
      interiorRoot,
      FORD_DIMS.skilletWidth,
      skilletY,
      FORD_DIMS.skilletLength,
      lineX,
      skilletY * 0.5,
      0,
      mats.skilletDeckMat,
    );
    skilletDeck.name = `Interior_MovingSkilletConveyor_Line${idx + 1}`;

    // Safety yellow edge curbs flanking each moving skillet deck
    for (const kx of [lineX - FORD_DIMS.skilletWidth * 0.5 - 0.12, lineX + FORD_DIMS.skilletWidth * 0.5 + 0.12]) {
      addBox(interiorRoot, 0.24, 0.2, FORD_DIMS.skilletLength, kx, 0.1, 0, mats.safetyYellow);
    }

    // LED Quality Light Tunnel spanning Z = -49.5 -> -35.5 centered on each line
    for (let r = 0; r <= 5; r++) {
      const rz = qtStart + (r / 5) * qtLen;
      for (const rx of [lineX - qtWidth * 0.5, lineX + qtWidth * 0.5]) {
        addBox(interiorRoot, 0.24, qtHeight, 0.24, rx, qtHeight * 0.5, rz, mats.structuralSteel);
      }
      addBox(interiorRoot, qtWidth + 0.28, 0.28, 0.24, lineX, qtHeight, rz, mats.structuralSteel);
    }
    addBox(interiorRoot, qtWidth + 0.3, 0.16, qtLen + 0.25, lineX, qtHeight + 0.15, qtCenterZ, mats.corrugatedMetal);
    for (const rx of [lineX - qtWidth * 0.5 - 0.08, lineX + qtWidth * 0.5 + 0.08]) {
      addBox(interiorRoot, 0.12, qtHeight - 0.2, qtLen + 0.15, rx, qtHeight * 0.5, qtCenterZ, mats.corrugatedMetal);
    }
    // Side + ceiling high-CRI zebra LED inspection strips
    for (const sx of [lineX - 2.88, lineX + 2.88]) {
      for (const sy of [1.15, 2.25, 3.35]) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, qtLen - 0.45), mats.qualityTunnelLedMat);
        strip.position.set(sx, sy, qtCenterZ);
        interiorRoot.add(strip);
      }
    }
    for (const tx of [lineX - 1.9, lineX, lineX + 1.9]) {
      const topStrip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, qtLen - 0.45), mats.qualityTunnelLedMat);
      topStrip.position.set(tx, qtHeight - 0.18, qtCenterZ);
      interiorRoot.add(topStrip);
    }
  }

  // =========================================================================
  // 4. 14 MULTI-STAGE FORD F-SERIES TRUCKS & 6 OVERHEAD MONORAIL CARRIERS
  // =========================================================================
  const line1Trucks: Array<{ z: number; stage: 'biw_shell' | 'chassis_marriage' | 'trimmed' | 'finished'; paint: THREE.MeshPhysicalMaterial; label: string }> = [
    { z: 42.0, stage: 'biw_shell', paint: mats.truckPaintBlue, label: 'Vehicle_L1_S1_BIWShell' },
    { z: 32.0, stage: 'biw_shell', paint: mats.truckPaintGray, label: 'Vehicle_L1_S2_EcoatShell' },
    { z: 22.0, stage: 'chassis_marriage', paint: mats.truckPaintBlue, label: 'Vehicle_L1_S3_Marriage' },
    { z: 8.5, stage: 'trimmed', paint: mats.truckPaintRed, label: 'Vehicle_L1_S4_GlassCell' },
    { z: -4.5, stage: 'trimmed', paint: mats.truckPaintGray, label: 'Vehicle_L1_S5_FinalTrim' },
    { z: -22.0, stage: 'finished', paint: mats.truckPaintWhite, label: 'Vehicle_L1_S6_PreAudit' },
    { z: -42.5, stage: 'finished', paint: mats.truckPaintBlue, label: 'Vehicle_L1_S7_QualityTunnel' },
  ];
  for (const t of line1Trucks) {
    const truck = buildFordPickupTruck(mats, t.stage, t.paint, t.label);
    truck.position.set(FORD_DIMS.line1X, skilletY, t.z);
    vehiclesGroup.add(truck);
  }

  const line2Trucks: Array<{ z: number; stage: 'biw_shell' | 'chassis_marriage' | 'trimmed' | 'finished'; paint: THREE.MeshPhysicalMaterial; label: string }> = [
    { z: 40.5, stage: 'biw_shell', paint: mats.truckPaintRed, label: 'Vehicle_L2_S1_BIWShell' },
    { z: 31.0, stage: 'biw_shell', paint: mats.truckPaintWhite, label: 'Vehicle_L2_S2_EcoatShell' },
    { z: 22.0, stage: 'chassis_marriage', paint: mats.truckPaintRed, label: 'Vehicle_L2_S3_Marriage' },
    { z: 8.5, stage: 'trimmed', paint: mats.truckPaintBlue, label: 'Vehicle_L2_S4_GlassCell' },
    { z: -6.5, stage: 'trimmed', paint: mats.truckPaintWhite, label: 'Vehicle_L2_S5_FinalTrim' },
    { z: -24.0, stage: 'finished', paint: mats.truckPaintGray, label: 'Vehicle_L2_S6_PreAudit' },
    { z: -42.5, stage: 'finished', paint: mats.truckPaintRed, label: 'Vehicle_L2_S7_QualityTunnel' },
  ];
  for (const t of line2Trucks) {
    const truck = buildFordPickupTruck(mats, t.stage, t.paint, t.label);
    truck.position.set(FORD_DIMS.line2X, skilletY, t.z);
    vehiclesGroup.add(truck);
  }

  // 6 Overhead Monorail C-Hook Carriers carrying painted Crew Cabs along X = -15.2, +15.2, -29.0
  const carriers: Array<[number, number, THREE.MeshPhysicalMaterial, string]> = [
    [-15.2, 28.0, mats.truckPaintRed, 'Vehicle_Monorail_W1'],
    [-15.2, -6.0, mats.truckPaintWhite, 'Vehicle_Monorail_W2'],
    [15.2, 18.0, mats.truckPaintBlue, 'Vehicle_Monorail_E1'],
    [15.2, -16.0, mats.truckPaintGray, 'Vehicle_Monorail_E2'],
    [-29.0, 12.0, mats.truckPaintBlue, 'Vehicle_Monorail_Feed1'],
    [-29.0, -24.0, mats.truckPaintRed, 'Vehicle_Monorail_Feed2'],
  ];
  for (const [cx, cz, paint, label] of carriers) {
    const c = buildOverheadMonorailCarrier(mats, paint, FORD_DIMS.monorailY, label);
    c.position.set(cx, 0, cz);
    vehiclesGroup.add(c);
  }

  // =========================================================================
  // 5. DUAL ROBOTICS CELLS, MARRIAGE LIFTS, TORQUE ARMS & 14 PLANT WORKERS
  // =========================================================================
  for (const [idx, lineX] of [FORD_DIMS.line1X, FORD_DIMS.line2X].entries()) {
    // Hydraulic Powertrain Marriage Decking Lift straddling Z = +22.0
    const liftArch = buildPowertrainDeckingLift(mats, `RobotCell_MarriageLift_L${idx + 1}`);
    liftArch.position.set(lineX, skilletY, 22.0);
    robotsAndWorkersGroup.add(liftArch);

    // 2 Glass-Suction Robots at Z = +8.5 + 2 Spot-Weld Robots at Z = +22.0 per line (8 robots total)
    const rGlassE = buildArticulatedRobot(mats, 'glass_suction', -Math.PI * 0.55, 0.32, `Robot_Glass_L${idx + 1}E`);
    rGlassE.position.set(lineX + 3.55, 0, 8.5);
    robotsAndWorkersGroup.add(rGlassE);

    const rGlassW = buildArticulatedRobot(mats, 'glass_suction', Math.PI * 0.55, 0.28, `Robot_Glass_L${idx + 1}W`);
    rGlassW.position.set(lineX - 3.55, 0, 8.5);
    robotsAndWorkersGroup.add(rGlassW);

    const rWeldE = buildArticulatedRobot(mats, 'weld_gun', -Math.PI * 0.48, 0.36, `Robot_Marriage_L${idx + 1}E`);
    rWeldE.position.set(lineX + 3.65, 0, 22.2);
    robotsAndWorkersGroup.add(rWeldE);

    const rWeldW = buildArticulatedRobot(mats, 'weld_gun', Math.PI * 0.48, 0.34, `Robot_Marriage_L${idx + 1}W`);
    rWeldW.position.set(lineX - 3.65, 0, 22.2);
    robotsAndWorkersGroup.add(rWeldW);

    // Perimeter OSHA Safety Fencing around each robotics zone (Z = 5.5 -> 25.0)
    for (const fx of [lineX - 4.7, lineX + 4.7]) {
      for (let fz = 5.5; fz <= 25.0; fz += 3.25) {
        addBox(robotsAndWorkersGroup, 0.12, 1.75, 0.12, fx, 0.875, fz, mats.safetyYellow);
      }
      addBox(robotsAndWorkersGroup, 0.09, 0.09, 19.6, fx, 1.65, 15.25, mats.safetyYellow);
      addBox(robotsAndWorkersGroup, 0.09, 0.09, 19.6, fx, 1.0, 15.25, mats.safetyYellow);
    }
  }

  // 6 Ergonomic Jib Torque-Arm Stations flanking Final Trim & Pre-Audit
  for (const [tx, tz, rotY] of [
    [FORD_DIMS.line1X + 3.65, -4.5, Math.PI],
    [FORD_DIMS.line1X - 3.65, -4.5, 0],
    [FORD_DIMS.line1X + 3.65, -22.0, Math.PI],
    [FORD_DIMS.line2X + 3.65, -6.5, Math.PI],
    [FORD_DIMS.line2X - 3.65, -6.5, 0],
    [FORD_DIMS.line2X - 3.65, -24.0, 0],
  ] as const) {
    const torque = buildTorqueArmStation(mats, `Station_TorqueArm_${Math.round(tx)}_${Math.round(tz)}`);
    torque.position.set(tx, 0, tz);
    torque.rotation.y = rotY;
    robotsAndWorkersGroup.add(torque);
  }

  // 14 Articulated Assembly Operators, QA Tunnel Inspectors & Catwalk Supervisors
  const workerPlacements: Array<[number, number, number, number, 'operator' | 'supervisor' | 'qa_tech', string]> = [
    [-4.9, 0, -4.2, -Math.PI * 0.5, 'operator', 'Worker_L1_TrimE1'],
    [-11.1, 0, -4.8, Math.PI * 0.5, 'operator', 'Worker_L1_TrimW1'],
    [-4.9, 0, -21.5, -Math.PI * 0.5, 'operator', 'Worker_L1_TrimE2'],
    [-11.1, 0, -22.5, Math.PI * 0.5, 'operator', 'Worker_L1_TrimW2'],
    [11.1, 0, -6.2, -Math.PI * 0.5, 'operator', 'Worker_L2_TrimE1'],
    [4.9, 0, -6.8, Math.PI * 0.5, 'operator', 'Worker_L2_TrimW1'],
    [4.9, 0, -23.5, Math.PI * 0.5, 'operator', 'Worker_L2_TrimW2'],
    [11.1, 0, -24.5, -Math.PI * 0.5, 'operator', 'Worker_L2_TrimE2'],
    [-5.8, 0, -39.5, -Math.PI * 0.65, 'qa_tech', 'Worker_QualityTunnel_L1'],
    [10.2, 0, -40.5, -Math.PI * 0.35, 'qa_tech', 'Worker_QualityTunnel_L2'],
    [-28.5, 0, 12.0, 0.25, 'operator', 'Worker_WestLogistics_Handler1'],
    [-32.5, 0, -18.0, -0.4, 'operator', 'Worker_WestLogistics_Handler2'],
    [26.5, FORD_DIMS.mezzanineY + 0.14, 4.0, -Math.PI * 0.5, 'supervisor', 'Worker_Catwalk_Supervisor1'],
    [26.5, FORD_DIMS.mezzanineY + 0.14, -14.0, -Math.PI * 0.5, 'supervisor', 'Worker_Catwalk_Supervisor2'],
  ];
  for (const [wx, wy, wz, rotY, role, wName] of workerPlacements) {
    const worker = buildPlantWorker(mats, role, wName);
    worker.position.set(wx, wy, wz);
    worker.rotation.y = rotY;
    robotsAndWorkersGroup.add(worker);
  }

  // =========================================================================
  // 6. 64M EAST ROUGE TOUR CATWALK, SCADA CONTROL ROOM, WEST RACKS & 4 AGVS
  // =========================================================================
  const mezY = FORD_DIMS.mezzanineY; // 5.4m
  const catX = FORD_DIMS.catwalkX; // 25.5m
  const mezW = 14.0;
  const mezLen = 64.0;
  const mezCenterX = catX + mezW * 0.5 - 0.5; // 32.0m (X = 25.0 -> 39.0)

  // Diamond-plate mezzanine platform (64m long)
  addBox(mezzanineAndGearGroup, mezW, 0.28, mezLen, mezCenterX, mezY, 0, mats.diamondPlate);
  addBox(mezzanineAndGearGroup, 0.28, 0.52, mezLen, 25.0, mezY - 0.22, 0, mats.structuralSteel);
  addBox(mezzanineAndGearGroup, 0.28, 0.52, mezLen, 39.0, mezY - 0.22, 0, mats.structuralSteel);

  for (const mz of [-31.0, -21.0, -10.5, 0.0, 10.5, 21.0, 31.0]) {
    addBox(mezzanineAndGearGroup, 0.34, mezY, 0.34, 25.2, mezY * 0.5, mz, mats.structuralSteel);
    addBox(mezzanineAndGearGroup, 0.34, mezY, 0.34, 38.8, mezY * 0.5, mz, mats.structuralSteel);
  }

  // Yellow safety tubular handrails along West, North & South edges of Catwalk Overlook
  addBox(mezzanineAndGearGroup, 0.09, 0.09, mezLen, 25.12, mezY + 1.12, 0, mats.safetyYellow);
  addBox(mezzanineAndGearGroup, 0.09, 0.09, mezLen, 25.12, mezY + 0.6, 0, mats.safetyYellow);
  for (let pz = -31.5; pz <= 31.5; pz += 3.0) {
    addBox(mezzanineAndGearGroup, 0.09, 1.14, 0.09, 25.12, mezY + 0.57, pz, mats.safetyYellow);
  }
  addBox(mezzanineAndGearGroup, mezW, 0.09, 0.09, mezCenterX, mezY + 1.12, 31.9, mats.safetyYellow);
  addBox(mezzanineAndGearGroup, mezW, 0.09, 0.09, mezCenterX, mezY + 1.12, -31.9, mats.safetyYellow);

  // Twin Open-Riser Steel Diamond-Plate Staircases (South Z = +38->+32 & North Z = -38->-32)
  const stepCount = 18;
  for (const dir of [1, -1] as const) {
    for (let s = 0; s < stepCount; s++) {
      const frac = (s + 0.5) / stepCount;
      const sy = frac * mezY;
      const sz = dir * (38.5 - frac * 6.5);
      addBox(mezzanineAndGearGroup, 1.85, 0.09, 0.38, 27.2, sy, sz, mats.diamondPlate);
    }
    for (const sx of [26.22, 28.18]) {
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 8.5), mats.safetyYellow);
      stringer.position.set(sx, mezY * 0.5, dir * 35.25);
      stringer.rotation.x = dir * Math.atan2(mezY, 6.5);
      mezzanineAndGearGroup.add(stringer);
    }
  }

  // Glass SCADA Engineering Control Room on Mezzanine (X = 30.8 -> 38.8, Z = -12.5 -> -1.5, clear of columns at Z = -13.5 & 0.0)
  const crY = mezY + 0.14;
  addBox(mezzanineAndGearGroup, 8.2, 0.24, 11.2, 34.8, crY + 3.4, -7.0, mats.structuralSteel);
  addBox(mezzanineAndGearGroup, 0.14, 3.4, 11.0, 30.8, crY + 1.7, -7.0, mats.controlRoomGlass, false);
  addBox(mezzanineAndGearGroup, 0.14, 3.4, 11.0, 38.8, crY + 1.7, -7.0, mats.controlRoomGlass, false);
  addBox(mezzanineAndGearGroup, 8.0, 3.4, 0.14, 34.8, crY + 1.7, -12.5, mats.controlRoomGlass, false);
  addBox(mezzanineAndGearGroup, 8.0, 3.4, 0.14, 34.8, crY + 1.7, -1.5, mats.controlRoomGlass, false);
  for (const cz of [-12.5, -9.75, -7.0, -4.25, -1.5]) {
    addBox(mezzanineAndGearGroup, 0.18, 3.4, 0.18, 30.8, crY + 1.7, cz, mats.structuralSteel);
    addBox(mezzanineAndGearGroup, 0.18, 3.4, 0.18, 38.8, crY + 1.7, cz, mats.structuralSteel);
  }
  addBox(mezzanineAndGearGroup, 1.25, 0.92, 8.6, 32.4, crY + 0.46, -7.0, mats.structuralSteel);
  for (const mz of [-9.8, -7.0, -4.2]) {
    const monFrame = addBox(mezzanineAndGearGroup, 0.12, 0.88, 1.65, 32.5, crY + 1.48, mz, mats.chassisFrameBlack);
    monFrame.rotation.y = 0.04;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.78), mats.oeeMonitorMat);
    screen.rotation.y = -Math.PI * 0.5;
    screen.position.set(32.43, crY + 1.48, mz);
    mezzanineAndGearGroup.add(screen);
  }

  // 16 Heavy-Duty Parts Sequencing Flow Racks across West & East Logistics Bays
  for (const rz of [-38.0, -24.0, -10.0, 4.0, 18.0, 32.0]) {
    const rackWOuter = buildPartsFlowRack(mats, `Gear_WestFlowRackOuter_${Math.round(rz)}`);
    rackWOuter.position.set(-46.0, 0, rz);
    mezzanineAndGearGroup.add(rackWOuter);
  }
  for (const rz of [-32.0, -16.0, 0.0, 16.0, 32.0]) {
    const rackWInner = buildPartsFlowRack(mats, `Gear_WestFlowRackInner_${Math.round(rz)}`);
    rackWInner.position.set(-34.0, 0, rz);
    mezzanineAndGearGroup.add(rackWInner);
  }
  for (const rz of [-32.0, -16.0, 0.0, 16.0, 32.0]) {
    const rackE = buildPartsFlowRack(mats, `Gear_EastFlowRack_${Math.round(rz)}`);
    rackE.position.set(36.5, 0, rz);
    rackE.rotation.y = Math.PI;
    mezzanineAndGearGroup.add(rackE);
  }

  // 4 Tire & Wheel Subassembly Carousels flanking the Powertrain Marriage zone (offset clear of columns)
  for (const [tx, tz, label] of [
    [-16.2, 17.5, 'Gear_TireCarousel_L1S'],
    [-16.2, 26.5, 'Gear_TireCarousel_L1N'],
    [16.2, 17.5, 'Gear_TireCarousel_L2S'],
    [16.2, 26.5, 'Gear_TireCarousel_L2N'],
  ] as const) {
    const carousel = buildTireStackCarousel(mats, label);
    carousel.position.set(tx, 0, tz);
    mezzanineAndGearGroup.add(carousel);
  }

  // 4 Autonomous AGV Tuggers towing Kitting Parts Carts
  const agvSpecs: Array<[number, number, number, string, string]> = [
    [-21.5, 8.0, 0, 'Gear_AGV_West1', 'Gear_KittingCart_West1'],
    [-21.5, -18.0, Math.PI, 'Gear_AGV_West2', 'Gear_KittingCart_West2'],
    [21.5, 16.0, 0, 'Gear_AGV_East1', 'Gear_KittingCart_East1'],
    [21.5, -26.0, Math.PI, 'Gear_AGV_East2', 'Gear_KittingCart_East2'],
  ];
  for (const [ax, az, rotY, agvName, cartName] of agvSpecs) {
    const agv = buildAgvTugger(mats, agvName);
    agv.position.set(ax, 0, az);
    agv.rotation.y = rotY;
    mezzanineAndGearGroup.add(agv);

    const cart = buildKittingCart(mats, cartName);
    cart.position.set(ax, 0, az + (rotY === 0 ? 2.2 : -2.2));
    cart.rotation.y = rotY;
    mezzanineAndGearGroup.add(cart);
  }

  return {
    interiorRoot,
    highBayFixturesGroup,
    vehiclesGroup,
    robotsAndWorkersGroup,
    mezzanineAndGearGroup,
  };
}
