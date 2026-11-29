# 气体过程与热机循环

## 模型

一摩尔单原子理想气体在定截面积、无摩擦的活塞内经历可逆卡诺循环。气体满足 $PV=RT$，$C_V=3R/2$，$\gamma=5/3$。用 K、L 和 kPa 显示状态，因 $1\,\mathrm{kPa{\cdot}L}=1\,\mathrm J$，计算做功时无需额外换算。

| 路径 | 条件                   | 热量 $Q$ | 气体做功 $W$ | 温度       |
| ---- | ---------------------- | -------- | ------------ | ---------- |
| A→B  | 等温膨胀，接触高温热源 | 吸热     | 正           | 保持 $T_h$ |
| B→C  | 绝热膨胀               | 零       | 正           | 降至 $T_c$ |
| C→D  | 等温压缩，接触低温热源 | 放热     | 负           | 保持 $T_c$ |
| D→A  | 绝热压缩               | 零       | 负           | 回到 $T_h$ |

取 A 点体积为 10 L，等温膨胀比 $r=V_B/V_A$。令 $s=(T_h/T_c)^{1/(\gamma-1)}$，则 $V_C=sV_B$、$V_D=sV_A$。沿等温路径 $W=RT\ln(V/V_{\mathrm{start}})$。沿绝热路径 $TV^{\gamma-1}$ 保持不变，$W=-\Delta U$。两类路径均满足 $\Delta U=Q-W$，吸热和气体对外做功为正。

热量、功和内能变化从当前段起点计量。循环累计吸热与放热分别以非负的 $Q_{\mathrm{in}}$ 和 $Q_{\mathrm{out}}$ 显示，累计功是各段带符号做功的和。闭合后 $\Delta U_{\mathrm{cycle}}=0$，曲线封闭面积为净功 $W_{\mathrm{net}}=Q_{\mathrm{in}}-Q_{\mathrm{out}}$，热效率 $\eta=W_{\mathrm{net}}/Q_{\mathrm{in}}=1-T_c/T_h$。

默认 $T_h=600\,\mathrm K$、$T_c=300\,\mathrm K$、$r=2$。一圈吸热约 3.46 kJ，放热和净功各约 1.73 kJ，效率 50.0%。温差固定时，扩大等温膨胀比会增加净功，效率由两热源温度决定。

## 操作与验证

- 选择阶段、拖动活塞或使用进度滑块。拖动限制在当前段上，活塞高度、P–V 游标和读数同步。示意箭头表示当前段的传热与做功方向，气体颜色随温度连续变化。
- 播放一圈后暂停，可半速播放或回到起点。各段用相同的演示时长，体积沿段线性插值。演示速度不代表真实热机的传热速率或活塞动力学。
- 调整热源温度或等温膨胀比会回到起点，允许范围分别为 450–700 K、275–400 K、1.5–3.0。最近的进度、参数和半速设置可恢复，恢复时处于暂停。
- 在仓库根目录运行 `bun test experiments/gas-processes-heat-engine/tests` 和 `bunx playwright test -c experiments/gas-processes-heat-engine/tests/playwright.config.ts`。

模型依据 OpenStax《University Physics Volume 2》。[气体的绝热过程](https://openstax.org/books/university-physics-volume-2/pages/3-6-adiabatic-processes-for-an-ideal-gas) · [卡诺循环](https://openstax.org/books/university-physics-volume-2/pages/4-5-the-carnot-cycle)
