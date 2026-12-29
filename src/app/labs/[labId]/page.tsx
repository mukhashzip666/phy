"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { LABS_META } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import { MathFormula } from "@/components/MathText";
import { PhetLabCanvas } from "@/components/PhetLabCanvas";
import {
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Plus,
  Minus,
  Trash2,
  BookOpen,
  ClipboardCheck,
  Sliders,
  Play,
  Pause,
  RotateCcw,
  Power,
  Compass,
  Gauge,
  Waves,
  ExternalLink,
  Globe,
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

const OFFICIAL_PHET_EMBEDS: Record<number, { title: string; url: string }> = {
  1: {
    title: "PhET: Bending Light (Отражение и преломление)",
    url: "https://phet.colorado.edu/sims/html/bending-light/latest/bending-light_all.html?locale=ru",
  },
  2: {
    title: "PhET: Geometric Optics (Линзы и зеркала)",
    url: "https://phet.colorado.edu/sims/html/geometric-optics/latest/geometric-optics_all.html?locale=ru",
  },
  4: {
    title: "PhET: Wave Interference (Интерференция волн)",
    url: "https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_all.html?locale=ru",
  },
  5: {
    title: "PhET: Wave Interference — Diffraction (Дифракция)",
    url: "https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_all.html?locale=ru",
  },
  6: {
    title: "PhET: Bending Light — Prisms (Дисперсия в призме)",
    url: "https://phet.colorado.edu/sims/html/bending-light/latest/bending-light_all.html?locale=ru",
  },
  8: {
    title: "PhET: Blackbody Spectrum (Спектр чёрного тела)",
    url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_all.html?locale=ru",
  },
};

function PhetSlider({
  label,
  value,
  display,
  min,
  max,
  step = 1,
  onChange,
  accentClass = "accent-sky-600",
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  accentClass?: string;
}) {
  const nudge = (delta: number) => {
    const next = Math.round((value + delta) * 1000) / 1000;
    onChange(Math.max(min, Math.min(max, next)));
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-700">{label}</span>
        <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-extrabold text-sky-700 shadow-sm">
          {display}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => nudge(-step)}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 active:scale-95"
          aria-label="Decrease"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`w-full cursor-pointer ${accentClass}`}
        />
        <button
          type="button"
          onClick={() => nudge(step)}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 active:scale-95"
          aria-label="Increase"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function LabDetailPage({
  params,
}: {
  params: Promise<{ labId: string }>;
}) {
  const { labId: rawId } = use(params);
  const labId = Number(rawId);
  const lab = LABS_META.find((l) => l.id === labId);
  const officialPhet = OFFICIAL_PHET_EMBEDS[labId];

  const {
    lang,
    t,
    completedLabs,
    markLabCompleted,
    askAiAbout,
    setPageContext,
  } = useApp();

  const [activeTab, setActiveTab] = useState<"sim" | "procedure" | "phet">("sim");

  // PhET Stage Controls
  const [paused, setPaused] = useState(false);
  const [slowMo, setSlowMo] = useState(false);
  const [laserOn, setLaserOn] = useState(true);
  const [showNormals, setShowNormals] = useState(true);
  const [showAngles, setShowAngles] = useState(true);
  const [showProtractor, setShowProtractor] = useState(true);
  const [showMeter, setShowMeter] = useState(false);
  const [waveMode, setWaveMode] = useState(false);

  // Per-lab Physics States
  // Lab 1
  const [n1, setN1] = useState(1.5);
  const [n2, setN2] = useState(1.0);
  const [angleInc, setAngleInc] = useState(35);

  // Lab 2
  const [opticMode, setOpticMode] = useState<
    "conv-lens" | "div-lens" | "conc-mirror" | "conv-mirror"
  >("conv-lens");
  const [focalAbs, setFocalAbs] = useState(85);
  const [objDist, setObjDist] = useState(195);
  const [objHeight, setObjHeight] = useState(64);
  const [rayDensity, setRayDensity] = useState<"principal" | "marginal" | "many">("principal");
  const [showVirtualRays, setShowVirtualRays] = useState(true);

  // Lab 3
  const [eyeDefect, setEyeDefect] = useState<"normal" | "myopia" | "hypermetropia">("myopia");
  const [glassesD, setGlassesD] = useState(-2.5);

  // Lab 4
  const [interfMode, setInterfMode] = useState<"young" | "newton">("young");
  const [wavelength, setWavelength] = useState(550);
  const [slitDist, setSlitDist] = useState(0.5);
  const [lensRadius, setLensRadius] = useState(1.2);

  // Lab 5
  const [diffWhite, setDiffWhite] = useState(false);
  const [slitWidth, setSlitWidth] = useState(0.15);
  const [gratingPeriod, setGratingPeriod] = useState(2.0);

  // Lab 6
  const [prismAngle, setPrismAngle] = useState(60);
  const [prismGlass, setPrismGlass] = useState<"crown" | "flint">("flint");
  const [prismInc, setPrismInc] = useState(45);
  const [prismWhite, setPrismWhite] = useState(true);

  // Lab 7
  const [polarAngle, setPolarAngle] = useState(30);
  const [dielectricN, setDielectricN] = useState(1.5);
  const [polarMode, setPolarMode] = useState<"malus" | "brewster">("malus");

  // Lab 8
  const [temperature, setTemperature] = useState(4800);
  const [showRayleigh, setShowRayleigh] = useState(true);

  // Lab 9
  const [metalIdx, setMetalIdx] = useState(0);
  const [photoIntensity, setPhotoIntensity] = useState(70);
  const [voltage, setVoltage] = useState(1.2);

  // Lab 10: Photometry
  const [lampCandela, setLampCandela] = useState(120);
  const [photoDist, setPhotoDist] = useState(1.5);
  const [tiltAngle, setTiltAngle] = useState(0);

  // Lab 11: Lens Aberrations
  const [aberrationMode, setAberrationMode] = useState<"spherical" | "chromatic" | "achromat">("spherical");
  const [apertureRatio, setApertureRatio] = useState(0.9);
  const [lensPower, setLensPower] = useState(1.0);

  // Lab 12: Compton & Radiation Pressure
  const [quantumMode, setQuantumMode] = useState<"compton" | "pressure">("compton");
  const [comptonAngle, setComptonAngle] = useState(90);
  const [xrayLambdaPm, setXrayLambdaPm] = useState(50);
  const [laserIntensityKw, setLaserIntensityKw] = useState(90);
  const [surfaceReflect, setSurfaceReflect] = useState(1.0);

  // Measurement log & Auto-check
  const [measurements, setMeasurements] = useState<
    { id: number; params: string; result: string }[]
  >([]);
  const [userCalcInput, setUserCalcInput] = useState("");
  const [calcFeedback, setCalcFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  const resetLabDefaults = () => {
    setPaused(false);
    setSlowMo(false);
    setLaserOn(true);
    setShowNormals(true);
    setShowAngles(true);
    setShowProtractor(true);
    setShowMeter(false);
    setWaveMode(false);
    setN1(1.5);
    setN2(1.0);
    setAngleInc(35);
    setOpticMode("conv-lens");
    setFocalAbs(85);
    setObjDist(195);
    setObjHeight(64);
    setRayDensity("principal");
    setShowVirtualRays(true);
    setEyeDefect("myopia");
    setGlassesD(-2.5);
    setInterfMode("young");
    setWavelength(550);
    setSlitDist(0.5);
    setLensRadius(1.2);
    setDiffWhite(false);
    setSlitWidth(0.15);
    setGratingPeriod(2.0);
    setPrismAngle(60);
    setPrismGlass("flint");
    setPrismInc(45);
    setPrismWhite(true);
    setPolarAngle(30);
    setDielectricN(1.5);
    setPolarMode("malus");
    setTemperature(4800);
    setShowRayleigh(true);
    setMetalIdx(0);
    setPhotoIntensity(70);
    setVoltage(1.2);
    setLampCandela(120);
    setPhotoDist(1.5);
    setTiltAngle(0);
    setAberrationMode("spherical");
    setApertureRatio(0.9);
    setLensPower(1.0);
    setQuantumMode("compton");
    setComptonAngle(90);
    setXrayLambdaPm(50);
    setLaserIntensityKw(90);
    setSurfaceReflect(1.0);
  };

  // Compute primary physics readout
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
      const isConverging = opticMode === "conv-lens" || opticMode === "conc-mirror";
      const F = isConverging ? focalAbs : -focalAbs;
      const f = Math.abs(objDist - F) < 0.01 ? 9999 : (F * objDist) / (objDist - F);
      const D = 100 / F;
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
      const defectD = eyeDefect === "normal" ? 0 : eyeDefect === "myopia" ? 3.0 : -3.0;
      const residual = defectD + glassesD;
      const optimalD = -defectD;
      return {
        label: "Фокус ауытқуы (ΔD)",
        value: Number(residual.toFixed(2)),
        unit: "дптр",
        extra:
          Math.abs(residual) < 0.35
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
        const dx = (2.0 * wavelength * 1e-6) / slitDist;
        return {
          label: "Интерференциялық жолақ ені Δx (l = 2 м)",
          value: Number(dx.toFixed(3)),
          unit: "мм",
          extra: `λ = ${wavelength} нм · d = ${slitDist} мм`,
          targetNumeric: dx,
          checkQuestion: `l = 2 м, λ = ${wavelength} нм, d = ${slitDist} мм болғанда жолақ ені Δx = lλ/d неше мм болады?`,
        };
      }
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

    if (labId === 5) {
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

    if (labId === 9) {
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
    }

    if (labId === 10) {
      const lux = (lampCandela * Math.cos(tiltAngle * rad)) / (photoDist * photoDist);
      const flux = 4 * Math.PI * lampCandela;
      return {
        label: "Беттің жарықталынуы E = I·cosθ / r²",
        value: Number(lux.toFixed(2)),
        unit: "лк",
        extra: `Толық ағын Φ = ${flux.toFixed(0)} лм · r = ${photoDist} м · θ = ${tiltAngle}°`,
        targetNumeric: lux,
        checkQuestion: `Жарық күші I = ${lampCandela} кд, қашықтық r = ${photoDist} м және түсу бұрышы θ = ${tiltAngle}° болғанда жарықталыну E (лк) нешеге тең?`,
      };
    }

    if (labId === 11) {
      const deltaMm =
        aberrationMode === "achromat"
          ? 0.9
          : aberrationMode === "spherical"
          ? Number((apertureRatio * apertureRatio * 11.5 * lensPower).toFixed(2))
          : Number((9.6 / lensPower).toFixed(2));
      return {
        label:
          aberrationMode === "spherical"
            ? "Бойлық сфералық аберрация Δf_сф"
            : aberrationMode === "chromatic"
            ? "Хроматикалық аберрация Δf_хром"
            : "Ахроматтық қалдық аберрация Δf",
        value: deltaMm,
        unit: "мм",
        extra: `Диафрагма ${Math.round(apertureRatio * 100)}% · Линза күші ×${lensPower.toFixed(1)}`,
        targetNumeric: deltaMm,
        checkQuestion: `Ағымдағы режимде прибор көрсеткен фокус ығысуы Δf неше мм?`,
      };
    }

    // Lab 12: Compton Effect & Lebedev Radiation Pressure
    if (quantumMode === "compton") {
      const lambdaC = 2.426; // pm
      const dLambda = lambdaC * (1 - Math.cos(comptonAngle * rad));
      const lamOut = xrayLambdaPm + dLambda;
      return {
        label: "Комптон толқын ығысуы Δλ = λ_C(1 - cosθ)",
        value: Number(dLambda.toFixed(3)),
        unit: "пм",
        extra: `λ = ${xrayLambdaPm} пм → λ' = ${lamOut.toFixed(2)} пм (θ = ${comptonAngle}°)`,
        targetNumeric: dLambda,
        checkQuestion: `λ_C = 2.426 пм және шашырау бұрышы θ = ${comptonAngle}° болғанда Δλ = λ_C(1 - cosθ) неше пм болады?`,
      };
    }
    const pMicroPa = ((laserIntensityKw * 1000) / 3e8) * (1 + surfaceReflect) * 1e6;
    return {
      label: "Жарық қысымы p = (I / c)(1 + ρ)",
      value: Number(pMicroPa.toFixed(2)),
      unit: "мкПа",
      extra: `I = ${laserIntensityKw} кВт/м² · Шағылу коэффициенті ρ = ${surfaceReflect.toFixed(2)}`,
      targetNumeric: pMicroPa,
      checkQuestion: `I = ${laserIntensityKw} кВт/м² және ρ = ${surfaceReflect.toFixed(2)} үшін жарық қысымы p = (I/c)(1+ρ) неше мкПа (10⁻⁶ Па)?`,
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
    lampCandela,
    photoDist,
    tiltAngle,
    aberrationMode,
    apertureRatio,
    lensPower,
    quantumMode,
    comptonAngle,
    xrayLambdaPm,
    laserIntensityKw,
    surfaceReflect,
  ]);

  useEffect(() => {
    if (!lab) return;
    setPageContext({
      pageTitle: lab.titleKk,
      labId: lab.id,
      sectionId: lab.sectionIds[0],
      summary: `${readout.label}: ${readout.value} ${readout.unit} (${readout.extra})`,
    });
  }, [lab, readout, setPageContext]);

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
        msg: "Әзірге дәл емес. Формула бойынша қайта есептеп көріңіз (±2% дәлдік).",
      });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* PhET-Style Top Lab Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/labs"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Барлық зертханалар (12)
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800">
              PhET-стиль · Интерактив
            </span>
            <Link
              href={`/modules/${lab.moduleId}/${lab.sectionIds[0]}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-500/50"
            >
              <BookOpen className="h-3.5 w-3.5 text-sky-600" />
              <span>Теория (§ {lab.sectionIds.join(", ")})</span>
            </Link>
            {completedLabs.includes(lab.id) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Орындалды
              </span>
            )}
          </div>
        </div>

        <h1 className="mt-2.5 text-lg font-extrabold text-slate-900 sm:text-2xl">
          {lang === "ru" ? lab.titleRu : lab.titleKk}
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">{lab.subtitleKk}</p>

        {/* Tabs: Sim / Procedure / Official PhET */}
        <div className="mt-3.5 flex flex-wrap gap-2 border-t border-slate-200 pt-3.5">
          <button
            type="button"
            onClick={() => setActiveTab("sim")}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition sm:flex-none sm:px-4 ${
              activeTab === "sim"
                ? "bg-sky-600 text-white shadow-sm"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Sliders className="h-3.5 w-3.5 shrink-0" />
            <span>Симуляция</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("procedure")}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition sm:flex-none sm:px-4 ${
              activeTab === "procedure"
                ? "bg-sky-600 text-white shadow-sm"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Кесте &amp; Есеп ({measurements.length})</span>
          </button>

          {officialPhet && (
            <button
              type="button"
              onClick={() => setActiveTab("phet")}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition sm:flex-none sm:px-4 ${
                activeTab === "phet"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
              }`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span>PhET Original</span>
            </button>
          )}
        </div>
      </div>

      {/* OFFICIAL PHET EMBED TAB */}
      {activeTab === "phet" && officialPhet ? (
        <div className="overflow-hidden rounded-2xl border-2 border-slate-800 bg-slate-950 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2.5 text-xs text-slate-200">
            <span className="font-bold">{officialPhet.title}</span>
            <a
              href={officialPhet.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
            >
              <span>Толық экранда ашу</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <iframe
            src={officialPhet.url}
            title={officialPhet.title}
            className="h-[520px] w-full border-0 sm:h-[640px]"
            allowFullScreen
          />
        </div>
      ) : (
        /* MAIN PHET WORKBENCH: Stage + Floating Control Panel */
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[1fr_320px] lg:items-start">
          {/* LEFT / TOP: Interactive PhET Stage + PhET Bottom Control Dock */}
          <div className="space-y-4">
            {activeTab === "sim" ? (
              <>
                <div className="overflow-hidden rounded-2xl border-2 border-slate-800 bg-slate-950 shadow-xl">
                  {/* Interactive High-DPI Canvas */}
                  <PhetLabCanvas
                    state={{
                      labId,
                      paused,
                      slowMo,
                      laserOn,
                      showNormals,
                      showAngles,
                      showProtractor,
                      showMeter,
                      waveMode,
                      n1,
                      n2,
                      angleInc,
                      setAngleInc,
                      setLaserOn,
                      opticMode,
                      focalAbs,
                      setFocalAbs,
                      objDist,
                      setObjDist,
                      objHeight,
                      setObjHeight,
                      rayDensity,
                      showVirtualRays,
                      eyeDefect,
                      glassesD,
                      setGlassesD,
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
                      setPrismInc,
                      prismWhite,
                      polarAngle,
                      setPolarAngle,
                      dielectricN,
                      polarMode,
                      temperature,
                      showRayleigh,
                      metalIdx,
                      metalWorkEv: METALS[metalIdx].workEv,
                      photoIntensity,
                      voltage,
                      lampCandela,
                      photoDist,
                      setPhotoDist,
                      tiltAngle,
                      aberrationMode,
                      apertureRatio,
                      lensPower,
                      quantumMode,
                      comptonAngle,
                      setComptonAngle,
                      xrayLambdaPm,
                      laserIntensityKw,
                      surfaceReflect,
                    }}
                  />

                  {/* Iconic PhET Bottom Control Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900 px-3 py-2.5 text-xs text-slate-100 sm:px-4">
                    {/* Left: Lab-specific PhET Quick Tools */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(labId === 1 || labId === 6) && (
                        <button
                          type="button"
                          onClick={() => setLaserOn(!laserOn)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                            laserOn
                              ? "bg-rose-600 text-white shadow-sm"
                              : "bg-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          <Power className="h-3.5 w-3.5" />
                          <span>Лазер {laserOn ? "ON" : "OFF"}</span>
                        </button>
                      )}

                      {labId === 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setWaveMode(!waveMode)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                              waveMode
                                ? "bg-sky-500 text-slate-950"
                                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                          >
                            <Waves className="h-3.5 w-3.5" />
                            <span>{waveMode ? "Толқын" : "Сәуле"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowProtractor(!showProtractor)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                              showProtractor
                                ? "bg-amber-400 text-slate-950"
                                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                          >
                            <Compass className="h-3.5 w-3.5" />
                            <span>Транспортир</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowMeter(!showMeter)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                              showMeter
                                ? "bg-teal-400 text-slate-950"
                                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                          >
                            <Gauge className="h-3.5 w-3.5" />
                            <span>Өлшегіш</span>
                          </button>
                        </>
                      )}

                      {(labId === 4 || labId === 7 || labId === 9 || labId === 12) && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPaused(!paused)}
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-sky-400"
                          >
                            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                            <span>{paused ? "Жалғастыру" : "Пауза"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSlowMo(!slowMo)}
                            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                              slowMo
                                ? "bg-amber-400 text-slate-950"
                                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                          >
                            {slowMo ? "0.3× Баяу" : "1× Қалыпты"}
                          </button>
                        </>
                      )}

                      {labId === 2 && (
                        <button
                          type="button"
                          onClick={() => setShowVirtualRays(!showVirtualRays)}
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                            showVirtualRays
                              ? "bg-purple-500 text-white"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          Жорамал сәулелер {showVirtualRays ? "✓" : ""}
                        </button>
                      )}
                    </div>

                    {/* Right: Iconic PhET Orange Reset All Button */}
                    <div className="flex items-center gap-2">
                      <span className="hidden text-[11px] font-semibold text-slate-400 sm:inline">
                        ОПТИКА · PhET Lab
                      </span>
                      <button
                        type="button"
                        onClick={resetLabDefaults}
                        title="Бастапқы күйге қайтару / Сброс"
                        className="grid h-8 w-8 place-items-center rounded-full bg-amber-500 text-slate-950 shadow-md transition hover:bg-amber-400 active:rotate-[-45deg]"
                      >
                        <RotateCcw className="h-4 w-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Digital Instrument Readout Bar */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-sky-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600">
                      ВИРТУАЛДЫ ПРИБОР КӨРСЕТКІШІ
                    </span>
                    <div className="mt-0.5 text-sm font-bold text-slate-900">
                      {readout.label}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {readout.extra}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 sm:block sm:border-0 sm:pt-0 sm:text-right">
                    <div className="font-mono text-2xl font-black text-sky-700">
                      {readout.value}{" "}
                      <span className="font-sans text-xs font-bold text-slate-500">
                        {readout.unit}
                      </span>
                    </div>
                    <div className="mt-0.5 max-w-full overflow-x-auto text-xs text-slate-700">
                      <MathFormula latex={lab.formulaLatex} />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* PROCEDURE + MEASUREMENT TABLE + AUTO-CHECK */
              <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Зертханалық жұмыс барысы
                  </h2>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-700">
                    <li>
                      Симуляция терезесіндегі құралдарды тікелей сүйреп немесе оң жақ панельдегі параметрлерді өзгертіп, оптикалық құбылысты бақылаңыз.
                    </li>
                    <li>
                      Кемінде 2–3 түрлі мән үшін <strong>«Өлшеуді кестеге жазу»</strong> батырмасын басып, кестені толтырыңыз.
                    </li>
                    <li>
                      Төмендегі бақылау есебінің мәнін формула бойынша есептеп, автотексеруден өтіңіз.
                    </li>
                  </ol>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">
                      Өлшеулер кестесі ({measurements.length})
                    </h3>
                    {measurements.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setMeasurements([])}
                        className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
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
                            <td colSpan={3} className="p-4 text-center text-slate-500">
                              Әзірге жазылған өлшеулер жоқ. «Өлшеуді кестеге жазу» батырмасын басыңыз.
                            </td>
                          </tr>
                        ) : (
                          measurements.map((m) => (
                            <tr
                              key={m.id}
                              className="border-t border-slate-200 bg-slate-50/70"
                            >
                              <td className="p-2.5 font-bold text-sky-600">{m.id}</td>
                              <td className="p-2.5 text-slate-700">{m.params}</td>
                              <td className="p-2.5 font-bold text-teal-700">{m.result}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-sm font-bold text-sky-700">
                    Есептеуді автотексеру (±2%)
                  </h3>
                  <p className="mt-1 text-xs text-slate-700">{readout.checkQuestion}</p>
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
                      className="w-full rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-sky-500 active:scale-[0.99] sm:w-auto sm:py-2"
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

          {/* RIGHT / BOTTOM: PhET-Style Tactile Instrument Control Panel */}
          <div className="space-y-3.5 rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Параметрлер панелі
              </h2>
              <button
                type="button"
                onClick={resetLabDefaults}
                className="text-[11px] font-bold text-amber-700 hover:underline"
              >
                Қалпына келтіру
              </button>
            </div>

            {/* LAB 1 CONTROLS */}
            {labId === 1 && (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "Ауа → Су", a: 1.0, b: 1.33, ang: 40 },
                    { label: "Шыны → Ауа (TIR)", a: 1.5, b: 1.0, ang: 48 },
                    { label: "Алмас → Ауа", a: 2.42, b: 1.0, ang: 30 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setN1(p.a);
                        setN2(p.b);
                        setAngleInc(p.ang);
                      }}
                      className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-800 hover:bg-sky-100"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <label className="block space-y-1">
                  <span className="font-bold text-slate-700">1-орта (жоғарғы):</span>
                  <select
                    value={n1}
                    onChange={(e) => setN1(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900"
                  >
                    {MEDIA_LIST.map((m) => (
                      <option key={m.name} value={m.n}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-bold text-slate-700">2-орта (төменгі):</span>
                  <select
                    value={n2}
                    onChange={(e) => setN2(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900"
                  >
                    {MEDIA_LIST.map((m) => (
                      <option key={m.name} value={m.n}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>

                <PhetSlider
                  label="Түсу бұрышы α"
                  value={angleInc}
                  display={`${angleInc}°`}
                  min={0}
                  max={89}
                  step={1}
                  onChange={setAngleInc}
                />

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={showNormals}
                      onChange={(e) => setShowNormals(e.target.checked)}
                      className="h-4 w-4 accent-sky-600"
                    />
                    <span>Нормаль</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={showAngles}
                      onChange={(e) => setShowAngles(e.target.checked)}
                      className="h-4 w-4 accent-sky-600"
                    />
                    <span>Бұрыштар</span>
                  </label>
                </div>
              </div>
            )}

            {/* LAB 2 CONTROLS */}
            {labId === 2 && (
              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="font-bold text-slate-700">Оптикалық элемент:</span>
                  <select
                    value={opticMode}
                    onChange={(e) => setOpticMode(e.target.value as typeof opticMode)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900"
                  >
                    <option value="conv-lens">Жинағыш линза (F &gt; 0)</option>
                    <option value="div-lens">Шашыратқыш линза (F &lt; 0)</option>
                    <option value="conc-mirror">Ойыс сфералық айна</option>
                    <option value="conv-mirror">Дөңес сфералық айна</option>
                  </select>
                </label>

                <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  {(
                    [
                      { id: "principal", label: "Негізгі" },
                      { id: "marginal", label: "2 сәуле" },
                      { id: "many", label: "Көп сәуле" },
                    ] as const
                  ).map((rm) => (
                    <button
                      key={rm.id}
                      type="button"
                      onClick={() => setRayDensity(rm.id)}
                      className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                        rayDensity === rm.id
                          ? "bg-white text-sky-700 shadow-sm"
                          : "text-slate-600"
                      }`}
                    >
                      {rm.label}
                    </button>
                  ))}
                </div>

                <PhetSlider
                  label="Фокус аралығы |F|"
                  value={focalAbs}
                  display={`${focalAbs} см`}
                  min={35}
                  max={150}
                  step={5}
                  onChange={setFocalAbs}
                />
                <PhetSlider
                  label="Зат қашықтығы d"
                  value={objDist}
                  display={`${objDist} см`}
                  min={35}
                  max={340}
                  step={5}
                  onChange={setObjDist}
                />
                <PhetSlider
                  label="Зат биіктігі h"
                  value={objHeight}
                  display={`${objHeight} см`}
                  min={20}
                  max={115}
                  step={2}
                  onChange={setObjHeight}
                />
              </div>
            )}

            {/* LAB 3 CONTROLS */}
            {labId === 3 && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-1 gap-1.5">
                  {(
                    [
                      { id: "normal", label: "Қалыпты көз (0 дптр)" },
                      { id: "myopia", label: "Миопия — жақыннан көргіштік" },
                      { id: "hypermetropia", label: "Гиперметропия — алыстан көргіштік" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setEyeDefect(item.id)}
                      className={`rounded-xl border px-3 py-2 text-left font-bold transition ${
                        eyeDefect === item.id
                          ? "border-sky-500 bg-sky-50 text-sky-800"
                          : "border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <PhetSlider
                  label="Көзілдірік диоптриясы D"
                  value={glassesD}
                  display={`${glassesD > 0 ? `+${glassesD}` : glassesD} дптр`}
                  min={-6}
                  max={6}
                  step={0.25}
                  onChange={setGlassesD}
                />
              </div>
            )}

            {/* LAB 4 CONTROLS */}
            {labId === 4 && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setInterfMode("young")}
                    className={`rounded-lg py-1.5 font-bold ${
                      interfMode === "young" ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    Юнг саңылауы
                  </button>
                  <button
                    type="button"
                    onClick={() => setInterfMode("newton")}
                    className={`rounded-lg py-1.5 font-bold ${
                      interfMode === "newton" ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    Ньютон сақинасы
                  </button>
                </div>

                <PhetSlider
                  label="Толқын ұзындығы λ"
                  value={wavelength}
                  display={`${wavelength} нм`}
                  min={380}
                  max={760}
                  step={5}
                  onChange={setWavelength}
                />

                {interfMode === "young" ? (
                  <PhetSlider
                    label="Саңылаулар арасы d"
                    value={slitDist}
                    display={`${slitDist} мм`}
                    min={0.2}
                    max={2.0}
                    step={0.05}
                    onChange={setSlitDist}
                  />
                ) : (
                  <PhetSlider
                    label="Линза радиусы R"
                    value={lensRadius}
                    display={`${lensRadius} м`}
                    min={0.4}
                    max={3.0}
                    step={0.1}
                    onChange={setLensRadius}
                  />
                )}
              </div>
            )}

            {/* LAB 5 CONTROLS */}
            {labId === 5 && (
              <div className="space-y-3 text-xs">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-700">
                  <span>Ақ жарық (толық спектр)</span>
                  <input
                    type="checkbox"
                    checked={diffWhite}
                    onChange={(e) => setDiffWhite(e.target.checked)}
                    className="h-4 w-4 accent-sky-600"
                  />
                </label>
                <PhetSlider
                  label="Толқын ұзындығы λ"
                  value={wavelength}
                  display={`${wavelength} нм`}
                  min={380}
                  max={760}
                  step={5}
                  onChange={setWavelength}
                />
                <PhetSlider
                  label="Тор периоды d"
                  value={gratingPeriod}
                  display={`${gratingPeriod} мкм`}
                  min={0.8}
                  max={5.0}
                  step={0.1}
                  onChange={setGratingPeriod}
                />
                <PhetSlider
                  label="Саңылау ені b"
                  value={slitWidth}
                  display={`${slitWidth} мм`}
                  min={0.05}
                  max={0.5}
                  step={0.01}
                  onChange={setSlitWidth}
                />
              </div>
            )}

            {/* LAB 6 CONTROLS */}
            {labId === 6 && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setPrismWhite(true)}
                    className={`rounded-lg py-1.5 font-bold ${
                      prismWhite ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    Ақ жарық (7 түс)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrismWhite(false)}
                    className={`rounded-lg py-1.5 font-bold ${
                      !prismWhite ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    Монохромат
                  </button>
                </div>

                <label className="block space-y-1">
                  <span className="font-bold text-slate-700">Призма материалы:</span>
                  <select
                    value={prismGlass}
                    onChange={(e) => setPrismGlass(e.target.value as "crown" | "flint")}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900"
                  >
                    <option value="crown">Крон шынысы (n ≈ 1.52)</option>
                    <option value="flint">Флинт шынысы (n ≈ 1.62)</option>
                  </select>
                </label>

                <PhetSlider
                  label="Сындыру бұрышы θ"
                  value={prismAngle}
                  display={`${prismAngle}°`}
                  min={30}
                  max={75}
                  step={1}
                  onChange={setPrismAngle}
                />
                <PhetSlider
                  label="Түсу бұрышы α"
                  value={prismInc}
                  display={`${prismInc}°`}
                  min={25}
                  max={70}
                  step={1}
                  onChange={setPrismInc}
                />
                {!prismWhite && (
                  <PhetSlider
                    label="Толқын ұзындығы λ"
                    value={wavelength}
                    display={`${wavelength} нм`}
                    min={380}
                    max={760}
                    step={5}
                    onChange={setWavelength}
                  />
                )}
              </div>
            )}

            {/* LAB 7 CONTROLS */}
            {labId === 7 && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setPolarMode("malus")}
                    className={`rounded-lg py-1.5 font-bold ${
                      polarMode === "malus" ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    Малюс заңы
                  </button>
                  <button
                    type="button"
                    onClick={() => setPolarMode("brewster")}
                    className={`rounded-lg py-1.5 font-bold ${
                      polarMode === "brewster" ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    Брюстер бұрышы
                  </button>
                </div>

                <PhetSlider
                  label="Анализатор бұрышы φ"
                  value={polarAngle}
                  display={`${polarAngle}°`}
                  min={0}
                  max={360}
                  step={5}
                  onChange={setPolarAngle}
                />
                <PhetSlider
                  label="Диэлектрик көрсеткіші n"
                  value={dielectricN}
                  display={`${dielectricN}`}
                  min={1.2}
                  max={2.4}
                  step={0.02}
                  onChange={setDielectricN}
                />
              </div>
            )}

            {/* LAB 8 CONTROLS */}
            {labId === 8 && (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "Шам 3000K", t: 3000 },
                    { label: "Күн 5800K", t: 5800 },
                    { label: "Жұлдыз 6500K", t: 6500 },
                  ].map((pr) => (
                    <button
                      key={pr.label}
                      type="button"
                      onClick={() => setTemperature(pr.t)}
                      className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                    >
                      {pr.label}
                    </button>
                  ))}
                </div>

                <PhetSlider
                  label="Температура T"
                  value={temperature}
                  display={`${temperature} K`}
                  min={900}
                  max={6500}
                  step={100}
                  onChange={setTemperature}
                  accentClass="accent-amber-500"
                />

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-700">
                  <span>Рэлей–Джинс қисығы</span>
                  <input
                    type="checkbox"
                    checked={showRayleigh}
                    onChange={(e) => setShowRayleigh(e.target.checked)}
                    className="h-4 w-4 accent-rose-600"
                  />
                </label>
              </div>
            )}

            {/* LAB 9 CONTROLS */}
            {labId === 9 && (
              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="font-bold text-slate-700">Катод металы:</span>
                  <select
                    value={metalIdx}
                    onChange={(e) => setMetalIdx(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900"
                  >
                    {METALS.map((m, idx) => (
                      <option key={m.name} value={idx}>
                        {m.name} — A = {m.workEv} эВ
                      </option>
                    ))}
                  </select>
                </label>

                <PhetSlider
                  label="Толқын ұзындығы λ"
                  value={wavelength}
                  display={`${wavelength} нм`}
                  min={200}
                  max={750}
                  step={5}
                  onChange={setWavelength}
                />
                <PhetSlider
                  label="Интенсивтілік"
                  value={photoIntensity}
                  display={`${photoIntensity}%`}
                  min={10}
                  max={100}
                  step={5}
                  onChange={setPhotoIntensity}
                />
                <PhetSlider
                  label="Батарея кернеуі U"
                  value={voltage}
                  display={`${voltage >= 0 ? "+" : ""}${voltage} В`}
                  min={-4}
                  max={6}
                  step={0.1}
                  onChange={setVoltage}
                />
              </div>
            )}

            {/* LAB 10 CONTROLS */}
            {labId === 10 && (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "r = 1 м", r: 1.0, th: 0 },
                    { label: "r = 2 м (4× кем)", r: 2.0, th: 0 },
                    { label: "θ = 60° (2× кем)", r: 1.0, th: 60 },
                  ].map((pr) => (
                    <button
                      key={pr.label}
                      type="button"
                      onClick={() => {
                        setPhotoDist(pr.r);
                        setTiltAngle(pr.th);
                      }}
                      className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-800 hover:bg-sky-100"
                    >
                      {pr.label}
                    </button>
                  ))}
                </div>

                <PhetSlider
                  label="Жарық күші I"
                  value={lampCandela}
                  display={`${lampCandela} кд`}
                  min={20}
                  max={400}
                  step={10}
                  onChange={setLampCandela}
                  accentClass="accent-amber-500"
                />
                <PhetSlider
                  label="Қашықтық r"
                  value={photoDist}
                  display={`${photoDist} м`}
                  min={0.5}
                  max={4.0}
                  step={0.1}
                  onChange={setPhotoDist}
                />
                <PhetSlider
                  label="Көлбеу бұрышы θ"
                  value={tiltAngle}
                  display={`${tiltAngle}°`}
                  min={0}
                  max={80}
                  step={5}
                  onChange={setTiltAngle}
                />
              </div>
            )}

            {/* LAB 11 CONTROLS */}
            {labId === 11 && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  {(
                    [
                      { id: "spherical", label: "Сфералық" },
                      { id: "chromatic", label: "Хроматтық" },
                      { id: "achromat", label: "Ахромат ✓" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setAberrationMode(m.id)}
                      className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                        aberrationMode === m.id
                          ? "bg-white text-sky-700 shadow-sm"
                          : "text-slate-600"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <PhetSlider
                  label="Диафрагма ашылуы"
                  value={Math.round(apertureRatio * 100)}
                  display={`${Math.round(apertureRatio * 100)}%`}
                  min={30}
                  max={100}
                  step={5}
                  onChange={(v) => setApertureRatio(v / 100)}
                />
                <PhetSlider
                  label="Линза қисықтығы"
                  value={lensPower}
                  display={`×${lensPower.toFixed(1)}`}
                  min={0.6}
                  max={1.4}
                  step={0.1}
                  onChange={setLensPower}
                />
              </div>
            )}

            {/* LAB 12 CONTROLS */}
            {labId === 12 && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setQuantumMode("compton")}
                    className={`rounded-lg py-1.5 font-bold ${
                      quantumMode === "compton" ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    Комптон эффектісі
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuantumMode("pressure")}
                    className={`rounded-lg py-1.5 font-bold ${
                      quantumMode === "pressure" ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    Жарық қысымы
                  </button>
                </div>

                {quantumMode === "compton" ? (
                  <>
                    <PhetSlider
                      label="Шашырау бұрышы θ"
                      value={comptonAngle}
                      display={`${comptonAngle}°`}
                      min={0}
                      max={180}
                      step={5}
                      onChange={setComptonAngle}
                      accentClass="accent-amber-500"
                    />
                    <PhetSlider
                      label="Бастапқы толқын λ"
                      value={xrayLambdaPm}
                      display={`${xrayLambdaPm} пм`}
                      min={20}
                      max={120}
                      step={5}
                      onChange={setXrayLambdaPm}
                    />
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSurfaceReflect(0)}
                        className="rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-800 hover:bg-slate-200"
                      >
                        Қара бет (ρ = 0)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSurfaceReflect(1)}
                        className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-800 hover:bg-sky-100"
                      >
                        Айналы бет (ρ = 1)
                      </button>
                    </div>
                    <PhetSlider
                      label="Лазер интенсивтілігі I"
                      value={laserIntensityKw}
                      display={`${laserIntensityKw} кВт/м²`}
                      min={10}
                      max={200}
                      step={10}
                      onChange={setLaserIntensityKw}
                      accentClass="accent-rose-600"
                    />
                    <PhetSlider
                      label="Шағылу коэффициенті ρ"
                      value={surfaceReflect}
                      display={surfaceReflect.toFixed(2)}
                      min={0}
                      max={1}
                      step={0.05}
                      onChange={setSurfaceReflect}
                    />
                  </>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <button
                type="button"
                onClick={recordMeasurement}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-500 active:scale-[0.99]"
              >
                <Plus className="h-4 w-4" />
                <span>Өлшеуді кестеге жазу ({measurements.length})</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  askAiAbout(
                    `${lab.titleKk} бойынша қазіргі нәтиже: ${readout.label} = ${readout.value} ${readout.unit} (${readout.extra}). Осы нәтижені формуламен түсіндіріп берші.`
                  )
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-50 px-3 py-2.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t.askAi}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
