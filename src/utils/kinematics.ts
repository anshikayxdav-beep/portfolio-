export type ArmMode = 'track' | 'sweep' | 'pick';

export interface Point2D {
  x: number;
  y: number;
}

export interface ArmConfig {
  baseX: number;
  baseY: number;
  link1: number;
  link2: number;
}

export interface ArmAngles {
  theta1: number; // Shoulder angle in radians (standard math frame: 0 = +X, CCW positive)
  theta2: number; // Relative elbow angle in radians
  clamped: boolean;
  reachableDistance: number;
}

export interface ArmJoints {
  base: Point2D;
  elbow: Point2D;
  wrist: Point2D;
  theta1Deg: number;
  theta2Deg: number;
  reachPct: number;
  clamped: boolean;
}

export interface PickPlaceState {
  target: Point2D;
  gripperOpen: number; // 0 = closed, 1 = open
  payloadPos: Point2D;
  carrying: boolean;
  phaseLabel: string;
}

export const DEFAULT_ARM_CONFIG: ArmConfig = {
  baseX: 0,
  baseY: 0,
  link1: 142,
  link2: 118,
};

/**
 * Clamp a numeric value within [min, max].
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Analytical 2-link planar inverse kinematics solver using the law of cosines.
 * Uses a Y-up coordinate frame relative to the arm base.
 */
export function solveInverseKinematics(
  target: Point2D,
  config: ArmConfig = DEFAULT_ARM_CONFIG,
  elbowUp = true
): ArmAngles {
  const dx = target.x - config.baseX;
  const dy = target.y - config.baseY;
  const rawDist = Math.hypot(dx, dy);

  const minReach = Math.abs(config.link1 - config.link2) + 8;
  const maxReach = config.link1 + config.link2 - 4;
  const clampedDist = clamp(rawDist, minReach, maxReach);
  const clamped = Math.abs(clampedDist - rawDist) > 0.5;

  const cosTheta2 = clamp(
    (clampedDist * clampedDist - config.link1 * config.link1 - config.link2 * config.link2) /
      (2 * config.link1 * config.link2),
    -1,
    1
  );

  const rawTheta2 = Math.acos(cosTheta2);
  const theta2 = elbowUp ? -rawTheta2 : rawTheta2;

  const k1 = config.link1 + config.link2 * Math.cos(theta2);
  const k2 = config.link2 * Math.sin(theta2);
  const theta1 = Math.atan2(dy, dx) - Math.atan2(k2, k1);

  return {
    theta1,
    theta2,
    clamped,
    reachableDistance: clampedDist,
  };
}

/**
 * Forward kinematics from shoulder and elbow angles into Y-up world coordinates.
 */
export function solveForwardKinematics(
  theta1: number,
  theta2: number,
  config: ArmConfig = DEFAULT_ARM_CONFIG,
  clamped = false
): ArmJoints {
  const elbowX = config.baseX + config.link1 * Math.cos(theta1);
  const elbowY = config.baseY + config.link1 * Math.sin(theta1);
  const wristX = elbowX + config.link2 * Math.cos(theta1 + theta2);
  const wristY = elbowY + config.link2 * Math.sin(theta1 + theta2);

  const dist = Math.hypot(wristX - config.baseX, wristY - config.baseY);
  const maxReach = config.link1 + config.link2;
  const reachPct = clamp(Math.round((dist / maxReach) * 100), 0, 100);

  return {
    base: { x: config.baseX, y: config.baseY },
    elbow: { x: elbowX, y: elbowY },
    wrist: { x: wristX, y: wristY },
    theta1Deg: Math.round((theta1 * 180) / Math.PI),
    theta2Deg: Math.round((theta2 * 180) / Math.PI),
    reachPct,
    clamped,
  };
}

/**
 * Smooth shortest-path angular interpolation so joints never snap through 360 degrees.
 */
export function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * clamp(alpha, 0, 1);
}

/**
 * Computes a graceful figure-eight / Lissajous target in the arm's forward workspace.
 */
export function computeAutoSweepTarget(timeSec: number): Point2D {
  return {
    x: Math.sin(timeSec * 0.9) * 145,
    y: 138 + Math.sin(timeSec * 1.8) * 52,
  };
}

/**
 * Smooth cubic ease-in-out helper.
 */
function easeInOut(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Computes deterministic pick-and-place animation state over an 8-second cycle.
 */
export function computePickPlaceState(timeSec: number): PickPlaceState {
  const stationA: Point2D = { x: -128, y: 24 };
  const hoverA: Point2D = { x: -128, y: 120 };
  const transitMid: Point2D = { x: 0, y: 175 };
  const hoverB: Point2D = { x: 128, y: 120 };
  const stationB: Point2D = { x: 128, y: 24 };

  const cycle = ((timeSec % 8) + 8) % 8;
  const lerpPt = (a: Point2D, b: Point2D, t: number): Point2D => {
    const e = easeInOut(t);
    return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
  };

  if (cycle < 1) {
    return {
      target: lerpPt(hoverA, stationA, cycle),
      gripperOpen: 1,
      payloadPos: stationA,
      carrying: false,
      phaseLabel: 'Approaching A',
    };
  }
  if (cycle < 1.5) {
    return {
      target: stationA,
      gripperOpen: 1 - (cycle - 1) * 2,
      payloadPos: stationA,
      carrying: false,
      phaseLabel: 'Gripping',
    };
  }
  if (cycle < 2.5) {
    const p = lerpPt(stationA, hoverA, cycle - 1.5);
    return {
      target: p,
      gripperOpen: 0,
      payloadPos: p,
      carrying: true,
      phaseLabel: 'Lifting',
    };
  }
  if (cycle < 3.5) {
    const p = lerpPt(hoverA, hoverB, cycle - 2.5);
    const arcLift = Math.sin(clamp(cycle - 2.5, 0, 1) * Math.PI) * 52;
    const lifted = { x: p.x, y: p.y + arcLift };
    return {
      target: lifted,
      gripperOpen: 0,
      payloadPos: lifted,
      carrying: true,
      phaseLabel: 'Transfer A → B',
    };
  }
  if (cycle < 4.5) {
    const p = lerpPt(hoverB, stationB, cycle - 3.5);
    return {
      target: p,
      gripperOpen: 0,
      payloadPos: p,
      carrying: true,
      phaseLabel: 'Placing at B',
    };
  }
  if (cycle < 5) {
    return {
      target: stationB,
      gripperOpen: (cycle - 4.5) * 2,
      payloadPos: stationB,
      carrying: false,
      phaseLabel: 'Releasing',
    };
  }
  if (cycle < 6) {
    return {
      target: lerpPt(stationB, transitMid, cycle - 5),
      gripperOpen: 1,
      payloadPos: stationB,
      carrying: false,
      phaseLabel: 'Returning',
    };
  }
  if (cycle < 7) {
    return {
      target: lerpPt(transitMid, hoverA, cycle - 6),
      gripperOpen: 1,
      payloadPos: stationB,
      carrying: false,
      phaseLabel: 'Resetting Cycle',
    };
  }
  return {
    target: hoverA,
    gripperOpen: 1,
    payloadPos: lerpPt(stationB, stationA, cycle - 7),
    carrying: false,
    phaseLabel: 'Staging Next Block',
  };
}
