import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOWLING_CAMERA_PRESETS,
  BOWLING_DIMS,
  buildBowlingAlleyLightAnchors,
  computeLaneLayout,
  createDefaultBowlingOptions,
  getBowlingCameraPresetById,
} from './bowlingAlleySpecs';

test('computeLaneLayout returns 12 regulation lanes cleanly centered inside the hall without overlaps', () => {
  const lanes = computeLaneLayout();
  assert.equal(lanes.length, 12);
  assert.equal(lanes[0].laneNumber, 1);
  assert.equal(lanes[11].laneNumber, 12);

  for (let i = 1; i < lanes.length; i++) {
    const prev = lanes[i - 1];
    const curr = lanes[i];
    const minSpacing = BOWLING_DIMS.laneWidth + BOWLING_DIMS.gutterWidth;
    assert.ok(
      curr.centerX - prev.centerX >= minSpacing,
      `Lane ${curr.laneNumber} overlaps Lane ${prev.laneNumber}: spacing ${curr.centerX - prev.centerX}`,
    );
  }

  // Ensure west bar lounge and east arcade wing have generous floor clearances
  const leftMostEdge = lanes[0].centerX - BOWLING_DIMS.laneWidth / 2 - BOWLING_DIMS.gutterWidth;
  const rightMostEdge = lanes[11].centerX + BOWLING_DIMS.laneWidth / 2 + BOWLING_DIMS.gutterWidth;
  assert.ok(leftMostEdge - BOWLING_DIMS.westWallX >= 5.5, 'West bar lounge needs >= 5.5m width');
  assert.ok(BOWLING_DIMS.eastWallX - rightMostEdge >= 8.0, 'East arcade/desk wing needs >= 8.0m width');
});

test('all 8 bowling camera presets are unique, valid, and retrievable', () => {
  assert.equal(BOWLING_CAMERA_PRESETS.length, 8);
  const seen = new Set<string>();
  for (const cam of BOWLING_CAMERA_PRESETS) {
    assert.ok(!seen.has(cam.id), `Duplicate camera id ${cam.id}`);
    seen.add(cam.id);
    assert.ok(cam.fov >= 40 && cam.fov <= 65, `FOV out of range for ${cam.id}`);
    assert.equal(cam.position.length, 3);
    assert.equal(cam.target.length, 3);
    assert.equal(getBowlingCameraPresetById(cam.id).id, cam.id);
  }
  assert.ok(seen.has('restrooms'), 'Restrooms camera preset must be registered');
});

test('buildBowlingAlleyLightAnchors scales with neonIntensity and adapts for Cosmic Bowl mode', () => {
  const leagueAnchors = buildBowlingAlleyLightAnchors({
    neonIntensity: 1.0,
    lightingPreset: 'league_night',
  });
  const boostedAnchors = buildBowlingAlleyLightAnchors({
    neonIntensity: 1.5,
    lightingPreset: 'league_night',
  });
  const cosmicAnchors = buildBowlingAlleyLightAnchors({
    neonIntensity: 1.0,
    lightingPreset: 'cosmic_bowl',
  });

  assert.ok(leagueAnchors.length >= 36, `Expected >= 36 light anchors, got ${leagueAnchors.length}`);
  assert.equal(leagueAnchors.length, boostedAnchors.length);
  assert.ok(boostedAnchors[0].intensity > leagueAnchors[0].intensity);

  const leagueLaneLight = leagueAnchors.find((a) => a.zone === 'Bowling_Lanes_Deck');
  const cosmicLaneLight = cosmicAnchors.find((a) => a.zone === 'Bowling_Lanes_Deck');
  const restroomLights = leagueAnchors.filter((a) => a.zone === 'Restrooms_Men_And_Women');
  assert.ok(leagueLaneLight && cosmicLaneLight);
  assert.equal(restroomLights.length, 2, 'Expected 2 baked restroom light anchors (Men and Women)');
  assert.notEqual(leagueLaneLight.colorHex, cosmicLaneLight.colorHex);

  const defaults = createDefaultBowlingOptions();
  assert.equal(defaults.sectionMode, 'full');
  assert.equal(defaults.lightingPreset, 'league_night');
});
