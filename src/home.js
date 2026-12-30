import { reducedMotion } from "./motion.js";
import { createElement, LockKeyhole } from "lucide";
import "./home.css";

const upcoming = [
  ["math", "Matematik", "Math"],
  ["letters", "Bokstäver", "Letters"],
  ["money", "Pengar", "Money"],
  ["globe", "Geografi", "Geography"],
  ["reading", "Läsning", "Reading"],
];

// A row of narrow fabric strips lets the wave travel away from the pole.
function flag() {
  const bands = Array.from(
    { length: 32 },
    (_, i) => `<i style="--i:${i}"></i>`,
  ).join("");
  return `<div class="flag"><span>${bands}</span></div>`;
}
function butterfly(color) {
  return `<svg class="butterfly" viewBox="-25 -20 50 40" fill="${color}" stroke="#512e42" stroke-width="1.6">
 ${[1, -1]
   .map(
     (side) => `<g transform="scale(${side} 1)"><g class="wing">
 <path d="M0 4C8 -21 29 -22 18 -4Q16 0 12 1C24 7 11 22 3 10Z"/>
 <path d="M1 4L13 1M1 3L15 -10M0 -3Q2 -12 6 -12" fill="none" stroke-width="1"/>
 <circle cx="17" cy="-10" r="2" fill="white" stroke="none"/>
 </g></g>`,
   )
   .join("")}
 <ellipse rx="1.6" ry="7" fill="#512e42"/></svg>`;
}
export function home(main, exercises, t) {
  const lock = createElement(LockKeyhole).outerHTML;
  main.innerHTML = `
 <div class="schoolyard" aria-hidden="true">
 <img class="cloud left" src="./home/cloud.webp" alt="">
 <img class="cloud right" src="./home/cloud.webp" alt="">
 ${flag()}
 ${butterfly("#ff9137")}${butterfly("#bd8eff")}
 </div>
 <h1>${t("Vad vill du öva på idag?", "What would you like to practise?")}</h1>
 <div class="subjects">
 ${exercises
   .map(
     (ex) => `<a class="subject" href="#/${ex.route ?? ex.id}">
 <span class="picture" aria-hidden="true">${ex.art?.(t) ?? ""}</span>
 ${ex.name(t)}</a>`,
   )
   .join("")}
 ${upcoming
   .filter(([id]) => !exercises.some((ex) => ex.id === id))
   .map(
     ([id, sv, en]) => `
 <button class="subject" disabled aria-label="${t(sv, en)}, ${t("kommer snart", "coming soon")}">
 <span class="picture"><img src="./home/${id}.webp" alt=""></span>
 ${t(sv, en)}${lock}</button>`,
   )
   .join("")}
 </div>`;

  for (const link of main.querySelectorAll("a.subject")) {
    link.onclick = async (event) => {
      if (
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        reducedMotion()
      )
        return;
      event.preventDefault();
      if (link.dataset.opening) return;
      link.dataset.opening = "true";
      await link.animate(
        [
          { transform: "scale(.94)" },
          { transform: "scale(1.04)" },
          { transform: "scale(1)" },
        ],
        { duration: 190, easing: "ease-out" },
      ).finished;
      if (link.isConnected) location.hash = link.hash;
    };
  }
}
