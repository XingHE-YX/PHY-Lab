import { css } from "lit";

export const styles = css`
  :host {
    display: grid;
    grid-template-rows: 38px minmax(0, 1fr);
    gap: 10px;
    height: 100%;
    min-height: 575px;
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
    letter-spacing: -0.35px;
  }
  h2,
  h3 {
    font-size: 13px;
    font-weight: 550;
  }
  p {
    color: var(--muted);
    font-size: 12px;
    line-height: 1.5;
  }
  output,
  .percentage {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .heading {
    align-self: center;
  }
  .workbench {
    display: grid;
    grid-template-columns: 238px minmax(0, 1fr) 350px;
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
    min-height: 42px;
    padding: 0 13px;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .panel-header > span {
    color: var(--muted);
    font-size: 11px;
  }
  .controls,
  .comparisons,
  .tools {
    display: grid;
    gap: 8px;
    padding: 13px;
  }
  .control-label,
  .limits {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;
  }
  .control-label output {
    font-size: 15px;
    color: var(--primary);
  }
  .limits {
    color: var(--muted);
    font: 11px/14px var(--mono);
  }
  .comparisons,
  .tools {
    border-top: 1px solid var(--border);
  }
  .comparisons h3 {
    margin-bottom: 2px;
  }
  .comparison {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 53px;
    padding: 7px 10px;
    font: inherit;
    text-align: left;
    color: var(--text);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    cursor: pointer;
  }
  .comparison:hover {
    background: var(--subtle);
  }
  .comparison[aria-pressed="true"] {
    color: var(--primary);
    background: var(--primary-soft);
    border-color: var(--primary);
  }
  .comparison:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
  .case {
    display: grid;
    gap: 3px;
  }
  .case strong {
    font-size: 12px;
    font-weight: 550;
  }
  .case small {
    font-size: 11px;
    color: var(--muted);
  }
  .percentage {
    font-size: 13px;
  }
  .tools {
    margin-top: auto;
  }
  .stage {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    background: var(--bg);
    padding: 8px 12px 12px;
  }
  .stage-figure,
  .chart-wrap,
  .chart {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    min-height: 0;
  }
  .stage-figure,
  .chart-wrap {
    flex: 1;
  }
  .stage > p {
    text-align: center;
  }
  .optical-path,
  .curve {
    display: block;
    width: 100%;
    height: 100%;
    min-height: 0;
    user-select: none;
  }
  .mount,
  .ring,
  .screen-frame {
    fill: var(--subtle);
    stroke: var(--border);
    vector-effect: non-scaling-stroke;
  }
  .ring {
    stroke-width: 1.4;
  }
  .analyzer-ring {
    stroke: var(--primary);
    stroke-opacity: 0.68;
  }
  .bench,
  .optical-axis,
  .beam,
  .rim-tick,
  .glass-grooves,
  .transmission-axis,
  .reference-axis,
  .angle-arc,
  .grid-line,
  .chart-axis,
  .trace,
  .chart-guide {
    fill: none;
    vector-effect: non-scaling-stroke;
  }
  .bench,
  .grid-line {
    stroke: var(--border);
  }
  .optical-axis {
    stroke: var(--muted);
    stroke-opacity: 0.45;
    stroke-dasharray: 3 4;
  }
  .beam {
    stroke: var(--primary);
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .glass {
    fill: var(--surface);
    stroke: var(--border);
  }
  .glass-grooves {
    stroke: var(--border);
    stroke-opacity: 0.78;
  }
  .transmission-axis {
    stroke: var(--text);
    stroke-width: 2;
  }
  .analyzer-ring ~ g .transmission-axis,
  .angle-arc {
    stroke: var(--primary);
  }
  .angle-arc {
    stroke-width: 1.5;
  }
  .reference-axis {
    stroke: var(--muted);
    stroke-opacity: 0.8;
    stroke-dasharray: 3 4;
  }
  .rim-tick {
    stroke: var(--border);
  }
  .rim-tick.major {
    stroke: var(--muted);
  }
  .rim-grip {
    fill: var(--primary);
    stroke: var(--surface);
    stroke-width: 1.25;
  }
  .screen-glass {
    fill: #141b27;
  }
  .transmitted-spot {
    fill: #d9e9ff;
  }
  .analyzer-hit {
    fill: transparent;
    cursor: grab;
    touch-action: none;
  }
  .analyzer-hit:active {
    cursor: grabbing;
  }
  .optical-path:has(.analyzer-hit:hover) .analyzer-ring {
    stroke-opacity: 1;
    stroke-width: 2;
  }
  .station-label {
    fill: var(--text);
    font-size: 15px;
    font-weight: 550;
  }
  .station-note,
  .beam-label,
  .chart-label {
    fill: var(--muted);
    font: 11.5px var(--mono);
  }
  .readouts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .readouts > div {
    display: grid;
    gap: 5px;
    padding: 12px 13px;
  }
  .readouts > div + div {
    border-left: 1px solid var(--border);
  }
  .readouts span {
    color: var(--muted);
    font-size: 12px;
  }
  .readouts output {
    font-size: 21px;
  }
  .readouts > div:first-child output {
    color: var(--primary);
  }
  .chart-wrap {
    padding: 12px;
  }
  .chart {
    max-height: 520px;
    margin-block: auto;
    height: 100%;
  }
  .chart-axis,
  .chart-guide {
    stroke: var(--muted);
  }
  .chart-guide {
    stroke-dasharray: 3 4;
  }
  .trace {
    stroke: var(--primary);
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .comparison-dot {
    fill: var(--surface);
    stroke: var(--primary);
    stroke-width: 1.5;
  }
  .curve-marker {
    fill: var(--primary);
    stroke: var(--surface);
    stroke-width: 1.7;
  }
  .formula {
    display: grid;
    gap: 6px;
    flex-shrink: 0;
    padding: 13px;
    border-top: 1px solid var(--border);
    background: var(--bg);
  }
  .formula phy-math {
    font-size: 15px;
  }
  .formula phy-math::part(formula) {
    padding-bottom: 4px;
  }
`;
