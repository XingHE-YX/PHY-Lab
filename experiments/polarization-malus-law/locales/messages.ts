import type { Locale } from "../../../src/infra/platform/protocols/v2";

const en = {
  title: "Polarization and Malus’s law",
  settings: "Analyzer settings",
  angle: "Analyzer angle θ",
  compare: "Compare orientations",
  cases: { 0: "Parallel", 45: "At 45°", 90: "Crossed" },
  effects: {
    0: "Full transmission",
    45: "Half transmission",
    90: "Extinction",
  },
  reset: "Reset experiment",
  help: "Model & controls",
  setup: "Optical path",
  faceView: "Filter faces shown head-on",
  polarizer: "Polarizer",
  analyzer: "Analyzer",
  screen: "Screen",
  fixedAxis: "Fixed axis",
  drag: "Drag the analyzer rim to rotate",
  transmission: "Transmitted intensity I/I₀",
  amplitude: "Field amplitude |E|/E₀",
  curve: "Malus’s law curve",
  reference: "I₀ is the intensity just before the analyzer.",
  helpBody: [
    "The fixed polarizer sends vertically polarized light of intensity I₀ into an ideal analyzer. The angle θ is measured clockwise from the vertical transmission axis of the first polarizer.",
    "The output field lies along the analyzer axis, with relative amplitude |cos θ|. Intensity is proportional to the square of the field amplitude, so the relative intensity is cos² θ. At extinction, the screen goes dark.",
    "Drag the analyzer rim or use the θ slider. The arrow keys change the angle by 1°, and Home and End reach 0° and 180°. Use the three comparisons to check full, half, and zero transmission.",
    "A rotation of 180° returns the analyzer to the same axis. I₀ is measured after the first polarizer. If that polarizer is illuminated by unpolarized light, it transmits half the source intensity in this ideal model.",
  ],
};

const zh: typeof en = {
  title: "偏振与马吕斯定律",
  settings: "检偏器设置",
  angle: "检偏器角度 θ",
  compare: "对比透射轴",
  cases: { 0: "两轴平行", 45: "两轴成 45°", 90: "两轴垂直" },
  effects: { 0: "全透", 45: "半透", 90: "消光" },
  reset: "重置实验",
  help: "模型与操作",
  setup: "光路",
  faceView: "偏振片以正面示意",
  polarizer: "起偏器",
  analyzer: "检偏器",
  screen: "接收屏",
  fixedAxis: "固定透射轴",
  drag: "拖动检偏器外环旋转",
  transmission: "透射光强 I/I₀",
  amplitude: "电场振幅 |E|/E₀",
  curve: "马吕斯定律曲线",
  reference: "I₀ 为检偏器前的线偏振光强。",
  helpBody: [
    "固定的起偏器输出竖直线偏振光，以光强 I₀ 入射到理想检偏器。角度 θ 从起偏器的竖直透射轴起，沿顺时针方向量取。",
    "透射电场沿检偏器透射轴，相对振幅为 |cos θ|。光强与电场振幅的平方成正比，因此相对光强为 cos² θ。消光时接收屏变暗。",
    "拖动检偏器外环或使用角度滑块。方向键每次调节 1°，Home 和 End 分别跳到 0° 和 180°。三个对照按钮可依次查看全透、半透和消光。",
    "检偏器转过 180° 后回到同一透射轴。I₀ 取起偏器后的光强。若光源发出非偏振光，理想起偏器透过的光强为光源的一半。",
  ],
};

export type Messages = typeof en;
export const messages = (locale: Locale) => (locale === "en" ? en : zh);
