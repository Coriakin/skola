import { bindCrew } from "./crew.js";
import { coast } from "./coast.js";
import { reducedMotion } from "../motion.js";
import "./sea.css";
import { bindKitten } from "./kitten.js";
const fish = `<svg viewBox="0 0 52 36" aria-hidden="true"><path fill="#ffb628" stroke="#e9781e" stroke-width="2" d="M14 15Q30 -6 49 18Q31 42 14 21L3 28L5 18L3 8Z"/><path d="M33 8Q26 18 33 28" stroke="#fff4c9" stroke-width="4" fill="none"/><circle cx="40" cy="16" r="3" fill="#163456"/></svg>`;
const sparkle = `<svg viewBox="0 0 40 40"><path fill="#ffce36" stroke="white" stroke-width="2" d="M20 1Q22 18 39 20Q22 22 20 39Q18 22 1 20Q18 18 20 1Z"/></svg>`;
const heart = `<svg viewBox="0 0 40 40"><path fill="#ff4764" stroke="white" stroke-width="2" d="M20 36C-18 12 11 -6 20 10C29 -6 58 12 20 36Z"/></svg>`;
const duration = 1800;
// Start one clip directly from the answer tap for iPad Safari. The final
// clip includes the same meal, then the cheer at the 1800 ms transition.
const finalMeal = new Audio("./final-meal.mp3");
finalMeal.preload = "auto";
const meal = new Audio("./meal.mp3");
meal.preload = "auto";
let kitten, crew, eater, mealTimer;
export const sea = {
  mount(root, options) {
    root.innerHTML = `${coast}<div class="dock" style="--meal:${duration}ms"></div><div class="boat" style="--meal:${duration}ms">
      <div class="boat-art">
      <div class="kitten">
        <img src="./cat.webp" alt="">
        <img class="face blink" src="./chew.webp" alt="">
        <img class="face chew" src="./chew.webp" alt="">
        <img class="face lick" src="./lick.webp" alt="">
        <img class="face wink" src="./wink.webp" alt="">
        <img class="shades" src="./shades.webp" alt="">
        <div class="catch">${fish}</div>
      </div>
      <img class="heart-cat" src="./heart-cat.webp" alt="">
      <div class="heart-stream" aria-hidden="true">${heart.repeat(6)}</div>
      <div class="delight">${sparkle}${heart}${sparkle}</div>
      <div class="affection" aria-hidden="true">${heart}${heart}${heart}</div>
      </div>
      <button class="pet" type="button"></button>
    </div>`;
    kitten = bindKitten(root.querySelector(".boat"), options);
    crew = bindCrew(root, kitten, fish, heart);
  },
  arrive(done) {
    crew.arrive(done);
  },
  localize(t) {
    crew.start(t);
    document
      .querySelector(".pet")
      .setAttribute("aria-label", t("Klappa katten", "Pet the kitten"));
  },
  setFinished(finished) {
    if (!finished) finalMeal.pause();
    document.querySelector(".boat").classList.toggle("finished", finished);
  },
  reset() {
    clearTimeout(mealTimer);
    eater?.classList.remove("happy");
    kitten.reset();
  },
  score(done, total) {
    return (
      fish +
      `<strong>${done} / ${total}</strong><div class="track"><div style="width:${(100 * done) / total}%"></div></div>`
    );
  },
  stopSound() {
    meal.pause();
    finalMeal.pause();
    kitten.mute();
  },
  reward({ soundEnabled, final }) {
    if (soundEnabled) {
      const clip = final ? finalMeal : meal;
      clip.currentTime = 0;
      // A blocked or missing sound must never interrupt the round.
      clip.play().catch(() => {});
    }
    const boat = crew.active() ?? document.querySelector(".boat");
    eater = boat;
    if (reducedMotion()) return soundEnabled ? duration : 900;
    boat.classList.remove("happy");
    void boat.offsetWidth;
    boat.classList.add("happy");
    mealTimer = setTimeout(() => boat.classList.remove("happy"), duration);
    return duration;
  },
};
