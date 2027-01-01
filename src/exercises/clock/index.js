import { Clock } from "lucide";
import {
  defaults,
  generate,
  validConfig,
  validAttempt,
  words,
} from "./questions.js";
import { dial, bindDial } from "./dial.js";
const times = (t) => [
  t("Hel timme", "On the hour"),
  t("Kvart över", "Quarter past"),
  t("Halv timme", "Half past"),
  t("Kvart i", "Quarter to"),
];
function mode(key, t) {
  return key === "read"
    ? t("Läs av klockan", "Read the clock")
    : t("Ställ klockan", "Set the clock");
}
export default {
  id: "clock",
  route: "klockan",
  icon: Clock,
  invalidMessage: (t) =>
    t(
      "Välj minst en fråga och en tid.",
      "Choose at least one question and time.",
    ),
  summary({ read, set, minutes }, t) {
    const n = read + set;
    const count =
      n === 1 ? t("1 fråga", "1 question") : n + t(" frågor", " questions");
    const labels = times(t);
    const selected =
      minutes.length === 4
        ? t(
            "Hela timmar, halvtimmar och kvartar",
            "Hours, half hours and quarters",
          )
        : minutes.map((m) => labels[m / 15]).join(", ");
    return count + " · " + selected;
  },
  art: (t) =>
    `<span class="clock-art"><img src="./home/peek.webp" alt="">${dial(150, false, t)}</span>`,
  name: (t) => t("Klockan", "Clock"),
  defaults,
  validConfig,
  validAttempt,
  generate,
  mode,
  format: words,
  fields(config, t) {
    return `<fieldset><legend>${t("Antal frågor", "Question counts")}</legend>
 ${["read", "set"].map((key) => `<label>${mode(key, t)}<input name="${key}" type="number" min="0" max="20" required value="${config[key]}"></label>`).join("")}</fieldset>
 <fieldset><legend>${t("Tider att öva på", "Times to practise")}</legend><div class="times">${times(
   t,
 )
   .map(
     (text, i) =>
       `<label><input type="checkbox" name="minutes" value="${15 * i}" ${config.minutes.includes(15 * i) ? "checked" : ""}>${text}</label>`,
   )
   .join("")}</div></fieldset>`;
  },
  parse(data) {
    const read = Number(data.get("read")),
      set = Number(data.get("set")),
      minutes = data.getAll("minutes").map(Number);
    const config = { read, set, minutes };
    return validConfig(config) ? config : null;
  },
  mount(root, q, { t, lang, submit, help }) {
    const read = q.mode === "read",
      label = (x) => words(x, lang);
    let value = q.start;
    root.innerHTML = `<h1><span>${read ? t("Hur mycket är klockan?", "What time is it?") : mode("set", t)}</span><span class="retry" role="alert"></span></h1>
 <div class="game">${dial(read ? q.answer : value, !read, t)}
 <section>${
   read
     ? q.choices
         .map(
           (x, i) =>
             `<button class="choice"><b>${"ABCD"[i]}</b>${label(x)}</button>`,
         )
         .join("")
     : `<div class="target">${label(q.answer)}</div><p>${t("Dra visarna till rätt tid.", "Drag the hands to the right time.")}</p><div class="steps"><button id="plusHour">${t("+1 timme", "+1 hour")}</button><button id="plusMinute">+15 min</button></div><button class="primary" id="check">${t("Kolla svaret", "Check answer")}</button>`
 }
 <div class="feedback" role="status"></div></section></div>
 <button id="hint">${help} ${t("Ledtråd", "Hint")}</button>`;
    const feedback = root.querySelector(".feedback");
    const retry = root.querySelector(".retry");
    function clearFeedback() {
      retry.textContent = "";
      feedback.textContent = "";
      root.querySelector("#check")?.classList.remove("retrying");
    }
    function check(x, button) {
      clearFeedback();
      const correct = x === q.answer;
      if (correct) {
        button.classList.add("correct");
        root.inert = true;
      } else if (read) {
        button.disabled = true;
        button.classList.add("wrong");
      }
      if (correct) feedback.textContent = t("Helt rätt!", "Well done!");
      else {
        retry.textContent = t("Försök igen!", "Try again!");
        if (!read) button.classList.add("retrying");
        const pressed = read ? button : retry;
        if (!document.documentElement.classList.contains("reduce-motion"))
          pressed.animate(
            [0, -7, 6, -4, 3, 0].map((x) => ({
              transform: `translateX(${x}px)`,
            })),
            { duration: 380 },
          );
      }
      submit(x, correct);
    }
    root
      .querySelectorAll(".choice")
      .forEach((btn, i) => (btn.onclick = () => check(q.choices[i], btn)));
    if (!read) {
      const advance = bindDial(root.querySelector(".dial"), value, (x) => {
        value = x;
        clearFeedback();
      });
      root.querySelector("#plusHour").onclick = () => advance(true, 1);
      root.querySelector("#plusMinute").onclick = () => advance(false, 1);
      const btn = root.querySelector("#check");
      btn.onclick = () => check(value, btn);
    }
    root.querySelector("#hint").onclick = () => {
      clearFeedback();
      const n = (q.answer % 60) / 5 || 12;
      feedback.textContent =
        t("Blå på " + n + " betyder ", "Blue at " + n + " means ") +
        times(t)[(q.answer % 60) / 15].toLowerCase() +
        ".";
    };
  },
};
