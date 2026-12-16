import * as THREE from 'three';
import {
  BOWLING_DIMS,
  BowlingVenueMetrics,
  BowlingVisibilityOptions,
  buildBowlingAlleyLightAnchors,
} from './bowlingAlleySpecs';
import { BowlingAlleyMaterials } from './bowlingAlleyMaterials';
import { buildBowlingExterior } from './buildBowlingExterior';
import { buildBowlingInterior } from './buildBowlingInterior';

export interface BuiltBowlingAlley {
  root: THREE.Group;
  applyVisibilityAndLook: (opts: BowlingVisibilityOptions, mats: BowlingAlleyMaterials) => void;
  computeMetrics: (opts: BowlingVisibilityOptions) => BowlingVenueMetrics;
  dispose: () => void;
}

function countGroupTrisAndVerts(obj: THREE.Object3D): {
  triangles: number;
  vertices: number;
  meshes: number;
} {
  let triangles = 0;
  let vertices = 0;
  let meshes = 0;
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      meshes += 1;
      const geo = (child as THREE.Mesh).geometry;
      if (!geo) return;
      const pos = geo.getAttribute('position');
      const vCount = pos ? pos.count : 0;
      const tCount = geo.index ? geo.index.count / 3 : vCount / 3;
      const mult = (child as THREE.InstancedMesh).isInstancedMesh
        ? (child as THREE.InstancedMesh).count
        : 1;
      vertices += vCount * mult;
      triangles += Math.round(tCount * mult);
    }
  });
  return { triangles, vertices, meshes };
}

export function buildBowlingVenue(
  mats: BowlingAlleyMaterials,
  initialOptions: BowlingVisibilityOptions,
): BuiltBowlingAlley {
  const root = new THREE.Group();
  root.name = 'WoodwardLanes_DetroitBowlingAlley_Root';

  const ext = buildBowlingExterior(mats);
  const intr = buildBowlingInterior(mats);

  root.add(ext.exteriorRoot);
  root.add(intr.interiorRoot);

  // Cache original materials on every mesh for clean Bake Clay GI toggle + Unity GLB export
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.userData._origMat = mesh.material;
    }
  });

  const applyVisibilityAndLook = (
    opts: BowlingVisibilityOptions,
    materials: BowlingAlleyMaterials,
  ) => {
    const showExt = opts.sectionMode === 'full' || opts.sectionMode === 'exterior';
    const showInt = opts.sectionMode === 'full' || opts.sectionMode === 'interior';

    ext.exteriorRoot.visible = showExt;
    ext.frontWallGroup.visible = showExt && !opts.frontWallCutaway;
    ext.roofGroup.visible = showExt && !opts.roofCutaway;
    ext.contextGroup.visible = showExt && opts.showExteriorContext;

    intr.interiorRoot.visible = showInt;
    intr.ceilingFixturesGroup.visible = showInt && !opts.roofCutaway;
    intr.lanesAndGearGroup.visible = showInt && opts.showLanesAndGear;
    intr.barAndLoungeGroup.visible = showInt && opts.showBarAndLounge;
    intr.arcadeAndDeskGroup.visible = showInt && opts.showArcadeAndDesk;

    const isClay = opts.lightingPreset === 'bake_clay';
    const isCosmic = opts.lightingPreset === 'cosmic_bowl';

    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const orig = mesh.userData._origMat as THREE.Material | THREE.Material[] | undefined;
        if (!orig) return;
        const name = typeof orig === 'object' && !Array.isArray(orig) ? orig.name : '';
        if (isClay && !name.includes('Emissive') && !name.includes('Sign') && !name.includes('AO')) {
          mesh.material = materials.clayBakeMat;
        } else {
          mesh.material = orig;
        }
      }
    });

    materials.setAtmosphereLook(opts.neonIntensity, isCosmic);
  };

  const computeMetrics = (opts: BowlingVisibilityOptions): BowlingVenueMetrics => {
    const allStats = countGroupTrisAndVerts(root);
    const groups: BowlingVenueMetrics['groups'] = [];

    const pushGroup = (
      name: string,
      obj: THREE.Object3D,
      category: 'Exterior' | 'Interior' | 'Fixtures' | 'Props',
      lightmapStatic: boolean,
    ) => {
      if (!obj.visible) return;
      const stats = countGroupTrisAndVerts(obj);
      groups.push({ name, category, triangles: stats.triangles, lightmapStatic });
    };

    pushGroup('Static_Exterior_WoodwardGoogieFacade', ext.frontWallGroup, 'Exterior', true);
    pushGroup('Static_Exterior_RoofDeckAndHVAC', ext.roofGroup, 'Exterior', true);
    pushGroup('Context_ParkingLot_PylonSign_Cars', ext.contextGroup, 'Exterior', true);
    pushGroup('Static_Interior_12Lanes_MaskingWall', intr.interiorRoot, 'Interior', true);
    pushGroup('Fixtures_AcousticBaffles_Trusses_Banners', intr.ceilingFixturesGroup, 'Fixtures', true);
    pushGroup('Props_Pins_Returns_Scoring_BowlerPit', intr.lanesAndGearGroup, 'Props', false);
    pushGroup('Props_DetroitBarAndGrilleLounge', intr.barAndLoungeGroup, 'Props', true);
    pushGroup('Props_FrontDesk_ShoeWall_Arcade_Pool', intr.arcadeAndDeskGroup, 'Props', true);

    const anchors = buildBowlingAlleyLightAnchors(opts);
    return {
      triangleCount: allStats.triangles,
      vertexCount: allStats.vertices,
      meshCount: allStats.meshes,
      staticGroupCount: groups.filter((g) => g.lightmapStatic).length,
      bakedLightCount: anchors.length,
      dimensionsMeters: [BOWLING_DIMS.width, BOWLING_DIMS.pylonTopY, BOWLING_DIMS.depth],
      groups,
    };
  };

  applyVisibilityAndLook(initialOptions, mats);

  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const g = (obj as THREE.Mesh).geometry;
        if (g) geometries.add(g);
      }
    });
    for (const g of geometries) g.dispose();
  };

  return {
    root,
    applyVisibilityAndLook,
    computeMetrics,
    dispose,
  };
}
