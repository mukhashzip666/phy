"use client";

import React, { useState, useEffect, useRef, use } from "react";
import Link from "next/link";
import { LABS_META } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import { MathFormula } from "@/components/MathText";
import {
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Plus,
  Trash2,
  BookOpen,
  ClipboardCheck,
  Sliders,
} from "lucide-react";

const MEDIA_LIST = [
  { name: "Вакуум (n = 1.00)", n: 1.0 },
  { name: "Ауа (n = 1.0003)", n: 1.0003 },
  { name: "Су (n = 1.33)", n: 1.33 },
  { name: "Шыны (n = 1.50)", n: 1.5 },
  { name: "Алмас (n = 2.42)", n: 2.42 },
];

const METALS = [
  { name: "Цезий (Cs)", workEv: 1.9 },
  { name: "Натрий (Na)", workEv: 2.3 },
  { name: "Мырыш / Цинк (Zn)", workEv: 4.3 },
  { name: "Платина (Pt)", workEv: 5.3 },
];

function wavelengthToColor(wl: number): string {
  if (wl < 440) return "#8b5cf6";
  if (wl < 490) return "#3b82f6";
  if (wl < 510) return "#06b6d4";
  if (wl < 580) return "#22c55e";
  if (wl < 645) return "#eab308";
  return "#ef4444";
}

export default function LabDetailPage({
  params,
}: {
  params: Promise<{ labId: string }>;
}) {
  const { labId: rawId } = use(params);
  const labId = Number(rawId);
  const lab = LABS_META.find((l) => l.id === labId);

  const {
    lang,
    t,
    completedLabs,
    markLabCompleted,
    askAiAbout,
    setPageContext,
  } = useApp();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTab, setActiveTab] = useState<"sim" | "procedure">("sim");

  // Shared / Per-lab states
  // Lab 1: Snell & TIR
  const [n1, setN1] = useState(1.5);
  const [n2, setN2] = useState(1.0);
  const [angleInc, setAngleInc] = useState(35);

  // Lab 2: Mirrors & Lenses
  const [opticMode, setOpticMode] = useState<
    "conv-lens" | "div-lens" | "conc-mirror" | "conv-mirror"
  >("conv-lens");
  const [focalAbs, setFocalAbs] = useState(80);
  const [objDist, setObjDist] = useState(180);
  const [objHeight, setObjHeight] = useState(50);

  // Lab 3: Eye & Vision defects
  const [eyeDefect, setEyeDefect] = useState<"normal" | "myopia" | "hypermetropia">("myopia");
  const [glassesD, setGlassesD] = useState(-2.5);

  // Lab 4: Interference (Young & Newton rings)
  const [interfMode, setInterfMode] = useState<"young" | "newton">("young");
  const [wavelength, setWavelength] = useState(550);
  const [slitDist, setSlitDist] = useState(0.5); // mm
  const [lensRadius, setLensRadius] = useState(1.2); // m

  // Lab 5: Diffraction & Grating
  const [diffWhite, setDiffWhite] = useState(false);
  const [slitWidth, setSlitWidth] = useState(0.15); // mm
  const [gratingPeriod, setGratingPeriod] = useState(2.0); // um

  // Lab 6: Prism Dispersion
  const [prismAngle, setPrismAngle] = useState(60);
  const [prismGlass, setPrismGlass] = useState<"crown" | "flint">("flint");
  const [prismInc, setPrismInc] = useState(45);

  // Lab 7: Polarization & Brewster
  const [polarAngle, setPolarAngle] = useState(30);
  const [dielectricN, setDielectricN] = useState(1.5);

  // Lab 8: Blackbody radiation
  const [temperature, setTemperature] = useState(4500);
  const [showRayleigh, setShowRayleigh] = useState(true);

  // Lab 9: Photoelectric effect
  const [metalIdx, setMetalIdx] = useState(0);
  const [photoIntensity, setPhotoIntensity] = useState(70);
  const [voltage, setVoltage] = useState(1.2);

  // Measurement log & Auto-check
  const [measurements, setMeasurements] = useState<
    { id: number; params: string; result: string }[]
  >([]);
  const [userCalcInput, setUserCalcInput] = useState("");
  const [calcFeedback, setCalcFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  // Compute primary physics readout for current lab
  const readout = React.useMemo(() => {
    const rad = Math.PI / 180;
    if (labId === 1) {
      const sinGamma = (n1 * Math.sin(angleInc * rad)) / n2;
      const crit =
        n1 > n2 ? (Math.asin(n2 / n1) / rad).toFixed(2) + "°" : "Жоқ (n₁ ≤ n₂)";
      if (sinGamma > 1) {
        return {
          label: "Толық ішкі шағылу (β = α)",
          value: angleInc,
          unit: "°",
          extra: `Шекті бұрыш α₀ = ${crit}`,
          targetNumeric: n1 > n2 ? Math.asin(n2 / n1) / rad : angleInc,
          checkQuestion:
            n1 > n2
              ? `n₁ = ${n1}, n₂ = ${n2} үшін толық ішкі шағылудың шекті бұрышы α₀ неше градус?`
              : `Түсу бұрышы α = ${angleInc}°, n₁ = ${n1}, n₂ = ${n2} үшін сыну бұрышы γ неше градус?`,
        };
      }
      const gamma = Math.asin(Math.max(-1, Math.min(1, sinGamma))) / rad;
      return {
        label: "Сыну бұрышы γ",
        value: Number(gamma.toFixed(2)),
        unit: "°",
        extra: `Шағылу β = ${angleInc}° · Шекті бұрыш α₀ = ${crit}`,
        targetNumeric: gamma,
        checkQuestion: `Түсу бұрышы α = ${angleInc}°, n₁ = ${n1}, n₂ = ${n2} болғанда сыну бұрышы γ неше градус болады?`,
      };
    }

    if (labId === 2) {
      const isConverging =
        opticMode === "conv-lens" || opticMode === "conc-mirror";
      const F = isConverging ? focalAbs : -focalAbs;
      const f =
        Math.abs(objDist - F) < 0.01 ? 9999 : (F * objDist) / (objDist - F);
      const D = 100 / F; // dptr (F in cm)
      const gamma = Math.abs(f / objDist);
      return {
        label: "Кескін қашықтығы f",
        value: Number(f.toFixed(2)),
        unit: "см",
        extra: `D = ${D.toFixed(2)} дптр · Үлкейту Γ = ${gamma.toFixed(2)}`,
        targetNumeric: f,
        checkQuestion: `F = ${F} см, d = ${objDist} см болғанда кескін қашықтығы f (см) нешеге тең?`,
      };
    }

    if (labId === 3) {
      const defectD =
        eyeDefect === "normal" ? 0 : eyeDefect === "myopia" ? 3.0 : -3.0;
      const residual = defectD + glassesD;
      const optimalD = -defectD;
      return {
        label: "Фокус ауытқуы (ΔD)",
        value: Number(residual.toFixed(2)),
        unit: "дптр",
        extra:
          Math.abs(residual) < 0.3
            ? "Сәулелер тор қабықшада дәл фокусталды ✓"
            : residual > 0
            ? "Фокус тор қабықшаның алдында (бұлдыр)"
            : "Фокус тор қабықшаның артында (бұлдыр)",
        targetNumeric: optimalD,
        checkQuestion: `Ағымдағы көру ақауын (${
          eyeDefect === "myopia"
            ? "миопия +3 дптр"
            : eyeDefect === "hypermetropia"
            ? "гиперметропия -3 дптр"
            : "қалыпты 0 дптр"
        }) дәл түзету үшін көзілдіріктің оптикалық күші D неше дптр болуы керек?`,
      };
    }

    if (labId === 4) {
      if (interfMode === "young") {
        // L = 2 m, lambda in nm, slitDist in mm -> dx in mm
        const dx = (2.0 * wavelength * 1e-6) / slitDist;
        return {
          label: "Интерференциялық жолақ ені Δx (l = 2 м)",
          value: Number(dx.toFixed(3)),
          unit: "мм",
          extra: `λ = ${wavelength} нм · d = ${slitDist} мм`,
          targetNumeric: dx,
          checkQuestion: `l = 2 м, λ = ${wavelength} нм, d = ${slitDist} мм болғанда жолақ ені Δx = lλ/d неше мм болады?`,
        };
      } else {
        // 3rd dark ring radius r_3 = sqrt(3 * lambda * R) in mm
        const r3 = Math.sqrt(3 * wavelength * 1e-9 * lensRadius) * 1000;
        return {
          label: "3-ші қараңғы Ньютон сақинасының радиусы r₃",
          value: Number(r3.toFixed(3)),
          unit: "мм",
          extra: `R = ${lensRadius} м · λ = ${wavelength} нм`,
          targetNumeric: r3,
          checkQuestion: `k = 3, λ = ${wavelength} нм, R = ${lensRadius} м үшін r₃ = √(3λR) неше мм-ге тең?`,
        };
      }
    }

    if (labId === 5) {
      // Grating 1st order angle in deg: sin(phi) = lambda(nm) / (d(um)*1000)
      const sin1 = Math.min(1, wavelength / (gratingPeriod * 1000));
      const phi1 = Math.asin(sin1) / rad;
      const kMax = Math.floor((gratingPeriod * 1000) / wavelength);
      return {
        label: "1-ші реттік максимум бұрышы φ₁",
        value: Number(phi1.toFixed(2)),
        unit: "°",
        extra: `d = ${gratingPeriod} мкм · Ең үлкен рет k_max = ${kMax}`,
        targetNumeric: phi1,
        checkQuestion: `d = ${gratingPeriod} мкм, λ = ${wavelength} нм үшін 1-ші реттік максимум бұрышы φ₁ = arcsin(λ/d) неше градус?`,
      };
    }

    if (labId === 6) {
      const baseN = prismGlass === "flint" ? 1.62 : 1.52;
      const dispB = prismGlass === "flint" ? 0.045 : 0.025;
      const nRed = baseN - dispB * 0.4;
      const nViolet = baseN + dispB * 0.6;
      const devRed = prismAngle * (nRed - 1);
      const devViolet = prismAngle * (nViolet - 1);
      const deltaPhi = devViolet - devRed;
      return {
        label: "Бұрыштық дисперсия Δφ (күлгін − қызыл)",
        value: Number(deltaPhi.toFixed(2)),
        unit: "°",
        extra: `φ_қызыл = ${devRed.toFixed(1)}° · φ_күлгін = ${devViolet.toFixed(1)}°`,
        targetNumeric: deltaPhi,
        checkQuestion: `φ_күлгін = ${devViolet.toFixed(2)}° және φ_қызыл = ${devRed.toFixed(2)}° болса, спектрлік жіктелу бұрышы Δφ неше градус?`,
      };
    }

    if (labId === 7) {
      const transRatio = Math.cos(polarAngle * rad) ** 2;
      const brewster = Math.atan(dielectricN) / rad;
      return {
        label: "Малюс заңы I / I₀ = cos²φ",
        value: Number(transRatio.toFixed(3)),
        unit: "бірл.",
        extra: `Брюстер бұрышы i_Б = ${brewster.toFixed(2)}° (n = ${dielectricN})`,
        targetNumeric: transRatio,
        checkQuestion: `Анализатор бұрышы φ = ${polarAngle}° болғанда I / I₀ = cos²φ қатынасы нешеге тең?`,
      };
    }

    if (labId === 8) {
      const sigma = 5.670374e-8;
      const re = sigma * Math.pow(temperature, 4);
      const lambdaMaxNm = 2.89777e6 / temperature;
      return {
        label: "Стефан–Больцман жарқырауы R_e = σT⁴",
        value: Number((re / 1e6).toFixed(3)),
        unit: "МВт/м²",
        extra: `Вин максимумы λ_max = ${lambdaMaxNm.toFixed(0)} нм`,
        targetNumeric: Number(lambdaMaxNm.toFixed(0)),
        checkQuestion: `T = ${temperature} К температурада Вин заңы бойынша λ_max = b / T неше нм болады?`,
      };
    }

    // Lab 9: Photoelectric effect
    const work = METALS[metalIdx].workEv;
    const photonEv = 1239.84 / wavelength;
    const kMaxEv = Math.max(0, photonEv - work);
    const uStop = kMaxEv;
    const redBorderNm = 1239.84 / work;
    const currentUa =
      photonEv < work || voltage < -uStop
        ? 0
        : Math.min(
            photoIntensity * 2.5,
            photoIntensity * 2.5 * Math.min(1, (voltage + uStop) / (uStop + 1.5))
          );
    return {
      label: "Тежеуші кернеу U₀ (K_max / e)",
      value: Number(uStop.toFixed(2)),
      unit: "В",
      extra: `Фототок I = ${currentUa.toFixed(1)} мкА · Қызыл шекара λ₀ = ${redBorderNm.toFixed(0)} нм`,
      targetNumeric: uStop,
      checkQuestion: `λ = ${wavelength} нм (E_ф = ${photonEv.toFixed(2)} эВ) және A = ${work} эВ үшін тежеуші кернеу U₀ (В) нешеге тең?`,
    };
  }, [
    labId,
    n1,
    n2,
    angleInc,
    opticMode,
    focalAbs,
    objDist,
    eyeDefect,
    glassesD,
    interfMode,
    wavelength,
    slitDist,
    lensRadius,
    gratingPeriod,
    prismAngle,
    prismGlass,
    polarAngle,
    dielectricN,
    temperature,
    metalIdx,
    photoIntensity,
    voltage,
  ]);

  // Update AI tutor page context whenever simulation parameters change
  useEffect(() => {
    if (!lab) return;
    setPageContext({
      pageTitle: lab.titleKk,
      labId: lab.id,
      sectionId: lab.sectionIds[0],
      summary: `${readout.label}: ${readout.value} ${readout.unit} (${readout.extra})`,
    });
  }, [lab, readout, setPageContext]);

  // 60-FPS HTML5 Canvas Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let tick = 0;

    const renderFrame = () => {
      tick += 0.04;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Clean light laboratory background + subtle coordinate grid
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      const cx = W / 2;
      const cy = H / 2;
      const rad = Math.PI / 180;

      // LAB 1: Reflection, Refraction & TIR
      if (labId === 1) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.07)";
        ctx.fillRect(0, 0, W, cy);
        ctx.fillStyle = "rgba(45, 212, 191, 0.12)";
        ctx.fillRect(0, cy, W, cy);

        // Interface & Normal
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(W, cy);
        ctx.stroke();

        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(cx, 30);
        ctx.lineTo(cx, H - 30);
        ctx.stroke();
        ctx.setLineDash([]);

        // Protractor ring
        ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
        ctx.beginPath();
        ctx.arc(cx, cy, 140, 0, Math.PI * 2);
        ctx.stroke();

        const a = angleInc * rad;
        const rayLen = 190;
        const inX = cx - Math.sin(a) * rayLen;
        const inY = cy - Math.cos(a) * rayLen;

        // Incident Ray
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(inX, inY);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        // Reflected Ray
        const refX = cx + Math.sin(a) * rayLen;
        const refY = cy - Math.cos(a) * rayLen;
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(refX, refY);
        ctx.stroke();

        // Refracted Ray (if not TIR)
        const sinG = (n1 * Math.sin(a)) / n2;
        if (sinG <= 1) {
          const g = Math.asin(sinG);
          const outX = cx + Math.sin(g) * rayLen;
          const outY = cy + Math.cos(g) * rayLen;
          ctx.strokeStyle = "#2dd4bf";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(outX, outY);
          ctx.stroke();
        }

        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13px Inter, sans-serif";
        ctx.fillText(`1-орта: n₁ = ${n1}`, 20, 32);
        ctx.fillText(`2-орта: n₂ = ${n2}`, 20, H - 20);
        ctx.fillStyle = "#38bdf8";
        ctx.fillText(`α = ${angleInc}°`, cx - 65, cy - 150);
      }

      // LAB 2: Spherical Mirrors & Thin Lenses
      else if (labId === 2) {
        // Optical axis
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(20, cy);
        ctx.lineTo(W - 20, cy);
        ctx.stroke();

        const isConv = opticMode === "conv-lens" || opticMode === "conc-mirror";
        const F = isConv ? focalAbs : -focalAbs;

        // Lens / Mirror element at cx
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 130);
        ctx.lineTo(cx, cy + 130);
        ctx.stroke();

        // Focal marks F and 2F
        ctx.fillStyle = "#94a3b8";
        ctx.font = "12px Inter, sans-serif";
        [-2, -1, 1, 2].forEach((m) => {
          const fx = cx + m * focalAbs;
          ctx.beginPath();
          ctx.arc(fx, cy, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillText(Math.abs(m) === 1 ? "F" : "2F", fx - 6, cy + 20);
        });

        // Object arrow
        const ox = cx - objDist;
        const oy = cy - objHeight;
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(ox, cy);
        ctx.lineTo(ox, oy);
        ctx.stroke();

        // Image calculation
        const fDist =
          Math.abs(objDist - F) < 0.5 ? 2000 : (F * objDist) / (objDist - F);
        const imgX = cx + fDist;
        const imgY = cy + (objHeight * fDist) / objDist;

        // 3 Principal Rays
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(cx, oy);
        ctx.lineTo(imgX, imgY);
        ctx.stroke();

        ctx.strokeStyle = "#f59e0b";
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(imgX, imgY);
        ctx.stroke();

        // Image arrow
        ctx.strokeStyle = fDist > 0 ? "#2dd4bf" : "#a855f7";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(imgX, cy);
        ctx.lineTo(imgX, imgY);
        ctx.stroke();
      }

      // LAB 3: Eye Optical System
      else if (labId === 3) {
        const eyeCenterX = cx + 80;
        const eyeRadius = 95;

        // Eyeball
        ctx.strokeStyle = "#e2e8f0";
        ctx.fillStyle = "rgba(30, 41, 59, 0.65)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(eyeCenterX, cy, eyeRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Eye lens
        const corneaX = eyeCenterX - eyeRadius;
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        ctx.beginPath();
        ctx.ellipse(corneaX + 12, cy, 10, 46, 0, 0, Math.PI * 2);
        ctx.fill();

        // Spectacle lens in front of eye
        const specX = corneaX - 55;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(specX, cy - 55);
        ctx.lineTo(specX, cy + 55);
        ctx.stroke();

        const defectD =
          eyeDefect === "normal" ? 0 : eyeDefect === "myopia" ? 3.0 : -3.0;
        const residual = defectD + glassesD;
        const retinaX = eyeCenterX + eyeRadius;
        const focusX = retinaX - residual * 14;

        [-32, -16, 0, 16, 32].forEach((dy) => {
          ctx.strokeStyle =
            Math.abs(residual) < 0.3 ? "#2dd4bf" : "#f59e0b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(40, cy + dy);
          ctx.lineTo(specX, cy + dy);
          ctx.lineTo(corneaX + 12, cy + dy * (1 - glassesD * 0.04));
          ctx.lineTo(focusX, cy);
          ctx.stroke();
        });

        ctx.fillStyle = "#0f172a";
        ctx.font = "12px Inter, sans-serif";
        ctx.fillText("Көзілдірік линзасы", specX - 45, cy - 68);
        ctx.fillText("Тор қабықша (Сетчатка)", retinaX - 55, cy - 108);
      }

      // LAB 4: Interference (Young / Newton Rings)
      else if (labId === 4) {
        const col = wavelengthToColor(wavelength);
        if (interfMode === "newton") {
          const ringCenterX = cx - 120;
          for (let k = 12; k >= 1; k--) {
            const rk =
              Math.sqrt(k * (wavelength / 550) * lensRadius) * 26;
            ctx.strokeStyle = col;
            ctx.lineWidth = 6;
            ctx.globalAlpha = 0.75;
            ctx.beginPath();
            ctx.arc(ringCenterX, cy, rk, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#020617";
          ctx.beginPath();
          ctx.arc(ringCenterX, cy, 8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Young fringes on left half
          const fringeSpacing = Math.max(10, (wavelength / 500 / slitDist) * 18);
          for (let x = 40; x < cx - 20; x += 3) {
            const intensity = Math.cos((Math.PI * (x - 180)) / fringeSpacing) ** 2;
            ctx.fillStyle = col;
            ctx.globalAlpha = intensity * 0.9;
            ctx.fillRect(x, 60, 3, H - 120);
          }
          ctx.globalAlpha = 1;
        }

        // Intensity Graph I(x) on right half
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const period = Math.max(14, (wavelength / 500 / slitDist) * 22);
        for (let i = 0; i <= 260; i++) {
          const x = cx + 30 + i;
          const val = Math.cos((Math.PI * (i - 130)) / period) ** 2;
          const y = H - 70 - val * 220;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "12px Inter, sans-serif";
        ctx.fillText("Интенсивтілік графигі I(x)", cx + 80, 50);
      }

      // LAB 5: Diffraction & Grating
      else if (labId === 5) {
        const maxOrder = Math.min(4, Math.floor((gratingPeriod * 1000) / wavelength));
        const col = wavelengthToColor(wavelength);

        for (let k = -maxOrder; k <= maxOrder; k++) {
          const sinPhi = (k * wavelength) / (gratingPeriod * 1000);
          if (Math.abs(sinPhi) >= 1) continue;
          const xPos = cx + sinPhi * (W * 0.42);
          const env = k === 0 ? 1 : Math.max(0.2, Math.sin(k * 0.7) / (k * 0.7)) ** 2;

          if (diffWhite && k !== 0) {
            const rainbow = [
              "#8b5cf6",
              "#3b82f6",
              "#06b6d4",
              "#22c55e",
              "#eab308",
              "#f97316",
              "#ef4444",
            ];
            rainbow.forEach((rc, rIdx) => {
              ctx.fillStyle = rc;
              ctx.fillRect(
                xPos + Math.sign(k) * rIdx * 5,
                70,
                5,
                110
              );
            });
          } else {
            ctx.fillStyle = col;
            ctx.globalAlpha = Math.max(0.25, env);
            ctx.fillRect(xPos - 5, 70, 10, 110);
            ctx.globalAlpha = 1;
          }

          ctx.fillStyle = "#0f172a";
          ctx.font = "11px Inter, sans-serif";
          ctx.fillText(`k=${k}`, xPos - 10, 200);
        }

        // Envelope curve below
        ctx.strokeStyle = diffWhite ? "#38bdf8" : col;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let px = 40; px <= W - 40; px++) {
          const u = ((px - cx) / 180) * (slitWidth * 8);
          const sinc = u === 0 ? 1 : Math.sin(u) / u;
          const grate = Math.cos(((px - cx) / 38) * gratingPeriod) ** 8;
          const I = sinc * sinc * grate;
          const py = H - 40 - I * 130;
          if (px === 40) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // LAB 6: Prism Dispersion
      else if (labId === 6) {
        const apexY = cy - 95;
        const halfBase = Math.tan((prismAngle * rad) / 2) * 190;
        ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, apexY);
        ctx.lineTo(cx - halfBase, cy + 95);
        ctx.lineTo(cx + halfBase, cy + 95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // White incident beam
        const entryX = cx - halfBase * 0.48;
        const entryY = cy;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(50, cy + 50 - (prismInc - 45) * 1.4);
        ctx.lineTo(entryX, entryY);
        ctx.stroke();

        // 7 spectrum rays
        const colors = [
          "#ef4444",
          "#f97316",
          "#eab308",
          "#22c55e",
          "#06b6d4",
          "#3b82f6",
          "#8b5cf6",
        ];
        const spread = prismGlass === "flint" ? 1.35 : 0.85;
        colors.forEach((c, idx) => {
          const exitX = cx + halfBase * 0.45;
          const exitY = cy - 8 + idx * 4.5 * spread;
          const screenY = cy + 15 + idx * 18 * spread + (prismAngle - 60) * 1.2;

          ctx.strokeStyle = c;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(entryX, entryY);
          ctx.lineTo(exitX, exitY);
          ctx.lineTo(W - 45, screenY);
          ctx.stroke();
        });
      }

      // LAB 7: Polarization & Brewster Law
      else if (labId === 7) {
        const trans = Math.cos(polarAngle * rad) ** 2;
        const p1X = 180;
        const p2X = cx + 20;

        // Light beam
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(40, cy);
        ctx.lineTo(p2X, cy);
        ctx.stroke();

        ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0.08, trans)})`;
        ctx.lineWidth = 6 * trans + 1;
        ctx.beginPath();
        ctx.moveTo(p2X, cy);
        ctx.lineTo(W - 60, cy);
        ctx.stroke();

        // Polarizer disc
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p1X, cy, 52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p1X, cy - 48);
        ctx.lineTo(p1X, cy + 48);
        ctx.stroke();

        // Analyzer disc rotated by polarAngle
        ctx.strokeStyle = "#2dd4bf";
        ctx.beginPath();
        ctx.arc(p2X, cy, 52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(
          p2X - Math.sin(polarAngle * rad) * 48,
          cy - Math.cos(polarAngle * rad) * 48
        );
        ctx.lineTo(
          p2X + Math.sin(polarAngle * rad) * 48,
          cy + Math.cos(polarAngle * rad) * 48
        );
        ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.font = "12px Inter, sans-serif";
        ctx.fillText("Поляризатор", p1X - 38, cy + 75);
        ctx.fillText(`Анализатор (φ = ${polarAngle}°)`, p2X - 55, cy + 75);
        ctx.fillText(`I = ${(trans * 100).toFixed(1)}% I₀`, W - 150, cy - 20);
      }

      // LAB 8: Blackbody Planck vs Rayleigh-Jeans Curve
      else if (labId === 8) {
        const padL = 60;
        const padB = H - 45;
        const plotW = W - 100;
        const plotH = H - 90;

        // Axes
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padL, 30);
        ctx.lineTo(padL, padB);
        ctx.lineTo(W - 30, padB);
        ctx.stroke();

        // Visible spectrum band (380 - 760 nm out of 100..3000 nm)
        const visX1 = padL + ((380 - 100) / 2900) * plotW;
        const visX2 = padL + ((760 - 100) / 2900) * plotW;
        const grad = ctx.createLinearGradient(visX1, 0, visX2, 0);
        grad.addColorStop(0, "rgba(139, 92, 246, 0.22)");
        grad.addColorStop(0.5, "rgba(34, 197, 94, 0.22)");
        grad.addColorStop(1, "rgba(239, 68, 68, 0.22)");
        ctx.fillStyle = grad;
        ctx.fillRect(visX1, 30, visX2 - visX1, plotH);

        const peakWl = 2.89777e6 / temperature;
        const planckVal = (wlNm: number) => {
          const l = wlNm * 1e-9;
          const x = 1.4388e-2 / (l * temperature);
          return 1 / (Math.pow(wlNm / 500, 5) * (Math.exp(Math.min(50, x)) - 1));
        };
        const maxVal = Math.max(1e-6, planckVal(peakWl));

        // Planck curve
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 220; i++) {
          const wl = 100 + (i / 220) * 2900;
          const yNorm = planckVal(wl) / maxVal;
          const px = padL + (i / 220) * plotW;
          const py = padB - Math.min(1.05, yNorm) * (plotH - 20);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Rayleigh-Jeans curve
        if (showRayleigh) {
          ctx.strokeStyle = "#ef4444";
          ctx.setLineDash([6, 5]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 15; i <= 220; i++) {
            const wl = 100 + (i / 220) * 2900;
            const rj =
              (planckVal(2800) * Math.pow(2800 / wl, 4)) / maxVal;
            const px = padL + (i / 220) * plotW;
            const py = padB - Math.min(1.08, rj) * (plotH - 20);
            if (i === 15) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.fillStyle = "#fde68a";
        ctx.font = "12px Inter, sans-serif";
        ctx.fillText(
          `Планк қисығы (T = ${temperature} K, λ_max = ${peakWl.toFixed(0)} нм)`,
          padL + 20,
          50
        );
      }

      // LAB 9: Photoelectric Effect & I-V Curve
      else if (labId === 9) {
        const work = METALS[metalIdx].workEv;
        const photonEv = 1239.84 / wavelength;
        const uStop = Math.max(0, photonEv - work);
        const col = wavelengthToColor(wavelength);

        // Cathode & Anode tube on left
        ctx.fillStyle = "#334155";
        ctx.fillRect(70, cy - 85, 14, 170);
        ctx.fillStyle = "#475569";
        ctx.fillRect(280, cy - 85, 14, 170);

        // Incoming photons
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(20, 45 + i * 30);
          ctx.lineTo(75, cy - 45 + i * 30);
          ctx.stroke();
        }

        // Animated electrons if photonEv >= work and voltage >= -uStop
        if (photonEv >= work && voltage >= -uStop) {
          const count = Math.max(2, Math.floor(photoIntensity / 15));
          ctx.fillStyle = "#38bdf8";
          for (let i = 0; i < count; i++) {
            const prog = (tick * 0.45 + i / count) % 1;
            const ex = 88 + prog * 188;
            const ey = cy - 60 + ((i * 37) % 120);
            ctx.beginPath();
            ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // I-V Curve (ВАС) on right
        const gx0 = cx + 40;
        const gy0 = H - 65;
        const gw = W - gx0 - 35;
        const gh = H - 120;

        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gx0, gy0);
        ctx.lineTo(gx0 + gw, gy0);
        ctx.moveTo(gx0 + gw * 0.35, gy0 + 15);
        ctx.lineTo(gx0 + gw * 0.35, gy0 - gh);
        ctx.stroke();

        if (photonEv >= work) {
          ctx.strokeStyle = "#2dd4bf";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i <= 100; i++) {
            const uVal = -4 + (i / 100) * 10;
            const curNorm =
              uVal < -uStop
                ? 0
                : Math.min(1, (uVal + uStop) / (uStop + 1.5)) *
                  (photoIntensity / 100);
            const px = gx0 + (i / 100) * gw;
            const py = gy0 - curNorm * (gh - 20);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.fillStyle = "#0f172a";
        ctx.font = "12px Inter, sans-serif";
        ctx.fillText("Фотоэффект ВАС-ы I(U)", gx0 + 30, 45);
      }

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [
    labId,
    n1,
    n2,
    angleInc,
    opticMode,
    focalAbs,
    objDist,
    objHeight,
    eyeDefect,
    glassesD,
    interfMode,
    wavelength,
    slitDist,
    lensRadius,
    diffWhite,
    slitWidth,
    gratingPeriod,
    prismAngle,
    prismGlass,
    prismInc,
    polarAngle,
    dielectricN,
    temperature,
    showRayleigh,
    metalIdx,
    photoIntensity,
    voltage,
  ]);

  if (!lab) {
    return (
      <div className="p-8 text-center">
        <p>Зертхана табылмады</p>
        <Link href="/labs" className="text-sky-600 underline">
          Зертханалар тізіміне оралу
        </Link>
      </div>
    );
  }

  const recordMeasurement = () => {
    setMeasurements((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        params: readout.extra,
        result: `${readout.value} ${readout.unit}`,
      },
    ]);
  };

  const handleCheckCalc = () => {
    const val = Number(userCalcInput.replace(",", ".").trim());
    if (!Number.isFinite(val) || userCalcInput.trim() === "") {
      setCalcFeedback({ ok: false, msg: "Сандық мәнді енгізіңіз." });
      return;
    }
    const target = readout.targetNumeric;
    const tol = Math.max(0.05, Math.abs(target) * 0.025);
    if (Math.abs(val - target) <= tol) {
      setCalcFeedback({
        ok: true,
        msg: `Дұрыс! Есептелген мән: ${target.toFixed(2)} ${readout.unit}. Зертханалық жұмыс орындалды деп белгіленді ✓`,
      });
      markLabCompleted(lab.id);
    } else {
      setCalcFeedback({
        ok: false,
        msg: `Әзірге дәл емес. Формула бойынша қайта есептеп көріңіз (±2% дәлдік).`,
      });
    }
  };

  return (
    <div className="space-y-4 pb-24 sm:space-y-6 sm:pb-16">
      {/* Top Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/labs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Барлық зертханалар (9)
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={`/modules/${lab.moduleId}/${lab.sectionIds[0]}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-500/50"
            >
              <BookOpen className="h-3.5 w-3.5 text-sky-600" />
              <span>Теорияға өту (§ {lab.sectionIds.join(", ")})</span>
            </Link>
            {completedLabs.includes(lab.id) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Орындалды
              </span>
            )}
          </div>
        </div>

        <h1 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
          {lang === "ru" ? lab.titleRu : lab.titleKk}
        </h1>
        <p className="mt-1 text-xs text-slate-500">{lab.subtitleKk}</p>

        {/* Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3.5 sm:flex sm:pt-4">
          <button
            type="button"
            onClick={() => setActiveTab("sim")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:px-4 sm:py-2 ${
              activeTab === "sim"
                ? "bg-sky-600 text-white shadow-sm"
                : "border border-slate-200 bg-slate-50 text-slate-700"
            }`}
          >
            <Sliders className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Симуляция</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("procedure")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:px-4 sm:py-2 ${
              activeTab === "procedure"
                ? "bg-sky-600 text-white shadow-sm"
                : "border border-slate-200 bg-slate-50 text-slate-700"
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Есептеу & Кесте ({measurements.length})
            </span>
          </button>
        </div>
      </div>

      {/* Simulation Workspace (Canvas first on mobile, side-by-side on desktop) */}
      <div className="flex flex-col-reverse gap-4 sm:gap-6 lg:grid lg:grid-cols-[310px_1fr]">
        {/* Controls Column */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
          <h2 className="text-sm font-bold text-slate-900">
            Параметрлерді басқару
          </h2>

          {labId === 1 && (
            <div className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="text-slate-700">1-орта (түсу ортасы):</span>
                <select
                  value={n1}
                  onChange={(e) => setN1(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-slate-900"
                >
                  {MEDIA_LIST.map((m) => (
                    <option key={m.name} value={m.n}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-slate-700">2-орта (сыну ортасы):</span>
                <select
                  value={n2}
                  onChange={(e) => setN2(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-slate-900"
                >
                  {MEDIA_LIST.map((m) => (
                    <option key={m.name} value={m.n}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Түсу бұрышы α:</span>
                  <b>{angleInc}°</b>
                </div>
                <input
                  type="range"
                  min={0}
                  max={89}
                  value={angleInc}
                  onChange={(e) => setAngleInc(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
            </div>
          )}

          {labId === 2 && (
            <div className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="text-slate-700">Оптикалық элемент:</span>
                <select
                  value={opticMode}
                  onChange={(e) =>
                    setOpticMode(e.target.value as typeof opticMode)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-slate-900"
                >
                  <option value="conv-lens">Жинағыш линза (F &gt; 0)</option>
                  <option value="div-lens">Шашыратқыш линза (F &lt; 0)</option>
                  <option value="conc-mirror">Ойыс сфералық айна</option>
                  <option value="conv-mirror">Дөңес сфералық айна</option>
                </select>
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Фокус аралығы |F|:</span>
                  <b>{focalAbs} см</b>
                </div>
                <input
                  type="range"
                  min={30}
                  max={140}
                  value={focalAbs}
                  onChange={(e) => setFocalAbs(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Зат қашықтығы d:</span>
                  <b>{objDist} см</b>
                </div>
                <input
                  type="range"
                  min={35}
                  max={280}
                  value={objDist}
                  onChange={(e) => setObjDist(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Зат биіктігі h:</span>
                  <b>{objHeight} см</b>
                </div>
                <input
                  type="range"
                  min={20}
                  max={90}
                  value={objHeight}
                  onChange={(e) => setObjHeight(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
            </div>
          )}

          {labId === 3 && (
            <div className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="text-slate-700">Көру режимі:</span>
                <select
                  value={eyeDefect}
                  onChange={(e) =>
                    setEyeDefect(e.target.value as typeof eyeDefect)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-slate-900"
                >
                  <option value="normal">Қалыпты көз (Эмметропия)</option>
                  <option value="myopia">Жақыннан көргіштік (Миопия)</option>
                  <option value="hypermetropia">
                    Алыстан көргіштік (Гиперметропия)
                  </option>
                </select>
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Көзілдірік диоптриясы D:</span>
                  <b>{glassesD > 0 ? `+${glassesD}` : glassesD} дптр</b>
                </div>
                <input
                  type="range"
                  min={-6}
                  max={6}
                  step={0.25}
                  value={glassesD}
                  onChange={(e) => setGlassesD(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
            </div>
          )}

          {labId === 4 && (
            <div className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="text-slate-700">Тәжірибе түрі:</span>
                <select
                  value={interfMode}
                  onChange={(e) =>
                    setInterfMode(e.target.value as "young" | "newton")
                  }
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-slate-900"
                >
                  <option value="young">Юнгтің екі саңылау әдісі</option>
                  <option value="newton">Ньютон сақиналары</option>
                </select>
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Толқын ұзындығы λ:</span>
                  <b>{wavelength} нм</b>
                </div>
                <input
                  type="range"
                  min={380}
                  max={760}
                  value={wavelength}
                  onChange={(e) => setWavelength(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              {interfMode === "young" ? (
                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span>Саңылаулар арасы d:</span>
                    <b>{slitDist} мм</b>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={2.0}
                    step={0.05}
                    value={slitDist}
                    onChange={(e) => setSlitDist(Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </label>
              ) : (
                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span>Линза радиусы R:</span>
                    <b>{lensRadius} м</b>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={3.0}
                    step={0.1}
                    value={lensRadius}
                    onChange={(e) => setLensRadius(Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </label>
              )}
            </div>
          )}

          {labId === 5 && (
            <div className="space-y-4 text-xs">
              <label className="flex items-center justify-between">
                <span>Ақ жарық (толық спектр):</span>
                <input
                  type="checkbox"
                  checked={diffWhite}
                  onChange={(e) => setDiffWhite(e.target.checked)}
                  className="h-4 w-4 accent-sky-400"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Толқын ұзындығы λ:</span>
                  <b>{wavelength} нм</b>
                </div>
                <input
                  type="range"
                  min={380}
                  max={760}
                  value={wavelength}
                  onChange={(e) => setWavelength(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Тор периоды d:</span>
                  <b>{gratingPeriod} мкм</b>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={5.0}
                  step={0.1}
                  value={gratingPeriod}
                  onChange={(e) => setGratingPeriod(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Саңылау ені b:</span>
                  <b>{slitWidth} мм</b>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.5}
                  step={0.01}
                  value={slitWidth}
                  onChange={(e) => setSlitWidth(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
            </div>
          )}

          {labId === 6 && (
            <div className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="text-slate-700">Призма материалы:</span>
                <select
                  value={prismGlass}
                  onChange={(e) =>
                    setPrismGlass(e.target.value as "crown" | "flint")
                  }
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-slate-900"
                >
                  <option value="crown">Крон шынысы (n ≈ 1.52)</option>
                  <option value="flint">Флинт шынысы (n ≈ 1.62)</option>
                </select>
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Сындыру бұрышы θ:</span>
                  <b>{prismAngle}°</b>
                </div>
                <input
                  type="range"
                  min={30}
                  max={75}
                  value={prismAngle}
                  onChange={(e) => setPrismAngle(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Түсу бұрышы α:</span>
                  <b>{prismInc}°</b>
                </div>
                <input
                  type="range"
                  min={25}
                  max={70}
                  value={prismInc}
                  onChange={(e) => setPrismInc(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
            </div>
          )}

          {labId === 7 && (
            <div className="space-y-4 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Анализатор бұрышы φ:</span>
                  <b>{polarAngle}°</b>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={polarAngle}
                  onChange={(e) => setPolarAngle(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Диэлектрик көрсеткіші n:</span>
                  <b>{dielectricN}</b>
                </div>
                <input
                  type="range"
                  min={1.2}
                  max={2.4}
                  step={0.02}
                  value={dielectricN}
                  onChange={(e) => setDielectricN(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
            </div>
          )}

          {labId === 8 && (
            <div className="space-y-4 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Температура T:</span>
                  <b>{temperature} K</b>
                </div>
                <input
                  type="range"
                  min={900}
                  max={6500}
                  step={100}
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="flex items-center justify-between">
                <span>Рэлей–Джинс қисығын көрсету:</span>
                <input
                  type="checkbox"
                  checked={showRayleigh}
                  onChange={(e) => setShowRayleigh(e.target.checked)}
                  className="h-4 w-4 accent-sky-400"
                />
              </label>
            </div>
          )}

          {labId === 9 && (
            <div className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="text-slate-700">Катод металы:</span>
                <select
                  value={metalIdx}
                  onChange={(e) => setMetalIdx(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-slate-900"
                >
                  {METALS.map((m, idx) => (
                    <option key={m.name} value={idx}>
                      {m.name} — A = {m.workEv} эВ
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Толқын ұзындығы λ:</span>
                  <b>{wavelength} нм</b>
                </div>
                <input
                  type="range"
                  min={200}
                  max={750}
                  value={wavelength}
                  onChange={(e) => setWavelength(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Жарық интенсивтілігі:</span>
                  <b>{photoIntensity}%</b>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={photoIntensity}
                  onChange={(e) => setPhotoIntensity(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>Кернеу U:</span>
                  <b>{voltage} В</b>
                </div>
                <input
                  type="range"
                  min={-4}
                  max={6}
                  step={0.1}
                  value={voltage}
                  onChange={(e) => setVoltage(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={recordMeasurement}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-500/20 px-3 py-2 text-xs font-bold text-teal-700 ring-1 ring-teal-500/40 transition hover:bg-teal-500/30"
            >
              <Plus className="h-4 w-4" />
              <span>Өлшеуді кестеге жазу</span>
            </button>
            <button
              type="button"
              onClick={() =>
                askAiAbout(
                  `${lab.titleKk} бойынша қазіргі нәтиже: ${readout.label} = ${readout.value} ${readout.unit} (${readout.extra}). Осы нәтижені формуламен түсіндіріп берші.`
                )
              }
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-700 transition hover:bg-sky-500/25"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t.askAi}</span>
            </button>
          </div>
        </div>

        {/* Main Simulation / Procedure View */}
        <div className="space-y-4">
          {activeTab === "sim" ? (
            <>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-xl">
                <canvas
                  ref={canvasRef}
                  width={760}
                  height={400}
                  className="h-auto w-full block"
                />
              </div>

              {/* Instrument Readout Card */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-sky-500/30 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:p-5">
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600">
                    ВИРТУАЛДЫ ПРИБОР КӨРСЕТКІШІ
                  </span>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {readout.label}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {readout.extra}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 sm:block sm:border-0 sm:pt-0 sm:text-right">
                  <div className="text-xl font-extrabold text-sky-700 sm:text-2xl">
                    {readout.value}{" "}
                    <span className="text-xs font-semibold text-slate-500">
                      {readout.unit}
                    </span>
                  </div>
                  <div className="mt-0.5 max-w-full overflow-x-auto text-xs text-slate-700 sm:mt-1">
                    <MathFormula latex={lab.formulaLatex} />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Зертханалық жұмыс барысы
                </h2>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-700">
                  <li>
                    Сол жақ панельдегі параметрлерді өзгертіп, сәулелердің немесе графиктердің өзгерісін бақылаңыз.
                  </li>
                  <li>
                    Кемінде 2–3 түрлі мән үшін <strong>«Өлшеуді кестеге жазу»</strong> батырмасын басып, тәжірибе кестесін толтырыңыз.
                  </li>
                  <li>
                    Төмендегі бақылау есебінің мәнін формула бойынша есептеп, автотексеруден өтіңіз.
                  </li>
                </ol>
              </div>

              {/* Measurement Table */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Өлшеулер кестесі ({measurements.length})
                  </h3>
                  {measurements.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMeasurements([])}
                      className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Тазарту
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr>
                        <th className="p-2.5">№</th>
                        <th className="p-2.5">Тәжірибе параметрлері</th>
                        <th className="p-2.5">Өлшенген нәтиже</th>
                      </tr>
                    </thead>
                    <tbody>
                      {measurements.length === 0 ? (
                        <tr>
                          <td
                            colSpan={3}
                            className="p-4 text-center text-slate-500"
                          >
                            Әзірге жазылған өлшеулер жоқ. «Өлшеуді кестеге жазу» батырмасын басыңыз.
                          </td>
                        </tr>
                      ) : (
                        measurements.map((m) => (
                          <tr
                            key={m.id}
                            className="border-t border-slate-200 bg-slate-50/70"
                          >
                            <td className="p-2.5 font-bold text-sky-600">
                              {m.id}
                            </td>
                            <td className="p-2.5 text-slate-700">{m.params}</td>
                            <td className="p-2.5 font-bold text-teal-700">
                              {m.result}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Calculation Auto-Check */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-sm font-bold text-sky-700">
                  Есептеуді автотексеру (±2%)
                </h3>
                <p className="mt-1 text-xs text-slate-700">
                  {readout.checkQuestion}
                </p>
                <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={userCalcInput}
                    onChange={(e) => setUserCalcInput(e.target.value)}
                    placeholder="Жауабыңызды енгізіңіз..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 sm:w-52 sm:py-2"
                  />
                  <button
                    type="button"
                    onClick={handleCheckCalc}
                    className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-sky-400 active:scale-[0.99] sm:w-auto sm:py-2"
                  >
                    Тексеру
                  </button>
                </div>
                {calcFeedback && (
                  <p
                    className={`mt-2.5 text-xs font-semibold ${
                      calcFeedback.ok ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {calcFeedback.msg}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

