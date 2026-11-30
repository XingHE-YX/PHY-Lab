<div align="center">
  <img src="public/favicon.svg" width="72" height="72" alt="PHY Lab Logo" />
  <h1>PHY Lab</h1>
  <p><strong>让物理，触手可及。</strong></p>
  <p>纯前端、可离线使用的交互式桌面物理实验工作台 — 通过拖动、调参与同步曲线直观理解物理过程。</p>

  <p>
    <img src="https://img.shields.io/badge/Platform-v0.2.0-1c5ed8?style=flat-square" alt="Platform v0.2.0" />
    <img src="https://img.shields.io/badge/License-Apache--2.0-334155?style=flat-square" alt="License Apache-2.0" />
    <img src="https://img.shields.io/badge/Runtime-Bun%201.4%2B-334155?style=flat-square" alt="Bun 1.4+" />
    <img src="https://img.shields.io/badge/Stack-Vite%208%20%C2%B7%20Lit%20%C2%B7%20TS-334155?style=flat-square" alt="Vite 8 · Lit · TypeScript" />
    <img src="https://img.shields.io/badge/PWA-Offline%20Ready-1c5ed8?style=flat-square" alt="Offline Ready" />
  </p>

  <p>
    <strong>简体中文</strong> ·
    <a href="README.en.md">English</a> ·
    <a href="README.ja.md">日本語</a>
  </p>
</div>

<br />

![PHY Lab 桌面物理实验工作台](docs/assets/desktop-lab.png)

> **桌面端要求**：PHY Lab 面向桌面单屏操作设计，窗口宽度至少 **1280 px**，推荐 **1440 px 及以上**（单屏验收基准 `1280×720` 与 `1440×900`，100% 缩放）；窄窗口会显示桌面尺寸提示。

---

## 核心特性

- **真实物理模型驱动**：基于解析解与预计算物理模态实时求值，运动轨迹、矢量箭头、读数与图表共享同一模拟时间，不使用装饰性假动画。全平台采用统一语义配色（**蓝**：位移 / 势能 / 电场能，**绿**：速度 / 动能 / 磁场能，**红**：加速度 / 洛伦兹力），并同时辅以文字、线型与单位标注。
- **桌面单屏三栏工作台**：左栏分组调参、中央直接交互与时间回看、右栏切换观察视图、KaTeX 公式与探索任务，核心操作无需上下滚动。支持**中文 / English / 日本語**界面、浅色 / 深色 / 跟随系统主题及完整键盘无障碍操作。
- **零后端 · 完整离线可用**：纯静态前端架构，生产环境通过 Service Worker 对平台与全部兼容实验资源进行 **SHA-256 完整性校验**并缓存；首次完整缓存后可断网进入任意实验（含声音合成与公式渲染），支持跨标签页安全更新与独立状态存档恢复。
- **插件化独立构建**：平台与实验通过版本化协议（`v1` / `v2`）解耦，各自独立版本、独立打包与发布。新增或升级实验无需改动平台，重计算场景可在实验目录内按需接入 Rust WASM。

---

## 内置实验

当前平台版本 **0.2.0**，共包含 **5** 个覆盖力学与电磁学的交互实验：

| 实验                                                | 分类   |  版本   | 核心主题                                                | 模型与操作文档                                              |
| :-------------------------------------------------- | :----- | :-----: | :------------------------------------------------------ | :---------------------------------------------------------- |
| [弹簧振子](#1-弹簧振子)                             | 力学   | `0.2.0` | 理想振动、阻尼衰减、受迫共振、旋转矢量与能量收支        | [spring-model.md](docs/spring-model.md)                     |
| [机械波实验台](#2-机械波实验台)                     | 力学   | `0.1.0` | 波包传播、固定/自由端反射、驻波、波节与质点跟踪         | [mechanical-waves-model.md](docs/mechanical-waves-model.md) |
| [克拉尼图形](#3-克拉尼图形)                         | 力学   | `0.1.0` | 薄板二维弯曲驻波、砂粒低振幅迁移、WebGL2 与实时音频     | [chladni-model.md](docs/chladni-model.md)                   |
| [LC 电磁振荡](#4-lc-电磁振荡)                       | 电磁学 | `0.1.0` | 理想 LC 振荡、电场/磁场能量转换、机械类比与开关断开瞬态 | [lc-model.md](docs/lc-model.md)                             |
| [带电粒子在磁场中的运动](#5-带电粒子在磁场中的运动) | 电磁学 | `0.1.0` | 洛伦兹力、匀速圆周回旋、直线退化与动能守恒              | [charged-particle-model.md](docs/charged-particle-model.md) |

### 1. 弹簧振子

![桌面弹簧振子实验台](docs/assets/desktop-lab.png)

- **三种物理模式**：支持**理想振动**、**阻尼振动**与**受迫振动**，共用水平线性弹簧模型 $m\ddot{x} + b\dot{x} + kx = F_0\cos(\Omega t)$，内置欠阻尼、临界阻尼、过阻尼预设。
- **直接交互**：拖动小球松手即可从静止释放，也可通过时间游标、慢放与关键时刻按钮定位端点、过零点与能量相等时刻；理想模式可开启**旋转矢量**辅助图层，直观理解参考圆投影。
- **同步观察**：右栏切换「看运动 / 看变化 / 看能量 / 看共振」，查看机械能、累计耗散与外力功收支，并在幅频 / 相频共振图上直接拖动工作点调整驱动频率；支持上一轮参数的虚线对比。
- **模型约定与详情**：响应图描述稳态周期特解，中央运动包含启动暂态；完整推导见 [弹簧模型与操作规则](docs/spring-model.md)。

### 2. 机械波实验台

![桌面机械波实验台](docs/assets/mechanical-waves.png)

- **三种实验模式**：涵盖**波的传播**、**波的反射**（固定端反相 / 自由端同相）与**驻波**，支持向上 / 向下发出单个波包或连续驱动。
- **质点跟踪与分层视图**：拖动蓝色跟踪质点观察固定位置的位移、横向速度与加速度；可独立开关入射波、反射波、合成波、速度箭头与波节 / 波腹标记。
- **时空对照**：右栏在「质点记录」（单点随时间变化）与「空间剖面」（同一时刻不同位置）之间切换，支持点击曲线直接定位时间或移动探针，并提供 3 个探索预设。
- **模型约定与详情**：左边界开放仅模拟右端反射，区分波速 $c$ 与质点横向速度 $v_y$；详见 [机械波模型与操作规则](docs/mechanical-waves-model.md)。

### 3. 克拉尼图形

![桌面克拉尼图形实验台](docs/assets/chladni-plate.png)

- **二维弯曲驻波**：基于自由外缘、中心九点支承近似的铝薄板预计算 24 阶弯曲模态，实时求值点力驱动下的阻尼稳态响应，内置多组共振模态预设（如 13、21、22）。
- **WebGL2 可视化与砂粒迁移**：原生 WebGL2 渲染俯视沙纹与倾斜放大板面弯曲（不可用时自动回退至 Canvas 2D），支持拖动激励点 S 与测点 P、更换撒沙种子及确定性时间轴回看。
- **频率同步音频**：原生 Web Audio 实时合成随实际驱动频率变化的振动音，慢镜头回放保持音高不变；可在 **设置 → 实验设置** 中持久化静音，离网同样可用。
- **模型约定与详情**：砂粒向低振幅区域迁移为教学近似，音效用于听辨频率与强弱；详见 [克拉尼模型与操作规则](docs/chladni-model.md)。

### 4. LC 电磁振荡

![桌面 LC 电磁振荡实验台](docs/assets/lc-oscillator.png)

- **连续振荡与能量转换**：调节电感 $L$、电容 $C$ 与正负初始电压 $U_0$，点击开关闭合回路后可持续振荡（支持慢放倍率与四周期窗口回看），联动呈现极板电荷、电流、场线与能量条。
- **多维观察与弹簧类比**：右栏切换「看振荡 / 看能量 / 类比弹簧」，明确约定 $I = -\mathrm{d}q/\mathrm{d}t$ 与机械对应关系 $q \leftrightarrow x$、$-I \leftrightarrow v$，并提供以 `50 mH · 100 μF · 6 V` 为基准的探索任务。
- **非理想开关断开瞬态**：运行中再次点击开关立即弹开，保留当前电荷与电流并切入微秒级**瞬态视图**（可调触点寄生电容、击穿阈值与瞬态阻尼），支持非匀速慢放、冲击放大与键盘回看；再次闭合沿用残余状态。
- **模型约定与详情**：闭合阶段为理想 LC，断开瞬态为教学非理想开关近似；详见 [LC 模型与操作规则](docs/lc-model.md)。

<details>
<summary>点击查看 LC 开关断开瞬态面板截图</summary>

![LC 断开瞬态面板](docs/assets/lc-transient.png)

</details>

### 5. 带电粒子在磁场中的运动

![桌面带电粒子在磁场中的运动实验台](docs/assets/charged-particle.png)

- **拖拽瞄准与预设发射**：从坐标原点直接拖出初速度矢量（拖拽时自动锁定坐标系）或使用左栏滑块与常用角度（`0° / 45° / 90° / 180°`）设定，内置质子 $\mathrm{H}^+$、$\alpha$ 粒子与负离子预设。
- **完整物理工况**：在匀强静磁场中按 $\mathbf{F} = q\mathbf{v} \times \mathbf{B}$ 实时求值，准确区分匀速圆周运动（$r = mv_0/|qB_z|$、$T = 2\pi m/|qB_z|$）、零场/零电荷直线运动与零初速静止状态。
- **同步矢量与双视图观察**：中央同步显示已飞过光晕轨迹、预测轨道、圆心与半径、归一化的速度 $\mathbf{v}$ 与磁力 $\mathbf{F}$ 箭头及 $\mathbf{F} \perp \mathbf{v}$ 直角标示；右栏切换「看速度」（$v_x, v_y$ 正交简谐曲线）与「看能量」（动能守恒 $\Delta K = 0$），支持直接在曲线上拖动回看两个周期。
- **模型约定与详情**：非相对论、垂直入射、忽略重力与辐射；详见 [带电粒子模型与操作规则](docs/charged-particle-model.md)。

---

## 快速开始

### 环境要求

- [Bun](https://bun.sh/) `1.4+`
- [just](https://github.com/casey/just)
- 现代桌面浏览器（Chrome / Edge / Safari / Firefox）

### 安装与启动

```sh
bun install
just dev
```

打开终端显示的本地地址（默认 `http://127.0.0.1:5173`）。

> 开发模式默认不注册离线 Service Worker 以保障热更新；若同一地址之前运行过生产预览，开发服务器会自动注销旧 Worker 并重新载入页面，同时保留你的设置与实验状态。

### 常用交互与快捷键

| 操作                                   | 快捷键 / 方式                   |
| :------------------------------------- | :------------------------------ |
| 聚焦首页实验搜索                       | `Ctrl + K` / `⌘ + K`            |
| 微调小球、质点、激励点、测点或发射矢量 | 方向键（按住 `Shift` 增大步长） |
| 回到平衡位置 / 中心 / 起点             | `Home` / `End`                  |
| 释放小球 / 发射粒子                    | `Enter` 或 `Space`              |
| 切换观察标签                           | 方向键、`Home`、`End`           |
| 关闭模型说明或设置弹窗                 | `Esc`                           |

---

## 开发、测试与构建

### 常用命令

| 命令                                | 说明                                                                                |
| :---------------------------------- | :---------------------------------------------------------------------------------- |
| `just dev`                          | 启动本地开发服务器                                                                  |
| `just check`                        | TypeScript 类型检查（`tsc --noEmit`）                                               |
| `just test`                         | 运行平台与各实验单元测试                                                            |
| `just test-browser`                 | 运行 Playwright 端到端浏览器验收（首次需先执行 `bunx playwright install chromium`） |
| `just build`                        | 构建完整静态站点至 `dist/`                                                          |
| `just preview`                      | 启动本地生产预览服务器（启用 Service Worker 离线缓存）                              |
| `just verify`                       | 校验发布产物完整性与清单哈希                                                        |
| `just format` / `just format-check` | 使用 Prettier 格式化代码 / 检查格式                                                 |

### 独立构建

平台和各实验采用独立版本与不可变构建地址，可单独构建并重新生成生产目录 `catalog.json`：

```sh
just build-app
just build-exp spring-oscillator
just build-exp mechanical-waves
just build-exp chladni-plate
just build-exp lc-oscillator
just build-exp charged-particle-magnetic-field
just catalog
```

如需为某个实验编译可选的 Rust WASM 模块：

```sh
just wasm <experiment-id>
```

---

## 离线、更新与部署

- **离线运行**：在生产预览或线上站点首次访问时，Service Worker 会校验并缓存完整平台及全部协议兼容实验的资源；**设置 → 缓存设置**显示「可离线使用」后即可断网访问所有实验，并支持一键清理历史缓存或重新准备离线资源。
- **安全更新**：在 **设置 → 关于** 点击「检查更新」会同时检查平台与实验目录。平台更新就绪后点击「保存并更新」，所有打开的标签页会在保存实验状态后平滑刷新；运行中的实验固定使用当前构建，退出重进时切换至新版本。
- **状态持久与隔离**：界面语言、主题与各实验参数、暂停时间、图层及观察模式按独立命名空间保存在 `LocalStorage` 中，重新进入默认暂停，避免资源清理或版本升级导致进度丢失。
- **静态托管要求**：
  - 全部构建产物位于 `dist/`，需通过 **HTTPS** 提供服务（本地 `127.0.0.1` 除外），配置正确的 JS / WASM MIME 类型，且**不得将缺失静态资源的 404 重写为 `index.html`**。
  - 子路径部署可通过 `PHY_BASE` 环境变量构建与预览：

```sh
PHY_BASE=/phy/ just build
PHY_BASE=/phy/ just preview
```

---

## 技术栈与项目结构

- **核心技术栈**：Bun · Vite 8 · TypeScript · Lit 3 Web Components · KaTeX · 原生 SVG / WebGL2 / Web Audio · Playwright · 可选 Rust WASM

```text
PHY-Lab/
├── src/
│   ├── ui/             # 平台公共 Web Components (<phy-*>), 主题样式与布局外壳
│   ├── pages/          # 首页控制台与实验承载页路由
│   ├── infra/          # 平台国际化、插件协议 (v1/v2) 与缓存存储抽象
│   └── services/       # 设置、主题、离线、更新与状态存储服务
├── experiments/        # 独立自包含实验插件（各自拥有 model / components / locales / tests）
│   ├── spring-oscillator/
│   ├── mechanical-waves/
│   ├── chladni-plate/
│   ├── lc-oscillator/
│   └── charged-particle-magnetic-field/
├── scripts/            # Bun + TypeScript 开发、独立构建、目录生成与发布验证脚本
├── tests/              # 平台单元测试与 Playwright 浏览器端到端验收测试
├── public/             # PWA manifest 与站点图标
└── docs/               # 规范、协议、路线图、物理模型文档与截图资源
```

---

## 文档与路线图

### 平台与开发文档

- [实验制作顺序（Roadmap）](docs/experiment-roadmap.md)
- [实验制作规范](docs/experiment-guidelines.md)：技术、语言、视觉、单屏交互与验收基线
- [设计规范](DESIGN.md)
- [贡献指南](CONTRIBUTING.md)
- [插件协议总览](docs/plugin-contract.md)：v1 / v2、修订号与生命周期
- [协议 v2 参考](docs/protocols/v2.md) · [协议 v1 参考](docs/protocols/v1.md)
- [公共组件指南](docs/ui-components.md)：统一控件、公式与表单接入
- [发布、离线与更新](docs/release-and-update.md)
- [初始实施计划](docs/plan.md)

### 物理模型文档

- [弹簧振子模型与操作规则](docs/spring-model.md)
- [机械波模型与操作规则](docs/mechanical-waves-model.md)
- [克拉尼图形模型与操作规则](docs/chladni-model.md)
- [LC 电磁振荡模型与操作规则](docs/lc-model.md)
- [带电粒子在磁场中的运动模型与操作规则](docs/charged-particle-model.md)

---

## 参与贡献

欢迎提交 Issue、改进建议或新的物理实验插件！开始前请阅读 [贡献指南](CONTRIBUTING.md) 与 [实验制作规范](docs/experiment-guidelines.md)，并在提交前确保通过 `just check`、`just test`、`just format-check` 与 `just build`。

## 许可证

本项目采用 [Apache License 2.0](LICENSE) 开源许可证。
