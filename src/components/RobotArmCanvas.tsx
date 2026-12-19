import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_ARM_CONFIG,
  computeAutoSweepTarget,
  computePickPlaceState,
  lerpAngle,
  solveForwardKinematics,
  solveInverseKinematics,
  type ArmMode,
  type Point2D,
} from '../utils/kinematics';

interface TelemetrySnapshot {
  theta1Deg: number;
  theta2Deg: number;
  x: number;
  y: number;
  reachPct: number;
  phase: string;
}

const MODES: { id: ArmMode; label: string }[] = [
  { id: 'sweep', label: 'Auto Sweep' },
  { id: 'pick', label: 'Pick & Place' },
  { id: 'track', label: 'Follow Pointer' },
];

export function RobotArmCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<ArmMode>('sweep');
  const pointerTargetRef = useRef<Point2D>({ x: 118, y: 150 });
  const anglesRef = useRef({ theta1: 1.9, theta2: -1.2 });
  const trailRef = useRef<Point2D[]>([]);
  const lastTelemetryUpdateRef = useRef(0);

  const [mode, setMode] = useState<ArmMode>('sweep');
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>({
    theta1Deg: 109,
    theta2Deg: -69,
    x: 92,
    y: 148,
    reachPct: 67,
    phase: 'Sweeping',
  });

  useEffect(() => {
    modeRef.current = mode;
    if (mode !== 'pick') {
      trailRef.current = [];
    }
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let resizeRafId = 0;
    let isVisible = true;
    let width = 560;
    let height = 400;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const container = canvas.parentElement ?? canvas;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const nextWidth = Math.max(280, Math.round(rect.width || 560));
      const nextHeight = Math.max(240, Math.round(rect.height || 400));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(nextWidth * nextDpr);
      const pixelHeight = Math.round(nextHeight * nextDpr);

      if (
        nextWidth === width &&
        nextHeight === height &&
        nextDpr === dpr &&
        canvas.width === pixelWidth &&
        canvas.height === pixelHeight
      ) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(() => {
      window.cancelAnimationFrame(resizeRafId);
      resizeRafId = window.requestAnimationFrame(() => {
        resize();
        if (prefersReducedMotion) {
          drawFrame(performance.now());
        }
      });
    });
    resizeObserver.observe(container);

    const visibilityObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const nowVisible = entries.some((entry) => entry.isIntersecting);
              if (nowVisible && !isVisible) {
                isVisible = true;
                if (!prefersReducedMotion) {
                  rafId = window.requestAnimationFrame(drawFrame);
                }
              } else if (!nowVisible && isVisible) {
                isVisible = false;
                window.cancelAnimationFrame(rafId);
              }
            },
            { threshold: 0.05 }
          )
        : null;
    visibilityObserver?.observe(container);

    const originX = () => width * 0.5;
    const originY = () => height * 0.82;
    const scaleFactor = () => Math.min(width / 540, height / 360) * 0.98;

    const toScreen = (p: Point2D): Point2D => {
      const s = scaleFactor();
      return {
        x: originX() + p.x * s,
        y: originY() - p.y * s,
      };
    };

    const drawFrame = (nowMs: number) => {
      const timeSec = prefersReducedMotion ? 1.1 : nowMs / 1000;
      const activeMode = modeRef.current;
      const s = scaleFactor();
      const ox = originX();
      const oy = originY();

      let target: Point2D;
      let gripperOpen = 0.65;
      let payloadPos: Point2D | null = null;
      let carrying = false;
      let phaseLabel = 'Tracking';

      if (activeMode === 'sweep') {
        target = computeAutoSweepTarget(timeSec);
        phaseLabel = 'Sweeping';
      } else if (activeMode === 'pick') {
        const pickState = computePickPlaceState(timeSec);
        target = pickState.target;
        gripperOpen = pickState.gripperOpen;
        payloadPos = pickState.payloadPos;
        carrying = pickState.carrying;
        phaseLabel = pickState.phaseLabel;
      } else {
        target = pointerTargetRef.current;
        phaseLabel = 'Following pointer';
      }

      const solved = solveInverseKinematics(target, DEFAULT_ARM_CONFIG, true);
      const alpha = prefersReducedMotion ? 1 : 0.12;
      anglesRef.current.theta1 = lerpAngle(anglesRef.current.theta1, solved.theta1, alpha);
      anglesRef.current.theta2 = lerpAngle(anglesRef.current.theta2, solved.theta2, alpha);

      const joints = solveForwardKinematics(
        anglesRef.current.theta1,
        anglesRef.current.theta2,
        DEFAULT_ARM_CONFIG,
        solved.clamped
      );

      // Update motion trail
      if (!prefersReducedMotion) {
        const last = trailRef.current[trailRef.current.length - 1];
        if (!last || Math.hypot(joints.wrist.x - last.x, joints.wrist.y - last.y) > 4) {
          trailRef.current.push({ x: joints.wrist.x, y: joints.wrist.y });
          if (trailRef.current.length > 36) {
            trailRef.current.shift();
          }
        }
      }

      // Clear dark laboratory canvas
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#0F1115';
      ctx.fillRect(0, 0, width, height);

      // Precision drafting grid
      const gridStep = 36 * s;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = ox % gridStep; gx < width; gx += gridStep) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
      }
      for (let gy = oy % gridStep; gy < height; gy += gridStep) {
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
      }
      ctx.stroke();

      // Axis hairlines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.moveTo(16, oy);
      ctx.lineTo(width - 16, oy);
      ctx.moveTo(ox, 16);
      ctx.lineTo(ox, height - 16);
      ctx.stroke();

      // Workspace reach envelope semicircle
      const maxReachR = (DEFAULT_ARM_CONFIG.link1 + DEFAULT_ARM_CONFIG.link2) * s;
      const minReachR = Math.abs(DEFAULT_ARM_CONFIG.link1 - DEFAULT_ARM_CONFIG.link2) * s;
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.24)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(ox, oy, maxReachR, Math.PI, 0, false);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
      ctx.beginPath();
      ctx.arc(ox, oy, minReachR, Math.PI, 0, false);
      ctx.stroke();
      ctx.restore();

      // Motion trail path
      if (trailRef.current.length > 1) {
        for (let i = 1; i < trailRef.current.length; i++) {
          const p0 = toScreen(trailRef.current[i - 1]);
          const p1 = toScreen(trailRef.current[i]);
          const opacity = (i / trailRef.current.length) * 0.45;
          ctx.strokeStyle = `rgba(59, 130, 246, ${opacity.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      // Draw Pick & Place stations & payload
      if (activeMode === 'pick' && payloadPos) {
        const stA = toScreen({ x: -128, y: 0 });
        const stB = toScreen({ x: 128, y: 0 });
        ctx.fillStyle = '#232833';
        ctx.strokeStyle = '#3B4252';
        ctx.lineWidth = 1;
        for (const st of [stA, stB]) {
          ctx.fillRect(st.x - 24 * s, st.y - 6 * s, 48 * s, 6 * s);
          ctx.strokeRect(st.x - 24 * s, st.y - 6 * s, 48 * s, 6 * s);
        }

        ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
        ctx.font = `500 ${Math.max(10, Math.round(11 * s))}px "IBM Plex Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.fillText('A', stA.x, stA.y + 18 * s);
        ctx.fillText('B', stB.x, stB.y + 18 * s);

        const cube = toScreen(payloadPos);
        const boxSize = 22 * s;
        ctx.fillStyle = carrying ? '#3B82F6' : '#2563EB';
        ctx.strokeStyle = '#93C5FD';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cube.x - boxSize / 2, cube.y - boxSize / 2, boxSize, boxSize, 4 * s);
        ctx.fill();
        ctx.stroke();
      }

      // Target reticle
      const screenTarget = toScreen(target);
      if (activeMode !== 'pick') {
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(screenTarget.x, screenTarget.y, 10 * s, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#60A5FA';
        ctx.beginPath();
        ctx.arc(screenTarget.x, screenTarget.y, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      const pBase = toScreen(joints.base);
      const pElbow = toScreen(joints.elbow);
      const pWrist = toScreen(joints.wrist);

      // Shoulder angle arc hint
      const shoulderScreenAngle = Math.atan2(pElbow.y - pBase.y, pElbow.x - pBase.x);
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pBase.x, pBase.y, 34 * s, 0, shoulderScreenAngle, true);
      ctx.stroke();

      // Base pedestal
      ctx.fillStyle = '#1E232E';
      ctx.strokeStyle = '#363E4F';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(pBase.x - 42 * s, pBase.y - 6 * s, 84 * s, 26 * s, 6 * s);
      ctx.fill();
      ctx.stroke();

      // Helper for tapered machined robotic link
      const drawLink = (a: Point2D, b: Point2D, wStart: number, wEnd: number, accent: string) => {
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const len = Math.hypot(b.x - a.x, b.y - a.y);

        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(ang);

        ctx.fillStyle = '#E5E7EB';
        ctx.beginPath();
        ctx.moveTo(0, -wStart / 2);
        ctx.lineTo(len, -wEnd / 2);
        ctx.arc(len, 0, wEnd / 2, -Math.PI / 2, Math.PI / 2, false);
        ctx.lineTo(0, wStart / 2);
        ctx.arc(0, 0, wStart / 2, Math.PI / 2, -Math.PI / 2, false);
        ctx.closePath();
        ctx.fill();

        // Recessed channel
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(2, 3 * s);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(18 * s, 0);
        ctx.lineTo(Math.max(20 * s, len - 18 * s), 0);
        ctx.stroke();

        ctx.restore();
      };

      drawLink(pBase, pElbow, 22 * s, 16 * s, '#2563EB');
      drawLink(pElbow, pWrist, 15 * s, 11 * s, '#64748B');

      // Animated parallel gripper jaws at wrist
      const wristOrient =
        activeMode === 'pick'
          ? Math.PI / 2
          : Math.atan2(pWrist.y - pElbow.y, pWrist.x - pElbow.x);
      ctx.save();
      ctx.translate(pWrist.x, pWrist.y);
      ctx.rotate(wristOrient);
      const jawGap = (7 + gripperOpen * 8) * s;
      ctx.strokeStyle = '#F3F4F6';
      ctx.lineWidth = Math.max(2.5, 3.2 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -jawGap);
      ctx.lineTo(14 * s, -jawGap);
      ctx.moveTo(0, jawGap);
      ctx.lineTo(14 * s, jawGap);
      ctx.stroke();
      ctx.restore();

      // Machined servo joints
      const drawJoint = (p: Point2D, r: number, innerColor: string) => {
        ctx.fillStyle = '#0F1115';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 3 * s, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F9FAFB';
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = innerColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      };

      drawJoint(pBase, 12 * s, '#2563EB');
      drawJoint(pElbow, 8.5 * s, '#111827');
      drawJoint(pWrist, 5.5 * s, '#2563EB');

      // Throttle React telemetry updates to ~10Hz
      if (nowMs - lastTelemetryUpdateRef.current > 100) {
        lastTelemetryUpdateRef.current = nowMs;
        setTelemetry({
          theta1Deg: joints.theta1Deg,
          theta2Deg: joints.theta2Deg,
          x: Math.round(joints.wrist.x),
          y: Math.round(joints.wrist.y),
          reachPct: joints.reachPct,
          phase: phaseLabel,
        });
      }

      if (!prefersReducedMotion && isVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(resizeRafId);
      resizeObserver.disconnect();
      visibilityObserver?.disconnect();
    };
  }, []);

  const updatePointerTarget = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const s = Math.min(rect.width / 540, rect.height / 360) * 0.98;
    const ox = rect.width * 0.5;
    const oy = rect.height * 0.82;
    pointerTargetRef.current = {
      x: (clientX - rect.left - ox) / s,
      y: Math.max(12, (oy - (clientY - rect.top)) / s),
    };
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#262B36] bg-[#0F1115] text-white">
      <div className="relative min-h-[320px] flex-1 sm:min-h-[360px]">
        <canvas
          ref={canvasRef}
          data-testid="robot-arm-canvas"
          aria-label="Interactive 2-link robotic arm inverse kinematics animation"
          onPointerMove={(e) => {
            if (modeRef.current === 'track') {
              updatePointerTarget(e.clientX, e.clientY);
            }
          }}
          onPointerDown={(e) => {
            updatePointerTarget(e.clientX, e.clientY);
            if (modeRef.current !== 'track') {
              setMode('track');
            }
          }}
          className="absolute inset-0 block h-full w-full touch-none cursor-crosshair"
        />

        <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between text-xs text-slate-300">
          <span className="font-mono tracking-tight">2-Link Planar Kinematics</span>
          <span className="font-mono text-slate-400">{telemetry.phase}</span>
        </div>
      </div>

      <div className="border-t border-[#262B36] bg-[#171A21] px-4 py-3 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Robotic arm animation mode"
            className="inline-flex w-fit items-center gap-0.5 rounded-lg bg-[#0F1115] p-1"
          >
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  mode === m.id
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <dl className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-slate-300 whitespace-nowrap shrink-0">
            <div>
              <dt className="inline text-slate-500">θ1 </dt>
              <dd className="inline">{telemetry.theta1Deg}°</dd>
            </div>
            <div>
              <dt className="inline text-slate-500">θ2 </dt>
              <dd className="inline">{telemetry.theta2Deg}°</dd>
            </div>
            <div className="hidden lg:block">
              <dt className="inline text-slate-500">X/Y </dt>
              <dd className="inline">
                {telemetry.x},{telemetry.y}
              </dd>
            </div>
            <div>
              <dt className="inline text-slate-500">Reach </dt>
              <dd className="inline">{telemetry.reachPct}%</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
