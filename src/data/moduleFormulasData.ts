export interface ExtraFormulaItem {
  id: string;
  moduleId: string;
  sectionId: string;
  title: string;
  latex: string;
  description: string;
  units?: string;
  source: string;
}

/**
 * Curated problem-solving formulas from В.С. Волькенштейн (§15, §16, §18, §19)
 * that complement the numbered formulas extracted from bookContent.json.
 */
export const MODULE_EXTRA_FORMULAS: Record<string, ExtraFormulaItem[]> = {
  "mod-1": [
    {
      id: "pdf-1-1",
      moduleId: "mod-1",
      sectionId: "1.4",
      title: "Сфералық айна формуласы және фокус аралығы",
      latex: "\\frac{1}{a_1} + \\frac{1}{a_2} = \\frac{2}{R} = \\frac{1}{F} = D",
      description:
        "a₁, a₂ — нәрсе мен кескіннің айнадан қашықтығы; R — қисықтық радиусы; F = R/2 — фокус аралығы.",
      units: "F, R — м; D — дптр (м⁻¹)",
      source: "Волькенштейн, §15",
    },
    {
      id: "pdf-1-2",
      moduleId: "mod-1",
      sectionId: "1.5",
      title: "Біріктірілген екі жұқа линзаның оптикалық күші",
      latex: "D = D_1 + D_2 = \\frac{1}{F_1} + \\frac{1}{F_2}",
      description:
        "Бір-біріне тығыз орналастырылған жұқа линзалар жүйесінің қорытқы оптикалық күші.",
      units: "D — дптр (м⁻¹)",
      source: "Волькенштейн, §15",
    },
    {
      id: "pdf-1-3",
      moduleId: "mod-1",
      sectionId: "1.3",
      title: "Жазық-параллель пластинкадағы сәуленің ығысуы",
      latex: "l = d \\frac{\\sin(i - \\gamma)}{\\cos\\gamma}, \\quad h' = \\frac{d}{n}",
      description:
        "d — пластинка қалыңдығы, i — түсу бұрышы, γ — сыну бұрышы; h' — тік бақылаудағы көрінетін тереңдік.",
      units: "l, d, h' — м (см)",
      source: "Волькенштейн, §15",
    },
    {
      id: "pdf-1-4",
      moduleId: "mod-1",
      sectionId: "1.6",
      title: "Лупаның бұрыштық үлкейтуі",
      latex: "k = \\frac{L}{F} \\quad (\\text{немесе } k_{\\max} = 1 + \\frac{L}{F})",
      description:
        "L = 25 см — қалыпты көздің ең жақсы көру қашықтығы; F — лупаның фокус аралығы.",
      units: "өлшемсіз (есе)",
      source: "Волькенштейн, §15",
    },
    {
      id: "pdf-1-5",
      moduleId: "mod-1",
      sectionId: "1.6",
      title: "Микроскоп пен телескоптың үлкейтуі",
      latex: "k_{\\text{микр}} = L \\cdot d \\cdot D_1 D_2, \\quad k_{\\text{тел}} = \\frac{F_1}{F_2}",
      description:
        "d — объектив пен окуляр фокустарының арақашықтығы; D₁, D₂ — оптикалық күштері; F₁, F₂ — телескоп объективі мен окулярының фокустары.",
      units: "өлшемсіз (есе)",
      source: "Волькенштейн, §15",
    },
    {
      id: "pdf-1-6",
      moduleId: "mod-1",
      sectionId: "1.7",
      title: "Беттің жарқырауы және Ламберт заңы",
      latex: "R = \\frac{d\\Phi}{dS} = \\rho E, \\quad R = \\pi B",
      description:
        "R — жарқырау (светимость), ρ — шағылу коэффициенті, E — жарықталыну, B — жарықтылық.",
      units: "R — лм/м²; B — кд/м²",
      source: "Волькенштейн, §15",
    },
  ],

  "mod-2": [
    {
      id: "pdf-2-1",
      moduleId: "mod-2",
      sectionId: "2.1",
      title: "Оптикалық Допплер эффектісі",
      latex: "\\nu' = \\nu \\sqrt{\\frac{1 - v/c}{1 + v/c}}, \\quad \\frac{\\Delta\\lambda}{\\lambda} \\approx \\pm \\frac{v}{c}",
      description:
        "Жарық көзі мен бақылаушының салыстырмалы v жылдамдығы кезіндегі жиілік пен толқын ұзындығының ығысуы.",
      units: "ν — Гц; λ — м",
      source: "Волькенштейн, §16",
    },
    {
      id: "pdf-2-2",
      moduleId: "mod-2",
      sectionId: "2.1",
      title: "Юнг тәжірибесіндегі жолақ ені және Майкельсон интерферометрі",
      latex: "\\Delta x = \\frac{L\\lambda}{d}, \\quad 2\\Delta L = k\\lambda",
      description:
        "Δx — көршілес интерференциялық максимумдар арақашықтығы; ΔL — Майкельсон интерферометрі айнасының ығысуы.",
      units: "Δx, L, d, λ — м",
      source: "Волькенштейн, §16",
    },
    {
      id: "pdf-2-3",
      moduleId: "mod-2",
      sectionId: "2.3",
      title: "Сұйық ішіндегі Ньютон сақиналары",
      latex: "r_k = \\sqrt{\\frac{k\\lambda R}{n}} \\quad (\\text{шағылған жарықтағы қараңғы сақина})",
      description:
        "R — линзаның қисықтық радиусы; n — линза мен пластинка арасындағы ортаның сыну көрсеткіші.",
      units: "rₖ, R, λ — м",
      source: "Волькенштейн, §16",
    },
    {
      id: "pdf-2-4",
      moduleId: "mod-2",
      sectionId: "2.4",
      title: "Френель зоналарының радиусы",
      latex: "r_k = \\sqrt{\\frac{ab}{a + b} k\\lambda}, \\quad r_k^{\\text{жазық}} = \\sqrt{k b \\lambda}",
      description:
        "a — көзден толқындық бетке дейінгі, b — толқындық беттен бақылау нүктесіне дейінгі қашықтық.",
      units: "rₖ, a, b, λ — м",
      source: "Волькенштейн, §16",
    },
    {
      id: "pdf-2-5",
      moduleId: "mod-2",
      sectionId: "2.6",
      title: "Дифракциялық тордың айыру қабілеті және дисперсиясы",
      latex: "R = \\frac{\\lambda}{\\Delta\\lambda} = k N, \\quad D_\\varphi = \\frac{d\\varphi}{d\\lambda} = \\frac{k}{d\\cos\\varphi}, \\quad D_l = F\\frac{d\\varphi}{d\\lambda}",
      description:
        "N — тордың жалпы штрих саны; D_φ — бұрыштық дисперсия; D_l — сызықтық дисперсия.",
      units: "D_φ — рад/м; D_l — м/м",
      source: "Волькенштейн, §16",
    },
    {
      id: "pdf-2-6",
      moduleId: "mod-2",
      sectionId: "2.8",
      title: "Малюс заңы және Брюстер заңы",
      latex: "I = I_0 \\cos^2\\varphi, \\quad \\operatorname{tg} i_{\\text{Б}} = n_{21}, \\quad i_{\\text{Б}} + \\beta = 90^\\circ",
      description:
        "φ — поляризатор мен анализатор жазықтықтары арасындағы бұрыш; i_Б — толық поляризациялану бұрышы.",
      units: "I — Вт/м²; φ, i_Б — рад (°)",
      source: "Волькенштейн, §16",
    },
  ],

  "mod-3": [
    {
      id: "pdf-3-1",
      moduleId: "mod-3",
      sectionId: "3.1",
      title: "Сұр дененің энергетикалық жарқырауы және Виннің екінші заңы",
      latex: "R'_e = k\\sigma T^4, \\quad r_{\\lambda,\\max} = C_2 T^5",
      description:
        "k < 1 — қаралық дәрежесі; σ = 5,67·10⁻⁸ Вт/(м²·К⁴); C₂ = 1,29·10⁻⁵ Вт/(м³·К⁵).",
      units: "R'_e — Вт/м²; T — К",
      source: "Волькенштейн, §18",
    },
    {
      id: "pdf-3-2",
      moduleId: "mod-3",
      sectionId: "3.3",
      title: "Фотоэффектінің қызыл шекарасы және кідірткіш кернеу",
      latex: "\\lambda_0 = \\frac{hc}{A_{\\text{ш}}}, \\quad eU_0 = \\frac{hc}{\\lambda} - A_{\\text{ш}} = h(\\nu - \\nu_0)",
      description:
        "A_ш — электронның металдан шығу жұмысы; U₀ — кідірткіш потенциалдар айырымы; hc ≈ 1240 эВ·нм.",
      units: "U₀ — В; A_ш — Дж (эВ)",
      source: "Волькенштейн, §19",
    },
    {
      id: "pdf-3-3",
      moduleId: "mod-3",
      sectionId: "3.4",
      title: "Жарық қысымы (П.Н. Лебедев тәжірибесі)",
      latex: "p = \\frac{I}{c}(1 + \\rho), \\quad p(\\theta) = \\frac{I}{c}(1 + \\rho)\\cos^2\\theta",
      description:
        "I — энергия ағынының тығыздығы (интенсивтілік); ρ — беттің шағылу коэффициенті; θ — түсу бұрышы.",
      units: "p — Па; I — Вт/м²",
      source: "Волькенштейн, §19",
    },
    {
      id: "pdf-3-4",
      moduleId: "mod-3",
      sectionId: "3.4",
      title: "Комптондық шашырау формуласы",
      latex: "\\Delta\\lambda = \\lambda' - \\lambda_0 = \\frac{h}{m_e c}(1 - \\cos\\varphi) = \\lambda_C(1 - \\cos\\varphi)",
      description:
        "φ — шашырау бұрышы; λ_C = h/(m_e c) ≈ 2,426 пм — электронның комптондық толқын ұзындығы.",
      units: "Δλ, λ_C — м (пм)",
      source: "Волькенштейн, §19",
    },
    {
      id: "pdf-3-5",
      moduleId: "mod-3",
      sectionId: "3.5",
      title: "Де Бройль толқын ұзындығы",
      latex: "\\lambda = \\frac{h}{p} = \\frac{h}{mv} = \\frac{h}{\\sqrt{2mW_k}} = \\frac{h}{\\sqrt{2meU}}",
      description:
        "Массасы m, жылдамдығы v (немесе U кернеумен үдетілген) релятивистік емес микробөлшектің толқын ұзындығы.",
      units: "λ — м (пм); U — В",
      source: "Волькенштейн, §19",
    },
  ],
};
