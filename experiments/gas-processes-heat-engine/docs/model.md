# 气体过程与热机循环

## 模型

一摩尔理想气体在定截面积、无摩擦的活塞内经历可逆热机循环。气体满足 $PV=RT$，$C_V=R/(\gamma-1)$，支持切换单原子气体（$\gamma=5/3$）与双原子气体（$\gamma=7/5$）。采用 K、L 与 kPa 显示状态，因 $1\,\mathrm{kPa{\cdot}L}=1\,\mathrm J$，做功与热量单位直接对应焦耳。

支持三种经典热机循环：

1. **卡诺循环（默认）**：$A\to B$ 等温膨胀吸热（$T_h$），$B\to C$ 绝热膨胀降温，$C\to D$ 等温压缩放热（$T_c$），$D\to A$ 绝热压缩升温。热效率仅由高低温热源决定：$\eta_{\mathrm C}=1-T_c/T_h$；在 $T\text{–}S$ 温熵图中呈标准矩形。
2. **奥托循环（汽油机理想模型）**：$A\to B$ 等容吸热（$W=0$），$B\to C$ 绝热膨胀做功，$C\to D$ 等容放热，$D\to A$ 绝热压缩。理论热效率为 $\eta_{\mathrm O}=1-r^{1-\gamma}$，严格低于同温限下的卡诺极限。
3. **斯特林循环**：$A\to B$ 等温膨胀，$B\to C$ 等容放热，$C\to D$ 等温压缩，$D\to A$ 等容吸热，直观对照等容过程与绝热过程对热效率的影响。

所有过程均满足热力学第一定律 $\Delta U=Q-W$（吸热和气体对外做功为正）以及相对熵变 $\Delta S=C_V\ln(T/T_0)+R\ln(V/V_0)$。闭合循环后 $\Delta U_{\mathrm{cycle}}=0$、$\Delta S_{\mathrm{cycle}}=0$，曲线包围面积等于净功 $W_{\mathrm{net}}=Q_{\mathrm{in}}-Q_{\mathrm{out}}$。

默认单原子卡诺循环（$T_h=600\,\mathrm K$、$T_c=300\,\mathrm K$、$r=2$）一圈吸热约 3.46 kJ，放热和净功各约 1.73 kJ，热效率 50.0%。

## 操作与验证

- 左侧可切换**卡诺 / 奥托 / 斯特林**循环与**单原子 / 双原子**理想气体，调节热源温度（450–700 K / 275–400 K）与膨胀比（1.5–3.0），或通过 2×2 循环阶段网格跳转。
- 中央气缸实时呈现按 $\sqrt{T}$ 调速的分子热运动、动态切换的高温热源 / 低温热源 / 绝热底座以及压强表与温度计；支持拖动活塞沿当前非等容阶段回看，或开关「分子热运动 / 参考等温线 / 能流箭头」。
- 右侧可在 **P–V 图**（含 $T_h / T_c$ 参考等温虚线与可点击顶点）、**T–S 温熵图**与**能流账本**（$Q_{\mathrm{in}}\to W_{\mathrm{net}}+Q_{\mathrm{out}}$ 分配条 + 四段热力学明细表）间自由切换；底部「公式 / 探索」标签提供 4 个典型热力学探索情境一键载入。
- 在仓库根目录运行 `bun test experiments/gas-processes-heat-engine/tests` 和 `bunx playwright test -c experiments/gas-processes-heat-engine/tests/playwright.config.ts`。

模型依据 OpenStax《University Physics Volume 2》。[气体的绝热过程](https://openstax.org/books/university-physics-volume-2/pages/3-6-adiabatic-processes-for-an-ideal-gas) · [卡诺循环](https://openstax.org/books/university-physics-volume-2/pages/4-5-the-carnot-cycle)
