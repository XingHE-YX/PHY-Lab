import { css } from "lit";

export const styles = css`
  :host {
    display: grid;
    grid-template-rows: 38px minmax(0, 1fr);
    gap: 10px;
    height: 100%;
    min-height: 610px;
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
    letter-spacing: -0.3px;
  }
  h2,
  h3 {
    font-size: 13px;
    font-weight: 550;
  }
  p {
    color: var(--muted);
    font-size: 11.5px;
    line-height: 1.5;
  }
  output {
    font: 12px var(--mono);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .heading {
    align-self: center;
  }
  .workbench {
    display: grid;
    grid-template-columns: 242px minmax(0, 1fr) 360px;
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
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    min-height: 42px;
    padding: 0 12px;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .status {
    font-size: 11.5px;
    color: var(--muted);
  }
  .status[data-status="collected"] {
    color: var(--primary);
  }
  .parameters,
  .cathode-specs,
  .presets,
  .tools {
    display: grid;
    gap: 8px;
    padding: 10px 12px;
  }
  .parameters {
    gap: 10px;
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
    font-size: 12px;
  }
  .bounds {
    font: 10.5px/14px var(--mono);
    color: var(--muted);
  }
  .cathode-specs,
  .presets,
  .tools {
    border-top: 1px solid var(--border);
  }
  .cathode-specs {
    background: var(--bg);
  }
  .cathode-specs span {
    color: var(--muted);
  }
  .presets {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .presets h3,
  .presets phy-button:last-of-type {
    grid-column: 1 / -1;
  }
  .tools {
    margin-top: auto;
  }
  .scene,
  .observation-tabs {
    flex: 1;
    min-height: 0;
  }
  .scene {
    display: flex;
    flex-direction: column;
    gap: 4px;
    background: var(--bg);
    padding: 9px 11px 11px;
  }
  .scene p {
    text-align: center;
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
  .electron,
  .axis,
  .grid,
  .limit-line,
  .crosshair,
  .trace {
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
    fill: color-mix(in srgb, var(--surface) 95%, var(--primary));
  }
  .tube-highlight {
    stroke: var(--border);
  }
  .electrode {
    fill: var(--subtle);
    stroke: var(--muted);
  }
  .emitter,
  .ammeter {
    stroke: var(--primary);
  }
  .symbol,
  .station {
    fill: var(--muted);
  }
  .symbol,
  .number,
  .chart-label {
    font: 11px var(--mono);
  }
  .symbol {
    font-size: 15px;
  }
  .station {
    font-size: 13px;
  }
  .number {
    fill: var(--text);
    font-size: 12px;
  }
  .light-beam {
    stroke: var(--beam);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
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
  .meter,
  .readouts {
    flex-shrink: 0;
    border-top: 1px solid var(--border);
  }
  .meter {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding: 10px 12px;
    gap: 8px;
  }
  .meter span,
  .readouts span {
    display: block;
    color: var(--muted);
    font-size: 11.5px;
  }
  .meter output {
    display: block;
    margin-top: 3px;
    font-size: 23px;
    color: var(--primary);
  }
  .readouts {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .readouts > div {
    display: grid;
    gap: 4px;
    padding: 9px 9px;
  }
  .readouts > div + div {
    border-left: 1px solid var(--border);
  }
  .observation-tabs::part(panel) {
    display: flex;
    flex-direction: column;
  }
  .plot {
    padding: 6px 8px;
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
  .threshold-marker {
    fill: var(--surface);
    stroke: var(--primary);
  }
  .below-cutoff {
    fill: var(--subtle);
  }
  .chart-hit {
    fill: transparent;
    cursor: ew-resize;
    touch-action: none;
  }
  .comparison,
  .formula {
    display: grid;
    gap: 6px;
    padding: 9px 12px;
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .legend {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5px;
    color: var(--muted);
    font-size: 11px;
    white-space: nowrap;
  }
  .legend span::before {
    content: "";
    display: inline-block;
    width: 12px;
    margin: 0 4px 3px 0;
    border-top: 2px solid var(--primary);
  }
  .legend .reference::before {
    border-top: 2px dashed var(--muted);
  }
  .legend output {
    font-size: 10.5px;
  }
  .formula {
    background: var(--bg);
  }
  .formula phy-math {
    font-size: 14px;
  }
  .formula phy-math::part(formula) {
    padding-bottom: 4px;
  }
`;
