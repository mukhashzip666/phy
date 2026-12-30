"use client";

import React, { useEffect, useRef, useState } from "react";

export interface PhetLabState {
  labId: number;
  paused: boolean;
  slowMo: boolean;
  laserOn: boolean;
  showNormals: boolean;
  showAngles: boolean;
  showProtractor: boolean;
  showMeter: boolean;
  waveMode: boolean;
  // Lab 1
  n1: number;
  n2: number;
  angleInc: number;
  setAngleInc: (v: number) => void;
  setLaserOn: (v: boolean) => void;
  // Lab 2
  opticMode: "conv-lens" | "div-lens" | "conc-mirror" | "conv-mirror";
  focalAbs: number;
  setFocalAbs: (v: number) => void;
  objDist: number;
  setObjDist: (v: number) => void;
  objHeight: number;
  setObjHeight: (v: number) => void;
  rayDensity: "principal" | "marginal" | "many";
  showVirtualRays: boolean;
  // Lab 3
  eyeDefect: "normal" | "myopia" | "hypermetropia";
  glassesD: number;
  setGlassesD: (v: number) => void;
  // Lab 4
  interfMode: "young" | "newton";
  wavelength: number;
  slitDist: number;
  lensRadius: number;
  // Lab 5
  diffWhite: boolean;
  slitWidth: number;
  gratingPeriod: number;
  // Lab 6
  prismAngle: number;
  prismGlass: "crown" | "flint";
  prismInc: number;
  setPrismInc: (v: number) => void;
  prismWhite: boolean;
  // Lab 7
  polarAngle: number;
  setPolarAngle: (v: number) => void;
  dielectricN: number;
  polarMode: "malus" | "brewster";
  // Lab 8
  temperature: number;
  showRayleigh: boolean;
  // Lab 9
  metalIdx: number;
  metalWorkEv: number;
  photoIntensity: number;
  voltage: number;
  // Lab 10: Photometry & Inverse Square Law
  lampCandela: number;
  photoDist: number; // meters 0.5..4.0
  setPhotoDist: (v: number) => void;
  tiltAngle: number; // degrees 0..80
  // Lab 11: Lens Aberrations
  aberrationMode: "spherical" | "chromatic" | "achromat";
  apertureRatio: number; // 0.3..1.0
  lensPower: number; // 0.5..1.5
  // Lab 12: Compton Effect & Radiation Pressure
  quantumMode: "compton" | "pressure";
  comptonAngle: number; // degrees 0..180
  setComptonAngle: (v: number) => void;
  xrayLambdaPm: number; // pm 20..120
  laserIntensityKw: number; // kW/m^2 10..200
  surfaceReflect: number; // 0..1
}

const LOGICAL_W = 840;
const LOGICAL_H = 460;

export function wavelengthToRgb(wl: number): [number, number, number] {
  let r = 0, g = 0, b = 0;
  if (wl >= 380 && wl < 440) {
    r = -(wl - 440) / (440 - 380);
    b = 1;
  } else if (wl >= 440 && wl < 490) {
    g = (wl - 440) / (490 - 440);
    b = 1;
  } else if (wl >= 490 && wl < 510) {
    g = 1;
    b = -(wl - 510) / (510 - 490);
  } else if (wl >= 510 && wl < 580) {
    r = (wl - 510) / (580 - 510);
    g = 1;
  } else if (wl >= 580 && wl < 645) {
    r = 1;
    g = -(wl - 645) / (645 - 580);
  } else if (wl >= 645 && wl <= 780) {
    r = 1;
  } else if (wl < 380) {
    r = 0.62;
    g = 0.28;
    b = 1;
  } else {
    r = 0.8;
    g = 0.1;
    b = 0.1;
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

export function wavelengthToCss(wl: number, alpha = 1): string {
  const [r, g, b] = wavelengthToRgb(wl);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function blackbodyColorCss(T: number): string {
  if (T < 1500) return "#ff3b1f";
  if (T < 2500) return "#ff6d1f";
  if (T < 3600) return "#ffa834";
  if (T < 4800) return "#ffd685";
  if (T < 5800) return "#fff6dd";
  return "#d7ebff";
}

function mediumFill(n: number): string {
  if (n <= 1.02) return "#f8fafc";
  if (n <= 1.38) return "rgba(125, 211, 252, 0.34)"; // Water
  if (n <= 1.65) return "rgba(99, 102, 241, 0.24)"; // Glass
  return "rgba(139, 92, 246, 0.32)"; // Diamond
}

function workbenchBackground(ctx: CanvasRenderingContext2D, width: number, height: number, light: boolean) {
  const gradient = ctx.createRadialGradient(width * 0.42, height * 0.38, 0, width * 0.42, height * 0.38, width * 0.72);
  gradient.addColorStop(0, light ? "#f8fcff" : "#1a2d48");
  gradient.addColorStop(1, light ? "#dce9f3" : "#080f20");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawLaserPointer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleToTarget: number,
  isOn: boolean,
  hovered: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleToTarget);

  // Subtle drag halo
  if (hovered) {
    ctx.strokeStyle = "rgba(14, 165, 233, 0.65)";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    drawRoundedRect(ctx, -64, -22, 74, 44, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Metallic laser housing (PhET iconic cylinder)
  const bodyGrad = ctx.createLinearGradient(0, -14, 0, 14);
  bodyGrad.addColorStop(0, "#94a3b8");
  bodyGrad.addColorStop(0.28, "#f1f5f9");
  bodyGrad.addColorStop(0.65, "#64748b");
  bodyGrad.addColorStop(1, "#334155");

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, -58, -14, 54, 28, 6);
  ctx.fill();
  ctx.stroke();

  for (let x = -54; x <= -39; x += 3) {
    ctx.fillStyle = "#23324688";
    ctx.fillRect(x, -11, 1, 22);
    ctx.fillStyle = "#f1f5f966";
    ctx.fillRect(x + 1, -11, 1, 22);
  }

  // Front nozzle ring
  const tipGrad = ctx.createLinearGradient(0, -10, 0, 10);
  tipGrad.addColorStop(0, "#475569");
  tipGrad.addColorStop(0.4, "#cbd5e1");
  tipGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = tipGrad;
  drawRoundedRect(ctx, -4, -9, 10, 18, 2);
  ctx.fill();
  ctx.stroke();

  // Glowing aperture lens
  ctx.fillStyle = isOn ? "#ef4444" : "#475569";
  ctx.beginPath();
  ctx.arc(6, 0, 4, 0, Math.PI * 2);
  ctx.fill();

  // Iconic PhET red push button on top of laser body
  ctx.fillStyle = isOn ? "#ef4444" : "#b91c1c";
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-28, 0, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Button specular highlight
  ctx.fillStyle = isOn ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.arc(-30, -2.5, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Rear black cap + ridges
  ctx.fillStyle = "#1e293b";
  drawRoundedRect(ctx, -60, -12, 6, 24, 3);
  ctx.fill();

  ctx.restore();
}

function drawProtractor(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  radius = 128
) {
  ctx.save();
  ctx.translate(px, py);

  // Translucent acrylic protractor ring (PhET style)
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.arc(0, 0, radius * 0.64, 0, Math.PI * 2, true);
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(71, 85, 105, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Inner crosshair
  ctx.strokeStyle = "rgba(100, 116, 139, 0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.64, 0);
  ctx.lineTo(radius * 0.64, 0);
  ctx.moveTo(0, -radius * 0.64);
  ctx.lineTo(0, radius * 0.64);
  ctx.stroke();

  // Degree ticks every 5 deg, major every 30 deg
  ctx.fillStyle = "#334155";
  ctx.font = "bold 10px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let deg = 0; deg < 360; deg += 5) {
    const a = ((deg - 90) * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 10 === 0;
    const rOuter = radius;
    const rInner = isMajor ? radius - 14 : isMid ? radius - 9 : radius - 5;

    ctx.strokeStyle = isMajor ? "#0f172a" : "rgba(71, 85, 105, 0.6)";
    ctx.lineWidth = isMajor ? 1.5 : 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
    ctx.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
    ctx.stroke();

    if (isMajor) {
      // Label angle from normal (0 at top/bottom, 90 at sides)
      let labelDeg = deg;
      if (deg > 90 && deg <= 180) labelDeg = 180 - deg;
      else if (deg > 180 && deg <= 270) labelDeg = deg - 180;
      else if (deg > 270) labelDeg = 360 - deg;
      const tr = radius - 26;
      ctx.fillText(`${labelDeg}°`, Math.cos(a) * tr, Math.sin(a) * tr);
    }
  }

  ctx.restore();
}

function drawGlowingBeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 5,
  alpha = 1
) {
  ctx.save();
  ctx.lineCap = "round";
  // Outer glow
  ctx.globalAlpha = alpha * 0.28;
  ctx.strokeStyle = color;
  ctx.lineWidth = width * 2.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Main beam
  ctx.globalAlpha = alpha * 0.95;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Bright core
  ctx.globalAlpha = alpha * 0.7;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(1.2, width * 0.32);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawWaveBeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  wavelengthPx: number,
  phase: number,
  alpha = 1
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const ang = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(ang);

  // Soft beam envelope
  ctx.globalAlpha = alpha * 0.16;
  ctx.fillStyle = color;
  ctx.fillRect(0, -18, len, 36);

  // Traveling wave crests (PhET Wave mode!)
  const start = ((phase * wavelengthPx) % wavelengthPx);
  for (let d = start; d < len; d += wavelengthPx) {
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = color;
    ctx.fillRect(d - wavelengthPx * 0.24, -18, wavelengthPx * 0.48, 36);
  }
  ctx.restore();
}

export function PhetLabCanvas({ state }: { state: PhetLabState }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Draggable interactive tool states (in logical 840x460 coordinates)
  const protractorPos = useRef({ x: LOGICAL_W / 2, y: LOGICAL_H / 2 });
  const meterPos = useRef({ x: 650, y: 120 });
  const dragMode = useRef<
    null | "laser" | "protractor" | "meter" | "object" | "focus" | "polar" | "prismLaser" | "lamp" | "compton"
  >(null);
  const [cursorStyle, setCursorStyle] = useState("default");
  const hoverTarget = useRef<string | null>(null);

  // Reset tool positions when lab changes
  useEffect(() => {
    protractorPos.current = { x: LOGICAL_W / 2, y: LOGICAL_H / 2 };
    meterPos.current = { x: 670, y: 130 };
    dragMode.current = null;
  }, [state.labId]);

  const toLogical = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((e.clientY - rect.top) / rect.height) * LOGICAL_H,
    };
  };

  const getHitTarget = (x: number, y: number) => {
    const s = stateRef.current;
    const cx = LOGICAL_W / 2;
    const cy = LOGICAL_H / 2;

    if (s.labId === 1) {
      // Laser pointer position
      const rad = (s.angleInc * Math.PI) / 180;
      const laserDist = 178;
      const lx = cx - Math.sin(rad) * laserDist;
      const ly = cy - Math.cos(rad) * laserDist;
      // Red power button check
      const btnDist = Math.hypot(x - lx, y - ly);
      if (btnDist < 42) return "laser";

      if (s.showMeter && Math.hypot(x - meterPos.current.x, y - meterPos.current.y) < 38) {
        return "meter";
      }
      if (
        s.showProtractor &&
        Math.abs(Math.hypot(x - protractorPos.current.x, y - protractorPos.current.y) - 105) < 34
      ) {
        return "protractor";
      }
    }

    if (s.labId === 2) {
      const ox = cx - s.objDist;
      const oy = cy - s.objHeight;
      if (Math.hypot(x - ox, y - oy) < 30 || (Math.abs(x - ox) < 22 && y >= oy - 15 && y <= cy + 12)) {
        return "object";
      }
      if (Math.hypot(x - (cx - s.focalAbs), y - cy) < 18 || Math.hypot(x - (cx + s.focalAbs), y - cy) < 18) {
        return "focus";
      }
    }

    if (s.labId === 6) {
      const lx = 125;
      const ly = cy + 60 - (s.prismInc - 45) * 2.1;
      if (Math.hypot(x - lx, y - ly) < 46) return "prismLaser";
    }

    if (s.labId === 7 && s.polarMode === "malus") {
      const p2x = cx + 65;
      if (Math.hypot(x - p2x, y - cy) < 76) return "polar";
    }

    if (s.labId === 10) {
      const sensorX = 110 + ((s.photoDist - 0.5) / 3.5) * 420;
      if (Math.hypot(x - sensorX, y - cy) < 46) return "lamp";
    }

    if (s.labId === 12 && s.quantumMode === "compton") {
      const scx = 320;
      const scy = cy;
      const r = 140;
      const rad = (s.comptonAngle * Math.PI) / 180;
      const hx = scx + Math.cos(rad) * r;
      const hy = scy - Math.sin(rad) * r;
      if (Math.hypot(x - hx, y - hy) < 48) return "compton";
    }

    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toLogical(e);
    const s = stateRef.current;

    // Check direct laser power button tap in Lab 1
    if (s.labId === 1) {
      const cx = LOGICAL_W / 2;
      const cy = LOGICAL_H / 2;
      const rad = (s.angleInc * Math.PI) / 180;
      const lx = cx - Math.sin(rad) * 178;
      const ly = cy - Math.cos(rad) * 178;
      // Button is 28px back along laser axis
      const bx = lx - Math.sin(rad) * 26;
      const by = ly - Math.cos(rad) * 26;
      if (Math.hypot(pt.x - bx, pt.y - by) < 13) {
        s.setLaserOn(!s.laserOn);
        return;
      }
    }

    const hit = getHitTarget(pt.x, pt.y);
    if (hit) {
      dragMode.current = hit;
      (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
      setCursorStyle("grabbing");
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toLogical(e);
    const s = stateRef.current;
    const cx = LOGICAL_W / 2;
    const cy = LOGICAL_H / 2;

    if (!dragMode.current) {
      const hit = getHitTarget(pt.x, pt.y);
      hoverTarget.current = hit;
      setCursorStyle(hit ? "grab" : "default");
      return;
    }

    if (dragMode.current === "laser") {
      const dx = cx - pt.x;
      const dy = cy - pt.y;
      if (dy > 4) {
        const deg = Math.round((Math.atan2(dx, dy) * 180) / Math.PI);
        s.setAngleInc(Math.max(0, Math.min(89, deg)));
      }
    } else if (dragMode.current === "protractor") {
      protractorPos.current = {
        x: Math.max(90, Math.min(LOGICAL_W - 90, pt.x)),
        y: Math.max(90, Math.min(LOGICAL_H - 90, pt.y)),
      };
    } else if (dragMode.current === "meter") {
      meterPos.current = {
        x: Math.max(55, Math.min(LOGICAL_W - 55, pt.x)),
        y: Math.max(45, Math.min(LOGICAL_H - 45, pt.y)),
      };
    } else if (dragMode.current === "object") {
      const nextD = Math.round(Math.max(35, Math.min(340, cx - pt.x)));
      const nextH = Math.round(Math.max(20, Math.min(115, cy - pt.y)));
      s.setObjDist(nextD);
      s.setObjHeight(nextH);
    } else if (dragMode.current === "focus") {
      const nextF = Math.round(Math.max(35, Math.min(150, Math.abs(pt.x - cx))));
      s.setFocalAbs(nextF);
    } else if (dragMode.current === "prismLaser") {
      const nextInc = Math.round(Math.max(25, Math.min(70, 45 - (pt.y - (cy + 60)) / 2.1)));
      s.setPrismInc(nextInc);
    } else if (dragMode.current === "polar") {
      const p2x = cx + 65;
      const ang = Math.atan2(pt.x - p2x, -(pt.y - cy));
      let deg = Math.round((ang * 180) / Math.PI);
      if (deg < 0) deg += 360;
      s.setPolarAngle(deg % 360);
    } else if (dragMode.current === "lamp") {
      const nextR = Math.round((0.5 + ((pt.x - 110) / 420) * 3.5) * 20) / 20;
      s.setPhotoDist(Math.max(0.5, Math.min(4.0, nextR)));
    } else if (dragMode.current === "compton") {
      const scx = 320;
      const ang = Math.atan2(cy - pt.y, pt.x - scx);
      let deg = Math.round((ang * 180) / Math.PI);
      if (deg < 0) deg = Math.abs(deg);
      s.setComptonAngle(Math.max(0, Math.min(180, deg)));
    }
  };

  const handlePointerUp = () => {
    dragMode.current = null;
    setCursorStyle(hoverTarget.current ? "grab" : "default");
  };

  // Main 60 FPS High-DPI Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

    let animId = 0;
    let tick = 0;

    const render = () => {
      const s = stateRef.current;
      if (!s.paused) {
        tick += s.slowMo ? 0.015 : 0.045;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const W = LOGICAL_W;
      const H = LOGICAL_H;
      const cx = W / 2;
      const cy = H / 2;
      const rad = Math.PI / 180;

      ctx.clearRect(0, 0, W, H);

      // ================================================================
      // LAB 1: PhET "Bending Light" (Snell's Law, Reflection & TIR)
      // ================================================================
      if (s.labId === 1) {
        // Medium 1 (Top) & Medium 2 (Bottom)
        workbenchBackground(ctx, W, H, true);
        ctx.fillStyle = mediumFill(s.n1);
        ctx.fillRect(0, 0, W, cy);
        ctx.fillStyle = mediumFill(s.n2);
        ctx.fillRect(0, cy, W, cy);

        // Subtle glass surface line
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(W, cy);
        ctx.stroke();

        // Normal line
        if (s.showNormals) {
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(cx, 18);
          ctx.lineTo(cx, H - 18);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Laser coordinates
        const a = s.angleInc * rad;
        const laserDist = 178;
        const lx = cx - Math.sin(a) * laserDist;
        const ly = cy - Math.cos(a) * laserDist;
        const rayLen = 460;

        // Fresnel reflectance calculation for realistic beam brightness!
        const sinG = (s.n1 * Math.sin(a)) / s.n2;
        const isTIR = sinG > 1;
        let R = 1;
        let g = 0;
        if (!isTIR) {
          g = Math.asin(Math.max(-1, Math.min(1, sinG)));
          const cosA = Math.cos(a);
          const cosG = Math.cos(g);
          const rs = (s.n1 * cosA - s.n2 * cosG) / Math.max(1e-6, s.n1 * cosA + s.n2 * cosG);
          const rp = (s.n1 * cosG - s.n2 * cosA) / Math.max(1e-6, s.n1 * cosG + s.n2 * cosA);
          R = Math.min(1, Math.max(0.04, 0.5 * (rs * rs + rp * rp)));
        }
        const T = isTIR ? 0 : 1 - R;

        // Endpoints for rays (also used by intensity meter!)
        const refX = cx + Math.sin(a) * rayLen;
        const refY = cy - Math.cos(a) * rayLen;
        const outX = cx + Math.sin(g) * rayLen;
        const outY = cy + Math.cos(g) * rayLen;

        if (s.laserOn) {
          const wlPx1 = 22 / Math.max(1, s.n1);
          const wlPx2 = 22 / Math.max(1, s.n2);
          if (s.waveMode) {
            drawWaveBeam(ctx, lx, ly, cx, cy, "#ef4444", wlPx1, tick * 1.6, 1);
            drawWaveBeam(ctx, cx, cy, refX, refY, "#ef4444", wlPx1, tick * 1.6, Math.max(0.18, R));
            if (!isTIR) {
              drawWaveBeam(ctx, cx, cy, outX, outY, "#ef4444", wlPx2, tick * 1.6, Math.max(0.22, T));
            }
          } else {
            drawGlowingBeam(ctx, lx, ly, cx, cy, "#ef4444", 5.5, 1);
            drawGlowingBeam(ctx, cx, cy, refX, refY, "#ef4444", 4.5, Math.max(0.18, R));
            if (!isTIR) {
              drawGlowingBeam(ctx, cx, cy, outX, outY, "#ef4444", 5, Math.max(0.22, T));
            }
          }

          // Bright hit spark at interface
          ctx.fillStyle = "rgba(239, 68, 68, 0.65)";
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Angle arcs (PhET Angles toggle)
        if (s.showAngles && s.laserOn) {
          ctx.lineWidth = 2;
          ctx.font = "bold 12px Inter, sans-serif";
          // Incident angle arc
          ctx.strokeStyle = "#0284c7";
          ctx.beginPath();
          ctx.arc(cx, cy, 54, -Math.PI / 2 - a, -Math.PI / 2);
          ctx.stroke();
          ctx.fillStyle = "#0369a1";
          ctx.fillText(`α = ${s.angleInc.toFixed(0)}°`, cx - 76, cy - 64);

          // Reflected angle arc
          ctx.strokeStyle = "#d97706";
          ctx.beginPath();
          ctx.arc(cx, cy, 46, -Math.PI / 2, -Math.PI / 2 + a);
          ctx.stroke();
          ctx.fillStyle = "#b45309";
          ctx.fillText(`β = ${s.angleInc.toFixed(0)}°`, cx + 24, cy - 64);

          // Refracted angle arc
          if (!isTIR) {
            const gDeg = (g / rad).toFixed(1);
            ctx.strokeStyle = "#0d9488";
            ctx.beginPath();
            ctx.arc(cx, cy, 54, Math.PI / 2 - g, Math.PI / 2);
            ctx.stroke();
            ctx.fillStyle = "#0f766e";
            ctx.fillText(`γ = ${gDeg}°`, cx + 22, cy + 78);
          } else {
            ctx.fillStyle = "#dc2626";
            ctx.fillText("ТОЛЫҚ ІШКІ ШАҒЫЛУ (TIR)", cx - 85, cy + 40);
          }
        }

        // Draggable Protractor
        if (s.showProtractor) {
          drawProtractor(ctx, protractorPos.current.x, protractorPos.current.y, 128);
        }

        // Laser Pointer hardware (rotatable + clickable!)
        const angleToCenter = Math.atan2(cy - ly, cx - lx);
        drawLaserPointer(ctx, lx, ly, angleToCenter, s.laserOn, hoverTarget.current === "laser");

        // Draggable PhET Intensity Sensor Meter!
        if (s.showMeter) {
          const mx = meterPos.current.x;
          const my = meterPos.current.y;
          const probeX = mx - 38;
          const probeY = my;

          // Distance from probe to each beam segment
          const distToSeg = (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => {
            const dx = x2 - x1;
            const dy = y2 - y1;
            const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
            return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
          };

          let reading = 0;
          if (s.laserOn) {
            if (distToSeg(probeX, probeY, lx, ly, cx, cy) < 18) reading = 100;
            else if (distToSeg(probeX, probeY, cx, cy, refX, refY) < 18) reading = R * 100;
            else if (!isTIR && distToSeg(probeX, probeY, cx, cy, outX, outY) < 18) reading = T * 100;
          }

          // Sensor probe circle with crosshair
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(mx - 20, my);
          ctx.lineTo(probeX + 12, probeY);
          ctx.stroke();

          ctx.fillStyle = reading > 0 ? "rgba(239,68,68,0.22)" : "rgba(241,245,249,0.9)";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(probeX, probeY, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(probeX - 7, probeY);
          ctx.lineTo(probeX + 7, probeY);
          ctx.moveTo(probeX, probeY - 7);
          ctx.lineTo(probeX, probeY + 7);
          ctx.stroke();

          // Digital yellow-blue PhET meter housing
          ctx.fillStyle = "#1e3a8a";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.6;
          drawRoundedRect(ctx, mx - 20, my - 26, 86, 52, 9);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#e2e8f0";
          drawRoundedRect(ctx, mx - 13, my - 12, 72, 24, 4);
          ctx.fill();

          ctx.fillStyle = "#93c5fd";
          ctx.font = "bold 9px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("ИНТЕНСИВТІЛІК", mx + 23, my - 17);

          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 13px monospace";
          ctx.fillText(reading > 0 ? `${reading.toFixed(1)}%` : "0.0%", mx + 23, my + 4);
          ctx.textAlign = "left";
        }

        // Medium badges (PhET corner labels)
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1;
        drawRoundedRect(ctx, 14, 14, 138, 30, 8);
        ctx.fill();
        ctx.stroke();
        drawRoundedRect(ctx, 14, H - 44, 138, 30, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12px Inter, sans-serif";
        ctx.fillText(`1-орта: n₁ = ${s.n1}`, 24, 33);
        ctx.fillText(`2-орта: n₂ = ${s.n2}`, 24, H - 25);

        // Drag hint pill
        ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
        drawRoundedRect(ctx, W - 245, H - 36, 232, 24, 12);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.font = "600 10.5px Inter, sans-serif";
        ctx.fillText("↕ Лазерді / транспортирді сүйреңіз", W - 233, H - 20);
      }

      // ================================================================
      // LAB 2: PhET "Geometric Optics" (Lenses & Spherical Mirrors)
      // ================================================================
      else if (s.labId === 2) {
        // PhET deep laboratory optical-bench background
        workbenchBackground(ctx, W, H, false);

        // Subtle measurement grid
        ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 0; y < H; y += 28) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }

        // Principal Optical Axis
        ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.moveTo(16, cy);
        ctx.lineTo(W - 16, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        const isMirror = s.opticMode === "conc-mirror" || s.opticMode === "conv-mirror";
        const isConv = s.opticMode === "conv-lens" || s.opticMode === "conc-mirror";
        const F = isConv ? s.focalAbs : -s.focalAbs;
        const lensH = 148;

        // Draw realistic Lens or Mirror!
        if (!isMirror) {
          const glassGrad = ctx.createLinearGradient(cx - 18, cy, cx + 18, cy);
          glassGrad.addColorStop(0, "rgba(125, 211, 252, 0.25)");
          glassGrad.addColorStop(0.5, "rgba(224, 242, 254, 0.58)");
          glassGrad.addColorStop(1, "rgba(56, 189, 248, 0.25)");
          ctx.fillStyle = glassGrad;
          ctx.strokeStyle = "#7dd3fc";
          ctx.lineWidth = 2.2;

          ctx.beginPath();
          if (isConv) {
            ctx.moveTo(cx, cy - lensH);
            ctx.quadraticCurveTo(cx + 26, cy, cx, cy + lensH);
            ctx.quadraticCurveTo(cx - 26, cy, cx, cy - lensH);
          } else {
            ctx.moveTo(cx - 18, cy - lensH);
            ctx.lineTo(cx + 18, cy - lensH);
            ctx.quadraticCurveTo(cx + 4, cy, cx + 18, cy + lensH);
            ctx.lineTo(cx - 18, cy + lensH);
            ctx.quadraticCurveTo(cx - 4, cy, cx - 18, cy - lensH);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // Curved Spherical Mirror with silver hatched backing
          const curve = isConv ? -26 : 26;
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(cx + curve, cy - lensH);
          ctx.quadraticCurveTo(cx - curve, cy, cx + curve, cy + lensH);
          ctx.stroke();

          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx + curve - 2, cy - lensH);
          ctx.quadraticCurveTo(cx - curve - 2, cy, cx + curve - 2, cy + lensH);
          ctx.stroke();
        }

        // Draggable yellow PhET X focal markers (F and 2F)
        [-2, -1, 1, 2].forEach((m) => {
          const fx = cx + m * s.focalAbs;
          if (fx < 20 || fx > W - 20) return;
          const isF = Math.abs(m) === 1;
          ctx.strokeStyle = isF ? "#facc15" : "#94a3b8";
          ctx.lineWidth = isF ? 2.6 : 1.8;
          const sz = isF ? 6 : 4;
          ctx.beginPath();
          ctx.moveTo(fx - sz, cy - sz);
          ctx.lineTo(fx + sz, cy + sz);
          ctx.moveTo(fx + sz, cy - sz);
          ctx.lineTo(fx - sz, cy + sz);
          ctx.stroke();

          ctx.fillStyle = isF ? "#fde047" : "#94a3b8";
          ctx.font = "bold 12px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(isF ? "F" : "2F", fx, cy + 22);
        });
        ctx.textAlign = "left";

        // Object (PhET-style illuminated Pencil!)
        const ox = cx - s.objDist;
        const oy = cy - s.objHeight;

        const drawPencil = (x: number, yBase: number, yTip: number, opacity = 1) => {
          ctx.save();
          ctx.globalAlpha = opacity;
          const dir = yTip < yBase ? -1 : 1;
          const h = Math.abs(yTip - yBase);
          const bodyLen = Math.max(8, h - 14);
          // Yellow pencil shaft
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#854d0e";
          ctx.lineWidth = 1.4;
          ctx.fillRect(x - 5, dir < 0 ? yBase - bodyLen : yBase, 10, bodyLen);
          ctx.strokeRect(x - 5, dir < 0 ? yBase - bodyLen : yBase, 10, bodyLen);
          // Eraser cap
          ctx.fillStyle = "#f472b6";
          ctx.fillRect(x - 5, dir < 0 ? yBase - 8 : yBase, 10, 8);
          // Wooden cone tip
          ctx.fillStyle = "#fde68a";
          ctx.beginPath();
          ctx.moveTo(x - 5, yTip - dir * 14);
          ctx.lineTo(x + 5, yTip - dir * 14);
          ctx.lineTo(x, yTip);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Graphite point
          ctx.fillStyle = "#1e293b";
          ctx.beginPath();
          ctx.moveTo(x - 2, yTip - dir * 5);
          ctx.lineTo(x + 2, yTip - dir * 5);
          ctx.lineTo(x, yTip);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };

        // Image math
        const fDist = Math.abs(s.objDist - F) < 0.8 ? 3000 : (F * s.objDist) / (s.objDist - F);
        const imgX = isMirror ? cx - fDist : cx + fDist;
        const mag = -fDist / s.objDist;
        const imgY = cy - s.objHeight * mag;
        const isVirtual = fDist < 0;

        // Draw Rays
        const drawRay = (
          x1: number,
          y1: number,
          x2: number,
          y2: number,
          color: string,
          dashed = false
        ) => {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = dashed ? 1.6 : 2.2;
          if (dashed) ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.restore();
        };

        const extendToEdge = (x1: number, y1: number, x2: number, y2: number, forward = true) => {
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len = Math.hypot(dx, dy) || 1;
          const mult = forward ? 900 : -900;
          return { x: x1 + (dx / len) * mult, y: y1 + (dy / len) * mult };
        };

        // Ray 1: Parallel to axis -> through Focus
        const r1HitY = oy;
        drawRay(ox, oy, cx, r1HitY, "#38bdf8");
        if (!isMirror) {
          if (!isVirtual) {
            const ext = extendToEdge(cx, r1HitY, imgX, imgY, true);
            drawRay(cx, r1HitY, ext.x, ext.y, "#38bdf8");
          } else {
            const ext = extendToEdge(imgX, imgY, cx, r1HitY, true);
            drawRay(cx, r1HitY, ext.x, ext.y, "#38bdf8");
            if (s.showVirtualRays) drawRay(cx, r1HitY, imgX, imgY, "#38bdf8", true);
          }
        } else {
          if (!isVirtual) {
            const ext = extendToEdge(cx, r1HitY, imgX, imgY, true);
            drawRay(cx, r1HitY, ext.x, ext.y, "#38bdf8");
          } else {
            const ext = extendToEdge(imgX, imgY, cx, r1HitY, true);
            drawRay(cx, r1HitY, ext.x, ext.y, "#38bdf8");
            if (s.showVirtualRays) drawRay(cx, r1HitY, imgX, imgY, "#38bdf8", true);
          }
        }

        // Ray 2: Through optical center / pole
        drawRay(ox, oy, cx, cy, "#fbbf24");
        if (!isMirror) {
          const ext = extendToEdge(ox, oy, cx, cy, true);
          drawRay(cx, cy, ext.x, ext.y, "#fbbf24");
          if (isVirtual && s.showVirtualRays) drawRay(cx, cy, imgX, imgY, "#fbbf24", true);
        } else {
          // Symmetric reflection at pole
          const ext = extendToEdge(cx, cy, ox, cy + s.objHeight, true);
          drawRay(cx, cy, ext.x, ext.y, "#fbbf24");
          if (isVirtual && s.showVirtualRays) drawRay(cx, cy, imgX, imgY, "#fbbf24", true);
        }

        // Ray 3 (Principal / Many)
        if (s.rayDensity === "principal" || s.rayDensity === "many") {
          const targetF = isMirror ? cx - F : cx - F;
          const slope = (cy - oy) / (targetF - ox || 1);
          const hitY3 = oy + slope * (cx - ox);
          if (Math.abs(hitY3 - cy) <= lensH + 30) {
            drawRay(ox, oy, cx, hitY3, "#34d399");
            const outDirX = isMirror ? -1 : 1;
            drawRay(cx, hitY3, cx + outDirX * 800, hitY3, "#34d399");
            if (isVirtual && s.showVirtualRays) {
              drawRay(cx, hitY3, imgX, hitY3, "#34d399", true);
            }
          }
        }

        if (s.rayDensity === "many") {
          [-0.75, -0.45, -0.15, 0.2, 0.5, 0.75].forEach((frac) => {
            const hy = cy + frac * (lensH - 12);
            drawRay(ox, oy, cx, hy, "rgba(56, 189, 248, 0.4)");
            if (!isVirtual) {
              const ext = extendToEdge(cx, hy, imgX, imgY, true);
              drawRay(cx, hy, ext.x, ext.y, "rgba(56, 189, 248, 0.4)");
            } else {
              const ext = extendToEdge(imgX, imgY, cx, hy, true);
              drawRay(cx, hy, ext.x, ext.y, "rgba(56, 189, 248, 0.4)");
            }
          });
        }

        // Draw Object & Image Pencils
        drawPencil(ox, cy, oy, 1);
        if (imgX > -100 && imgX < W + 100 && Math.abs(imgY - cy) < 350) {
          drawPencil(imgX, cy, imgY, isVirtual ? 0.52 : 0.92);
        }

        // Drag halo on object
        if (hoverTarget.current === "object") {
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(ox, oy, 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Labels
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 12px Inter, sans-serif";
        ctx.fillText(`Зат (d = ${s.objDist} см)`, Math.max(12, ox - 40), cy + 36);
        if (imgX > 30 && imgX < W - 120) {
          ctx.fillStyle = isVirtual ? "#c084fc" : "#2dd4bf";
          ctx.fillText(
            isVirtual ? "Жорамал кескін" : "Шын кескін",
            imgX - 38,
            imgY > cy ? Math.min(H - 16, imgY + 18) : Math.max(22, imgY - 10)
          );
        }

        ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
        drawRoundedRect(ctx, W - 260, H - 36, 246, 24, 12);
        ctx.fill();
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 10.5px Inter, sans-serif";
        ctx.fillText("↔ Қарындашты немесе F нүктесін сүйреңіз", W - 248, H - 20);
      }

      // ================================================================
      // LAB 3: PhET-style Eye Optical System & Vision Defects
      // ================================================================
      else if (s.labId === 3) {
        workbenchBackground(ctx, W, H, true);

        const eyeCx = cx + 115;
        const eyeR = 112;
        const defectD = s.eyeDefect === "normal" ? 0 : s.eyeDefect === "myopia" ? 3.0 : -3.0;
        const residual = defectD + s.glassesD;
        const retinaX = eyeCx + eyeR - 8;
        const focusX = retinaX - residual * 18;
        const isSharp = Math.abs(residual) < 0.35;

        // Eyeball outer sclera + vitreous fluid
        ctx.fillStyle = "#e0f2fe";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(eyeCx, cy, eyeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Retina inner golden-orange lining on right wall
        ctx.strokeStyle = isSharp ? "#10b981" : "#f59e0b";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(eyeCx, cy, eyeR - 6, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();

        // Optic nerve stub
        ctx.fillStyle = "#cbd5e1";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(eyeCx + eyeR - 3, cy + 16);
        ctx.lineTo(eyeCx + eyeR + 48, cy + 32);
        ctx.lineTo(eyeCx + eyeR + 44, cy + 54);
        ctx.lineTo(eyeCx + eyeR - 10, cy + 38);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crystalline eye lens
        const corneaX = eyeCx - eyeR;
        const lensGrad = ctx.createRadialGradient(corneaX + 26, cy, 4, corneaX + 26, cy, 42);
        lensGrad.addColorStop(0, "rgba(255,255,255,0.95)");
        lensGrad.addColorStop(1, "rgba(56, 189, 248, 0.45)");
        ctx.fillStyle = lensGrad;
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(corneaX + 24, cy, 14, 52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Eyeglass corrective lens (morphs shape smoothly with glassesD!)
        const specX = corneaX - 88;
        if (Math.abs(s.glassesD) > 0.05) {
          const bend = Math.max(-18, Math.min(18, s.glassesD * 3.2));
          ctx.fillStyle = "rgba(186, 230, 253, 0.65)";
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          if (bend > 0) {
            ctx.moveTo(specX, cy - 68);
            ctx.quadraticCurveTo(specX + bend, cy, specX, cy + 68);
            ctx.quadraticCurveTo(specX - bend, cy, specX, cy - 68);
          } else {
            const b = Math.abs(bend);
            ctx.moveTo(specX - 10, cy - 68);
            ctx.lineTo(specX + 10, cy - 68);
            ctx.quadraticCurveTo(specX + Math.max(2, 10 - b * 0.55), cy, specX + 10, cy + 68);
            ctx.lineTo(specX - 10, cy + 68);
            ctx.quadraticCurveTo(specX - Math.max(2, 10 - b * 0.55), cy, specX - 10, cy - 68);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Parallel incoming light rays
        const rayCol = isSharp ? "#10b981" : "#f59e0b";
        [-40, -20, 0, 20, 40].forEach((dy) => {
          const yAtEye = cy + dy * (1 - s.glassesD * 0.045);
          drawGlowingBeam(ctx, 45, cy + dy, specX, cy + dy, "#0284c7", 2.5, 0.9);
          drawGlowingBeam(ctx, specX, cy + dy, corneaX + 24, yAtEye, rayCol, 2.5, 0.9);
          drawGlowingBeam(ctx, corneaX + 24, yAtEye, focusX, cy, rayCol, 2.5, 0.95);
        });

        // Focus dot
        ctx.fillStyle = isSharp ? "#10b981" : "#ef4444";
        ctx.beginPath();
        ctx.arc(focusX, cy, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Live Vision Sharpness Preview Box (PhET touch!)
        const boxX = 24;
        const boxY = 24;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = isSharp ? "#10b981" : "#cbd5e1";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, boxX, boxY, 178, 92, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#475569";
        ctx.font = "bold 10px Inter, sans-serif";
        ctx.fillText("КӨЗГЕ КӨРІНУ САПАСЫ", boxX + 14, boxY + 20);

        ctx.save();
        const blurPx = Math.min(8, Math.abs(residual) * 2.1);
        ctx.filter = blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : "none";
        ctx.fillStyle = "#0f172a";
        ctx.font = "900 32px Inter, sans-serif";
        ctx.fillText("ОПТИКА", boxX + 24, boxY + 66);
        ctx.restore();

        // Labels
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12px Inter, sans-serif";
        ctx.fillText(
          `Көзілдірік (${s.glassesD > 0 ? "+" : ""}${s.glassesD} дптр)`,
          specX - 58,
          cy - 82
        );
        ctx.fillText("Көз бұршағы", corneaX - 10, cy + 78);
        ctx.fillText("Тор қабықша", retinaX - 42, cy - 122);
      }

      // ================================================================
      // LAB 4: PhET "Wave Interference" (Young Double Slit & Newton Rings)
      // ================================================================
      else if (s.labId === 4) {
        workbenchBackground(ctx, W, H, false);
        const col = wavelengthToCss(s.wavelength, 1);

        if (s.interfMode === "young") {
          const barrierX = 180;
          const screenX = 530;
          const slitGapPx = Math.max(22, s.slitDist * 56);
          const s1y = cy - slitGapPx / 2;
          const s2y = cy + slitGapPx / 2;
          const waveLambdaPx = Math.max(12, (s.wavelength / 550) * 22);

          // Incoming plane waves on left
          for (let x = ((tick * 24) % waveLambdaPx); x < barrierX; x += waveLambdaPx) {
            ctx.strokeStyle = wavelengthToCss(s.wavelength, 0.55);
            ctx.lineWidth = waveLambdaPx * 0.35;
            ctx.beginPath();
            ctx.moveTo(x, 30);
            ctx.lineTo(x, H - 30);
            ctx.stroke();
          }

          // Animated interfering circular wave crests from S1 & S2
          ctx.save();
          ctx.beginPath();
          ctx.rect(barrierX, 20, screenX - barrierX, H - 40);
          ctx.clip();
          const maxR = 420;
          const offset = (tick * 24) % waveLambdaPx;
          for (let r = offset; r < maxR; r += waveLambdaPx) {
            const fade = Math.max(0.08, 1 - r / maxR);
            ctx.strokeStyle = wavelengthToCss(s.wavelength, fade * 0.45);
            ctx.lineWidth = waveLambdaPx * 0.28;
            ctx.beginPath();
            ctx.arc(barrierX, s1y, r, -Math.PI / 2, Math.PI / 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(barrierX, s2y, r, -Math.PI / 2, Math.PI / 2);
            ctx.stroke();
          }
          ctx.restore();

          // Double slit metallic barrier
          ctx.fillStyle = "#64748b";
          ctx.fillRect(barrierX - 4, 20, 8, s1y - 26);
          ctx.fillRect(barrierX - 4, s1y + 6, 8, s2y - s1y - 12);
          ctx.fillRect(barrierX - 4, s2y + 6, 8, H - 20 - (s2y + 6));

          // Viewing screen with glowing interference fringes
          const fringeSpacing = Math.max(14, (s.wavelength / 500 / s.slitDist) * 26);
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(screenX, 28, 34, H - 56);
          for (let y = 30; y < H - 30; y += 2) {
            const I = Math.cos((Math.PI * (y - cy)) / fringeSpacing) ** 2;
            ctx.fillStyle = wavelengthToCss(s.wavelength, I * 0.96);
            ctx.fillRect(screenX + 2, y, 30, 2);
          }
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(screenX, 28, 34, H - 56);

          // PhET Side Intensity Graph I(x)
          const gx = screenX + 52;
          const gw = W - gx - 28;
          ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
          ctx.strokeStyle = "#334155";
          drawRoundedRect(ctx, gx, 28, gw, H - 56, 12);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = col;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let y = 34; y <= H - 34; y += 2) {
            const I = Math.cos((Math.PI * (y - cy)) / fringeSpacing) ** 2;
            const px = gx + 14 + I * (gw - 32);
            if (y === 34) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
          }
          ctx.stroke();

          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 12px Inter, sans-serif";
          ctx.fillText("Экран", screenX - 2, 20);
          ctx.fillText("Интенсивтілік I(x)", gx + 16, 20);
          ctx.fillText("S₁", barrierX - 26, s1y + 4);
          ctx.fillText("S₂", barrierX - 26, s2y + 4);
        } else {
          // Newton's Rings: Left microscope ring eyepiece + Right lens cutaway
          const ringCx = 240;
          const ringRMax = 168;
          ctx.fillStyle = "#000000";
          ctx.beginPath();
          ctx.arc(ringCx, cy, ringRMax, 0, Math.PI * 2);
          ctx.fill();

          const scale = (s.wavelength / 550) * s.lensRadius;
          for (let r = 2; r < ringRMax - 2; r += 1.5) {
            const intensity = Math.sin((Math.PI * r * r) / (scale * 900)) ** 2;
            ctx.strokeStyle = wavelengthToCss(s.wavelength, intensity * 0.92);
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(ringCx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Eyepiece metallic ring frame
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.arc(ringCx, cy, ringRMax + 2, 0, Math.PI * 2);
          ctx.stroke();

          // Right side: Plano-convex lens resting on flat plate
          const rx = 625;
          const plateY = cy + 95;
          ctx.fillStyle = "rgba(125, 211, 252, 0.25)";
          ctx.strokeStyle = "#7dd3fc";
          ctx.lineWidth = 2;
          ctx.fillRect(rx - 150, plateY, 300, 24);
          ctx.strokeRect(rx - 150, plateY, 300, 24);

          const sag = Math.max(28, 70 / Math.sqrt(s.lensRadius));
          ctx.beginPath();
          ctx.moveTo(rx - 140, plateY - sag);
          ctx.lineTo(rx + 140, plateY - sag);
          ctx.quadraticCurveTo(rx, plateY + sag * 0.98, rx - 140, plateY - sag);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Incoming vertical monochromatic rays
          [-90, -45, 0, 45, 90].forEach((dx) => {
            drawGlowingBeam(ctx, rx + dx, 48, rx + dx, plateY - 4, col, 2.5, 0.75);
          });

          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 13px Inter, sans-serif";
          ctx.fillText("Микроскоп көрінісі (Ньютон сақиналары)", 105, 36);
          ctx.fillText(`Жазық-дөңес линза (R = ${s.lensRadius} м)`, rx - 108, 36);
        }
      }

      // ================================================================
      // LAB 5: PhET "Diffraction & Grating"
      // ================================================================
      else if (s.labId === 5) {
        workbenchBackground(ctx, W, H, false);
        const col = wavelengthToCss(s.wavelength, 1);

        // Top diffraction viewing screen band
        const scrX = 48;
        const scrW = W - 96;
        const scrY = 44;
        const scrH = 148;
        ctx.fillStyle = "#0b1120";
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, scrX, scrY, scrW, scrH, 12);
        ctx.fill();
        ctx.stroke();

        const maxOrder = Math.min(4, Math.floor((s.gratingPeriod * 1000) / s.wavelength));
        const rainbow = [
          { wl: 410, c: "#8b5cf6" },
          { wl: 465, c: "#3b82f6" },
          { wl: 500, c: "#06b6d4" },
          { wl: 545, c: "#22c55e" },
          { wl: 585, c: "#eab308" },
          { wl: 615, c: "#f97316" },
          { wl: 675, c: "#ef4444" },
        ];

        for (let k = -maxOrder; k <= maxOrder; k++) {
          if (s.diffWhite && k !== 0) {
            rainbow.forEach((rb) => {
              const sp = (k * rb.wl) / (s.gratingPeriod * 1000);
              if (Math.abs(sp) >= 0.96) return;
              const xPos = cx + sp * (scrW * 0.46);
              drawGlowingBeam(ctx, xPos, scrY + 14, xPos, scrY + scrH - 14, rb.c, 4.5, 0.85);
            });
          } else {
            const sp = (k * s.wavelength) / (s.gratingPeriod * 1000);
            if (Math.abs(sp) >= 0.96) continue;
            const xPos = cx + sp * (scrW * 0.46);
            const env = k === 0 ? 1 : Math.max(0.25, (Math.sin(k * 0.85) / (k * 0.85)) ** 2);
            drawGlowingBeam(
              ctx,
              xPos,
              scrY + 14,
              xPos,
              scrY + scrH - 14,
              s.diffWhite ? "#ffffff" : col,
              k === 0 ? 8 : 5.5,
              env
            );
          }

          const spLabel = (k * s.wavelength) / (s.gratingPeriod * 1000);
          if (Math.abs(spLabel) < 0.95) {
            const xPos = cx + spLabel * (scrW * 0.46);
            ctx.fillStyle = "#cbd5e1";
            ctx.font = "bold 11px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`k=${k}`, xPos, scrY + scrH + 18);
          }
        }
        ctx.textAlign = "left";

        // Bottom intensity distribution plot
        const plotY = 248;
        const plotH = 174;
        ctx.fillStyle = "#0b1120";
        ctx.strokeStyle = "#334155";
        drawRoundedRect(ctx, scrX, plotY, scrW, plotH, 12);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = s.diffWhite ? "#38bdf8" : col;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let px = scrX + 12; px <= scrX + scrW - 12; px += 2) {
          const sinPhi = (px - cx) / (scrW * 0.46);
          const u = sinPhi * (s.slitWidth * 32);
          const sinc = Math.abs(u) < 1e-4 ? 1 : Math.sin(u) / u;
          const v = (Math.PI * s.gratingPeriod * 1000 * sinPhi) / s.wavelength;
          const grating = Math.cos(v) ** 10;
          const I = sinc * sinc * grating;
          const py = plotY + plotH - 18 - I * (plotH - 38);
          if (px === scrX + 12) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 12px Inter, sans-serif";
        ctx.fillText("Дифракциялық экран (d·sinφ = ±kλ)", scrX + 6, 32);
        ctx.fillText("Интенсивтілік графигі I(φ)", scrX + 6, plotY - 8);
      }

      // ================================================================
      // LAB 6: PhET "Bending Light — Prisms" (Dispersion)
      // ================================================================
      else if (s.labId === 6) {
        workbenchBackground(ctx, W, H, false);

        // Prism geometry
        const prismCx = cx - 20;
        const apexY = cy - 118;
        const baseY = cy + 118;
        const halfBase = Math.tan((s.prismAngle * rad) / 2) * 236 * 0.56;

        // Crystal glass prism fill
        const pGrad = ctx.createLinearGradient(prismCx - halfBase, apexY, prismCx + halfBase, baseY);
        pGrad.addColorStop(0, "rgba(224, 242, 254, 0.34)");
        pGrad.addColorStop(0.5, "rgba(125, 211, 252, 0.22)");
        pGrad.addColorStop(1, "rgba(186, 230, 253, 0.38)");
        ctx.fillStyle = pGrad;
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(prismCx, apexY);
        ctx.lineTo(prismCx - halfBase, baseY);
        ctx.lineTo(prismCx + halfBase, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Laser source on left (draggable vertically!)
        const lx = 125;
        const ly = cy + 60 - (s.prismInc - 45) * 2.1;
        const entryX = prismCx - halfBase * 0.48;
        const entryY = cy;

        if (s.laserOn) {
          // White incident beam
          drawGlowingBeam(
            ctx,
            lx,
            ly,
            entryX,
            entryY,
            s.prismWhite ? "#f8fafc" : wavelengthToCss(s.wavelength, 1),
            6,
            1
          );

          // Screen on right
          const screenX = W - 64;
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 2;
          ctx.fillRect(screenX, 36, 16, H - 72);
          ctx.strokeRect(screenX, 36, 16, H - 72);

          const spectrum = s.prismWhite
            ? ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6"]
            : [wavelengthToCss(s.wavelength, 1)];
          const spread = s.prismGlass === "flint" ? 1.45 : 0.9;

          spectrum.forEach((c, idx) => {
            const exitX = prismCx + halfBase * 0.44;
            const exitY = cy - 10 + idx * 5.2 * spread;
            const screenY = cy + 4 + idx * 23 * spread + (s.prismAngle - 60) * 1.5;
            drawGlowingBeam(ctx, entryX, entryY, exitX, exitY, c, 3.2, 0.88);
            drawGlowingBeam(ctx, exitX, exitY, screenX, screenY, c, 4.2, 0.96);
          });
        }

        // Laser hardware
        const ang = Math.atan2(entryY - ly, entryX - lx);
        drawLaserPointer(ctx, lx, ly, ang, s.laserOn, hoverTarget.current === "prismLaser");

        ctx.fillStyle = "#cbd5e1";
        ctx.font = "bold 12px Inter, sans-serif";
        ctx.fillText(
          `${s.prismGlass === "flint" ? "Флинт шынысы (n ≈ 1.62)" : "Крон шынысы (n ≈ 1.52)"} · θ = ${s.prismAngle}°`,
          22,
          30
        );
        ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
        drawRoundedRect(ctx, W - 235, H - 36, 220, 24, 12);
        ctx.fill();
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 10.5px Inter, sans-serif";
        ctx.fillText("↕ Лазерді жоғары/төмен сүйреңіз", W - 222, H - 20);
      }

      // ================================================================
      // LAB 7: PhET-style Polarization & Brewster Law
      // ================================================================
      else if (s.labId === 7) {
        workbenchBackground(ctx, W, H, false);

        if (s.polarMode === "malus") {
          const trans = Math.cos(s.polarAngle * rad) ** 2;
          const p1x = 240;
          const p2x = cx + 65;

          // Optical rail
          ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(40, cy);
          ctx.lineTo(W - 110, cy);
          ctx.stroke();

          // Unpolarized multi-axis animated waves (left -> Polarizer 1)
          for (let x = 50; x < p1x; x += 6) {
            const ph = x * 0.08 - tick * 2.2;
            const ampV = Math.sin(ph) * 42;
            const ampH = Math.cos(ph * 1.15) * 26;
            ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(x, cy);
            ctx.lineTo(x, cy - ampV);
            ctx.stroke();
            ctx.strokeStyle = "rgba(251, 191, 36, 0.6)";
            ctx.beginPath();
            ctx.moveTo(x, cy);
            ctx.lineTo(x + ampH * 0.5, cy + ampH * 0.45);
            ctx.stroke();
          }

          // Vertically polarized wave (Polarizer 1 -> Analyzer 2)
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let x = p1x; x <= p2x; x += 3) {
            const y = cy - Math.sin(x * 0.08 - tick * 2.2) * 46;
            if (x === p1x) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Transmitted wave (Analyzer 2 -> Detector) scaled by cos(phi)
          const ampOut = Math.abs(Math.cos(s.polarAngle * rad)) * 46;
          ctx.strokeStyle = `rgba(45, 212, 191, ${Math.max(0.18, trans)})`;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          for (let x = p2x; x <= W - 125; x += 3) {
            const y = cy - Math.sin(x * 0.08 - tick * 2.2) * ampOut;
            if (x === p2x) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Polarizer 1 Disc (Fixed vertical)
          ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
          ctx.strokeStyle = "#7dd3fc";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p1x, cy, 66, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          for (let dx = -44; dx <= 44; dx += 14) {
            const h = Math.sqrt(Math.max(0, 62 * 62 - dx * dx));
            ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(p1x + dx, cy - h);
            ctx.lineTo(p1x + dx, cy + h);
            ctx.stroke();
          }

          // Analyzer 2 Disc (Rotatable by drag!)
          ctx.save();
          ctx.translate(p2x, cy);
          ctx.rotate(s.polarAngle * rad);
          ctx.fillStyle = "rgba(45, 212, 191, 0.16)";
          ctx.strokeStyle = hoverTarget.current === "polar" ? "#facc15" : "#2dd4bf";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, 68, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          for (let dx = -44; dx <= 44; dx += 14) {
            const h = Math.sqrt(Math.max(0, 62 * 62 - dx * dx));
            ctx.strokeStyle = "rgba(153, 246, 228, 0.45)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(dx, -h);
            ctx.lineTo(dx, h);
            ctx.stroke();
          }
          // Drag handle knob at top of analyzer ring
          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.arc(0, -68, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Live Digital Photodetector on right
          const dx = W - 118;
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 2;
          drawRoundedRect(ctx, dx, cy - 42, 98, 84, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = `rgba(45, 212, 191, ${Math.max(0.08, trans)})`;
          ctx.fillRect(dx + 8, cy - 30, 82, 34);
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 14px monospace";
          ctx.textAlign = "center";
          ctx.fillText(`${(trans * 100).toFixed(1)}%`, dx + 49, cy - 8);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "bold 10px Inter, sans-serif";
          ctx.fillText("I / I₀ = cos²φ", dx + 49, cy + 26);

          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 12px Inter, sans-serif";
          ctx.fillText("Поляризатор (0°)", p1x, cy + 92);
          ctx.fillText(`Анализатор (φ = ${s.polarAngle}°)`, p2x, cy + 92);
          ctx.textAlign = "left";
        } else {
          // Brewster Angle Visualization
          const iB = Math.atan(s.dielectricN);
          const rB = Math.PI / 2 - iB;
          ctx.fillStyle = "rgba(125, 211, 252, 0.22)";
          ctx.fillRect(0, cy, W, cy);
          ctx.strokeStyle = "#7dd3fc";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, cy);
          ctx.lineTo(W, cy);
          ctx.stroke();

          ctx.strokeStyle = "#64748b";
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(cx, 30);
          ctx.lineTo(cx, H - 30);
          ctx.stroke();
          ctx.setLineDash([]);

          const L = 195;
          drawGlowingBeam(ctx, cx - Math.sin(iB) * L, cy - Math.cos(iB) * L, cx, cy, "#38bdf8", 5, 1);
          drawGlowingBeam(ctx, cx, cy, cx + Math.sin(iB) * L, cy - Math.cos(iB) * L, "#facc15", 4.5, 0.95);
          drawGlowingBeam(ctx, cx, cy, cx + Math.sin(rB) * L, cy + Math.cos(rB) * L, "#2dd4bf", 4.5, 0.95);

          ctx.fillStyle = "#facc15";
          ctx.font = "bold 14px Inter, sans-serif";
          ctx.fillText(
            `Брюстер бұрышы i_Б = arctg(${s.dielectricN}) = ${(iB / rad).toFixed(2)}°  (шағылған ⊥ сынған = 90°)`,
            40,
            40
          );
        }
      }

      // ================================================================
      // LAB 8: PhET "Blackbody Spectrum" (Planck vs Rayleigh-Jeans)
      // ================================================================
      else if (s.labId === 8) {
        workbenchBackground(ctx, W, H, false);

        const padL = 72;
        const padR = 36;
        const padT = 46;
        const padB = H - 54;
        const plotW = W - padL - padR;
        const plotH = padB - padT;

        // Visible spectrum rainbow band (380 - 760 nm out of 100..3000 nm)
        const visX1 = padL + ((380 - 100) / 2900) * plotW;
        const visX2 = padL + ((760 - 100) / 2900) * plotW;
        const rGrad = ctx.createLinearGradient(visX1, 0, visX2, 0);
        rGrad.addColorStop(0, "rgba(139, 92, 246, 0.42)");
        rGrad.addColorStop(0.25, "rgba(59, 130, 246, 0.42)");
        rGrad.addColorStop(0.5, "rgba(34, 197, 94, 0.42)");
        rGrad.addColorStop(0.75, "rgba(234, 179, 8, 0.42)");
        rGrad.addColorStop(1, "rgba(239, 68, 68, 0.42)");
        ctx.fillStyle = rGrad;
        ctx.fillRect(visX1, padT, visX2 - visX1, plotH);

        // Grid & Axes
        ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
        ctx.lineWidth = 1;
        for (let wl = 500; wl <= 3000; wl += 500) {
          const gx = padL + ((wl - 100) / 2900) * plotW;
          ctx.beginPath();
          ctx.moveTo(gx, padT);
          ctx.lineTo(gx, padB);
          ctx.stroke();
          ctx.fillStyle = "#94a3b8";
          ctx.font = "11px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`${wl}`, gx, padB + 18);
        }
        ctx.textAlign = "left";
        ctx.fillText("Толқын ұзындығы λ (нм)", cx - 60, H - 14);

        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padL, padT);
        ctx.lineTo(padL, padB);
        ctx.lineTo(W - padR, padB);
        ctx.stroke();

        const peakWl = 2.89777e6 / s.temperature;
        const planckVal = (wlNm: number) => {
          const l = wlNm * 1e-9;
          const x = 1.4388e-2 / (l * s.temperature);
          return 1 / (Math.pow(wlNm / 500, 5) * (Math.exp(Math.min(50, x)) - 1));
        };
        const maxVal = Math.max(1e-6, planckVal(peakWl));

        // Filled glowing area under Planck curve
        const starCol = blackbodyColorCss(s.temperature);
        ctx.beginPath();
        ctx.moveTo(padL, padB);
        for (let i = 0; i <= 260; i++) {
          const wl = 100 + (i / 260) * 2900;
          const yNorm = planckVal(wl) / maxVal;
          const px = padL + (i / 260) * plotW;
          const py = padB - Math.min(1.02, yNorm) * (plotH - 24);
          ctx.lineTo(px, py);
        }
        ctx.lineTo(W - padR, padB);
        ctx.closePath();
        ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
        ctx.fill();

        // Planck curve stroke
        ctx.strokeStyle = starCol;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        for (let i = 0; i <= 260; i++) {
          const wl = 100 + (i / 260) * 2900;
          const yNorm = planckVal(wl) / maxVal;
          const px = padL + (i / 260) * plotW;
          const py = padB - Math.min(1.02, yNorm) * (plotH - 24);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Rayleigh-Jeans ultraviolet catastrophe curve
        if (s.showRayleigh) {
          ctx.strokeStyle = "#ef4444";
          ctx.setLineDash([7, 5]);
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let i = 14; i <= 260; i++) {
            const wl = 100 + (i / 260) * 2900;
            const rj = (planckVal(2800) * Math.pow(2800 / wl, 4)) / maxVal;
            const px = padL + (i / 260) * plotW;
            const py = padB - Math.min(1.04, rj) * (plotH - 24);
            if (i === 14) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Wien peak vertical marker
        if (peakWl >= 100 && peakWl <= 3000) {
          const peakX = padL + ((peakWl - 100) / 2900) * plotW;
          ctx.strokeStyle = "#38bdf8";
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(peakX, padT + 20);
          ctx.lineTo(peakX, padB);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(peakX, padT + 24, 5, 0, Math.PI * 2);
          ctx.fill();
        }

        // PhET Glowing Star / Thermal Color Indicator (top-right)
        const sx = W - 105;
        const sy = 98;
        const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 44);
        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(0.35, starCol);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, 44, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 12px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`T = ${s.temperature} K`, sx, sy + 52);
        ctx.fillStyle = "#38bdf8";
        ctx.fillText(`λ_max = ${peakWl.toFixed(0)} нм`, sx, sy + 68);
        ctx.textAlign = "left";
      }

      // ================================================================
      // LAB 9: PhET "Photoelectric Effect"
      // ================================================================
      else if (s.labId === 9) {
        workbenchBackground(ctx, W, H, true);

        const photonEv = 1239.84 / s.wavelength;
        const kMaxEv = Math.max(0, photonEv - s.metalWorkEv);
        const uStop = kMaxEv;
        const col = wavelengthToCss(s.wavelength, 1);

        // Vacuum Quartz Tube (Left half)
        const tubeX = 54;
        const tubeY = 126;
        const tubeW = 365;
        const tubeH = 210;

        // Overhead Lamp housing (PhET classic!)
        ctx.save();
        ctx.translate(228, 42);
        ctx.rotate(-0.55);
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, -38, -18, 76, 36, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.fillRect(-30, 14, 60, 8);
        ctx.restore();

        // Incoming light cone from lamp onto cathode
        const beamGrad = ctx.createLinearGradient(210, 58, 96, 232);
        beamGrad.addColorStop(0, wavelengthToCss(s.wavelength, (s.photoIntensity / 100) * 0.55));
        beamGrad.addColorStop(1, wavelengthToCss(s.wavelength, (s.photoIntensity / 100) * 0.16));
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(195, 58);
        ctx.lineTo(245, 76);
        ctx.lineTo(106, 295);
        ctx.lineTo(86, 168);
        ctx.closePath();
        ctx.fill();

        // Glass tube body
        ctx.fillStyle = "rgba(224, 242, 254, 0.52)";
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, tubeX, tubeY, tubeW, tubeH, 68);
        ctx.fill();
        ctx.stroke();

        // Cathode (left copper/metal curved plate) & Anode (right plate)
        ctx.fillStyle = "#d97706";
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, tubeX + 34, tubeY + 34, 16, tubeH - 68, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#475569";
        ctx.strokeStyle = "#0f172a";
        drawRoundedRect(ctx, tubeX + tubeW - 50, tubeY + 34, 16, tubeH - 68, 4);
        ctx.fill();
        ctx.stroke();

        // Animated Photoelectrons (with realistic deceleration/turn-back when U < 0!)
        const emitted = photonEv >= s.metalWorkEv;
        if (emitted) {
          const count = Math.max(3, Math.floor(s.photoIntensity / 10));
          const span = tubeW - 104;
          for (let i = 0; i < count; i++) {
            const p = (tick * 0.52 + i / count) % 1;
            let xFrac = p;
            if (s.voltage < 0 && uStop > 0) {
              const reach = Math.min(1, uStop / Math.max(0.05, Math.abs(s.voltage)));
              if (reach < 1) {
                // Electron decelerates, stops at reach, and turns back to cathode!
                xFrac = p < 0.5 ? reach * Math.sin(p * Math.PI) : reach * Math.sin(p * Math.PI);
              }
            }
            const ex = tubeX + 52 + xFrac * span;
            const ey = tubeY + 46 + ((i * 41) % (tubeH - 92));
            ctx.fillStyle = "#0284c7";
            ctx.beginPath();
            ctx.arc(ex, ey, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 9px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("-", ex, ey + 3);
          }
          ctx.textAlign = "left";
        }

        // Circuit wires & Battery below tube
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tubeX + 42, tubeY + tubeH - 34);
        ctx.lineTo(tubeX + 42, 405);
        ctx.lineTo(190, 405);
        ctx.moveTo(285, 405);
        ctx.lineTo(tubeX + tubeW - 42, 405);
        ctx.lineTo(tubeX + tubeW - 42, tubeY + tubeH - 34);
        ctx.stroke();

        // Battery block
        ctx.fillStyle = "#0f172a";
        drawRoundedRect(ctx, 190, 386, 95, 38, 8);
        ctx.fill();
        ctx.fillStyle = s.voltage >= 0 ? "#38bdf8" : "#f87171";
        ctx.font = "bold 13px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${s.voltage >= 0 ? "+" : ""}${s.voltage.toFixed(1)} В`, 237, 410);
        ctx.textAlign = "left";

        // Right side: Live I(U) Photoelectric Graph Card
        const gx = 456;
        const gy = 38;
        const gw = W - gx - 28;
        const gh = H - 76;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, gx, gy, gw, gh, 16);
        ctx.fill();
        ctx.stroke();

        const ax0 = gx + 36;
        const ay0 = gy + gh - 52;
        const aw = gw - 62;
        const ah = gh - 96;
        const zeroUx = ax0 + aw * 0.4;

        // Axes
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ax0, ay0);
        ctx.lineTo(ax0 + aw, ay0);
        ctx.moveTo(zeroUx, ay0 + 18);
        ctx.lineTo(zeroUx, ay0 - ah);
        ctx.stroke();

        if (emitted) {
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i <= 120; i++) {
            const u = -4 + (i / 120) * 10;
            const cur =
              u < -uStop
                ? 0
                : Math.min(1, (u + uStop) / (uStop + 1.4)) * (s.photoIntensity / 100);
            const px = ax0 + (i / 120) * aw;
            const py = ay0 - cur * (ah - 14);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Live operating point dot!
          const curNow =
            s.voltage < -uStop
              ? 0
              : Math.min(1, (s.voltage + uStop) / (uStop + 1.4)) * (s.photoIntensity / 100);
          const dotX = ax0 + ((s.voltage + 4) / 10) * aw;
          const dotY = ay0 - curNow * (ah - 14);
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13px Inter, sans-serif";
        ctx.fillText("Фотоэффект ВАС-ы  I(U)", gx + 20, gy + 28);
        ctx.font = "11px Inter, sans-serif";
        ctx.fillStyle = "#64748b";
        ctx.fillText(`U (В)`, ax0 + aw - 28, ay0 + 18);
        ctx.fillText(`I`, zeroUx + 8, ay0 - ah + 12);
        ctx.fillText(
          emitted ? `E_ф = ${photonEv.toFixed(2)} эВ ≥ A = ${s.metalWorkEv} эВ ✓` : `Фотоэффект жоқ (E_ф < A)`,
          tubeX + 18,
          tubeY - 12
        );
      }

      // ================================================================
      // LAB 10: PhET-style Photometry & Inverse Square Law (E = I cosθ / r²)
      // ================================================================
      else if (s.labId === 10) {
        workbenchBackground(ctx, W, H, false);

        const lampX = 82;
        const railY = cy + 125;
        const sensorX = 110 + ((s.photoDist - 0.5) / 3.5) * 420;
        const tiltRad = s.tiltAngle * rad;
        const lux = (s.lampCandela * Math.cos(tiltRad)) / (s.photoDist * s.photoDist);

        // Graduated optical bench rail (0.5 m .. 4.0 m)
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(70, railY);
        ctx.lineTo(548, railY);
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.font = "11px Inter, sans-serif";
        ctx.textAlign = "center";
        [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].forEach((rMark) => {
          const rx = 110 + ((rMark - 0.5) / 3.5) * 420;
          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(rx, railY - 6);
          ctx.lineTo(rx, railY + 6);
          ctx.stroke();
          ctx.fillText(`${rMark} м`, rx, railY + 22);
        });
        ctx.textAlign = "left";

        // Light cone expanding from lamp to sensor
        const halfSpread = 22 + (sensorX - lampX) * 0.24;
        const beamIntensity = Math.min(0.75, Math.max(0.1, s.lampCandela / 260));
        const coneGrad = ctx.createLinearGradient(lampX, cy, sensorX, cy);
        coneGrad.addColorStop(0, `rgba(253, 224, 71, ${beamIntensity})`);
        coneGrad.addColorStop(1, `rgba(56, 189, 248, ${beamIntensity * 0.18})`);
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(lampX, cy);
        ctx.lineTo(sensorX, cy - halfSpread);
        ctx.lineTo(sensorX, cy + halfSpread);
        ctx.closePath();
        ctx.fill();

        // Reference inverse-square grid frames at r=1, r=2, r=3
        [1, 2, 3].forEach((rk) => {
          const rx = 110 + ((rk - 0.5) / 3.5) * 420;
          const h = 18 + (rx - lampX) * 0.17;
          ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
          ctx.lineWidth = 1;
          ctx.strokeRect(rx - 3, cy - h, 6, h * 2);
        });

        // Glowing Lamp on stand
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(lampX, cy + 16);
        ctx.lineTo(lampX, railY);
        ctx.stroke();

        const lampGlow = ctx.createRadialGradient(lampX, cy, 4, lampX, cy, 38);
        lampGlow.addColorStop(0, "#ffffff");
        lampGlow.addColorStop(0.4, "#fde047");
        lampGlow.addColorStop(1, "rgba(250, 204, 21, 0)");
        ctx.fillStyle = lampGlow;
        ctx.beginPath();
        ctx.arc(lampX, cy, 38, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(lampX, cy, 12, 0, Math.PI * 2);
        ctx.fill();

        // Draggable Tilting Luxmeter Sensor Plate
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sensorX, cy);
        ctx.lineTo(sensorX, railY);
        ctx.stroke();

        ctx.save();
        ctx.translate(sensorX, cy);
        ctx.rotate(tiltRad);
        const plateH = 54;
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = hoverTarget.current === "lamp" ? "#facc15" : "#38bdf8";
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, -7, -plateH, 14, plateH * 2, 4);
        ctx.fill();
        ctx.stroke();
        // Lit sensor face on left
        ctx.fillStyle = `rgba(253, 224, 71, ${Math.min(1, lux / 150)})`;
        ctx.fillRect(-7, -plateH + 6, 4, (plateH - 6) * 2);
        // Normal vector arrow
        ctx.strokeStyle = "#38bdf8";
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(-54, 0);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Right Side: Digital Luxmeter + Live E(r) Inverse-Square Graph
        const gx = 576;
        const gy = 30;
        const gw = W - gx - 24;
        const gh = H - 60;
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, gx, gy, gw, gh, 16);
        ctx.fill();
        ctx.stroke();

        // Digital Lux readout box
        ctx.fillStyle = "#1e293b";
        drawRoundedRect(ctx, gx + 16, gy + 16, gw - 32, 74, 12);
        ctx.fill();
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 10px Inter, sans-serif";
        ctx.fillText("ЛЮКСМЕТР  E = I·cosθ / r²", gx + 28, gy + 36);
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 26px monospace";
        ctx.fillText(`${lux.toFixed(1)} лк`, gx + 28, gy + 72);

        // E(r) 1/r^2 Curve
        const px0 = gx + 26;
        const py0 = gy + gh - 38;
        const pw = gw - 46;
        const ph = gh - 158;
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px0, py0 - ph);
        ctx.lineTo(px0, py0);
        ctx.lineTo(px0 + pw, py0);
        ctx.stroke();

        const maxE = Math.max(100, s.lampCandela / 0.25);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const rv = 0.5 + (i / 100) * 3.5;
          const ev = (s.lampCandela * Math.cos(tiltRad)) / (rv * rv);
          const x = px0 + (i / 100) * pw;
          const y = py0 - Math.min(1, ev / maxE) * (ph - 10);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Live operating dot on E(r) curve
        const dotX = px0 + ((s.photoDist - 0.5) / 3.5) * pw;
        const dotY = py0 - Math.min(1, lux / maxE) * (ph - 10);
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#94a3b8";
        ctx.font = "11px Inter, sans-serif";
        ctx.fillText("r (м)", px0 + pw - 24, py0 + 18);
        ctx.fillText("E (лк)", px0 + 6, py0 - ph + 12);

        ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
        drawRoundedRect(ctx, 20, H - 36, 250, 24, 12);
        ctx.fill();
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 10.5px Inter, sans-serif";
        ctx.fillText("↔ Люксметр экранын рельспен сүйреңіз", 32, H - 20);
      }

      // ================================================================
      // LAB 11: PhET-style Lens Aberrations (Spherical / Chromatic / Achromat)
      // ================================================================
      else if (s.labId === 11) {
        workbenchBackground(ctx, W, H, false);

        const lensX = 270;
        const lensH = 148;
        const apertureH = lensH * s.apertureRatio;
        const baseF = 340 / s.lensPower;

        // Principal optical axis
        ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(20, cy);
        ctx.lineTo(W - 20, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        // Adjustable Aperture Diaphragm Slit in front of lens
        const diaX = lensX - 52;
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.5;
        ctx.fillRect(diaX - 5, 22, 10, cy - apertureH - 22);
        ctx.strokeRect(diaX - 5, 22, 10, cy - apertureH - 22);
        ctx.fillRect(diaX - 5, cy + apertureH, 10, H - 22 - (cy + apertureH));
        ctx.strokeRect(diaX - 5, cy + apertureH, 10, H - 22 - (cy + apertureH));

        // Thick Glass Lens (or Achromatic Doublet)
        const thick = 34 * s.lensPower;
        const gGrad = ctx.createLinearGradient(lensX - thick, cy, lensX + thick, cy);
        gGrad.addColorStop(0, "rgba(125, 211, 252, 0.25)");
        gGrad.addColorStop(0.5, "rgba(224, 242, 254, 0.55)");
        gGrad.addColorStop(1, "rgba(56, 189, 248, 0.28)");
        ctx.fillStyle = gGrad;
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(lensX, cy - lensH);
        ctx.quadraticCurveTo(lensX + thick, cy, lensX, cy + lensH);
        ctx.quadraticCurveTo(lensX - thick, cy, lensX, cy - lensH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (s.aberrationMode === "achromat") {
          // Cemented flint diverging lens element attached on right!
          ctx.fillStyle = "rgba(167, 139, 250, 0.28)";
          ctx.strokeStyle = "#c4b5fd";
          ctx.beginPath();
          ctx.moveTo(lensX, cy - lensH);
          ctx.lineTo(lensX + 26, cy - lensH);
          ctx.lineTo(lensX + 26, cy + lensH);
          ctx.lineTo(lensX, cy + lensH);
          ctx.quadraticCurveTo(lensX + thick, cy, lensX, cy - lensH);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Ray tracing for each aberration mode
        const rayFracs = [-0.92, -0.68, -0.44, -0.2, 0.2, 0.44, 0.68, 0.92];
        const passedFracs = rayFracs.filter((fr) => Math.abs(fr) <= s.apertureRatio + 0.02);

        if (s.aberrationMode === "spherical") {
          passedFracs.forEach((fr) => {
            const ry = cy + fr * lensH;
            // Marginal rays focus much closer to lens!
            const fShift = fr * fr * 115 * s.lensPower;
            const fx = lensX + baseF - fShift;
            const isMarginal = Math.abs(fr) > 0.55;
            const col = isMarginal ? "#f59e0b" : "#38bdf8";
            drawGlowingBeam(ctx, 32, ry, lensX, ry, col, 2.2, 0.85);
            const endX = W - 40;
            const endY = cy + ((ry - cy) * (fx - endX)) / (fx - lensX);
            drawGlowingBeam(ctx, lensX, ry, endX, endY, col, 2.2, 0.85);
          });

          const fParax = lensX + baseF;
          const fMarg = lensX + baseF - s.apertureRatio * s.apertureRatio * 115 * s.lensPower;
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(fParax, cy, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#f59e0b";
          ctx.beginPath();
          ctx.arc(fMarg, cy, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = "bold 12px Inter, sans-serif";
          ctx.fillStyle = "#f59e0b";
          ctx.fillText("F_шеткі", fMarg - 24, cy + 28);
          ctx.fillStyle = "#38bdf8";
          ctx.fillText("F_орталық", fParax - 24, cy - 18);
        } else {
          // Chromatic or Achromat
          const chromColors = [
            { name: "Қызыл", col: "#ef4444", shift: s.aberrationMode === "achromat" ? 4 : 44 },
            { name: "Жасыл", col: "#22c55e", shift: 0 },
            { name: "Күлгін", col: "#8b5cf6", shift: s.aberrationMode === "achromat" ? -5 : -52 },
          ];
          [-0.75, -0.35, 0.35, 0.75]
            .filter((fr) => Math.abs(fr) <= s.apertureRatio + 0.02)
            .forEach((fr) => {
              const ry = cy + fr * lensH;
              drawGlowingBeam(ctx, 32, ry, lensX, ry, "#f8fafc", 3, 0.85);
              chromColors.forEach((cc) => {
                const fx = lensX + baseF + cc.shift;
                const endX = W - 40;
                const endY = cy + ((ry - cy) * (fx - endX)) / (fx - lensX);
                drawGlowingBeam(ctx, lensX, ry, endX, endY, cc.col, 2.1, 0.88);
              });
            });

          chromColors.forEach((cc, i) => {
            const fx = lensX + baseF + cc.shift;
            ctx.fillStyle = cc.col;
            ctx.beginPath();
            ctx.arc(fx, cy, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "bold 11px Inter, sans-serif";
            ctx.fillText(cc.name, fx - 18, i === 2 ? cy - 18 : i === 0 ? cy + 28 : cy + 44);
          });
        }

        // Top-right Spot Sharpness Gauge Card
        const blurMag =
          s.aberrationMode === "achromat"
            ? 0.6
            : s.aberrationMode === "spherical"
            ? s.apertureRatio * s.apertureRatio * 22
            : 18;
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = "#334155";
        drawRoundedRect(ctx, W - 196, 18, 178, 86, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 10px Inter, sans-serif";
        ctx.fillText("ФОКУС ДАҒЫНЫҢ АЙҚЫНДЫҒЫ", W - 184, 36);
        const spotGrad = ctx.createRadialGradient(W - 107, 68, 2, W - 107, 68, 6 + blurMag);
        spotGrad.addColorStop(0, "#ffffff");
        spotGrad.addColorStop(0.5, s.aberrationMode === "chromatic" ? "#a855f7" : "#38bdf8");
        spotGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spotGrad;
        ctx.beginPath();
        ctx.arc(W - 107, 68, 6 + blurMag, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#cbd5e1";
        ctx.font = "bold 12px Inter, sans-serif";
        ctx.fillText(`Диафрагма: ${Math.round(s.apertureRatio * 100)}%`, 24, 32);
      }

      // ================================================================
      // LAB 12: PhET-style Compton Scattering & Lebedev Radiation Pressure
      // ================================================================
      else if (s.labId === 12) {
        workbenchBackground(ctx, W, H, false);

        if (s.quantumMode === "compton") {
          const scx = 320;
          const scy = cy;
          const th = s.comptonAngle * rad;
          const lambdaC = 2.426; // pm
          const dLambda = lambdaC * (1 - Math.cos(th));
          const lambdaPrime = s.xrayLambdaPm + dLambda;

          // Reference horizontal axis
          ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
          ctx.setLineDash([6, 5]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(40, scy);
          ctx.lineTo(W - 60, scy);
          ctx.stroke();
          ctx.setLineDash([]);

          // Helper to draw animated wave-packet photon
          const drawPhotonWave = (
            x1: number,
            y1: number,
            x2: number,
            y2: number,
            wlPx: number,
            color: string,
            phase: number
          ) => {
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy);
            const ang = Math.atan2(dy, dx);
            ctx.save();
            ctx.translate(x1, y1);
            ctx.rotate(ang);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let t = 0; t <= len; t += 2) {
              const env = Math.sin((t / len) * Math.PI);
              const y = Math.sin((t / wlPx) * Math.PI * 2 - phase) * 14 * Math.pow(env, 0.6);
              if (t === 0) ctx.moveTo(t, y);
              else ctx.lineTo(t, y);
            }
            ctx.stroke();
            ctx.restore();
          };

          const prog = (tick * 0.45) % 1;
          const inWlPx = Math.max(10, (s.xrayLambdaPm / 40) * 14);
          const outWlPx = inWlPx * (lambdaPrime / s.xrayLambdaPm);

          // Incident photon (left -> center electron)
          drawPhotonWave(60, scy, scx - 16, scy, inWlPx, "#38bdf8", tick * 6);

          // Scattered photon direction (draggable!)
          const scatterLen = 210;
          const sx = scx + Math.cos(th) * scatterLen;
          const sy = scy - Math.sin(th) * scatterLen;
          const outCol = dLambda > 2.8 ? "#f97316" : dLambda > 1.2 ? "#eab308" : "#22d3ee";
          drawPhotonWave(scx + Math.cos(th) * 16, scy - Math.sin(th) * 16, sx, sy, outWlPx, outCol, tick * 6);

          // Draggable yellow target handle on scattered photon
          const hx = scx + Math.cos(th) * 140;
          const hy = scy - Math.sin(th) * 140;
          ctx.fillStyle = hoverTarget.current === "compton" ? "#fde047" : "#f59e0b";
          ctx.beginPath();
          ctx.arc(hx, hy, 8, 0, Math.PI * 2);
          ctx.fill();

          // Recoil Electron flying downward-right
          if (s.comptonAngle > 2) {
            const recoilPhi = Math.atan2(Math.sin(th), 1 - Math.cos(th) + 0.15);
            const ex = scx + Math.cos(recoilPhi) * (40 + prog * 175);
            const ey = scy + Math.sin(recoilPhi) * (40 + prog * 175);
            ctx.strokeStyle = "rgba(45, 212, 191, 0.45)";
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(scx, scy);
            ctx.lineTo(scx + Math.cos(recoilPhi) * 210, scy + Math.sin(recoilPhi) * 210);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = "#2dd4bf";
            ctx.beginPath();
            ctx.arc(ex, ey, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#020617";
            ctx.font = "bold 10px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("e⁻", ex, ey + 3.5);
            ctx.textAlign = "left";
          }

          // Stationary target electron at collision center
          ctx.fillStyle = "#38bdf8";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(scx, scy, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Scattering angle arc θ
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(scx, scy, 48, -th, 0);
          ctx.stroke();

          // Info panel on right
          ctx.fillStyle = "#0f172a";
          ctx.strokeStyle = "#334155";
          drawRoundedRect(ctx, W - 260, 32, 236, 152, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#38bdf8";
          ctx.font = "bold 11px Inter, sans-serif";
          ctx.fillText("КОМПТОН ШАШЫРАУЫ", W - 244, 56);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "12px monospace";
          ctx.fillText(`λ  = ${s.xrayLambdaPm.toFixed(1)} пм`, W - 244, 84);
          ctx.fillText(`Δλ = +${dLambda.toFixed(3)} пм`, W - 244, 108);
          ctx.fillStyle = outCol;
          ctx.font = "bold 13px monospace";
          ctx.fillText(`λ' = ${lambdaPrime.toFixed(2)} пм`, W - 244, 134);
          ctx.fillStyle = "#facc15";
          ctx.fillText(`θ  = ${s.comptonAngle}°`, W - 244, 160);

          ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
          drawRoundedRect(ctx, 20, H - 36, 265, 24, 12);
          ctx.fill();
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "600 10.5px Inter, sans-serif";
          ctx.fillText("↻ Сары нүктені сүйреп θ бұрышын өзгертіңіз", 32, H - 20);
        } else {
          // Lebedev Radiation Pressure Torsion Balance!
          const pMicroPa = ((s.laserIntensityKw * 1000) / 3e8) * (1 + s.surfaceReflect) * 1e6;
          const deflectDeg = Math.min(34, pMicroPa * 0.025);

          // Vacuum glass bell jar
          ctx.fillStyle = "rgba(186, 230, 253, 0.08)";
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 2.5;
          drawRoundedRect(ctx, 290, 42, 340, 360, 140);
          ctx.fill();
          ctx.stroke();

          // Intense laser emitter on left hitting the torsion vane
          const vaneCx = 460;
          const vaneCy = cy + 20;
          const beamAlpha = Math.min(1, 0.35 + s.laserIntensityKw / 220);
          drawGlowingBeam(ctx, 56, vaneCy, vaneCx - 58, vaneCy, "#ef4444", 7, beamAlpha);
          if (s.surfaceReflect > 0.05) {
            // Reflected photon recoil beam!
            drawGlowingBeam(
              ctx,
              vaneCx - 58,
              vaneCy,
              56,
              vaneCy - deflectDeg * 2.2,
              "#fbbf24",
              4.5,
              beamAlpha * s.surfaceReflect
            );
          }

          // Quartz torsion suspension wire
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(vaneCx, 54);
          ctx.lineTo(vaneCx, vaneCy);
          ctx.stroke();

          // Rotating horizontal torsion balance bar + wing (silver mirror vs black wing!)
          ctx.save();
          ctx.translate(vaneCx, vaneCy);
          ctx.rotate((-deflectDeg * rad) * 0.65);
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-78, 0);
          ctx.lineTo(78, 0);
          ctx.stroke();

          // Left wing (surface under test: black when rho=0, shiny silver when rho=1)
          const gVal = Math.round(30 + s.surfaceReflect * 205);
          ctx.fillStyle = `rgb(${gVal}, ${gVal + 6}, ${Math.min(255, gVal + 15)})`;
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2;
          drawRoundedRect(ctx, -84, -36, 16, 72, 4);
          ctx.fill();
          ctx.stroke();

          // Counterweight right wing
          ctx.fillStyle = "#334155";
          ctx.strokeStyle = "#64748b";
          drawRoundedRect(ctx, 68, -36, 16, 72, 4);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          // Readout banner
          ctx.fillStyle = "#f8fafc";
          ctx.font = "bold 14px Inter, sans-serif";
          ctx.fillText(
            `Лебедев тәжірибесі:  p = (I/c)(1 + ρ) = ${pMicroPa.toFixed(2)} мкПа`,
            36,
            38
          );
          ctx.fillStyle = "#94a3b8";
          ctx.font = "12px Inter, sans-serif";
          ctx.fillText(
            s.surfaceReflect > 0.7
              ? "Айналық бет (ρ ≈ 1): қысым 2 есе үлкен!"
              : s.surfaceReflect < 0.2
              ? "Қара жұтқыш бет (ρ ≈ 0): фотон импульсі толық жұтылады"
              : `Жартылай шағылдыратын бет (ρ = ${s.surfaceReflect.toFixed(2)})`,
            36,
            62
          );
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ cursor: cursorStyle, touchAction: "none" }}
      className="block h-auto w-full select-none"
    />
  );
}
