import { css } from "lit";

export const styles = css`
  :host {
    display: grid;
    grid-template-rows: 38px minmax(0, 1fr);
    gap: 10px;
    height: 100%;
    min-height: 600px;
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
  output,
  .stage-code {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .heading {
    align-self: center;
    display: flex;
    align-items: baseline;
    gap: 12px;
  }
  .heading span {
    color: var(--muted);
    font-size: 12px;
  }
  .workbench {
    display: grid;
    grid-template-columns: 243px minmax(0, 1fr) 365px;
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
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 41px;
    padding: 0 12px;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .phase {
    color: var(--primary);
    font-size: 11.5px;
  }
  .parameters,
  .stages,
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
  .control-label,
  .bounds {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 5px;
    font-size: 12px;
  }
  .bounds {
    color: var(--muted);
    font: 10.5px/14px var(--mono);
  }
  .stages,
  .tools {
    border-top: 1px solid var(--border);
  }
  .tools {
    margin-top: auto;
  }
  .stage-button {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    padding: 5px 8px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    font: 11.5px var(--font);
    text-align: start;
    cursor: pointer;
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
    color: var(--muted);
  }
  .stage-button[aria-pressed="true"] .stage-code {
    color: inherit;
  }
  .scene {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    padding: 7px 9px 9px;
    background: var(--bg);
  }
  .scene-figure,
  .plot-wrap {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    flex: 1;
    min-height: 0;
  }
  .scene p {
    text-align: center;
  }
  .piston,
  .pv-chart {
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
  .thermal-flow rect {
    fill: var(--surface);
    stroke: var(--border);
    vector-effect: non-scaling-stroke;
  }
  .cylinder {
    fill: var(--subtle);
  }
  .gas {
    fill: var(--gas-color);
    fill-opacity: 0.2;
  }
  .molecules {
    fill: var(--gas-color);
    fill-opacity: 0.74;
  }
  .piston-head,
  .handle {
    fill: var(--surface);
    stroke: var(--primary);
  }
  .bench,
  .cylinder-rails,
  .handle-lines,
  .work-flow path,
  .thermal-flow path,
  .axis,
  .grid,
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
  .thermal-flow text,
  .work-flow text {
    fill: var(--muted);
    font-size: 11.5px;
  }
  .work-flow path {
    stroke: var(--green);
  }
  .work-flow text:first-of-type {
    fill: var(--green);
    font-family: var(--mono);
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
  .thermal-flow path {
    stroke: var(--process-color);
  }
  .thermal-flow text:last-of-type {
    fill: var(--process-color);
    font-family: var(--mono);
  }
  .thermal-flow path,
  .work-flow path {
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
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
    padding: 7px 11px;
    border-bottom: 1px solid var(--border);
  }
  .state-readouts > div:not(:nth-child(3n)) {
    border-right: 1px solid var(--border);
  }
  .readouts span {
    display: block;
    margin-bottom: 3px;
    color: var(--muted);
    font-size: 11px;
    line-height: 1.3;
  }
  .readouts output {
    font-size: 15px;
  }
  [data-readout="stage-work"],
  [data-readout="net-work"] {
    color: var(--green);
  }
  .playback {
    padding: 7px 12px 9px;
    display: grid;
    gap: 5px;
    flex-shrink: 0;
  }
  .transport {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }
  .transport phy-button:first-of-type {
    min-width: 94px;
  }
  .plot-wrap {
    padding: 4px 8px;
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
    font: 11px var(--mono);
  }
  .vertex-name {
    fill: var(--text);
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
  .summary,
  .formula {
    flex-shrink: 0;
    border-top: 1px solid var(--border);
    padding: 9px 12px;
  }
  .totals {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px 6px;
    margin-top: 8px;
  }
  [data-readout="efficiency"] {
    color: var(--primary);
  }
  .formula {
    display: grid;
    gap: 4px;
    background: var(--bg);
  }
  .formula phy-math {
    font-size: 14px;
  }
  .formula phy-math::part(formula) {
    padding-bottom: 4px;
  }
`;
