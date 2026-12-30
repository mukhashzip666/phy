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

function AcademicSlider({
  label,
  value,
  display,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  const nudge = (delta: number) => {
    const next = Math.round((value + delta) * 1000) / 1000;
    onChange(Math.max(min, Math.min(max, next)));
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[13px]">
        <span className="font-medium text-on-surface">{label}</span>
        <span className="rounded-md border border-outline-variant bg-surface px-2 py-0.5 font-mono text-[12px] font-semibold text-primary tabular-nums">
          {display}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => nudge(-step)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-outline-variant bg-surface text-on-surface-variant transition-colors hover:border-primary hover:text-primary"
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
          className="lab-range min-w-0 w-full cursor-pointer accent-primary"
        />
        <button
          type="button"
          onClick={() => nudge(step)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-outline-variant bg-surface text-on-surface-variant transition-colors hover:border-primary hover:text-primary"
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

  const isRu = lang === "ru";
  const [viewMode, setViewMode] = useState<"sim" | "phet">("sim");

  // Stage controls
  const [paused, setPaused] = useState(false);
  const [slowMo, setSlowMo] = useState(false);
  const [laserOn, setLaserOn] = useState(true);
  const [showNormals, setShowNormals] = useState(true);
  const [showAngles, setShowAngles] = useState(true);
  const [showProtractor, setShowProtractor] = useState(true);
  const [showMeter, setShowMeter] = useState(false);
  const [waveMode, setWaveMode] = useState(false);

  // Per-lab physics parameters
  const [n1, setN1] = useState(1.5);
  const [n2, setN2] = useState(1.0);
  const [angleInc, setAngleInc] = useState(35);

  const [opticMode, setOpticMode] = useState<
    "conv-lens" | "div-lens" | "conc-mirror" | "conv-mirror"
  >("conv-lens");
  const [focalAbs, setFocalAbs] = useState(85);
  const [objDist, setObjDist] = useState(195);
  const [objHeight, setObjHeight] = useState(64);
  const [rayDensity, setRayDensity] = useState<"principal" | "marginal" | "many">("principal");
  const [showVirtualRays, setShowVirtualRays] = useState(true);

  const [eyeDefect, setEyeDefect] = useState<"normal" | "myopia" | "hypermetropia">("myopia");
  const [glassesD, setGlassesD] = useState(-2.5);

  const [interfMode, setInterfMode] = useState<"young" | "newton">("young");
  const [wavelength, setWavelength] = useState(550);
  const [slitDist, setSlitDist] = useState(0.5);
  const [lensRadius, setLensRadius] = useState(1.2);

  const [diffWhite, setDiffWhite] = useState(false);
  const [slitWidth, setSlitWidth] = useState(0.15);
  const [gratingPeriod, setGratingPeriod] = useState(2.0);

  const [prismAngle, setPrismAngle] = useState(60);
  const [prismGlass, setPrismGlass] = useState<"crown" | "flint">("flint");
  const [prismInc, setPrismInc] = useState(45);
  const [prismWhite, setPrismWhite] = useState(true);

  const [polarAngle, setPolarAngle] = useState(30);
  const [dielectricN, setDielectricN] = useState(1.5);
  const [polarMode, setPolarMode] = useState<"malus" | "brewster">("malus");

  const [temperature, setTemperature] = useState(4800);
  const [showRayleigh, setShowRayleigh] = useState(true);

  const [metalIdx, setMetalIdx] = useState(0);
  const [photoIntensity, setPhotoIntensity] = useState(70);
  const [voltage, setVoltage] = useState(1.2);

  const [lampCandela, setLampCandela] = useState(120);
  const [photoDist, setPhotoDist] = useState(1.5);
  const [tiltAngle, setTiltAngle] = useState(0);

  const [aberrationMode, setAberrationMode] = useState<
    "spherical" | "chromatic" | "achromat"
  >("spherical");
  const [apertureRatio, setApertureRatio] = useState(0.9);
  const [lensPower, setLensPower] = useState(1.0);

  const [quantumMode, setQuantumMode] = useState<"compton" | "pressure">("compton");
  const [comptonAngle, setComptonAngle] = useState(90);
  const [xrayLambdaPm, setXrayLambdaPm] = useState(50);
  const [laserIntensityKw, setLaserIntensityKw] = useState(90);
  const [surfaceReflect, setSurfaceReflect] = useState(1.0);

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

  const readout = React.useMemo(() => {
    const rad = Math.PI / 180;
    if (labId === 1) {
      const sinGamma = (n1 * Math.sin(angleInc * rad)) / n2;
      const crit =
        n1 > n2 ? (Math.asin(n2 / n1) / rad).toFixed(2) + "°" : "— (n₁ ≤ n₂)";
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
        targetNumeric: -defectD,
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
          label: "Жолақ ені Δx (l = 2 м)",
          value: Number(dx.toFixed(3)),
          unit: "мм",
          extra: `λ = ${wavelength} нм · d = ${slitDist} мм`,
          targetNumeric: dx,
          checkQuestion: `l = 2 м, λ = ${wavelength} нм, d = ${slitDist} мм болғанда жолақ ені Δx = lλ/d неше мм болады?`,
        };
      }
      const r3 = Math.sqrt(3 * wavelength * 1e-9 * lensRadius) * 1000;
      return {
        label: "3-ші қараңғы Ньютон сақинасы r₃",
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
        label: "1-ші реттік максимум φ₁",
        value: Number(phi1.toFixed(2)),
        unit: "°",
        extra: `d = ${gratingPeriod} мкм · k_max = ${kMax}`,
        targetNumeric: phi1,
        checkQuestion: `d = ${gratingPeriod} мкм, λ = ${wavelength} нм үшін 1-ші реттік максимум бұрышы φ₁ = arcsin(λ/d) неше градус?`,
      };
    }

    if (labId === 6) {
      const baseN = prismGlass === "flint" ? 1.62 : 1.52;
      const dispB = prismGlass === "flint" ? 0.045 : 0.025;
      const devRed = prismAngle * (baseN - dispB * 0.4 - 1);
      const devViolet = prismAngle * (baseN + dispB * 0.6 - 1);
      const deltaPhi = devViolet - devRed;
      return {
        label: "Бұрыштық дисперсия Δφ",
        value: Number(deltaPhi.toFixed(2)),
        unit: "°",
        extra: `φ_қызыл = ${devRed.toFixed(1)}° · φ_күлгін = ${devViolet.toFixed(1)}°`,
        targetNumeric: deltaPhi,
        checkQuestion: `φ_күлгін = ${devViolet.toFixed(2)}° және φ_қызыл = ${devRed.toFixed(2)}° болса, спектрлік жіктелу Δφ неше градус?`,
      };
    }

    if (labId === 7) {
      const transRatio = Math.cos(polarAngle * rad) ** 2;
      const brewster = Math.atan(dielectricN) / rad;
      return {
        label: "Малюс заңы I / I₀",
        value: Number(transRatio.toFixed(3)),
        unit: "бірл.",
        extra: `Брюстер бұрышы i_Б = ${brewster.toFixed(2)}° (n = ${dielectricN})`,
        targetNumeric: transRatio,
        checkQuestion: `Анализатор бұрышы φ = ${polarAngle}° болғанда I / I₀ = cos²φ қатынасы нешеге тең?`,
      };
    }

    if (labId === 8) {
      const re = 5.670374e-8 * Math.pow(temperature, 4);
      const lambdaMaxNm = 2.89777e6 / temperature;
      return {
        label: "Жарқырау R_e = σT⁴",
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
      const uStop = Math.max(0, photonEv - work);
      const redBorderNm = 1239.84 / work;
      const currentUa =
        photonEv < work || voltage < -uStop
          ? 0
          : Math.min(
              photoIntensity * 2.5,
              photoIntensity * 2.5 * Math.min(1, (voltage + uStop) / (uStop + 1.5))
            );
      return {
        label: "Тежеуші кернеу U₀",
        value: Number(uStop.toFixed(2)),
        unit: "В",
        extra: `Фототок I = ${currentUa.toFixed(1)} мкА · λ₀ = ${redBorderNm.toFixed(0)} нм`,
        targetNumeric: uStop,
        checkQuestion: `λ = ${wavelength} нм (E_ф = ${photonEv.toFixed(2)} эВ) және A = ${work} эВ үшін тежеуші кернеу U₀ (В) нешеге тең?`,
      };
    }

    if (labId === 10) {
      const lux = (lampCandela * Math.cos(tiltAngle * rad)) / (photoDist * photoDist);
      const flux = 4 * Math.PI * lampCandela;
      return {
        label: "Жарықталыну E",
        value: Number(lux.toFixed(2)),
        unit: "лк",
        extra: `Φ = ${flux.toFixed(0)} лм · r = ${photoDist} м · θ = ${tiltAngle}°`,
        targetNumeric: lux,
        checkQuestion: `I = ${lampCandela} кд, r = ${photoDist} м, θ = ${tiltAngle}° болғанда жарықталыну E (лк) нешеге тең?`,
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
        label: "Фокус ығысуы Δf",
        value: deltaMm,
        unit: "мм",
        extra: `Диафрагма ${Math.round(apertureRatio * 100)}% · Линза күші ×${lensPower.toFixed(1)}`,
        targetNumeric: deltaMm,
        checkQuestion: `Ағымдағы режимде прибор көрсеткен фокус ығысуы Δf неше мм?`,
      };
    }

    if (quantumMode === "compton") {
      const dLambda = 2.426 * (1 - Math.cos(comptonAngle * rad));
      const lamOut = xrayLambdaPm + dLambda;
      return {
        label: "Толқын ығысуы Δλ",
        value: Number(dLambda.toFixed(3)),
        unit: "пм",
        extra: `λ = ${xrayLambdaPm} пм → λ' = ${lamOut.toFixed(2)} пм (θ = ${comptonAngle}°)`,
        targetNumeric: dLambda,
        checkQuestion: `λ_C = 2.426 пм және θ = ${comptonAngle}° болғанда Δλ = λ_C(1 - cosθ) неше пм болады?`,
      };
    }
    const pMicroPa = ((laserIntensityKw * 1000) / 3e8) * (1 + surfaceReflect) * 1e6;
    return {
      label: "Жарық қысымы p",
      value: Number(pMicroPa.toFixed(2)),
      unit: "мкПа",
      extra: `I = ${laserIntensityKw} кВт/м² · ρ = ${surfaceReflect.toFixed(2)}`,
      targetNumeric: pMicroPa,
      checkQuestion: `I = ${laserIntensityKw} кВт/м² және ρ = ${surfaceReflect.toFixed(2)} үшін жарық қысымы p неше мкПа?`,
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
      <div className="rounded-2xl border border-outline-variant bg-surface p-8 text-center">
        <p className="font-bold text-on-surface">Зертхана табылмады</p>
        <Link href="/labs" className="mt-3 inline-block text-sm text-primary underline">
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
        msg: `Дұрыс! Есептелген мән: ${target.toFixed(2)} ${readout.unit}. Зертхана орындалды ✓`,
      });
      markLabCompleted(lab.id);
    } else {
      setCalcFeedback({
        ok: false,
        msg: "Әзірге дәл емес. Формула бойынша қайта есептеп көріңіз (±2%).",
      });
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="lab-heading rounded-2xl border border-sky-100 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/labs"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              {isRu
                ? "В каталог виртуальных лабораторий"
                : "Виртуалды зертханалар каталогіне"}
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {officialPhet && (
              <button
                type="button"
                onClick={() => setViewMode(viewMode === "sim" ? "phet" : "sim")}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  viewMode === "phet"
                    ? "border-tertiary bg-tertiary-container text-on-tertiary-container"
                    : "border-outline-variant bg-surface text-on-surface hover:border-primary"
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>
                  {viewMode === "phet" ? "← ОПТИКА симуляция" : "PhET Original"}
                </span>
              </button>
            )}

            <Link
              href={`/modules/${lab.moduleId}/${lab.sectionIds[0]}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-[12px] font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary"
            >
              <BookOpen className="h-3.5 w-3.5 text-primary" />
              <span>
                {isRu ? "Параграф" : "Байланысты параграф"}: §{" "}
                {lab.sectionIds.join(", ")}
              </span>
            </Link>

            {completedLabs.includes(lab.id) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-1 text-[12px] font-semibold text-on-success-container">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{isRu ? "Выполнено" : "Орындалды"}</span>
              </span>
            )}
          </div>
        </div>

        <h1 className="mt-3 text-[24px] font-bold leading-tight tracking-tight text-on-surface sm:text-[30px]">
          {isRu ? lab.titleRu : lab.titleKk}
        </h1>
        <p className="mt-1 text-[14px] text-on-surface-variant">
          <strong className="font-semibold text-on-surface">
            {isRu ? "Цель работы:" : "Жұмыстың мақсаты:"}
          </strong>{" "}
          {lab.subtitleKk}
        </p>
      </header>

      {/* OFFICIAL PHET EMBED VIEW */}
      {viewMode === "phet" && officialPhet ? (
        <div className="lab-panel overflow-hidden rounded-2xl border border-outline-variant bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-background px-4 py-2.5 text-[13px]">
            <span className="font-semibold text-on-surface">{officialPhet.title}</span>
            <a
              href={officialPhet.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1 text-[12px] font-semibold text-on-primary hover:opacity-90"
            >
              <span>{isRu ? "На весь экран" : "Толық экран"}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <iframe
            src={officialPhet.url}
            title={officialPhet.title}
            className="h-[540px] w-full border-0 sm:h-[640px]"
            allowFullScreen
          />
        </div>
      ) : (
        /* MAIN 2-COLUMN WORKBENCH (Stitch 1/screen.png) */
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Left: Simulation Card */}
          <div className="lab-panel min-w-0 rounded-2xl border border-outline-variant bg-surface p-3 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                {isRu ? "Оптическая модель · PhET-интерактив" : "Оптикалық модель · PhET-интерактив"}
              </span>

              {/* Quick Stage Tool Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(labId === 1 || labId === 6) && (
                  <button
                    type="button"
                    onClick={() => setLaserOn(!laserOn)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      laserOn
                        ? "border-error/40 bg-error-container text-on-error-container"
                        : "border-outline-variant bg-surface text-on-surface-variant"
                    }`}
                  >
                    <Power className="h-3 w-3" />
                    <span>Лазер {laserOn ? "ON" : "OFF"}</span>
                  </button>
                )}

                {labId === 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setWaveMode(!waveMode)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        waveMode
                          ? "border-primary bg-primary-container text-on-primary-container"
                          : "border-outline-variant bg-surface text-on-surface-variant"
                      }`}
                    >
                      <Waves className="h-3 w-3" />
                      <span>{waveMode ? "Толқын" : "Сәуле"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowProtractor(!showProtractor)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        showProtractor
                          ? "border-tertiary/40 bg-tertiary-container text-on-tertiary-container"
                          : "border-outline-variant bg-surface text-on-surface-variant"
                      }`}
                    >
                      <Compass className="h-3 w-3" />
                      <span>Транспортир</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMeter(!showMeter)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        showMeter
                          ? "border-secondary/40 bg-secondary-container text-on-secondary-container"
                          : "border-outline-variant bg-surface text-on-surface-variant"
                      }`}
                    >
                      <Gauge className="h-3 w-3" />
                      <span>Өлшегіш</span>
                    </button>
                  </>
                )}

                {(labId === 4 || labId === 7 || labId === 9 || labId === 12) && (
                  <>
                    <button
                      type="button"
                      onClick={() => setPaused(!paused)}
                      className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary-container px-2.5 py-1 text-[11px] font-semibold text-on-primary-container"
                    >
                      {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                      <span>{paused ? "Жалғастыру" : "Пауза"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlowMo(!slowMo)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        slowMo
                          ? "border-tertiary/40 bg-tertiary-container text-on-tertiary-container"
                          : "border-outline-variant bg-surface text-on-surface-variant"
                      }`}
                    >
                      {slowMo ? "0.3×" : "1×"}
                    </button>
                  </>
                )}

                {labId === 2 && (
                  <button
                    type="button"
                    onClick={() => setShowVirtualRays(!showVirtualRays)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      showVirtualRays
                        ? "border-primary bg-primary-container text-on-primary-container"
                        : "border-outline-variant bg-surface text-on-surface-variant"
                    }`}
                  >
                    Жорамал сәуле {showVirtualRays ? "✓" : ""}
                  </button>
                )}

                <button
                  type="button"
                  onClick={resetLabDefaults}
                  title="Қалпына келтіру"
                  className="grid h-7 w-7 place-items-center rounded-lg border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="lab-screen overflow-hidden rounded-xl border border-outline-variant">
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
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background px-3 py-2 text-[12px] text-on-surface-variant">
              <span>{readout.extra}</span>
              <span className="max-w-full overflow-x-auto">
                <MathFormula latex={lab.formulaLatex} />
              </span>
            </div>
          </div>

          {/* Right: Control Parameters Panel (Stitch 1/screen.png) */}
          <div className="lab-panel lab-parameters min-w-0 space-y-4 rounded-2xl border border-outline-variant bg-surface p-4 sm:p-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h2 className="text-[15px] font-bold text-on-surface">
                {isRu ? "Параметры управления" : "Басқару параметрлері"}
              </h2>
              <button
                type="button"
                onClick={resetLabDefaults}
                className="text-[12px] font-semibold text-primary hover:underline"
              >
                {isRu ? "Сбросить" : "Қалпына келтіру"}
              </button>
            </div>

            {/* Lab-specific Controls */}
            {labId === 1 && (
              <div className="space-y-3.5 text-[13px]">
                <AcademicSlider
                  label="Түсу бұрышы α (°)"
                  value={angleInc}
                  display={`${angleInc}°`}
                  min={0}
                  max={89}
                  step={1}
                  onChange={setAngleInc}
                />
                <label className="block space-y-1">
                  <span className="text-[12px] font-semibold text-on-surface-variant">
                    1-орта сыну көрсеткіші (n₁)
                  </span>
                  <select
                    value={n1}
                    onChange={(e) => setN1(Number(e.target.value))}
                    className="w-full rounded-lg border border-outline-variant bg-background px-3 py-2 text-[13px] text-on-surface"
                  >
                    {MEDIA_LIST.map((m) => (
                      <option key={m.name} value={m.n}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-[12px] font-semibold text-on-surface-variant">
                    2-орта сыну көрсеткіші (n₂)
                  </span>
                  <select
                    value={n2}
                    onChange={(e) => setN2(Number(e.target.value))}
                    className="w-full rounded-lg border border-outline-variant bg-background px-3 py-2 text-[13px] text-on-surface"
                  >
                    {MEDIA_LIST.map((m) => (
                      <option key={m.name} value={m.n}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-outline-variant bg-background px-2.5 py-1.5 text-[12px] font-medium text-on-surface">
                    <input
                      type="checkbox"
                      checked={showNormals}
                      onChange={(e) => setShowNormals(e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                    <span>Нормаль</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-outline-variant bg-background px-2.5 py-1.5 text-[12px] font-medium text-on-surface">
                    <input
                      type="checkbox"
                      checked={showAngles}
                      onChange={(e) => setShowAngles(e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                    <span>Бұрыштар</span>
                  </label>
                </div>
              </div>
            )}

            {labId === 2 && (
              <div className="space-y-3.5 text-[13px]">
                <select
                  value={opticMode}
                  onChange={(e) => setOpticMode(e.target.value as typeof opticMode)}
                  className="w-full rounded-lg border border-outline-variant bg-background px-3 py-2 text-[13px] text-on-surface"
                >
                  <option value="conv-lens">Жинағыш линза (F &gt; 0)</option>
                  <option value="div-lens">Шашыратқыш линза (F &lt; 0)</option>
                  <option value="conc-mirror">Ойыс сфералық айна</option>
                  <option value="conv-mirror">Дөңес сфералық айна</option>
                </select>
                <div className="grid grid-cols-3 gap-1 rounded-lg border border-outline-variant bg-surface-variant p-1">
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
                      className={`rounded-md py-1 text-[11px] font-semibold ${
                        rayDensity === rm.id
                          ? "bg-surface text-primary"
                          : "text-on-surface-variant"
                      }`}
                    >
                      {rm.label}
                    </button>
                  ))}
                </div>
                <AcademicSlider label="Фокус |F|" value={focalAbs} display={`${focalAbs} см`} min={35} max={150} step={5} onChange={setFocalAbs} />
                <AcademicSlider label="Зат қашықтығы d" value={objDist} display={`${objDist} см`} min={35} max={340} step={5} onChange={setObjDist} />
                <AcademicSlider label="Зат биіктігі h" value={objHeight} display={`${objHeight} см`} min={20} max={115} step={2} onChange={setObjHeight} />
              </div>
            )}

            {labId === 3 && (
              <div className="space-y-3 text-[13px]">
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
                    className={`w-full rounded-lg border px-3 py-2 text-left text-[12px] font-semibold transition-colors ${
                      eyeDefect === item.id
                        ? "border-primary bg-primary-container text-on-primary-container"
                        : "border-outline-variant bg-background text-on-surface"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <AcademicSlider
                  label="Көзілдірік D"
                  value={glassesD}
                  display={`${glassesD > 0 ? `+${glassesD}` : glassesD} дптр`}
                  min={-6}
                  max={6}
                  step={0.25}
                  onChange={setGlassesD}
                />
              </div>
            )}

            {labId === 4 && (
              <div className="space-y-3.5 text-[13px]">
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-outline-variant bg-surface-variant p-1">
                  <button type="button" onClick={() => setInterfMode("young")} className={`rounded-md py-1.5 text-[12px] font-semibold ${interfMode === "young" ? "bg-surface text-primary" : "text-on-surface-variant"}`}>Юнг саңылауы</button>
                  <button type="button" onClick={() => setInterfMode("newton")} className={`rounded-md py-1.5 text-[12px] font-semibold ${interfMode === "newton" ? "bg-surface text-primary" : "text-on-surface-variant"}`}>Ньютон сақинасы</button>
                </div>
                <AcademicSlider label="Толқын ұзындығы λ" value={wavelength} display={`${wavelength} нм`} min={380} max={760} step={5} onChange={setWavelength} />
                {interfMode === "young" ? (
                  <AcademicSlider label="Саңылаулар арасы d" value={slitDist} display={`${slitDist} мм`} min={0.2} max={2.0} step={0.05} onChange={setSlitDist} />
                ) : (
                  <AcademicSlider label="Линза радиусы R" value={lensRadius} display={`${lensRadius} м`} min={0.4} max={3.0} step={0.1} onChange={setLensRadius} />
                )}
              </div>
            )}

            {labId === 5 && (
              <div className="space-y-3.5 text-[13px]">
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-outline-variant bg-background px-3 py-2 text-[12px] font-semibold">
                  <span>Ақ жарық (толық спектр)</span>
                  <input type="checkbox" checked={diffWhite} onChange={(e) => setDiffWhite(e.target.checked)} className="h-4 w-4 accent-primary" />
                </label>
                <AcademicSlider label="Толқын ұзындығы λ" value={wavelength} display={`${wavelength} нм`} min={380} max={760} step={5} onChange={setWavelength} />
                <AcademicSlider label="Тор периоды d" value={gratingPeriod} display={`${gratingPeriod} мкм`} min={0.8} max={5.0} step={0.1} onChange={setGratingPeriod} />
                <AcademicSlider label="Саңылау ені b" value={slitWidth} display={`${slitWidth} мм`} min={0.05} max={0.5} step={0.01} onChange={setSlitWidth} />
              </div>
            )}

            {labId === 6 && (
              <div className="space-y-3.5 text-[13px]">
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-outline-variant bg-surface-variant p-1">
                  <button type="button" onClick={() => setPrismWhite(true)} className={`rounded-md py-1.5 text-[12px] font-semibold ${prismWhite ? "bg-surface text-primary" : "text-on-surface-variant"}`}>Ақ жарық</button>
                  <button type="button" onClick={() => setPrismWhite(false)} className={`rounded-md py-1.5 text-[12px] font-semibold ${!prismWhite ? "bg-surface text-primary" : "text-on-surface-variant"}`}>Монохромат</button>
                </div>
                <select value={prismGlass} onChange={(e) => setPrismGlass(e.target.value as "crown" | "flint")} className="w-full rounded-lg border border-outline-variant bg-background px-3 py-2 text-[13px]">
                  <option value="crown">Крон шынысы (n ≈ 1.52)</option>
                  <option value="flint">Флинт шынысы (n ≈ 1.62)</option>
                </select>
                <AcademicSlider label="Сындыру бұрышы θ" value={prismAngle} display={`${prismAngle}°`} min={30} max={75} step={1} onChange={setPrismAngle} />
                <AcademicSlider label="Түсу бұрышы α" value={prismInc} display={`${prismInc}°`} min={25} max={70} step={1} onChange={setPrismInc} />
                {!prismWhite && <AcademicSlider label="Толқын ұзындығы λ" value={wavelength} display={`${wavelength} нм`} min={380} max={760} step={5} onChange={setWavelength} />}
              </div>
            )}

            {labId === 7 && (
              <div className="space-y-3.5 text-[13px]">
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-outline-variant bg-surface-variant p-1">
                  <button type="button" onClick={() => setPolarMode("malus")} className={`rounded-md py-1.5 text-[12px] font-semibold ${polarMode === "malus" ? "bg-surface text-primary" : "text-on-surface-variant"}`}>Малюс заңы</button>
                  <button type="button" onClick={() => setPolarMode("brewster")} className={`rounded-md py-1.5 text-[12px] font-semibold ${polarMode === "brewster" ? "bg-surface text-primary" : "text-on-surface-variant"}`}>Брюстер</button>
                </div>
                <AcademicSlider label="Анализатор φ" value={polarAngle} display={`${polarAngle}°`} min={0} max={360} step={5} onChange={setPolarAngle} />
                <AcademicSlider label="Диэлектрик n" value={dielectricN} display={`${dielectricN}`} min={1.2} max={2.4} step={0.02} onChange={setDielectricN} />
              </div>
            )}

            {labId === 8 && (
              <div className="space-y-3.5 text-[13px]">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "Шам 3000K", t: 3000 },
                    { label: "Күн 5800K", t: 5800 },
                    { label: "Сириус 6500K", t: 6500 },
                  ].map((pr) => (
                    <button key={pr.label} type="button" onClick={() => setTemperature(pr.t)} className="rounded-lg border border-outline-variant bg-background px-2.5 py-1 text-[11px] font-semibold text-on-surface hover:border-primary">
                      {pr.label}
                    </button>
                  ))}
                </div>
                <AcademicSlider label="Температура T" value={temperature} display={`${temperature} K`} min={900} max={6500} step={100} onChange={setTemperature} />
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-outline-variant bg-background px-3 py-2 text-[12px] font-semibold">
                  <span>Рэлей–Джинс қисығы</span>
                  <input type="checkbox" checked={showRayleigh} onChange={(e) => setShowRayleigh(e.target.checked)} className="h-4 w-4 accent-primary" />
                </label>
              </div>
            )}

            {labId === 9 && (
              <div className="space-y-3.5 text-[13px]">
                <select value={metalIdx} onChange={(e) => setMetalIdx(Number(e.target.value))} className="w-full rounded-lg border border-outline-variant bg-background px-3 py-2 text-[13px]">
                  {METALS.map((m, idx) => (
                    <option key={m.name} value={idx}>{m.name} — A = {m.workEv} эВ</option>
                  ))}
                </select>
                <AcademicSlider label="Толқын ұзындығы λ" value={wavelength} display={`${wavelength} нм`} min={200} max={750} step={5} onChange={setWavelength} />
                <AcademicSlider label="Интенсивтілік" value={photoIntensity} display={`${photoIntensity}%`} min={10} max={100} step={5} onChange={setPhotoIntensity} />
                <AcademicSlider label="Кернеу U" value={voltage} display={`${voltage >= 0 ? "+" : ""}${voltage} В`} min={-4} max={6} step={0.1} onChange={setVoltage} />
              </div>
            )}

            {labId === 10 && (
              <div className="space-y-3.5 text-[13px]">
                <AcademicSlider label="Жарық күші I" value={lampCandela} display={`${lampCandela} кд`} min={20} max={400} step={10} onChange={setLampCandela} />
                <AcademicSlider label="Қашықтық r" value={photoDist} display={`${photoDist} м`} min={0.5} max={4.0} step={0.1} onChange={setPhotoDist} />
                <AcademicSlider label="Көлбеу бұрышы θ" value={tiltAngle} display={`${tiltAngle}°`} min={0} max={80} step={5} onChange={setTiltAngle} />
              </div>
            )}

            {labId === 11 && (
              <div className="space-y-3.5 text-[13px]">
                <div className="grid grid-cols-3 gap-1 rounded-lg border border-outline-variant bg-surface-variant p-1">
                  {(
                    [
                      { id: "spherical", label: "Сфералық" },
                      { id: "chromatic", label: "Хроматтық" },
                      { id: "achromat", label: "Ахромат" },
                    ] as const
                  ).map((m) => (
                    <button key={m.id} type="button" onClick={() => setAberrationMode(m.id)} className={`rounded-md py-1.5 text-[11px] font-semibold ${aberrationMode === m.id ? "bg-surface text-primary" : "text-on-surface-variant"}`}>
                      {m.label}
                    </button>
                  ))}
                </div>
                <AcademicSlider label="Диафрагма" value={Math.round(apertureRatio * 100)} display={`${Math.round(apertureRatio * 100)}%`} min={30} max={100} step={5} onChange={(v) => setApertureRatio(v / 100)} />
                <AcademicSlider label="Линза қисықтығы" value={lensPower} display={`×${lensPower.toFixed(1)}`} min={0.6} max={1.4} step={0.1} onChange={setLensPower} />
              </div>
            )}

            {labId === 12 && (
              <div className="space-y-3.5 text-[13px]">
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-outline-variant bg-surface-variant p-1">
                  <button type="button" onClick={() => setQuantumMode("compton")} className={`rounded-md py-1.5 text-[12px] font-semibold ${quantumMode === "compton" ? "bg-surface text-primary" : "text-on-surface-variant"}`}>Комптон</button>
                  <button type="button" onClick={() => setQuantumMode("pressure")} className={`rounded-md py-1.5 text-[12px] font-semibold ${quantumMode === "pressure" ? "bg-surface text-primary" : "text-on-surface-variant"}`}>Жарық қысымы</button>
                </div>
                {quantumMode === "compton" ? (
                  <>
                    <AcademicSlider label="Шашырау бұрышы θ" value={comptonAngle} display={`${comptonAngle}°`} min={0} max={180} step={5} onChange={setComptonAngle} />
                    <AcademicSlider label="Бастапқы толқын λ" value={xrayLambdaPm} display={`${xrayLambdaPm} пм`} min={20} max={120} step={5} onChange={setXrayLambdaPm} />
                  </>
                ) : (
                  <>
                    <AcademicSlider label="Интенсивтілік I" value={laserIntensityKw} display={`${laserIntensityKw} кВт/м²`} min={10} max={200} step={10} onChange={setLaserIntensityKw} />
                    <AcademicSlider label="Шағылу ρ" value={surfaceReflect} display={surfaceReflect.toFixed(2)} min={0} max={1} step={0.05} onChange={setSurfaceReflect} />
                  </>
                )}
              </div>
            )}

            {/* Calm Live Readout Box (Stitch 1/screen.png) */}
            <div className="rounded-xl border border-outline-variant bg-background p-3.5">
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="text-on-surface-variant">{readout.label}:</span>
                <span className="font-mono text-[15px] font-bold text-secondary tabular-nums">
                  {readout.value} {readout.unit}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-on-surface-variant">
                {readout.extra}
              </div>
            </div>

            {/* Primary Save Measurement + Ask AI */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={recordMeasurement}
                className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-[13px] font-semibold text-on-primary transition-opacity hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {isRu ? "Сохранить измерение в таблицу" : "Өлшеуді кестеге сақтау"}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  askAiAbout(
                    `${lab.titleKk} бойынша қазіргі нәтиже: ${readout.label} = ${readout.value} ${readout.unit} (${readout.extra}). Осы нәтижені формуламен түсіндіріп берші.`
                  )
                }
                className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-surface px-4 py-2 text-[13px] font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary"
              >
                <Sparkles className="h-4 w-4 text-primary" />
                <span>{t.askAi}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALWAYS-VISIBLE BOTTOM 2-COLUMN SECTION: Observation Table + Calculation Task (Stitch 1/screen.png) */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
        {/* Observation Table */}
        <section className="lab-panel min-w-0 rounded-2xl border border-outline-variant bg-surface p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-bold text-on-surface">
              {isRu ? "Таблица наблюдений" : "Бақылау кестесі"} ({measurements.length})
            </h2>
            {measurements.length > 0 && (
              <button
                type="button"
                onClick={() => setMeasurements([])}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-error hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isRu ? "Очистить" : "Тазарту"}</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] tabular-nums">
              <thead>
                <tr className="border-b border-outline-variant text-[12px] text-on-surface-variant">
                  <th className="py-2 pr-3 font-semibold">№</th>
                  <th className="py-2 pr-3 font-semibold">
                    {isRu ? "Параметры опыта" : "Тәжірибе параметрлері"}
                  </th>
                  <th className="py-2 text-right font-semibold">
                    {isRu ? "Результат" : "Нәтиже"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {measurements.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-[13px] text-on-surface-variant">
                      {isRu
                        ? "Пока нет записей. Нажмите «Сохранить измерение в таблицу»."
                        : "Әзірге жазбалар жоқ. «Өлшеуді кестеге сақтау» батырмасын басыңыз."}
                    </td>
                  </tr>
                ) : (
                  measurements.map((m) => (
                    <tr key={m.id} className="border-b border-outline-variant/60 last:border-0">
                      <td className="py-2.5 pr-3 font-mono font-semibold text-on-surface-variant">
                        {m.id}
                      </td>
                      <td className="py-2.5 pr-3 text-on-surface">{m.params}</td>
                      <td className="py-2.5 text-right font-mono font-semibold text-secondary">
                        {m.result}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Calculation Auto-Check Card */}
        <section className="lab-panel min-w-0 rounded-2xl border border-outline-variant bg-surface p-4 sm:p-5">
          <h2 className="text-[16px] font-bold text-on-surface">
            {isRu ? "Расчётное задание (±2%)" : "Есептеу тапсырмасы (±2%)"}
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-on-surface-variant">
            {readout.checkQuestion}
          </p>

          <div className="mt-4 space-y-2">
            <label className="block text-[12px] font-semibold text-on-surface">
              {isRu ? "Ваш ответ:" : "Жауабыңыз:"}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="decimal"
                value={userCalcInput}
                onChange={(e) => setUserCalcInput(e.target.value)}
                placeholder={isRu ? "Например: 25.0" : "Мысалы: 25.0"}
                className="min-w-0 flex-1 rounded-xl border border-outline-variant bg-background px-3.5 py-2.5 font-mono text-[13px] text-on-surface focus:border-primary focus:bg-surface focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCheckCalc}
                className="min-h-[44px] shrink-0 rounded-xl bg-primary px-5 py-2.5 text-[13px] font-semibold text-on-primary transition-opacity hover:opacity-90"
              >
                {isRu ? "Проверить" : "Тексеру"}
              </button>
            </div>
          </div>

          {calcFeedback && (
            <div
              className={`mt-3 rounded-lg px-3 py-2 text-[12px] font-semibold ${
                calcFeedback.ok
                  ? "bg-success-container text-on-success-container"
                  : "bg-error-container text-on-error-container"
              }`}
            >
              {calcFeedback.msg}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
