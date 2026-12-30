import { load, save } from "./history.js";

const system = matchMedia("(prefers-reduced-motion: reduce)");
let enabled = load("animations", true) !== false;
export const reducedMotion = () => system.matches || !enabled;
function apply() {
  document.documentElement.classList.toggle("reduce-motion", reducedMotion());
}
system.addEventListener("change", apply);
apply();

export function bindAnimations(input) {
  input.checked = enabled;
  input.onchange = () => {
    enabled = input.checked;
    save("animations", enabled);
    apply();
  };
}
