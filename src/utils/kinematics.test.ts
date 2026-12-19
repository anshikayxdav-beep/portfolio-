import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ARM_CONFIG,
  computeAutoSweepTarget,
  computePickPlaceState,
  lerpAngle,
  solveForwardKinematics,
  solveInverseKinematics,
} from './kinematics';

test('inverse kinematics round-trips reachable targets accurately', () => {
  const target = { x: 110, y: 140 };
  const solved = solveInverseKinematics(target, DEFAULT_ARM_CONFIG, true);
  assert.equal(solved.clamped, false);

  const fk = solveForwardKinematics(solved.theta1, solved.theta2, DEFAULT_ARM_CONFIG);
  assert.ok(Math.abs(fk.wrist.x - target.x) < 0.5, `Expected x≈${target.x}, got ${fk.wrist.x}`);
  assert.ok(Math.abs(fk.wrist.y - target.y) < 0.5, `Expected y≈${target.y}, got ${fk.wrist.y}`);
});

test('inverse kinematics clamps unreachable far targets smoothly', () => {
  const target = { x: 500, y: 500 };
  const solved = solveInverseKinematics(target, DEFAULT_ARM_CONFIG, true);
  assert.equal(solved.clamped, true);
  const maxReach = DEFAULT_ARM_CONFIG.link1 + DEFAULT_ARM_CONFIG.link2;
  assert.ok(solved.reachableDistance < maxReach);
  assert.ok(solved.reachableDistance > maxReach - 10);
});

test('lerpAngle uses shortest rotational arc across PI boundary', () => {
  const current = Math.PI - 0.1;
  const target = -Math.PI + 0.1;
  const mid = lerpAngle(current, target, 0.5);
  assert.ok(Math.abs(Math.abs(mid) - Math.PI) < 0.05);
});

test('auto-sweep trajectory remains within forward reachable envelope', () => {
  const maxReach = DEFAULT_ARM_CONFIG.link1 + DEFAULT_ARM_CONFIG.link2;
  for (let t = 0; t <= 12; t += 0.5) {
    const p = computeAutoSweepTarget(t);
    const dist = Math.hypot(p.x, p.y);
    assert.ok(dist < maxReach, `Target at t=${t} exceeds max reach (${dist})`);
    assert.ok(p.y > 0, `Target at t=${t} should stay above base plane`);
  }
});

test('pick-and-place state machine transitions from approach to carrying and release', () => {
  const approaching = computePickPlaceState(0.5);
  assert.equal(approaching.carrying, false);
  assert.equal(approaching.gripperOpen, 1);

  const carrying = computePickPlaceState(3.0);
  assert.equal(carrying.carrying, true);
  assert.equal(carrying.gripperOpen, 0);

  const releasing = computePickPlaceState(4.9);
  assert.equal(releasing.carrying, false);
  assert.ok(releasing.gripperOpen > 0.5);
});
