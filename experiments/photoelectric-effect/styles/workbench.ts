import { css } from "lit";

export const styles = css`
  :host {
    display: grid;
    grid-template-rows: 38px minmax(0, 1fr);
    gap: 10px;
    height: 100%;
    min-height: 0;
    color: var(--text);
    font-family: var(--font);
    --sample: light-dark(#0f766e, #2dd4bf);
  }
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  h1,
  h2,
  h3,
  p {
    margin: 0;
  }
  h1 {
    font-size: 20px;
    font-weight: 550;
    white-space: nowrap;
    letter-spacing: -0.5px;
  }
  h2 {
    font-size: 12px;
    font-weight: 550;
  }
  h3 {
    font-size: 11.5px;
    font-weight: 550;
  }
  p {
    color: var(--muted);
    font-size: 11px;
    line-height: 1.5;
  }
  small {
    color: var(--muted);
  }
  .mono,
  output {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .heading-main {
    display: flex;
    align-items: baseline;
    gap: 12px;
    min-width: 0;
  }
  .subtitle,
  .model-note {
    color: var(--muted);
    font-size: 11px;
    white-space: nowrap;
  }
  .workbench {
    display: grid;
    grid-template-columns: 224px minmax(420px, 1fr) 350px;
    gap: 8px;
    min-height: 0;
  }
  .panel {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }
  .panel-heading {
    height: 41px;
    padding: 0 13px;
    line-height: 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .status {
    font-size: 10px;
    color: var(--muted);
  }
  .status[data-status="collected"] {
    color: var(--primary);
  }
  .metal-bar {
    display: grid;
    gap: 6px;
    padding: 9px 12px;
    border-bottom: 1px solid var(--border);
  }
  .segmented {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 3px;
    padding: 2px;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .seg-btn {
    padding: 4px 3px;
    border: 0;
    border-radius: calc(var(--radius) - 1px);
    background: transparent;
    color: var(--muted);
    font: 10.5px/1.2 var(--mono);
    cursor: pointer;
    white-space: nowrap;
  }
  .seg-btn:hover {
    color: var(--text);
  }
  .seg-btn[aria-pressed="true"] {
    background: var(--surface);
    color: var(--primary);
    font-weight: 600;
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.08);
  }
  .seg-btn:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: -1px;
  }
  .cathode-specs {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
    font-size: 10.5px;
    color: var(--muted);
  }
  .cathode-specs output {
    color: var(--text);
    font-size: 10.5px;
  }
  .parameters {
    display: grid;
    gap: 10px;
    padding: 10px 12px;
  }
  .parameter {
    display: grid;
    gap: 4px;
  }
  .line,
  .bounds {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6px;
    font-size: 11.5px;
  }
  .line output {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
  }
  .freq-dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.16);
  }
  .spectrum-bar {
    height: 4px;
    border-radius: 2px;
    background: linear-gradient(
      90deg,
      #ef4444 0%,
      #f59e0b 12%,
      #22c55e 21%,
      #06b6d4 33%,
      #3b82f6 44%,
      #8b5cf6 56%,
      #6d28d9 100%
    );
    opacity: 0.78;
  }
  .bounds {
    font: 10px/13px var(--mono);
    color: var(--muted);
  }
  .presets {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
    padding: 9px 12px;
    border-top: 1px solid var(--border);
  }
  .presets h3 {
    grid-column: 1 / -1;
    font-size: 10.5px;
    color: var(--muted);
    font-weight: 500;
  }
  .presets phy-button {
    min-width: 0;
  }
  .presets phy-button:last-of-type {
    grid-column: 1 / -1;
  }
  .tools {
    margin-top: auto;
    display: grid;
    gap: 6px;
    padding: 9px 12px;
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .tools phy-button {
    display: block;
  }
  .tools small {
    font-size: 10px;
    line-height: 1.45;
  }
  phy-button {
    font-size: 11px;
    white-space: nowrap;
  }
  .scene {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 185px;
    gap: 2px;
    background: radial-gradient(
      circle at 50% 46%,
      var(--surface) 0%,
      var(--bg) 78%
    );
    padding: 6px 10px 7px;
  }
  .scene p {
    text-align: center;
    font-size: 11px;
  }
  .scene-figure,
  .plot {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    flex: 1;
    min-height: 0;
  }
  .tube-scene,
  .observation-chart {
    display: block;
    width: 100%;
    height: 100%;
    min-height: 0;
    user-select: none;
  }
  .wire,
  .tube-highlight,
  .light-beam,
  .photon-wave,
  .electron,
  .axis,
  .grid,
  .limit-line,
  .ghost-metal,
  .crosshair,
  .trace,
  .bat-long,
  .bat-short,
  .dial-tick,
  .dial-needle {
    fill: none;
    vector-effect: non-scaling-stroke;
  }
  .wire {
    stroke: var(--muted);
    stroke-width: 1.5;
  }
  .tube-glass,
  .instrument,
  .electrode,
  .emitter {
    fill: var(--surface);
    stroke: var(--border);
    vector-effect: non-scaling-stroke;
  }
  .tube-glass {
    fill: color-mix(in srgb, var(--surface) 94%, var(--primary));
  }
  .tube-highlight {
    stroke: var(--border);
  }
  .electrode {
    fill: var(--subtle);
    stroke: var(--muted);
  }
  .cathode-plate {
    stroke: var(--text);
    stroke-width: 1.4;
  }
  .metal-tag {
    fill: var(--text);
    font: 600 12px var(--mono);
  }
  .emitter,
  .ammeter {
    stroke: var(--primary);
  }
  .bat-long {
    stroke: var(--text);
    stroke-width: 1.8;
  }
  .bat-short {
    stroke: var(--primary);
    stroke-width: 2.4;
  }
  .dial-tick {
    stroke: var(--muted);
    stroke-opacity: 0.65;
  }
  .dial-needle {
    stroke: var(--primary);
    stroke-width: 1.7;
    stroke-linecap: round;
  }
  .dial-hub {
    fill: var(--text);
  }
  .dial-unit {
    fill: var(--muted);
    font: 9.5px var(--mono);
  }
  .symbol,
  .station {
    fill: var(--muted);
  }
  .symbol,
  .number,
  .chart-label {
    font: 10.5px var(--mono);
  }
  .symbol {
    font-size: 14px;
  }
  .supply-sym {
    font-size: 12.5px;
    fill: var(--text);
  }
  .polarity-pos {
    fill: var(--red);
  }
  .polarity-neg {
    fill: var(--blue);
  }
  .station {
    font-size: 12.5px;
  }
  .number {
    fill: var(--text);
    font-size: 12px;
  }
  .light-beam {
    stroke: var(--beam);
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .photon-wave {
    stroke: var(--beam);
    stroke-width: 1.65;
    stroke-linecap: round;
  }
  .photon-core {
    fill: var(--beam);
  }
  .electron {
    stroke: var(--primary);
    stroke-width: 1.15;
    stroke-linejoin: round;
  }
  .returned {
    stroke: var(--muted);
    stroke-dasharray: 3 2;
  }
  .arrival-dot {
    fill: var(--primary);
    stroke: var(--surface);
    stroke-width: 1;
  }
  .returned-dot {
    fill: var(--muted);
    stroke: var(--surface);
    stroke-width: 1;
  }
  .layer-controls {
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 0 12px;
    border-top: 1px solid var(--border);
    background: var(--surface);
    white-space: nowrap;
    flex-shrink: 0;
  }
  .layers,
  .stage-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .stage-actions {
    gap: 6px;
  }
  .layers phy-checkbox {
    font-size: 11px;
  }
  .mini-btn {
    padding: 3px 8px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    font: 10.5px/1.25 var(--font);
    cursor: pointer;
    white-space: nowrap;
  }
  .mini-btn:hover {
    background: var(--subtle);
  }
  .mini-btn[aria-pressed="true"] {
    color: var(--primary);
    background: var(--primary-soft);
    border-color: var(--primary);
  }
  .mini-btn:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 1px;
  }
  .uv-badge {
    padding: 2px 7px;
    border-radius: 10px;
    background: color-mix(in srgb, #7c3aed 14%, var(--surface));
    color: light-dark(#6d28d9, #c4b5fd);
    font-size: 10px;
    font-weight: 500;
  }
  .meter,
  .readouts {
    flex-shrink: 0;
    border-top: 1px solid var(--border);
  }
  .meter {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    gap: 8px;
    background: var(--surface);
  }
  .meter span,
  .readouts span {
    display: block;
    color: var(--muted);
    font-size: 10px;
    white-space: nowrap;
  }
  .meter output {
    display: block;
    margin-top: 2px;
    font-size: 21px;
    line-height: 24px;
    font-weight: 500;
    color: var(--primary);
  }
  .readouts {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    background: var(--surface);
  }
  .readouts > div {
    display: grid;
    gap: 3px;
    padding: 8px 10px;
    min-width: 0;
  }
  .readouts > div + div {
    border-left: 1px solid var(--border);
  }
  .readouts output {
    font-size: 13.5px;
    font-weight: 500;
  }
  .observation-tabs {
    --tab-height: 41px;
    --tab-font-size: 11px;
    --tab-padding: 0 7px;
    flex: 1;
    min-height: 0;
  }
  .observation-tabs::part(panel) {
    display: flex;
    flex-direction: column;
  }
  .observation-content {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  .energy-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 7px 11px 2px;
    flex-shrink: 0;
  }
  .slope-read {
    font-size: 10.5px;
    color: var(--muted);
    white-space: nowrap;
  }
  .slope-read strong {
    color: var(--sample);
    font-family: var(--mono);
  }
  .sample-btns {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .plot {
    padding: 4px 8px 4px;
    min-height: 175px;
  }
  .curve-area {
    fill: var(--primary-soft);
    fill-opacity: 0.55;
  }
  .chart-label,
  .limit-label {
    fill: var(--muted);
  }
  .axis,
  .crosshair {
    stroke: var(--muted);
  }
  .grid {
    stroke: var(--border);
  }
  .crosshair {
    stroke-opacity: 0.55;
    stroke-dasharray: 3 3;
  }
  .limit-line {
    stroke: var(--muted);
    stroke-dasharray: 4 4;
  }
  .ghost-metal {
    stroke: var(--muted);
    stroke-opacity: 0.35;
    stroke-dasharray: 3 3;
    stroke-width: 1.25;
  }
  .ghost-label {
    fill: var(--muted);
    opacity: 0.65;
    font: 9.5px var(--mono);
  }
  .trace {
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .trace.live {
    stroke: var(--primary);
  }
  .trace.reference {
    stroke: var(--muted);
    stroke-dasharray: 5 4;
  }
  .marker {
    fill: var(--primary);
    stroke: var(--surface);
    stroke-width: 1.5;
  }
  .sample-dot {
    fill: var(--sample);
    stroke: var(--surface);
    stroke-width: 1.4;
  }
  .threshold-marker {
    fill: var(--surface);
    stroke: var(--primary);
    stroke-width: 1.6;
  }
  .below-cutoff {
    fill: var(--subtle);
  }
  .chart-hit {
    fill: transparent;
    cursor: ew-resize;
    touch-action: none;
  }
  .comparison {
    display: grid;
    gap: 6px;
    padding: 8px 11px;
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .legend {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5px;
    color: var(--muted);
    font-size: 10.5px;
    white-space: nowrap;
  }
  .legend span::before {
    content: "";
    display: inline-block;
    width: 11px;
    margin: 0 4px 3px 0;
    border-top: 2px solid var(--primary);
  }
  .legend .reference::before {
    border-top: 2px dashed var(--muted);
  }
  .legend output {
    font-size: 10px;
  }
  .well-panel {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    padding: 8px 11px;
    gap: 7px;
  }
  .well-diagram {
    display: block;
    width: 100%;
    height: auto;
    max-height: 190px;
    flex-shrink: 0;
  }
  .well-vac,
  .well-floor,
  .well-photon,
  .well-cmp {
    fill: none;
    vector-effect: non-scaling-stroke;
  }
  .well-vac {
    stroke: var(--muted);
    stroke-dasharray: 4 3;
    stroke-width: 1.2;
  }
  .well-metal {
    fill: var(--subtle);
    stroke: var(--border);
  }
  .well-floor {
    stroke: var(--text);
    stroke-width: 1.8;
  }
  .well-photon {
    stroke-width: 2.4;
    stroke-linecap: round;
  }
  .well-kmax {
    fill: var(--primary-soft);
    stroke: var(--primary);
    stroke-width: 1.5;
  }
  .well-barrier {
    fill: color-mix(in srgb, var(--muted) 16%, var(--surface));
    stroke: var(--muted);
    stroke-width: 1.4;
  }
  .well-barrier.blocking {
    fill: color-mix(in srgb, var(--red) 16%, var(--surface));
    stroke: var(--red);
  }
  .well-cmp {
    stroke: var(--primary);
    stroke-dasharray: 3 3;
    stroke-opacity: 0.7;
  }
  .well-axis-label,
  .well-bar-lbl,
  .well-metal-name {
    fill: var(--muted);
    font: 10px var(--mono);
  }
  .well-val,
  .well-bar-val {
    font: 600 10.5px var(--mono);
    fill: var(--text);
  }
  .well-bar-val.primary {
    fill: var(--primary);
  }
  .metal-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;
  }
  .metal-table th,
  .metal-table td {
    padding: 5.5px 5px;
    border-bottom: 1px solid var(--border);
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .metal-table thead th {
    color: var(--muted);
    font-size: 10px;
    font-weight: 500;
    padding-top: 2px;
  }
  .metal-table th:first-child {
    text-align: left;
    font-weight: 500;
  }
  .metal-table tbody td {
    font-family: var(--mono);
  }
  .metal-row {
    cursor: pointer;
  }
  .metal-row:hover {
    background: var(--bg);
  }
  .metal-row[data-active] {
    background: var(--primary-soft);
  }
  .metal-row[data-active] th,
  .metal-row[data-active] td {
    color: var(--primary);
  }
  .panel-hint {
    font-size: 10.5px;
    line-height: 1.45;
    color: var(--muted);
  }
  .support-tabs {
    --tab-height: 30px;
    --tab-font-size: 11px;
    --tab-flex: 0 0 auto;
    --tab-padding: 4px 10px;
    --tab-gap: 5px;
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .support-tabs::part(tabs) {
    padding: 6px 12px 0;
  }
  .formula {
    display: grid;
    gap: 4px;
    padding: 8px 12px 10px;
    background: var(--bg);
  }
  .formula phy-math {
    display: block;
    font-size: 13px;
  }
  .formula phy-math::part(formula) {
    padding-bottom: 6px;
  }
  .exploring .observation-tabs {
    flex: 0 0 auto;
  }
  .exploring .support-tabs {
    flex: 1;
    min-height: 0;
    border-top: 0;
  }
  .exploring .support-tabs::part(panel) {
    display: flex;
    flex-direction: column;
  }
  .exploring .support-body {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }
  .explore-content {
    padding: 9px 12px 12px;
    display: grid;
    gap: 8px;
  }
  .explore-card {
    border: 1px solid var(--border);
    border-radius: 3px;
    padding: 9px 10px;
    display: grid;
    gap: 5px;
    background: var(--surface);
  }
  .explore-card h3 {
    font-size: 12px;
  }
  .explore-card p {
    font-size: 11px;
    line-height: 1.45;
  }
  .explore-card phy-button {
    display: block;
    margin-top: 2px;
  }
  @media (max-width: 1350px) {
    .workbench {
      grid-template-columns: 224px minmax(420px, 1fr) 334px;
    }
    .subtitle {
      display: none;
    }
    .observation-tabs {
      --tab-font-size: 10.5px;
      --tab-padding: 0 5px;
    }
  }
  @media (max-height: 760px) {
    .metal-bar {
      padding: 6px 11px;
      gap: 4px;
    }
    .parameters {
      gap: 6px;
      padding: 7px 11px;
    }
    .parameter {
      gap: 2px;
    }
    .presets {
      gap: 5px;
      padding: 7px 11px;
    }
    .tools {
      gap: 5px;
      padding: 7px 11px;
    }
    .meter {
      padding: 6px 11px;
    }
    .meter output {
      font-size: 18px;
      line-height: 22px;
    }
    .readouts > div {
      padding: 6px 8px;
    }
    .readouts output {
      font-size: 12.5px;
    }
    .comparison {
      padding: 6px 11px;
      gap: 4px;
    }
    .well-diagram {
      max-height: 158px;
    }
    .metal-table th,
    .metal-table td {
      padding: 4px 4px;
    }
    .support-tabs::part(tabs) {
      padding-top: 4px;
    }
    .formula {
      padding: 6px 11px 8px;
      gap: 2px;
    }
  }
  @media (max-height: 680px) {
    :host {
      overflow: auto;
      grid-template-rows: 38px minmax(540px, 1fr);
    }
  }
`;
