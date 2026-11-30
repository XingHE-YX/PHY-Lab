<div align="center">
  <img src="public/favicon.svg" width="72" height="72" alt="PHY Lab Logo" />
  <h1>PHY Lab</h1>
  <p><strong>Physics, within reach.</strong></p>
  <p>A pure client-side, offline-ready interactive desktop physics workbench — pull, observe, adjust parameters, and explore physical processes through synchronized curves.</p>

  <p>
    <img src="https://img.shields.io/badge/Platform-v0.2.0-1c5ed8?style=flat-square" alt="Platform v0.2.0" />
    <img src="https://img.shields.io/badge/License-Apache--2.0-334155?style=flat-square" alt="License Apache-2.0" />
    <img src="https://img.shields.io/badge/Runtime-Bun%201.4%2B-334155?style=flat-square" alt="Bun 1.4+" />
    <img src="https://img.shields.io/badge/Stack-Vite%208%20%C2%B7%20Lit%20%C2%B7%20TS-334155?style=flat-square" alt="Vite 8 · Lit · TypeScript" />
    <img src="https://img.shields.io/badge/PWA-Offline%20Ready-1c5ed8?style=flat-square" alt="Offline Ready" />
  </p>

  <p>
    <a href="README.md">简体中文</a> ·
    <strong>English</strong> ·
    <a href="README.ja.md">日本語</a>
  </p>
</div>

<br />

![PHY Lab Desktop Physics Workbench](docs/assets/desktop-lab.png)

> **Desktop Viewport Requirement**: PHY Lab is built for single-screen desktop exploration. Use a window width of at least **1280 px**, with **1440 px or wider** recommended (verified at `1280×720` and `1440×900` at 100% zoom). Narrow viewports display a desktop size notice.

---

## Key Features

- **Grounded in Real Physics Models**: Every trajectory, vector, readout, and graph is evaluated from analytical solutions or precomputed physical modes on a single shared simulation clock — never decorative animations. Consistent semantic colors are used throughout (**Blue**: displacement / potential energy / electric energy; **Green**: velocity / kinetic energy / magnetic energy; **Red**: acceleration / Lorentz force), always paired with text labels, line styles, and physical units.
- **Single-Screen Three-Column Workbench**: Grouped parameter controls on the left, direct manipulation and timeline controls in the center, and multi-view synchronized plots, KaTeX equations, and guided explorations on the right — without relying on vertical scrolling for core interactions. Includes **Chinese / English / Japanese** UI, Light / Dark / System themes, and full keyboard accessibility.
- **Zero Backend & Offline-First**: Pure static client-side architecture. In production builds, a Service Worker verifies every platform and compatible experiment asset with **SHA-256** integrity checks before caching. Once cached, all experiments work fully offline (including synthesized audio and math rendering), with coordinated cross-tab updates and isolated state persistence.
- **Versioned Plugin Architecture**: The platform and experiments are decoupled via versioned protocols (`v1` / `v2`), allowing independent versioning, builds, and releases. Adding or updating an experiment never requires modifying the platform, and compute-heavy models can optionally bundle Rust WASM inside their own directory.

---

## Built-In Experiments

Platform **v0.2.0** currently ships with **5** interactive experiments across mechanics and electromagnetism:

| Experiment                                                                      | Category         | Version | Core Topics                                                                                     | Model & Rules                                                         |
| :------------------------------------------------------------------------------ | :--------------- | :-----: | :---------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| [Spring Oscillator](#1-spring-oscillator)                                       | Mechanics        | `0.2.0` | Harmonic, damped, and forced oscillations, phasor projection & energy budget                    | [spring-model.md](docs/spring-model.md) _(zh-CN)_                     |
| [Mechanical Waves](#2-mechanical-waves)                                         | Mechanics        | `0.1.0` | Pulse propagation, fixed/free-end reflection, standing waves & particle tracking                | [mechanical-waves-model.md](docs/mechanical-waves-model.md) _(zh-CN)_ |
| [Chladni Figures](#3-chladni-figures)                                           | Mechanics        | `0.1.0` | 2D flexural standing waves, low-amplitude sand migration, WebGL2 & live audio                   | [chladni-model.md](docs/chladni-model.md) _(zh-CN)_                   |
| [LC Oscillations](#4-lc-oscillations)                                           | Electromagnetism | `0.1.0` | Ideal LC circuit, electric/magnetic energy exchange, spring analogy & switch transients         | [lc-model.md](docs/lc-model.md) _(zh-CN)_                             |
| [Charged Particle in a Magnetic Field](#5-charged-particle-in-a-magnetic-field) | Electromagnetism | `0.1.0` | Lorentz force, uniform circular motion, zero-field/zero-charge limits & constant kinetic energy | [charged-particle-model.md](docs/charged-particle-model.md) _(zh-CN)_ |

### 1. Spring Oscillator

![Spring Oscillator Workbench](docs/assets/desktop-lab.png)

- **Three Physics Modes**: Explore **Harmonic**, **Damped**, and **Forced** oscillations under a unified horizontal linear spring model $m\ddot{x} + b\dot{x} + kx = F_0\cos(\Omega t)$, complete with underdamped, critically damped, and overdamped presets.
- **Direct Manipulation**: Pull and release the mass from rest, scrub the timeline, slow down playback, or jump directly to turning points, equilibrium crossings, and equal-energy moments. In harmonic mode, toggle the **Rotating Phasor** overlay to connect circular projection to linear motion.
- **Synchronized Observation**: Switch between Motion, Rates, Energy, and Resonance views to inspect mechanical energy, cumulative dissipation, and driving work. Drag the operating point directly on amplitude/phase resonance plots to vary driving frequency, and compare against dashed previous-run curves.
- **Model Scope & Details**: Resonance charts depict steady-state periodic solutions while the live scene includes startup transients; see [spring-model.md](docs/spring-model.md) _(zh-CN)_.

### 2. Mechanical Waves

![Mechanical Waves Workbench](docs/assets/mechanical-waves.png)

- **Three Wave Modes**: Switch between **Propagation**, **Reflection** (fixed-end phase inversion vs. free-end in-phase reflection), and **Standing Waves**, driven either by single upward/downward pulses or continuous harmonic excitation.
- **Particle Tracking & Layer Control**: Drag the highlighted medium particle to inspect local displacement, transverse velocity, and acceleration. Independently toggle incident, reflected, and resultant waves, velocity vectors, and node/antinode markers.
- **Space vs. Time Views**: Toggle between **Particle History** (a fixed position over time) and **Spatial Profile** (the full medium at a single instant), click directly on curves to seek time or move the probe, and load 3 guided exploration presets.
- **Model Scope & Details**: The left boundary is open so only right-end reflection is modeled; wave speed $c$ is explicitly distinguished from transverse particle velocity $v_y$. See [mechanical-waves-model.md](docs/mechanical-waves-model.md) _(zh-CN)_.

### 3. Chladni Figures

![Chladni Figures Workbench](docs/assets/chladni-plate.png)

- **2D Flexural Standing Waves**: Evaluates damped steady-state harmonic point-force response on a free-edge square aluminum plate (approximated with a center 9-point displacement support) using 24 precomputed bending modes and quick resonance presets (e.g., #13, #21, #22).
- **WebGL2 Visualization & Sand Patterns**: Native WebGL2 renders top-down nodal sand patterns and tilted exaggerated plate bending (with automatic Canvas 2D fallback). Drag or nudge the excitation point **S** and probe **P**, reseed sand, and scrub deterministically through saved checkpoints.
- **Frequency-Locked Audio**: Native Web Audio synthesizes a continuous tone tracking the true driving frequency — slow-motion visuals preserve actual pitch. A persistent mute toggle is available under **Settings → Experiment settings**, working fully offline.
- **Model Scope & Details**: Sand migration toward low-amplitude zones is a pedagogical approximation, and audio conveys frequency/intensity rather than realistic plate timbre; see [chladni-model.md](docs/chladni-model.md) _(zh-CN)_.

### 4. LC Oscillations

![LC Oscillations Workbench](docs/assets/lc-oscillator.png)

- **Continuous Oscillation & Energy Exchange**: Adjust inductance $L$, capacitance $C$, and signed initial voltage $U_0$, then close the switch for continuous oscillation with slow-motion controls and a 4-period sliding window, updating plate polarity, current arrows, field lines, and energy bars in sync.
- **Multi-View Analysis & Spring Analogy**: Switch among Oscillations, Energy, and Spring Analogy views with explicit sign convention $I = -\mathrm{d}q/\mathrm{d}t$ and mechanical mapping $q \leftrightarrow x$, $-I \leftrightarrow v$, plus 3 exploration tasks benchmarked against `50 mH · 100 μF · 6 V`.
- **Non-Ideal Switch-Off Transients**: Clicking the switch while oscillating opens the circuit immediately, preserving instantaneous charge and current and revealing a microsecond **Transient** view (configurable parasitic capacitance, breakdown threshold, and damping) with non-uniform slow-motion replay and impact zoom; re-closing resumes from residual charge.
- **Model Scope & Details**: Closed-loop runs model an ideal LC circuit, while switch-off transients use a pedagogical non-ideal switch approximation; see [lc-model.md](docs/lc-model.md) _(zh-CN)_.

<details>
<summary>View LC switch-off transient panel screenshot</summary>

![LC Switch-Off Transient Panel](docs/assets/lc-transient.png)

</details>

### 5. Charged Particle in a Magnetic Field

![Charged Particle in a Magnetic Field Workbench](docs/assets/charged-particle.png)

- **Vector Aiming & Particle Presets**: Drag the initial velocity vector directly from the origin (with coordinate lock while aiming) or set exact values with sliders, quick angles (`0° / 45° / 90° / 180°`), and presets ($\mathrm{H}^+$ proton, $\alpha$ particle, negative ion).
- **Complete Motion Regimes**: Evaluates $\mathbf{F} = q\mathbf{v} \times \mathbf{B}$ in a uniform static perpendicular magnetic field, cleanly handling uniform circular orbits ($r = mv_0/|qB_z|$, $T = 2\pi m/|qB_z|$), straight-line motion ($qB_z = 0$), and rest ($v_0 = 0$) without misleading radius or period readouts.
- **Synchronized Vectors & Dual Views**: Displays glowing traveled arc, predicted orbit, center/radius markers, normalized velocity $\mathbf{v}$ and magnetic force $\mathbf{F}$ arrows with a perpendicular $\mathbf{F} \perp \mathbf{v}$ indicator; switch between **Velocity** ($v_x, v_y$ orthogonal sinusoids) and **Energy** (constant kinetic energy $\Delta K = 0$), with direct chart scrubbing across two periods.
- **Model Scope & Details**: Non-relativistic, perpendicular injection, ignoring gravity and radiation; see [charged-particle-model.md](docs/charged-particle-model.md) _(zh-CN)_.

---

## Quick Start

### Prerequisites

- [Bun](https://bun.sh/) `1.4+`
- [just](https://github.com/casey/just)
- A modern desktop browser (Chrome / Edge / Safari / Firefox)

### Install & Run

```sh
bun install
just dev
```

Open the local URL shown in your terminal (default `http://127.0.0.1:5173`).

> Development mode does not register an offline Service Worker so hot reload stays fast. If a production preview previously ran on the same origin, the dev server automatically unregisters the old worker and reloads while preserving your settings and experiment states.

### Common Controls & Shortcuts

| Action                                                      | Shortcut / Input                           |
| :---------------------------------------------------------- | :----------------------------------------- |
| Focus experiment search on home page                        | `Ctrl + K` / `⌘ + K`                       |
| Move bob, tracked particle, excitation/probe, or aim vector | Arrow keys (hold `Shift` for larger steps) |
| Jump to equilibrium / center / origin                       | `Home` / `End`                             |
| Release mass / launch particle                              | `Enter` or `Space`                         |
| Switch observation tabs                                     | Arrow keys, `Home`, `End`                  |
| Close model guide or settings dialog                        | `Esc`                                      |

---

## Development, Testing & Build

### Common Commands

| Command                             | Description                                                                      |
| :---------------------------------- | :------------------------------------------------------------------------------- |
| `just dev`                          | Start local development server                                                   |
| `just check`                        | Run TypeScript type checking (`tsc --noEmit`)                                    |
| `just test`                         | Run platform and experiment unit tests                                           |
| `just test-browser`                 | Run Playwright end-to-end tests (first time: `bunx playwright install chromium`) |
| `just build`                        | Build the complete static site into `dist/`                                      |
| `just preview`                      | Serve a local production preview with Service Worker caching enabled             |
| `just verify`                       | Verify release bundle integrity and manifest hashes                              |
| `just format` / `just format-check` | Format codebase / check formatting with Prettier                                 |

### Independent Builds

The platform and each experiment carry independent versions and immutable asset paths, and can be built individually before regenerating `catalog.json`:

```sh
just build-app
just build-exp spring-oscillator
just build-exp mechanical-waves
just build-exp chladni-plate
just build-exp lc-oscillator
just build-exp charged-particle-magnetic-field
just catalog
```

To compile an optional Rust WASM module for an experiment:

```sh
just wasm <experiment-id>
```

---

## Offline, Updates & Deployment

- **Offline Usage**: On first visit to a production deployment or preview, the Service Worker downloads and verifies the platform and all protocol-compatible experiments. Once **Settings → Cache settings** displays **"Ready for offline use"**, every experiment opens completely offline. You can clean old caches or re-prepare offline resources directly from Settings.
- **Coordinated Updates**: **Settings → About → Check for updates** checks both the platform worker and experiment catalog. When a platform update is ready, clicking **Save and update** asks all open tabs to pause and persist experiment state before refreshing. Running experiments stay pinned to their current build and pick up updates the next time they are opened.
- **Isolated State Persistence**: Language, theme, and each experiment's parameters, playback position, layers, and observation preferences are stored in namespaced `LocalStorage` entries and resume paused upon reload.
- **Static Hosting Notes**:
  - Serve `dist/` over **HTTPS** (except local `127.0.0.1`), ensure proper JS / WASM MIME types, and **do not rewrite missing asset 404 responses to `index.html`**.
  - For subpath deployments, pass `PHY_BASE` when building and previewing:

```sh
PHY_BASE=/phy/ just build
PHY_BASE=/phy/ just preview
```

---

## Tech Stack & Project Structure

- **Core Stack**: Bun · Vite 8 · TypeScript · Lit 3 Web Components · KaTeX · Native SVG / WebGL2 / Web Audio · Playwright · Optional Rust WASM

```text
PHY-Lab/
├── src/
│   ├── ui/             # Shared Web Components (<phy-*>), themes & layout shells
│   ├── pages/          # Home console and experiment host routes
│   ├── infra/          # Platform i18n, plugin protocols (v1/v2) & cache storage
│   └── services/       # Settings, theme, offline, update & persistence services
├── experiments/        # Self-contained experiment plugins (model / components / locales / tests)
│   ├── spring-oscillator/
│   ├── mechanical-waves/
│   ├── chladni-plate/
│   ├── lc-oscillator/
│   └── charged-particle-magnetic-field/
├── scripts/            # Bun + TypeScript dev, independent build, catalog & release verification scripts
├── tests/              # Platform unit tests & Playwright browser E2E suites
├── public/             # PWA manifest & site icon
└── docs/               # Specifications, protocols, roadmap, physics models & screenshots
```

---

## Documentation & Roadmap

> Note: Internal engineering and model specification documents below are currently maintained in Simplified Chinese (`zh-CN`).

### Platform & Engineering Docs

- [Experiment Roadmap](docs/experiment-roadmap.md) _(zh-CN)_
- [Experiment Guidelines](docs/experiment-guidelines.md) _(zh-CN)_ — technical, linguistic, visual, single-screen & verification baseline
- [Design Specification](DESIGN.md) _(zh-CN)_
- [Contributing Guide](CONTRIBUTING.md) _(zh-CN)_
- [Plugin Contract](docs/plugin-contract.md) _(zh-CN)_ — v1/v2 protocols, revisions & lifecycle
- [Protocol v2](docs/protocols/v2.md) _(zh-CN)_ · [Protocol v1](docs/protocols/v1.md) _(zh-CN)_
- [Shared UI Components](docs/ui-components.md) _(zh-CN)_ — unified controls, math & form integration
- [Release, Offline & Updates](docs/release-and-update.md) _(zh-CN)_
- [Initial Implementation Plan](docs/plan.md) _(zh-CN)_

### Physics Model Docs

- [Spring Oscillator Model & Rules](docs/spring-model.md) _(zh-CN)_
- [Mechanical Waves Model & Rules](docs/mechanical-waves-model.md) _(zh-CN)_
- [Chladni Figures Model & Rules](docs/chladni-model.md) _(zh-CN)_
- [LC Oscillations Model & Rules](docs/lc-model.md) _(zh-CN)_
- [Charged Particle in a Magnetic Field Model & Rules](docs/charged-particle-model.md) _(zh-CN)_

---

## Contributing

Issues, suggestions, and new experiment plugins are welcome! Before contributing, please review [CONTRIBUTING.md](CONTRIBUTING.md) _(zh-CN)_ and [docs/experiment-guidelines.md](docs/experiment-guidelines.md) _(zh-CN)_, and make sure `just check`, `just test`, `just format-check`, and `just build` pass before opening a pull request.

## License

Licensed under the [Apache License 2.0](LICENSE).
