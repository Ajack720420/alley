import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import JSZip from 'jszip';
import {
  BOWLING_DIMS,
  BowlingSectionMode,
  BowlingVenueMetrics,
  BowlingVisibilityOptions,
  buildBowlingAlleyLightAnchors,
} from './bowlingAlleySpecs';

export interface BowlingExportResult {
  filename: string;
  bytes: number;
  expandedInstances: number;
}

export interface BowlingZipExportResult {
  filename: string;
  bytes: number;
  fileCount: number;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function sanitizeUnityName(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'WoodwardLanesNode';
}

function normalizeGeometryForMerge(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = src.index ? src.toNonIndexed() : src.clone();
  if (!geo.getAttribute('normal')) {
    geo.computeVertexNormals();
  }
  const posCount = geo.getAttribute('position').count;
  if (!geo.getAttribute('uv')) {
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(posCount * 2), 2));
  }
  for (const key of Object.keys(geo.attributes)) {
    if (key !== 'position' && key !== 'normal' && key !== 'uv') {
      geo.deleteAttribute(key);
    }
  }
  return geo;
}

function expandInstancedMeshToStaticMesh(inst: THREE.InstancedMesh): THREE.Mesh | null {
  const count = inst.count;
  if (count <= 0 || !inst.geometry) return null;

  const baseNorm = normalizeGeometryForMerge(inst.geometry);
  const parts: THREE.BufferGeometry[] = [];
  const mat4 = new THREE.Matrix4();

  for (let i = 0; i < count; i++) {
    inst.getMatrixAt(i, mat4);
    const part = baseNorm.clone();
    part.applyMatrix4(mat4);
    parts.push(part);
  }
  baseNorm.dispose();

  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  if (!merged) return null;

  const staticMesh = new THREE.Mesh(merged, inst.material);
  staticMesh.name = sanitizeUnityName(inst.name || 'Static_ExpandedBowlingMesh');
  staticMesh.position.copy(inst.position);
  staticMesh.rotation.copy(inst.rotation);
  staticMesh.scale.copy(inst.scale);
  staticMesh.castShadow = inst.castShadow;
  staticMesh.receiveShadow = inst.receiveShadow;
  return staticMesh;
}

function sanitizeMaterialForUnityGltf(
  mat: THREE.Material,
  cache: Map<THREE.Material, THREE.Material>,
): THREE.Material {
  const existing = cache.get(mat);
  if (existing) return existing;

  const cloned = mat.clone();
  cloned.name = sanitizeUnityName(mat.name || 'WoodwardLanes_Mat');

  if (cloned instanceof THREE.MeshPhysicalMaterial) {
    const std = new THREE.MeshStandardMaterial({
      name: cloned.name,
      color: cloned.color.clone(),
      map: cloned.map,
      normalMap: cloned.normalMap,
      roughnessMap: cloned.roughnessMap,
      emissive: cloned.emissive.clone(),
      emissiveMap: cloned.emissiveMap,
      emissiveIntensity: cloned.emissiveIntensity,
      roughness: cloned.roughness,
      metalness: cloned.metalness,
      transparent: cloned.transparent,
      opacity: cloned.transparent ? Math.max(0.26, cloned.opacity) : 1.0,
      depthWrite: !cloned.transparent,
      side: cloned.side,
    });
    cloned.dispose();
    cache.set(mat, std);
    return std;
  }

  cache.set(mat, cloned);
  return cloned;
}

export function prepareBowlingForUnityExport(
  sourceRoot: THREE.Group,
  mode: BowlingSectionMode,
  options: Pick<
    BowlingVisibilityOptions,
    'showLanesAndGear' | 'showBarAndLounge' | 'showArcadeAndDesk' | 'showExteriorContext'
  >,
): {
  exportScene: THREE.Group;
  expandedInstances: number;
  dispose: () => void;
} {
  const exportScene = new THREE.Group();
  exportScene.name =
    mode === 'interior'
      ? 'WoodwardLanes_Detroit_Interior_Level'
      : mode === 'exterior'
        ? 'WoodwardLanes_Detroit_Exterior_Shell'
        : 'WoodwardLanes_Detroit_Full';

  const matCache = new Map<THREE.Material, THREE.Material>();
  const createdGeos: THREE.BufferGeometry[] = [];
  let expandedInstances = 0;

  const shouldIncludeNode = (node: THREE.Object3D): boolean => {
    if (!options.showLanesAndGear && node.name === 'Props_LanesGear_Pins_Returns_Seating') return false;
    if (!options.showBarAndLounge && node.name === 'Props_DetroitBarAndGrilleLounge') return false;
    if (!options.showArcadeAndDesk && node.name === 'Props_FrontDesk_ShoeWall_Arcade_Pool') return false;
    if (!options.showExteriorContext && node.name === 'Context_WoodwardParkingLotAndPylon') return false;
    if (mode === 'interior') {
      if (node.name === 'Static_Exterior_WoodwardLanesShell') return false;
    } else if (mode === 'exterior') {
      if (node.name === 'WoodwardLanes_Interior_Root') return false;
    }
    return true;
  };

  const cloneRecursive = (src: THREE.Object3D, dstParent: THREE.Object3D) => {
    if (!shouldIncludeNode(src)) return;

    if ((src as THREE.InstancedMesh).isInstancedMesh) {
      const inst = src as THREE.InstancedMesh;
      const origMat = (inst.userData._origMat as THREE.Material | THREE.Material[] | undefined) ?? inst.material;
      const tempMat = inst.material;
      inst.material = origMat;
      const expanded = expandInstancedMeshToStaticMesh(inst);
      inst.material = tempMat;
      if (expanded) {
        expandedInstances += inst.count;
        createdGeos.push(expanded.geometry);
        expanded.material = Array.isArray(expanded.material)
          ? expanded.material.map((m) => sanitizeMaterialForUnityGltf(m, matCache))
          : sanitizeMaterialForUnityGltf(expanded.material, matCache);
        dstParent.add(expanded);
      }
      return;
    }

    if ((src as THREE.Mesh).isMesh) {
      const mesh = src as THREE.Mesh;
      const origMat = (mesh.userData._origMat as THREE.Material | THREE.Material[] | undefined) ?? mesh.material;
      const sanitizedMat = Array.isArray(origMat)
        ? origMat.map((m) => sanitizeMaterialForUnityGltf(m, matCache))
        : sanitizeMaterialForUnityGltf(origMat, matCache);

      const clonedGeo = mesh.geometry.clone();
      createdGeos.push(clonedGeo);

      const clonedMesh = new THREE.Mesh(clonedGeo, sanitizedMat);
      clonedMesh.name = sanitizeUnityName(mesh.name || 'WoodwardLanes_Mesh');
      clonedMesh.position.copy(mesh.position);
      clonedMesh.rotation.copy(mesh.rotation);
      clonedMesh.scale.copy(mesh.scale);
      clonedMesh.castShadow = mesh.castShadow;
      clonedMesh.receiveShadow = mesh.receiveShadow;
      dstParent.add(clonedMesh);
      return;
    }

    const group = new THREE.Group();
    group.name = sanitizeUnityName(src.name || 'WoodwardLanes_Group');
    group.position.copy(src.position);
    group.rotation.copy(src.rotation);
    group.scale.copy(src.scale);
    dstParent.add(group);

    for (const child of src.children) {
      cloneRecursive(child, group);
    }
  };

  for (const child of sourceRoot.children) {
    cloneRecursive(child, exportScene);
  }

  exportScene.updateMatrixWorld(true);

  const dispose = () => {
    for (const g of createdGeos) g.dispose();
    for (const m of matCache.values()) m.dispose();
    matCache.clear();
  };

  return { exportScene, expandedInstances, dispose };
}

function serializeToGlbBuffer(scene: THREE.Object3D): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      scene,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const json = JSON.stringify(result);
          resolve(new TextEncoder().encode(json).buffer);
        }
      },
      (err) => reject(err instanceof Error ? err : new Error(String(err))),
      {
        binary: true,
        onlyVisible: false,
        includeCustomExtensions: false,
      },
    );
  });
}

export async function exportBowlingGlb(
  sourceRoot: THREE.Group,
  mode: BowlingSectionMode,
  options: Pick<
    BowlingVisibilityOptions,
    'showLanesAndGear' | 'showBarAndLounge' | 'showArcadeAndDesk' | 'showExteriorContext'
  >,
): Promise<BowlingExportResult> {
  const prepared = prepareBowlingForUnityExport(sourceRoot, mode, options);
  try {
    const buffer = await serializeToGlbBuffer(prepared.exportScene);
    const filename =
      mode === 'interior'
        ? 'WoodwardLanes_Detroit_Interior_Level.glb'
        : mode === 'exterior'
          ? 'WoodwardLanes_Detroit_Exterior_Shell.glb'
          : 'WoodwardLanes_Detroit_Full.glb';
    const blob = new Blob([buffer], { type: 'model/gltf-binary' });
    triggerDownload(blob, filename);
    return {
      filename,
      bytes: buffer.byteLength,
      expandedInstances: prepared.expandedInstances,
    };
  } finally {
    prepared.dispose();
  }
}

export function buildBowlingUnityManifest(
  options: BowlingVisibilityOptions,
  metrics?: BowlingVenueMetrics | null,
): Record<string, unknown> {
  const anchors = buildBowlingAlleyLightAnchors(options);
  return {
    schemaVersion: '1.0.0',
    facility: 'Woodward Lanes · Detroit Mid-Century Bowling Alley & Bar Lounge',
    address: '4120 Woodward Ave, Midtown Detroit, MI',
    unityTarget: 'Unity 6 (URP / HDRP — Progressive GPU Lightmapper)',
    scaleMeters: {
      widthX: BOWLING_DIMS.width,
      heightY: BOWLING_DIMS.pylonTopY,
      depthZ: BOWLING_DIMS.depth,
      unitsPerMeter: 1.0,
      pivot: [0, 0, 0],
    },
    zones: [
      'Woodward Ave Mid-Century Googie Brick, Teal Porcelain & Swept Neon Canopy Facade',
      'Towering 13.8m Googie Pylon Sign with Giant 3D Bowling Pin, Ball & Neon Orbit Ring',
      'Weathered Detroit Asphalt Parking Lot, Cobra-Head Poles & Two Parked Detroit Sedans',
      '12 Regulation 60ft Oiled Maple Lanes, Recessed Gutters, 120 Pins & 6 Shared Ball Returns',
      'Backlit Detroit Skyline Pinsetter Masking Wall & 6 Dual-Screen Overhead Scoring Monitors',
      'Sunken Bowler Pit Vinyl Banquettes, Raised Concourse & 4 Hanging 300 Club Banners',
      'Detroit Wood-Paneled Bar & Grille Lounge (6-Tap Draft Tower, 54 Bottles, Neon Signs, Booths)',
      'Front Shoe-Rental Counter, 96-Shoe Cubby Wall, 5 Retro Arcade Cabinets & Pool Table',
    ],
    geometrySummary: metrics
      ? {
          triangles: metrics.triangleCount,
          vertices: metrics.vertexCount,
          meshes: metrics.meshCount,
          staticGroups: metrics.staticGroupCount,
        }
      : null,
    bakedLightAnchorsCount: anchors.length,
    recommendedLightmapSettings: {
      lightmapper: 'Progressive GPU',
      lightmapResolutionTexelsPerUnit: 24,
      lightmapPadding: 4,
      maxLightmapSize: 2048,
      ambientOcclusion: true,
      bounces: 3,
      reflectionProbes: 4,
    },
  };
}

export function buildBowlingUnityBakedLightScript(): string {
  return `// WoodwardLanesUnityBakedLightSetup.cs
// Drop into Assets/Editor/ in Unity 6 (URP or HDRP).
// 1) Automatically enables Lightmap UV2 generation on every imported WoodwardLanes*.glb
// 2) Run Tools -> Woodward Lanes Detroit -> Setup Baked Lighting Level (Unity 6)

#if UNITY_EDITOR
using System;
using System.IO;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

public class WoodwardLanesGlbLightmapPostprocessor : AssetPostprocessor
{
    void OnPreprocessModel()
    {
        if (!assetPath.Contains("WoodwardLanes")) return;

        ModelImporter importer = assetImporter as ModelImporter;
        if (importer == null) return;

        importer.globalScale = 1.0f;
        importer.importCameras = false;
        importer.importLights = false;
        importer.generateSecondaryUV = true;
        importer.secondaryUVHardAngle = 88f;
        importer.secondaryUVPackMargin = 4f;
        importer.secondaryUVAngleDistortion = 8f;
        importer.secondaryUVAreaDistortion = 15f;
        importer.materialImportMode = ModelImporterMaterialImportMode.ImportStandard;
    }
}

public static class WoodwardLanesUnityBakedLightSetup
{
    [Serializable]
    private class LightAnchorListWrapper
    {
        public LightAnchorData[] anchors;
    }

    [Serializable]
    private class LightAnchorData
    {
        public string id;
        public string name;
        public string zone;
        public string kind;
        public float[] position;
        public float[] direction;
        public string colorHex;
        public float intensity;
        public float range;
        public float spotAngleDeg;
        public float[] areaSize;
        public string mode;
    }

    [MenuItem("Tools/Woodward Lanes Detroit/Setup Baked Lighting Level (Unity 6)")]
    public static void SetupSelectedBowlingAlleyForBakedGI()
    {
        GameObject root = Selection.activeGameObject;
        if (root == null)
        {
            EditorUtility.DisplayDialog(
                "Woodward Lanes Setup",
                "Select your instantiated WoodwardLanes_Detroit GLB root GameObject in the Hierarchy first.",
                "OK"
            );
            return;
        }

        Undo.RegisterFullObjectHierarchyUndo(root, "Setup Woodward Lanes Baked GI");

        int staticMeshCount = 0;
        int colliderCount = 0;
        int emissiveMatCount = 0;

        StaticEditorFlags bakedStaticFlags =
            StaticEditorFlags.ContributeGI |
            StaticEditorFlags.ReflectionProbeStatic |
            StaticEditorFlags.OccluderStatic |
            StaticEditorFlags.OccludeeStatic |
            StaticEditorFlags.BatchingStatic;

        foreach (MeshRenderer mr in root.GetComponentsInChildren<MeshRenderer>(true))
        {
            string n = mr.gameObject.name;
            bool isDynamic = n.Contains("LiveBall") || n.Contains("Pin");

            if (!isDynamic)
            {
                GameObjectUtility.SetStaticEditorFlags(mr.gameObject, bakedStaticFlags);
                mr.receiveGI = ReceiveGI.Lightmaps;
                mr.scaleInLightmap = n.Contains("Truss") || n.Contains("HVAC") ? 0.5f : 1.0f;
                staticMeshCount++;
            }

            foreach (Material mat in mr.sharedMaterials)
            {
                if (mat == null) continue;
                if (mat.name.Contains("Emissive"))
                {
                    mat.globalIlluminationFlags = MaterialGlobalIlluminationFlags.BakedEmissive;
                    emissiveMatCount++;
                }
            }

            bool isSolid =
                n.Contains("Floor") || n.Contains("Wall") || n.Contains("MapleLane") ||
                n.Contains("Approach") || n.Contains("Counter") || n.Contains("Bar") || n.Contains("Asphalt");

            if (isSolid && mr.GetComponent<Collider>() == null)
            {
                mr.gameObject.AddComponent<MeshCollider>();
                colliderCount++;
            }
        }

        int spawnedLights = SpawnBakedLightsFromJson(root);
        SpawnReflectionProbes(root);

        EditorUtility.DisplayDialog(
            "Woodward Lanes Detroit Ready for Baked GI",
            $"Configured {staticMeshCount} Lightmap-Static meshes, {colliderCount} MeshColliders, {emissiveMatCount} BakedEmissive neon/sign fixtures, {spawnedLights} Baked Lights, and 4 Reflection Probes.\\n\\nNext: Open Window -> Rendering -> Lighting and click Generate Lighting.",
            "OK"
        );
    }

    private static int SpawnBakedLightsFromJson(GameObject root)
    {
        string[] guids = AssetDatabase.FindAssets("WoodwardLanes_Detroit_LightAnchors");
        if (guids.Length == 0) return 0;

        string jsonPath = AssetDatabase.GUIDToAssetPath(guids[0]);
        string rawJson = File.ReadAllText(jsonPath);
        LightAnchorListWrapper wrapper = JsonUtility.FromJson<LightAnchorListWrapper>(rawJson);
        if (wrapper == null || wrapper.anchors == null) return 0;

        Transform existing = root.transform.Find("WoodwardLanes_UnityBakedLights");
        if (existing != null) Undo.DestroyObjectImmediate(existing.gameObject);

        GameObject lightRig = new GameObject("WoodwardLanes_UnityBakedLights");
        lightRig.transform.SetParent(root.transform, false);

        int count = 0;
        foreach (LightAnchorData a in wrapper.anchors)
        {
            if (a.position == null || a.position.Length < 3) continue;

            GameObject go = new GameObject(string.IsNullOrEmpty(a.name) ? a.id : a.name);
            go.transform.SetParent(lightRig.transform, false);
            go.transform.localPosition = new Vector3(-a.position[0], a.position[1], a.position[2]);

            if (a.direction != null && a.direction.Length >= 3)
            {
                Vector3 dir = new Vector3(-a.direction[0], a.direction[1], a.direction[2]);
                if (dir.sqrMagnitude > 0.001f)
                {
                    go.transform.localRotation = Quaternion.LookRotation(dir.normalized, Vector3.up);
                }
            }

            Light l = go.AddComponent<Light>();
            if (a.kind == "Spot")
            {
                l.type = LightType.Spot;
                l.spotAngle = a.spotAngleDeg > 1f ? a.spotAngleDeg : 65f;
            }
            else if (a.kind == "Area")
            {
                l.type = LightType.Rectangle;
                if (a.areaSize != null && a.areaSize.Length >= 2)
                {
                    l.areaSize = new Vector2(a.areaSize[0], a.areaSize[1]);
                }
            }
            else
            {
                l.type = LightType.Point;
            }

            if (ColorUtility.TryParseHtmlString(a.colorHex, out Color parsedCol))
            {
                l.color = parsedCol;
            }
            l.intensity = a.intensity;
            l.range = a.range;
            l.lightmapBakeType = a.mode == "Mixed" ? LightmapBakeType.Mixed : LightmapBakeType.Baked;
            l.shadows = LightShadows.Soft;
            count++;
        }

        return count;
    }

    private static void SpawnReflectionProbes(GameObject root)
    {
        Transform existing = root.transform.Find("WoodwardLanes_BakedReflectionProbes");
        if (existing != null) Undo.DestroyObjectImmediate(existing.gameObject);

        GameObject probeParent = new GameObject("WoodwardLanes_BakedReflectionProbes");
        probeParent.transform.SetParent(root.transform, false);

        (string name, Vector3 pos, Vector3 size)[] specs = new[]
        {
            ("ReflectionProbe_OiledMapleLanes", new Vector3(1.6f, 2.2f, -6.0f), new Vector3(26f, 5.4f, 25f)),
            ("ReflectionProbe_BowlerPitAndConcourse", new Vector3(0f, 2.4f, 11.5f), new Vector3(38f, 5.4f, 14f)),
            ("ReflectionProbe_DetroitBarLounge", new Vector3(16.8f, 2.2f, 10.5f), new Vector3(7f, 5.0f, 16f)),
            ("ReflectionProbe_WoodwardExterior", new Vector3(0f, 4.2f, 27.0f), new Vector3(44f, 15f, 22f)),
        };

        foreach (var s in specs)
        {
            GameObject go = new GameObject(s.name);
            go.transform.SetParent(probeParent.transform, false);
            go.transform.localPosition = s.pos;
            ReflectionProbe rp = go.AddComponent<ReflectionProbe>();
            rp.mode = ReflectionProbeMode.Baked;
            rp.boxProjection = true;
            rp.size = s.size;
            rp.resolution = 256;
        }
    }
}
#endif
`;
}

export function buildBowlingUnityGuideText(): string {
  return `WOODWARD LANES · DETROIT BOWLING ALLEY — UNITY 6 BAKED LIGHTING PACKAGE
==========================================================================
Venue:  Woodward Lanes Bowling Alley & Bar Lounge (4120 Woodward Ave, Midtown Detroit, MI)
Scale:  1.0 Unity Unit = 1.0 Meter | Footprint: 40.8m (W) x 13.8m Pylon (H) x 39.8m (D)

FILES INCLUDED
--------------
1. WoodwardLanes_Detroit_Interior_Level.glb  — 12 oiled maple lanes, 120 pins, 6 shared ball returns,
                                               dual-screen overhead scoreboards, Detroit skyline masking
                                               wall, sunken bowler pit, wood-paneled bar & grille lounge,
                                               shoe rental counter (96 shoes), 5 arcade cabinets & pool table.
2. WoodwardLanes_Detroit_Exterior_Shell.glb  — Mid-century Googie brick & teal porcelain facade, swept
                                               neon entry canopy, towering 13.8m 3D bowling pin pylon sign,
                                               rooftop HVAC units, parking lot & two parked Detroit sedans.
3. WoodwardLanes_Detroit_Full.glb            — Complete combined exterior + interior Detroit bowling alley.
4. WoodwardLanes_Detroit_LightAnchors.json   — Coordinates for 40 baked lane linear, pin deck spot, bar
                                               pendant, pool table, canopy & pylon lights.
5. Editor/WoodwardLanesUnityBakedLightSetup.cs — Unity 6 Editor automation script.
`;
}

export async function exportBowlingUnityPackageZip(
  sourceRoot: THREE.Group,
  options: BowlingVisibilityOptions,
  metrics?: BowlingVenueMetrics | null,
): Promise<BowlingZipExportResult> {
  const zip = new JSZip();
  const modes: Array<{ mode: BowlingSectionMode; file: string }> = [
    { mode: 'interior', file: 'WoodwardLanes_Detroit_Interior_Level.glb' },
    { mode: 'exterior', file: 'WoodwardLanes_Detroit_Exterior_Shell.glb' },
    { mode: 'full', file: 'WoodwardLanes_Detroit_Full.glb' },
  ];

  let fileCount = 0;
  for (const entry of modes) {
    const prepared = prepareBowlingForUnityExport(sourceRoot, entry.mode, options);
    try {
      const glbBuffer = await serializeToGlbBuffer(prepared.exportScene);
      zip.file(entry.file, glbBuffer);
      fileCount += 1;
    } finally {
      prepared.dispose();
    }
  }

  const anchors = buildBowlingAlleyLightAnchors(options);
  zip.file('WoodwardLanes_Detroit_LightAnchors.json', JSON.stringify({ anchors }, null, 2));
  fileCount += 1;

  zip.file(
    'WoodwardLanes_Detroit_Manifest.json',
    JSON.stringify(buildBowlingUnityManifest(options, metrics), null, 2),
  );
  fileCount += 1;

  zip.file('Editor/WoodwardLanesUnityBakedLightSetup.cs', buildBowlingUnityBakedLightScript());
  fileCount += 1;

  zip.file('UNITY6_BAKED_LIGHTING_GUIDE.txt', buildBowlingUnityGuideText());
  fileCount += 1;

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = 'WoodwardLanes_Detroit_Unity6_BakedLighting_Kit.zip';
  triggerDownload(blob, filename);

  return {
    filename,
    bytes: blob.size,
    fileCount,
  };
}
