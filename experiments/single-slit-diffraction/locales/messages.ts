import type { Locale } from "../../../src/infra/platform/protocols/v2";
import type { ExplorePreset } from "../model/diffraction";

const en = {
  title: "Single-slit diffraction",
  subtitle: "A narrower slit spreads the central maximum wider",
  modelNote: "Fraunhofer far-field · Coherent monochromatic plane wave",
  settings: "Optical setup",
  slit: "Slit width a",
  wavelength: "Wavelength λ",
  distance: "Screen distance L",
  narrow: "Narrow",
  wide: "Wide",
  setReference: "Set current as reference",
  referenceWidth: "Reference slit",
  firstMinLabel: "1st dark x₁",
  halfAngleLabel: "Half-angle θ₁",
  slitRatioLabel: "Ratio a/λ",
  reset: "Reset experiment",
  help: "Model & controls",
  footerHint: "Drag strips or plot, or use the bottom position bar.",
  screen: "Screen fringes",
  guides: "Mark first minima",
  opticsDiagram: "Optical path",
  current: "Current",
  reference: "Reference",
  stripeHint: "Weak fringes brightened (√I)",
  position: "Screen point x",
  axis: "Centre",
  firstDark: "First dark fringe",
  firstSideMax: "1st side max",
  currentIntensity: "Current I/I₀",
  referenceIntensity: "Reference I/I₀",
  phaseLabel: "Phase β/π",
  centralWidthShort: "Central width W",
  observe: "Observation",
  analysis: "Relative intensity",
  ordersTab: "Orders & maxima",
  width: "Central bright width",
  ratio: "Current / ref",
  widthNote: "Measured between the ±1st dark fringes.",
  ordersKind: "Feature",
  ordersPos: "x (mm)",
  ordersBeta: "β/π",
  ordersIntensity: "I/I₀",
  darkOrder: (m: number) => `Dark m = ${m}`,
  sideMaxOrder: (m: number) => `Side max ${m}`,
  ordersHint:
    "Click any row to move the probe to that dark fringe or side lobe.",
  lesson:
    "At the same wavelength and distance, a narrower slit gives a wider central fringe.",
  supportLabel: "Formula and explore",
  formulaTab: "Formula",
  exploreTab: "Explore",
  exploreHint:
    "Load a preset to verify how slit width, wavelength, and screen distance scale the pattern.",
  loadScenario: "Load scenario",
  scenarios: {
    narrowVsWide: {
      title: "Narrow vs wide slit (4× spread)",
      detail:
        "Set a = 40 μm against the 160 μm reference: halving a twice widens the central bright band to 4.00×.",
    },
    redLight: {
      title: "Longer wavelength (680 nm red)",
      detail:
        "Switching to red light widens both current and reference fringes proportionally to λ.",
    },
    farScreen: {
      title: "Farther screen (L = 2.00 m)",
      detail:
        "Moving the screen from 1.20 m to 2.00 m scales fringe spacing linearly while keeping the 2.00× width ratio.",
    },
    firstSideLobe: {
      title: "Inspect 1st side maximum (4.72%)",
      detail:
        "Jump to β/π ≈ 1.43 in Orders & maxima to verify that the first secondary peak is only 4.72% of I₀.",
    },
  } satisfies Record<ExplorePreset["id"], { title: string; detail: string }>,
  helpBody: [
    "Coherent monochromatic light illuminates a uniform single slit. The screen shows the Fraunhofer (far-field) intensity. The positive first minimum is at x₁ = L tan(arcsin(λ/a)); the central width is 2x₁.",
    "The two strips and the curve use the same millimetre scale and probe. Drag in the strips or plot, or use the screen-position slider and the centre / first-dark / side-max buttons.",
    "Only the slit width differs in the reference. Changing the wavelength or distance applies to both. Choose Narrow / Wide, or pin the current width as a reference before adjusting it.",
    "The curve plots linear I/I₀, normalised to each pattern’s own central peak. The strips use approximate colour and a square-root display boost for weak fringes; equal displayed peaks do not imply equal absolute brightness or transmitted power.",
  ],
};

const zh: typeof en = {
  title: "单缝衍射",
  subtitle: "缝越窄，中央衍射亮纹反而越宽",
  modelNote: "夫琅禾费远场近似 · 相干单色平行光",
  settings: "光学条件",
  slit: "缝宽 a",
  wavelength: "波长 λ",
  distance: "屏距 L",
  narrow: "窄缝",
  wide: "宽缝",
  setReference: "将当前缝宽设为参照",
  referenceWidth: "参照缝宽",
  firstMinLabel: "第一暗纹 x₁",
  halfAngleLabel: "衍射半角 θ₁",
  slitRatioLabel: "缝宽波长比 a/λ",
  reset: "重置实验",
  help: "模型与操作",
  footerHint: "可拖动条纹或光强图定位，或使用底栏快捷位。",
  screen: "屏上条纹",
  guides: "标记第一暗纹",
  opticsDiagram: "光路示意",
  current: "当前",
  reference: "参照",
  stripeHint: "弱条纹做 √I 显示增强",
  position: "屏上位置 x",
  axis: "中央",
  firstDark: "第一暗纹",
  firstSideMax: "第一次极大",
  currentIntensity: "当前 I/I₀",
  referenceIntensity: "参照 I/I₀",
  phaseLabel: "相位 β/π",
  centralWidthShort: "中央亮纹宽 W",
  observe: "观察方式",
  analysis: "相对光强",
  ordersTab: "级次与次极大",
  width: "中央亮纹宽度",
  ratio: "当前 / 参照",
  widthNote: "取中央两侧第一暗纹之间的距离。",
  ordersKind: "特征级次",
  ordersPos: "x (mm)",
  ordersBeta: "β/π",
  ordersIntensity: "I/I₀",
  darkOrder: (m: number) => `第 ${m} 级暗纹`,
  sideMaxOrder: (m: number) => `第 ${m} 级次极大`,
  ordersHint: "点击任一行可将探针精准移动到对应暗纹或次级亮峰。",
  lesson: "波长和屏距相同时，缝越窄，中央亮纹越宽。",
  supportLabel: "公式与探索",
  formulaTab: "公式",
  exploreTab: "探索",
  exploreHint:
    "选择一个典型情境一键载入，验证缝宽、波长与屏距对衍射条纹的影响。",
  loadScenario: "载入此情境",
  scenarios: {
    narrowVsWide: {
      title: "窄缝 vs 宽缝（4 倍展宽）",
      detail:
        "将缝宽收窄至 40 μm（参照 160 μm），中央亮纹宽度立即展宽至参照的 4.00×。",
    },
    redLight: {
      title: "长波红光展宽（680 nm）",
      detail: "切换至红光后，当前与参照两组条纹按波长比例同步展宽。",
    },
    farScreen: {
      title: "拉远接收屏（L = 2.00 m）",
      detail:
        "屏距从 1.20 m 拉远至 2.00 m，条纹线宽成正比放大，而缝宽比 2.00× 保持不变。",
    },
    firstSideLobe: {
      title: "验证第一次极大（4.72%）",
      detail:
        "定位至 β/π ≈ 1.43 的第一级次极大，实测其相对光强仅为中心主峰的 4.72%。",
    },
  },
  helpBody: [
    "相干单色光均匀照射单缝，接收屏显示夫琅禾费远场光强。正侧第一暗纹位于 x₁ = L tan(arcsin(λ/a))，中央亮纹宽度是 2x₁。",
    "两组条纹和曲线共用毫米横坐标与探针。可拖动条纹或曲线，也可用位置滑块及「中央」「第一暗纹」「第一次极大」按钮定位。",
    "参照只固定缝宽。更改波长或屏距会同时作用于当前和参照。可选窄缝或宽缝，也可先固定当前缝宽再改变它。",
    "曲线的 I/I₀ 按各自中心峰归一化，并以线性比例显示。屏上条纹使用近似颜色和平方根显示增强以便看见弱条纹；中心画得一样亮，不代表实际亮度或透过光功率相等。",
  ],
};

export type Messages = typeof en;
const ja: typeof en = {
  title: "単スリット回折",
  subtitle: "スリットを狭くすると中央の明線が広がる",
  modelNote: "フラウンホーファー遠方回折 · コヒーレントな単色平面波",
  settings: "光学条件",
  slit: "スリット幅 a",
  wavelength: "波長 λ",
  distance: "スクリーンまでの距離 L",
  narrow: "狭い",
  wide: "広い",
  setReference: "現在の幅を基準に設定",
  referenceWidth: "基準のスリット幅",
  firstMinLabel: "最初の暗線 x₁",
  halfAngleLabel: "半角 θ₁",
  slitRatioLabel: "幅と波長の比 a/λ",
  reset: "実験をリセット",
  help: "モデルと操作",
  footerHint: "縞やグラフをドラッグするか、下部の位置スライダーを使います。",
  screen: "スクリーンの回折縞",
  guides: "最初の暗線を表示",
  opticsDiagram: "光路図",
  current: "現在",
  reference: "基準",
  stripeHint: "弱い縞を明るく表示（√I）",
  position: "スクリーン上の位置 x",
  axis: "中央",
  firstDark: "最初の暗線",
  firstSideMax: "最初の側極大",
  currentIntensity: "現在の I/I₀",
  referenceIntensity: "基準の I/I₀",
  phaseLabel: "位相 β/π",
  centralWidthShort: "中央の幅 W",
  observe: "観測",
  analysis: "相対光強度",
  ordersTab: "暗線と側極大",
  width: "中央の明線の幅",
  ratio: "現在 / 基準",
  widthNote: "両側の最初の暗線の間を測ります。",
  ordersKind: "種類",
  ordersPos: "x (mm)",
  ordersBeta: "β/π",
  ordersIntensity: "I/I₀",
  darkOrder: (m: number) => `暗線 m = ${m}`,
  sideMaxOrder: (m: number) => `側極大 ${m}`,
  ordersHint: "行をクリックすると対応する暗線や側極大にプローブが移動します。",
  lesson:
    "波長と距離が同じなら、スリットを狭くするほど中央の明線が広がります。",
  supportLabel: "式と探究",
  formulaTab: "式",
  exploreTab: "探究",
  exploreHint:
    "プリセットでスリット幅、波長、スクリーンまでの距離が縞にどう影響するか確認します。",
  loadScenario: "条件を適用",
  scenarios: {
    narrowVsWide: {
      title: "狭いスリットと広いスリット（幅は 4 倍）",
      detail:
        "基準の 160 μm に対して a = 40 μm にします。a を 1/4 にすると、中央の明線が 4.00 倍に広がります。",
    },
    redLight: {
      title: "長い波長（赤色光 680 nm）",
      detail:
        "赤色光にすると、現在と基準の両方の縞が波長 λ に比例して広がります。",
    },
    farScreen: {
      title: "スクリーンを遠ざける（L = 2.00 m）",
      detail:
        "スクリーンを 1.20 m から 2.00 m に遠ざけると、縞が距離に比例して広がります。幅の比は 2.00 倍のままです。",
    },
    firstSideLobe: {
      title: "最初の側極大を調べる（4.72%）",
      detail:
        "「暗線と側極大」で β/π ≈ 1.43 に移動し、最初の側極大の光強度が I₀ の 4.72% であることを確かめます。",
    },
  } satisfies Record<ExplorePreset["id"], { title: string; detail: string }>,
  helpBody: [
    "コヒーレントな単色光を一様な単スリットに当て、遠方でのフラウンホーファー回折の光強度を表示します。正側の最初の暗線は x₁ = L tan(arcsin(λ/a)) で、中央の明線の幅は 2x₁ です。",
    "二つの縞とグラフは同じ mm スケールとプローブを使います。縞やグラフをドラッグするか、位置スライダーや中央・最初の暗線・最初の側極大のボタンを使います。",
    "基準と現在で異なるのはスリット幅だけです。波長と距離の変更は両方に適用されます。「狭い」「広い」を選ぶか、調整前の幅を基準に設定できます。",
    "グラフは各パターンの中央の最大値で規格化した I/I₀ を表示します。縞の色は近似で、弱い縞を見やすくするため明るさを平方根で変換しています。中央の表示が同じ明るさでも、実際の光強度や全透過光量が同じとは限りません。",
  ],
};

export const messages = (locale: Locale) =>
  locale === "ja" ? ja : locale === "en" ? en : zh;
