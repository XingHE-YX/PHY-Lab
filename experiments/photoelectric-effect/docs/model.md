# 光电效应

## 物理模型

单色光照射可选金属光阴极，默认采用钠阴极（$f_0=550\,\mathrm{THz}$，逸出功 $\phi=hf_0\approx2.275\,\mathrm{eV}$），同时支持切换铯（$520\,\mathrm{THz}$）、钙（$694\,\mathrm{THz}$）与锌（$880\,\mathrm{THz}$）对比不同逸出功对截止频率的平移效应。频率低于 $f_0$ 时，单个光子能量不足以使电子逸出；达到截止时，超额动能及收集电流均为零。

频率高于截止值时，最大初动能遵循爱因斯坦光电方程 $K_{\max}=h(f-f_0)=hf-\phi$。反向电压定义为 $U_r=V_{\mathrm{cathode}}-V_{\mathrm{collector}}\ge0$，电子克服反向电场所需的能量为 $eU_r$，遏止电压 $U_s=K_{\max}/e$。当 $U_r\ge U_s$ 时，电子仍可离开光阴极，但在到达收集极前受反向电场折返，收集极处光电流为零。

## 电流的教学近似

采用固定光斑和高于截止后的恒定量子产额。光强控制为相对辐照度 $S$，在 800 THz、100% 光强下标定零偏置电流 12 µA，取 $I_0=12\,\mathrm{\mu A}\,(S/100)(800\,\mathrm{THz}/f)$；低于或等于截止频率时 $I_0=0$。

沿电场方向的初动能简化为在 $[0,K_{\max}]$ 内均匀分布，且零反压时全部收集，故在 $U_s>0$ 时有 $I=I_0\max(0,1-U_r/U_s)$。固定频率时，提高光强按比例增大电流而遏止电压不变；固定光强时，提高频率既提高 $K_{\max}$ 与 $U_s$，也减少单位时间内的入射光子数。

## 操作

- 左侧可切换 4 种阴极金属（`Cs / Na / Ca / Zn`），调节入射光频率（420–1100 THz，附带光谱色点与渐变色带）、相对光强（0–100%）与反向电压（0–2.400 V），或使用「截止以下 / 到截止频率 / 到遏止电压」快捷键。
- 中央光电管实时呈现入射光子波包、减速直达与抛物线折返的动态光电子流以及指针偏转微安表；图层条支持开关「动态粒子」「轨迹线」及暂停/继续动画。
- 右侧可在 **光电流与电压**（含参照曲线固定对比）、**初动能与频率**（叠画 4 种金属等斜率平行线并支持「+ 记录测点」拟合普朗克斜率 $h$）与 **能级跃迁**（直观对照势阱深度 $\phi$、光子能量 $hf$、$K_{\max}$ 与反向势垒 $eU_r$）三视角间自由切换；底部「公式 / 探索」标签提供 4 个经典近代物理探索情境一键载入。
- 运行 `bun test experiments/photoelectric-effect/tests` 和 `bunx playwright test -c experiments/photoelectric-effect/tests/playwright.config.ts` 验证。

物理依据为 OpenStax《University Physics Volume 3》。[6.2 Photoelectric Effect](https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect)
