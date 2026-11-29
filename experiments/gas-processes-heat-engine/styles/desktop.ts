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
    font-size: 12px;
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
  output,
  .stage-code {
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
  .panel-header {
    height: 41px;
    padding: 0 13px;
    line-height: 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .status {
    font-size: 10px;
    color: var(--muted);
  }
  .phase {
    color: var(--primary);
    font-size: 11px;
    font-weight: 500;
  }
  .mode-bar {
    display: grid;
    gap: 6px;
    padding: 9px 12px;
    border-bottom: 1px solid var(--border);
  }
  .segmented {
    display: grid;
    gap: 3px;
    padding: 2px;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .segmented.three {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .segmented.two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .seg-btn {
    padding: 4px 4px;
    border: 0;
    border-radius: calc(var(--radius) - 1px);
    background: transparent;
    color: var(--muted);
    font: 10.5px/1.25 var(--font);
    cursor: pointer;
    white-space: nowrap;
  }
  .seg-btn:hover {
    color: var(--text);
  }
  .seg-btn[aria-pressed="true"] {
    background: var(--surface);
    color: var(--text);
    font-weight: 550;
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.08);
  }
  .seg-btn:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: -1px;
  }
  .parameters {
    display: grid;
    gap: 8px;
    padding: 9px 12px;
  }
  .parameter {
    display: grid;
    gap: 3px;
  }
  .control-label,
  .bounds {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 5px;
    font-size: 11.5px;
  }
  .control-label output {
    font-size: 11.5px;
  }
  .bounds {
    color: var(--muted);
    font: 10px/13px var(--mono);
  }
  .stages {
    display: grid;
    gap: 6px;
    padding: 9px 12px;
    border-top: 1px solid var(--border);
  }
  .stages h3 {
    font-size: 11px;
    color: var(--muted);
    font-weight: 500;
  }
  .stage-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 5px;
  }
  .stage-button {
    display: grid;
    gap: 1px;
    padding: 5px 7px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    font: 10.5px/1.25 var(--font);
    text-align: start;
    cursor: pointer;
    min-width: 0;
  }
  .stage-button:hover {
    background: var(--subtle);
  }
  .stage-button[aria-pressed="true"] {
    color: var(--primary);
    border-color: var(--primary);
    background: var(--primary-soft);
  }
  .stage-button:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
  .stage-code {
    font-size: 10px;
    color: var(--muted);
  }
  .stage-button[aria-pressed="true"] .stage-code {
    color: inherit;
  }
  .stage-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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
    padding: 4px 10px 6px;
    background: radial-gradient(
      circle at 50% 48%,
      var(--surface) 0%,
      var(--bg) 78%
    );
  }
  .scene-figure,
  .plot-wrap {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    flex: 1;
    min-height: 0;
  }
  .piston,
  .pv-chart,
  .ts-chart {
    display: block;
    height: 100%;
    width: 100%;
    min-height: 0;
    user-select: none;
  }
  .cylinder,
  .rod,
  .handle,
  .piston-head,
  .gauge-face,
  .therm-body,
  .lock-box,
  .reservoir-base {
    fill: var(--surface);
    stroke: var(--border);
    vector-effect: non-scaling-stroke;
  }
  .cylinder {
    fill: var(--subtle);
  }
  .molecules {
    fill: var(--gas-color);
    fill-opacity: 0.8;
  }
  .piston-head,
  .handle {
    fill: var(--surface);
    stroke: var(--primary);
  }
  .gauge-tick,
  .therm-tick,
  .vol-tick {
    stroke: var(--muted);
    stroke-opacity: 0.6;
    vector-effect: non-scaling-stroke;
  }
  .gauge-needle {
    stroke: var(--primary);
    stroke-width: 1.8;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }
  .gauge-hub {
    fill: var(--text);
  }
  .gauge-unit {
    fill: var(--muted);
    font: 10px var(--mono);
  }
  .gauge-value,
  .therm-value {
    fill: var(--text);
    font: 11px var(--mono);
  }
  .therm-label {
    fill: var(--muted);
    font: 9.5px var(--mono);
  }
  .bench,
  .cylinder-rails,
  .handle-lines,
  .work-flow path,
  .thermal-flow path,
  .axis,
  .grid,
  .isotherm,
  .cycle-path,
  .traveled,
  .direction,
  .crosshair {
    fill: none;
    vector-effect: non-scaling-stroke;
  }
  .bench,
  .grid {
    stroke: var(--border);
  }
  .cylinder-rails,
  .handle-lines {
    stroke: var(--muted);
  }
  .piston-hit {
    fill: transparent;
    cursor: ns-resize;
    touch-action: none;
  }
  .piston:has(.piston-hit:hover) .piston-head {
    fill: var(--primary-soft);
    stroke-width: 2;
  }
  .graphic-label,
  .work-flow text {
    fill: var(--muted);
    font-size: 11px;
  }
  .work-flow path {
    stroke: var(--green);
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .work-flow text:first-of-type {
    fill: var(--green);
    font-family: var(--mono);
    font-size: 11.5px;
  }
  .thermal-flow.hot,
  .hot {
    --process-color: var(--red);
  }
  .thermal-flow.cold,
  .cold {
    --process-color: var(--blue);
  }
  .insulated {
    --process-color: var(--muted);
  }
  .thermal-flow .reservoir-base {
    stroke: var(--process-color);
    fill: var(--surface);
  }
  .thermal-flow.hot .reservoir-base {
    fill: color-mix(in srgb, var(--red) 12%, var(--surface));
  }
  .thermal-flow.cold .reservoir-base {
    fill: color-mix(in srgb, var(--blue) 12%, var(--surface));
  }
  .reservoir-base.idle {
    fill: var(--subtle);
    stroke: var(--border);
  }
  .reservoir-title {
    fill: var(--process-color, var(--muted));
    font: 550 11px var(--mono);
    paint-order: stroke;
    stroke: var(--surface);
    stroke-width: 4px;
    stroke-linejoin: round;
  }
  .heat-flux {
    stroke: var(--process-color);
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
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
  .layers {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .layers phy-checkbox {
    font-size: 11px;
  }
  .layer-hint {
    font-size: 10px;
    color: var(--muted);
  }
  .readouts {
    display: grid;
    flex-shrink: 0;
  }
  .state-readouts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border-top: 1px solid var(--border);
  }
  .state-readouts > div {
    padding: 6px 11px;
    border-bottom: 1px solid var(--border);
    min-width: 0;
  }
  .state-readouts > div:not(:nth-child(3n)) {
    border-right: 1px solid var(--border);
  }
  .readouts span {
    display: block;
    margin-bottom: 2px;
    color: var(--muted);
    font-size: 10px;
    line-height: 1.3;
    white-space: nowrap;
  }
  .readouts output {
    font-size: 14.5px;
    font-weight: 500;
  }
  [data-readout="stage-work"],
  [data-readout="net-work"] {
    color: var(--green);
  }
  .playback {
    padding: 7px 12px 8px;
    display: grid;
    gap: 5px;
    flex-shrink: 0;
  }
  .timeline-row {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 11px;
    color: var(--muted);
  }
  .timeline-row phy-slider {
    flex: 1;
    min-width: 0;
  }
  .timeline-row output {
    color: var(--text);
    min-width: 44px;
    text-align: end;
    font-size: 11px;
  }
  .transport {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .transport phy-button:first-of-type {
    min-width: 88px;
  }
  .transport phy-checkbox {
    margin-left: auto;
    font-size: 11px;
  }
  .observation-tabs {
    --tab-height: 41px;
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
  .plot-wrap {
    padding: 6px 8px 4px;
    min-height: 175px;
  }
  .isotherm {
    stroke-dasharray: 2 4;
    stroke-opacity: 0.45;
    stroke-width: 1.2;
  }
  .isotherm.hot-iso {
    stroke: var(--red);
  }
  .isotherm.cold-iso {
    stroke: var(--blue);
  }
  .axis,
  .crosshair {
    stroke: var(--muted);
  }
  .crosshair {
    stroke-dasharray: 3 4;
    opacity: 0.62;
  }
  .axis-label,
  .vertex-name {
    fill: var(--muted);
    font: 10.5px var(--mono);
  }
  .vertex-name {
    fill: var(--text);
  }
  .vertex-hit {
    cursor: pointer;
  }
  .vertex-touch {
    fill: transparent;
  }
  .cycle-path,
  .traveled,
  .direction {
    stroke: var(--process-color);
    stroke-linejoin: round;
  }
  .cycle-path {
    stroke-dasharray: 3 4;
    stroke-opacity: 0.65;
    stroke-width: 1.4;
  }
  .traveled {
    stroke-width: 2.1;
  }
  .direction {
    stroke-width: 1.6;
    stroke-linecap: round;
  }
  .cycle-area {
    fill: var(--primary-soft);
  }
  .vertex,
  .current-point {
    stroke: var(--surface);
    fill: var(--muted);
  }
  .current-point {
    stroke-width: 1.6;
    fill: var(--primary);
  }
  .summary {
    flex-shrink: 0;
    border-top: 1px solid var(--border);
    padding: 8px 12px;
  }
  .summary-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .summary-head small {
    font-size: 10px;
  }
  .totals {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px 8px;
    margin-top: 6px;
  }
  [data-readout="efficiency"] {
    color: var(--primary);
  }
  .ts-summary {
    padding: 8px 12px;
    border-top: 1px solid var(--border);
    display: grid;
    gap: 4px;
    flex-shrink: 0;
  }
  .ts-metrics {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--muted);
  }
  .ts-metrics strong {
    color: var(--text);
    font-family: var(--mono);
    font-weight: 550;
  }
  .energy-panel {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    padding: 10px 12px;
    gap: 10px;
  }
  .sankey-block {
    display: grid;
    gap: 6px;
  }
  .sankey-head {
    font-size: 11px;
    color: var(--muted);
  }
  .sankey-bar {
    position: relative;
    height: 28px;
    display: flex;
    border-radius: var(--radius);
    overflow: hidden;
    border: 1px solid var(--border);
    font: 600 10.5px/26px var(--mono);
  }
  .sankey-work {
    background: color-mix(in srgb, var(--green) 24%, var(--surface));
    color: var(--green);
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
  }
  .sankey-reject {
    background: color-mix(in srgb, var(--blue) 18%, var(--surface));
    color: var(--blue);
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    border-left: 1px solid var(--border);
  }
  .sankey-limit {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--text);
    opacity: 0.7;
  }
  .sankey-meta {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--muted);
  }
  .sankey-meta strong {
    color: var(--text);
    font-family: var(--mono);
  }
  .ledger-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;
  }
  .ledger-table th,
  .ledger-table td {
    padding: 6px 5px;
    border-bottom: 1px solid var(--border);
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .ledger-table thead th {
    color: var(--muted);
    font-size: 10px;
    font-weight: 500;
    padding-top: 2px;
  }
  .ledger-table th:first-child {
    text-align: left;
    font-weight: 500;
  }
  .ledger-table tbody td {
    font-family: var(--mono);
  }
  .ledger-row {
    cursor: pointer;
  }
  .ledger-row:hover {
    background: var(--bg);
  }
  .ledger-row[data-active] {
    background: var(--primary-soft);
  }
  .ledger-row[data-active] th,
  .ledger-row[data-active] td {
    color: var(--primary);
  }
  .ledger-total th,
  .ledger-total td {
    font-weight: 600;
    border-bottom: 0;
    padding-top: 7px;
  }
  .stage-dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--process-color, var(--muted));
    margin-right: 5px;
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
    .subtitle,
    .layer-hint {
      display: none;
    }
  }
  @media (max-height: 760px) {
    .mode-bar {
      padding: 6px 11px;
      gap: 4px;
    }
    .parameters {
      gap: 5px;
      padding: 6px 11px;
    }
    .parameter {
      gap: 2px;
    }
    .stages {
      gap: 4px;
      padding: 6px 11px;
    }
    .stage-button {
      padding: 4px 6px;
    }
    .tools {
      gap: 5px;
      padding: 7px 11px;
    }
    .state-readouts > div {
      padding: 5px 10px;
    }
    .readouts output {
      font-size: 13.5px;
    }
    .playback {
      padding: 5px 11px 6px;
      gap: 4px;
    }
    .summary {
      padding: 6px 11px;
    }
    .totals {
      margin-top: 4px;
      gap: 4px 6px;
    }
    .ledger-table th,
    .ledger-table td {
      padding: 4.5px 4px;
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
