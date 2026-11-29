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
    --middle: light-dark(#0f766e, #2dd4bf);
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
  .percentage {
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
  .panel-header small,
  .status {
    font-size: 10px;
    color: var(--muted);
  }
  .status.three {
    color: var(--middle);
  }
  .source-bar {
    display: grid;
    gap: 6px;
    padding: 10px 13px;
    border-bottom: 1px solid var(--border);
  }
  .section-label {
    font-size: 11px;
    color: var(--muted);
  }
  .segmented {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px;
    padding: 2px;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .seg-btn {
    padding: 5px 6px;
    border: 0;
    border-radius: calc(var(--radius) - 1px);
    background: transparent;
    color: var(--muted);
    font: 11px/1.2 var(--font);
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
  .controls {
    display: grid;
    gap: 9px;
    padding: 11px 13px;
  }
  .slider-block {
    display: grid;
    gap: 5px;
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
    font-size: 12.5px;
    color: var(--primary);
  }
  .control-label output.middle-val {
    color: var(--middle);
  }
  .limits {
    color: var(--muted);
    font: 10px/13px var(--mono);
  }
  .middle-toggle {
    padding-top: 2px;
  }
  .middle-toggle phy-checkbox {
    font-size: 11.5px;
  }
  .comparisons {
    display: grid;
    gap: 6px;
    padding: 10px 13px;
    border-top: 1px solid var(--border);
  }
  .comparisons h3 {
    font-size: 11px;
    color: var(--muted);
    font-weight: 500;
  }
  .comparison {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    min-height: 36px;
    padding: 5px 9px;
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
    display: flex;
    align-items: baseline;
    gap: 6px;
    min-width: 0;
  }
  .case strong {
    font-size: 11.5px;
    font-weight: 550;
    white-space: nowrap;
  }
  .case small {
    font-size: 10px;
    color: var(--muted);
    white-space: nowrap;
  }
  .percentage {
    font-size: 11.5px;
  }
  .tools {
    margin-top: auto;
    display: grid;
    gap: 7px;
    padding: 10px 13px;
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
  .stage {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 190px;
    background: radial-gradient(
      circle at 50% 48%,
      var(--surface) 0%,
      var(--bg) 78%
    );
    padding: 6px 12px 8px;
  }
  .stage-figure,
  .chart {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    min-height: 0;
    flex: 1;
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
    stroke-opacity: 0.72;
  }
  .middle-ring {
    stroke: var(--middle);
    stroke-opacity: 0.78;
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
  .trace-baseline,
  .chart-guide,
  .wave-trace,
  .wave-comb,
  .screen-reticle,
  .source-ring,
  .source-spoke {
    fill: none;
    vector-effect: non-scaling-stroke;
  }
  .bench,
  .grid-line {
    stroke: var(--border);
  }
  .optical-axis {
    stroke: var(--muted);
    stroke-opacity: 0.42;
    stroke-dasharray: 3 4;
  }
  .beam {
    stroke: var(--primary);
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .beam-middle {
    stroke: var(--middle);
  }
  .beam-muted {
    stroke: var(--muted);
    stroke-dasharray: 4 3;
  }
  .source-ring {
    stroke: var(--muted);
    stroke-width: 1.2;
    stroke-dasharray: 2 2;
  }
  .source-spoke {
    stroke: var(--text);
    stroke-opacity: 0.72;
    stroke-width: 1.3;
    stroke-linecap: round;
  }
  .wave-group.incident-unpol .wave-trace {
    stroke: var(--muted);
    stroke-width: 1.4;
  }
  .wave-group.incident-unpol.alt .wave-trace {
    stroke-dasharray: 3 3;
    stroke-opacity: 0.75;
  }
  .wave-group.incident-unpol .wave-comb {
    stroke: var(--muted);
    stroke-opacity: 0.3;
  }
  .wave-group.stage-1 .wave-trace {
    stroke: var(--text);
    stroke-opacity: 0.78;
    stroke-width: 1.85;
  }
  .wave-group.stage-1 .wave-comb {
    stroke: var(--text);
    stroke-opacity: 0.28;
  }
  .wave-group.stage-2 .wave-trace {
    stroke: var(--middle);
    stroke-width: 1.9;
  }
  .wave-group.stage-2 .wave-comb {
    stroke: var(--middle);
    stroke-opacity: 0.34;
  }
  .wave-group.stage-3 .wave-trace {
    stroke: var(--primary);
    stroke-width: 2;
  }
  .wave-group.stage-3 .wave-comb {
    stroke: var(--primary);
    stroke-opacity: 0.35;
  }
  .glass {
    fill: var(--surface);
    fill-opacity: 0.88;
    stroke: var(--border);
  }
  .glass-grooves {
    stroke: var(--border);
    stroke-opacity: 0.78;
  }
  .transmission-axis {
    stroke: var(--text);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .analyzer-filter .transmission-axis,
  .angle-arc {
    stroke: var(--primary);
  }
  .middle-filter .transmission-axis,
  .middle-arc {
    stroke: var(--middle);
  }
  .angle-arc {
    stroke-width: 1.5;
  }
  .reference-axis {
    stroke: var(--muted);
    stroke-opacity: 0.75;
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
    stroke-width: 1.3;
  }
  .middle-grip {
    fill: var(--middle);
  }
  .screen-glass {
    fill: #0f1520;
  }
  .screen-reticle {
    stroke: rgb(255 255 255 / 0.14);
    stroke-width: 1;
    stroke-dasharray: 3 3;
  }
  .analyzer-hit,
  .middle-hit {
    fill: transparent;
    cursor: grab;
    touch-action: none;
  }
  .analyzer-hit:active,
  .middle-hit:active {
    cursor: grabbing;
  }
  .optical-path:has(.analyzer-hit:hover) .analyzer-ring,
  .optical-path:has(.middle-hit:hover) .middle-ring {
    stroke-opacity: 1;
    stroke-width: 2;
  }
  .station-label {
    fill: var(--text);
    font-size: 13.5px;
    font-weight: 550;
  }
  .station-note,
  .beam-label,
  .chart-label {
    fill: var(--muted);
    font: 11px var(--mono);
  }
  .analyzer-note,
  .beam-out {
    fill: var(--primary);
  }
  .middle-note {
    fill: var(--middle);
  }
  .layer-controls {
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 0 13px;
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
    padding: 3px 9px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    font: 11px/1.3 var(--font);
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
  .readouts {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-top: 1px solid var(--border);
    background: var(--surface);
    flex-shrink: 0;
  }
  .readout {
    display: grid;
    gap: 3px;
    padding: 9px 12px;
    min-width: 0;
  }
  .readout + .readout {
    border-left: 1px solid var(--border);
  }
  .readout span {
    color: var(--muted);
    font-size: 10px;
    white-space: nowrap;
  }
  .readout output {
    font-size: 17px;
    line-height: 22px;
    font-weight: 500;
  }
  .readout.primary output {
    color: var(--primary);
  }
  .readout.regime output {
    font-family: var(--font);
    font-size: 13.5px;
  }
  .readout.regime.paradox output {
    color: var(--middle);
  }
  .angle-shortcuts {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
    padding: 8px 12px;
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .angle-pill {
    padding: 5px 6px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    font: 11.5px/1.2 var(--mono);
    cursor: pointer;
    text-align: center;
  }
  .angle-pill:hover {
    background: var(--subtle);
  }
  .angle-pill[aria-pressed="true"] {
    color: var(--primary);
    background: var(--primary-soft);
    border-color: var(--primary);
    font-weight: 600;
  }
  .angle-pill:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 1px;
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
  .chart-wrap {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    padding: 8px 11px 9px;
    gap: 5px;
  }
  .chart-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-shrink: 0;
  }
  .legend {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--muted);
    font-size: 10.5px;
    white-space: nowrap;
  }
  .legend span::before {
    content: "";
    display: inline-block;
    width: 13px;
    border-top: 2px solid var(--primary);
    margin: 0 4px 3px 0;
  }
  .legend .baseline::before {
    border-top: 2px dashed var(--muted);
  }
  .sample-actions {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .curve-area {
    fill: var(--primary-soft);
    fill-opacity: 0.65;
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
  .trace-baseline {
    stroke: var(--muted);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
    stroke-linejoin: round;
  }
  .comparison-dot {
    fill: var(--surface);
    stroke: var(--primary);
    stroke-width: 1.4;
  }
  .sample-dot {
    fill: var(--middle);
    stroke: var(--surface);
    stroke-width: 1.5;
  }
  .curve-marker {
    fill: var(--primary);
    stroke: var(--surface);
    stroke-width: 1.7;
  }
  .curve-hit {
    fill: transparent;
    cursor: ew-resize;
    touch-action: none;
  }
  .vector-panel {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    padding: 8px 12px 10px;
    gap: 8px;
  }
  .vector-diagram {
    display: block;
    width: 100%;
    height: auto;
    max-height: 192px;
    flex-shrink: 0;
  }
  .vec-circle,
  .vec-axis,
  .vec-analyzer-axis,
  .vec-perp,
  .vec-right-angle,
  .vec-incoming,
  .vec-parallel {
    fill: none;
    vector-effect: non-scaling-stroke;
  }
  .vec-circle {
    stroke: var(--border);
    stroke-dasharray: 3 3;
  }
  .vec-axis {
    stroke: var(--border);
  }
  .vec-analyzer-axis {
    stroke: var(--primary);
    stroke-opacity: 0.4;
    stroke-dasharray: 4 3;
  }
  .vec-perp {
    stroke: var(--muted);
    stroke-width: 1.3;
    stroke-dasharray: 3 3;
  }
  .vec-right-angle {
    stroke: var(--muted);
    stroke-width: 1.1;
  }
  .vec-incoming {
    stroke: var(--text);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .vec-parallel {
    stroke: var(--primary);
    stroke-width: 2.4;
    stroke-linecap: round;
  }
  .vec-head-ink {
    fill: var(--text);
  }
  .vec-head-primary,
  .vec-zero {
    fill: var(--primary);
  }
  .vec-k,
  .vec-v,
  .vec-note {
    font: 11px var(--mono);
    fill: var(--text);
  }
  .vec-k,
  .vec-note {
    fill: var(--muted);
    font-size: 10.5px;
  }
  .vec-v.primary {
    fill: var(--primary);
    font-weight: 600;
  }
  .stage-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;
  }
  .stage-table th,
  .stage-table td {
    padding: 6px 5px;
    border-bottom: 1px solid var(--border);
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .stage-table thead th {
    color: var(--muted);
    font-size: 10px;
    font-weight: 500;
    padding-top: 2px;
  }
  .stage-table th:first-child {
    text-align: left;
    font-weight: 500;
  }
  .stage-table tbody td {
    font-family: var(--mono);
  }
  .stage-table tbody tr.active th,
  .stage-table tbody tr.active td {
    color: var(--primary);
    background: var(--primary-soft);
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
    padding: 7px 12px 0;
  }
  .formula {
    display: grid;
    gap: 5px;
    padding: 9px 12px 11px;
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
    padding: 10px 12px 12px;
    display: grid;
    gap: 9px;
  }
  .explore-card {
    border: 1px solid var(--border);
    border-radius: 3px;
    padding: 10px 11px;
    display: grid;
    gap: 6px;
    background: var(--surface);
  }
  .explore-card h3 {
    font-size: 12px;
  }
  .explore-card p {
    font-size: 11px;
    line-height: 1.5;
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
    .readout {
      padding: 8px 10px;
    }
    .readout output {
      font-size: 15.5px;
      line-height: 20px;
    }
  }
  @media (max-height: 760px) {
    .source-bar {
      padding: 7px 12px;
      gap: 4px;
    }
    .controls {
      gap: 6px;
      padding: 8px 12px;
    }
    .slider-block {
      gap: 3px;
    }
    .comparisons {
      gap: 5px;
      padding: 8px 12px;
    }
    .comparison {
      min-height: 32px;
      padding: 4px 8px;
    }
    .tools {
      gap: 5px;
      padding: 8px 12px;
    }
    .readout {
      padding: 7px 10px;
    }
    .readout output {
      font-size: 15.5px;
      line-height: 20px;
    }
    .angle-shortcuts {
      padding: 6px 10px;
    }
    .vector-diagram {
      max-height: 162px;
    }
    .stage-table th,
    .stage-table td {
      padding: 4px 5px;
    }
    .support-tabs::part(tabs) {
      padding-top: 5px;
    }
    .formula {
      padding: 7px 12px 9px;
      gap: 3px;
    }
  }
  @media (max-height: 680px) {
    :host {
      overflow: auto;
      grid-template-rows: 38px minmax(540px, 1fr);
    }
  }
`;
