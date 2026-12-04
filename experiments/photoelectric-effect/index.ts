import type {
  ExperimentContext,
  ExperimentInstance,
} from "../../src/infra/platform/protocols/v2";
import { PhotoelectricExperiment } from "./experiment";

export async function mount(
  context: ExperimentContext,
): Promise<ExperimentInstance> {
  const tag = `phy-photoelectric-effect-${context.buildId}`;
  if (!customElements.get(tag))
    customElements.define(tag, PhotoelectricExperiment);
  const element = document.createElement(tag) as PhotoelectricExperiment;
  element.initialize(context);
  context.signal.addEventListener("abort", element.pause, { once: true });
  return {
    element,
    update(next) {
      element.locale = next.locale;
    },
    pause: element.pause,
    snapshot: () => element.snapshot(),
    dispose() {
      context.signal.removeEventListener("abort", element.pause);
      element.pause();
      element.remove();
    },
  };
}
