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
    --screen-base: #10141b;
  }
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  h1,
  h2,
  h3,
  p,
  dl,
  dd {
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
    font-size: 12.5px;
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
  dd {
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
  .lab {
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
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .panel-heading small,
  .status {
    font-size: 10px;
    color: var(--muted);
  }
  .parameters {
    display: grid;
    gap: 12px;
    padding: 12px 13px;
  }
  .parameter {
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
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
  }
  .wavelength-dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.16);
  }
  .limits {
    color: var(--muted);
    font: 10px/13px var(--mono);
  }
  .reference-controls {
    display: grid;
    gap: 8px;
    padding: 10px 13px;
    border-top: 1px solid var(--border);
  }
  .reference-controls phy-button {
    display: block;
    min-width: 0;
  }
  .slit-presets {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
  }
  .derived-metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    padding: 10px 13px;
    border-top: 1px solid var(--border);
  }
  .derived-cell {
    display: grid;
    gap: 3px;
    min-width: 0;
  }
  .derived-cell span {
    color: var(--muted);
    font-size: 10px;
    white-space: nowrap;
  }
  .derived-cell output {
    font-size: 12px;
    font-weight: 500;
  }
  .parameter-footer {
    margin-top: auto;
    padding: 10px 13px;
    display: grid;
    gap: 7px;
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .parameter-footer phy-button {
    display: block;
  }
  .parameter-footer small {
    font-size: 10px;
    line-height: 1.45;
  }
  phy-button {
    font-size: 11px;
    white-space: nowrap;
  }
  .screen-content {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 180px;
    padding: 8px 12px;
    background: radial-gradient(
      circle at 50% 48%,
      var(--surface) 0%,
      var(--bg) 78%
    );
  }
  .screen-frame,
  .chart-frame {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-rows: minmax(0, 1fr);
  }
  .fringe-screen,
  .intensity-chart {
    display: block;
    width: 100%;
    height: 100%;
    min-height: 0;
    user-select: none;
  }
  .screen-base {
    fill: var(--screen-base);
  }
  .optic-axis {
    stroke: var(--border);
    stroke-width: 1;
    stroke-dasharray: 4 4;
  }
  .optic-wave {
    stroke-width: 1.5;
    stroke-opacity: 0.72;
  }
  .optic-ray {
    stroke-width: 1.25;
    stroke-dasharray: 4 3;
    stroke-opacity: 0.78;
  }
  .optic-barrier {
    fill: none;
    stroke: var(--text);
    stroke-width: 3;
    stroke-linecap: square;
  }
  .optic-screen {
    stroke: var(--muted);
    stroke-width: 2;
  }
  .optic-lobe {
    stroke-width: 4;
    stroke-linecap: round;
    stroke-opacity: 0.92;
  }
  .optic-caption {
    fill: var(--muted);
    font: 11px var(--mono);
  }
  .strip-label {
    fill: var(--text);
    font-size: 13px;
    font-weight: 550;
  }
  .strip-meta {
    fill: var(--muted);
    font: 11.5px var(--mono);
  }
  .axis-label {
    fill: var(--muted);
    font: 10.5px var(--mono);
  }
  .fringe-screen .axis-label {
    font-size: 11.5px;
  }
  .axis,
  .grid-line,
  .probe-light,
  .chart-probe,
  .minima-on-screen,
  .width-bracket,
  .trace {
    fill: none;
    vector-effect: non-scaling-stroke;
  }
  .axis {
    stroke: var(--muted);
  }
  .grid-line {
    stroke: var(--border);
  }
  .minima-on-screen {
    stroke: #d6dbe5;
    stroke-dasharray: 3 2;
  }
  .width-bracket,
  .trace.current {
    stroke: var(--primary);
  }
  .reference .width-bracket,
  .trace.reference {
    stroke: var(--muted);
    stroke-dasharray: 4 3;
  }
  .trace {
    stroke-width: 1.8;
    stroke-linejoin: round;
  }
  .central-region {
    fill: var(--primary-soft);
  }
  .probe-light {
    stroke: #f0f3f8;
    stroke-dasharray: 3 3;
  }
  .probe-indicator {
    fill: var(--text);
  }
  .chart-probe {
    stroke: var(--muted);
    stroke-dasharray: 2 3;
  }
  .reading.current {
    fill: var(--primary);
  }
  .reading.reference {
    fill: var(--surface);
    stroke: var(--muted);
    stroke-width: 1.5;
  }
  .position-hit {
    fill: transparent;
    cursor: ew-resize;
    touch-action: none;
  }
  .layer-controls {
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 0 13px;
    border-top: 1px solid var(--border);
    background: var(--surface);
    font-size: 11px;
    color: var(--muted);
    white-space: nowrap;
    flex-shrink: 0;
  }
  .layers {
    display: flex;
    align-items: center;
    gap: 14px;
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
  .readout.primary output,
  .widths dl > div:first-child dd {
    color: var(--primary);
  }
  .timeline {
    height: 40px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 13px;
    border-top: 1px solid var(--border);
    color: var(--muted);
    font: 10px var(--mono);
    flex-shrink: 0;
  }
  .timeline phy-slider {
    flex: 1;
    min-width: 0;
  }
  .timeline span,
  .timeline output {
    white-space: nowrap;
  }
  .time-label {
    color: var(--text);
    padding-left: 10px;
    border-left: 1px solid var(--border);
    min-width: 82px;
    text-align: end;
  }
  .shortcuts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    padding: 8px 12px;
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .shortcuts phy-button {
    display: block;
  }
  .shortcut-sub {
    margin-left: 5px;
    font: 10px var(--mono);
    color: var(--muted);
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
  .chart-content {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    padding: 8px 11px 6px;
    gap: 4px;
  }
  .legend {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
    color: var(--muted);
    font-size: 10.5px;
  }
  .legend span::before {
    content: "";
    display: inline-block;
    width: 15px;
    border-top: 2px solid var(--primary);
    margin: 0 5px 3px 0;
  }
  .legend .reference::before {
    border-top: 2px dashed var(--muted);
  }
  .widths {
    padding: 9px 13px;
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .widths dl {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 6px 0 5px;
  }
  .widths dl > div {
    display: grid;
    gap: 2px;
  }
  dt {
    color: var(--muted);
    font-size: 10.5px;
  }
  dd {
    font-size: 13.5px;
  }
  .orders-panel {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    padding: 10px 12px;
    gap: 10px;
  }
  .orders-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11.5px;
  }
  .orders-table th,
  .orders-table td {
    padding: 8px 6px;
    border-bottom: 1px solid var(--border);
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .orders-table thead th {
    color: var(--muted);
    font-size: 10px;
    font-weight: 500;
    padding-top: 2px;
  }
  .orders-table th:first-child {
    text-align: left;
    font-weight: 500;
  }
  .orders-table tbody td {
    font-family: var(--mono);
    font-size: 11px;
  }
  .order-row.clickable {
    cursor: pointer;
    transition: background-color 120ms ease;
  }
  .order-row.clickable:hover {
    background: var(--bg);
  }
  .order-row[data-active] {
    background: var(--primary-soft);
  }
  .order-row[data-active] th,
  .order-row[data-active] td {
    color: var(--primary);
  }
  .order-row.disabled {
    opacity: 0.45;
  }
  .panel-hint {
    font-size: 10.5px;
    line-height: 1.5;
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
  .model-formula {
    padding: 9px 12px 11px;
    background: var(--bg);
    display: grid;
    gap: 5px;
  }
  .model-formula phy-math {
    display: block;
    font-size: 13px;
  }
  .model-formula phy-math::part(formula) {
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
  .explore-hint {
    font-size: 11px;
    line-height: 1.5;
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
    .lab {
      grid-template-columns: 224px minmax(420px, 1fr) 334px;
    }
    .subtitle {
      display: none;
    }
    .layer-hint {
      display: none;
    }
    .readout {
      padding: 8px 10px;
    }
    .readout output {
      font-size: 15.5px;
      line-height: 20px;
    }
    .shortcut-sub {
      display: none;
    }
  }
  @media (max-height: 760px) {
    .parameters {
      gap: 7px;
      padding: 8px 12px;
    }
    .parameter {
      gap: 3px;
    }
    .reference-controls {
      gap: 6px;
      padding: 8px 12px;
    }
    .derived-metrics {
      padding: 7px 12px;
      gap: 6px;
    }
    .parameter-footer {
      padding: 8px 12px;
      gap: 5px;
    }
    .readout {
      padding: 7px 10px;
    }
    .readout output {
      font-size: 15.5px;
      line-height: 20px;
    }
    .timeline {
      height: 36px;
    }
    .shortcuts {
      padding: 6px 10px;
    }
    .widths {
      padding: 7px 12px;
    }
    .widths dl {
      margin: 4px 0 3px;
    }
    .orders-table th,
    .orders-table td {
      padding: 6px 5px;
    }
    .support-tabs::part(tabs) {
      padding-top: 5px;
    }
    .model-formula {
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
