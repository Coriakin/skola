import "@fontsource-variable/nunito";
import "@fontsource-variable/fredoka";
import "./style.css";
import { bindAnimations } from "./motion.js";
import { home } from "./home.js";
import {
  createElement,
  House,
  ChevronRight,
  ArrowLeft,
  Settings,
  UsersRound,
  Lightbulb,
  X,
  Volume2,
  VolumeX,
} from "lucide";
import { celebrate } from "./celebration.js";
import { isDevShortcut } from "./shortcuts.js";
import clock from "./exercises/clock/index.js";
import { sea } from "./themes/sea.js";
import {
  load,
  save,
  record,
  report,
  pause,
  resume,
  takeTime,
} from "./history.js";
const exercises = [clock];
const theme = sea;
const $ = (selector) => document.querySelector(selector);
const main = $("main"),
  dialog = $("dialog");
const icon = (node) => createElement(node).outerHTML;
let lang = load("lang", "sv") === "en" ? "en" : "sv";
const t = (sv, en) => (lang === "sv" ? sv : en);
let ex;
let soundEnabled = load("sound", true) !== false;
function updateSound() {
  const button = $("#sound");
  button.innerHTML = icon(soundEnabled ? Volume2 : VolumeX);
  button.setAttribute("aria-label", t("Ljudeffekter", "Sound effects"));
  button.setAttribute("aria-pressed", String(soundEnabled));
  button.title = soundEnabled
    ? t("Stäng av ljud", "Mute")
    : t("Slå på ljud", "Unmute");
}
$("#sound").onclick = () => setSound(!soundEnabled);
function setSound(enabled) {
  soundEnabled = enabled;
  if (!soundEnabled) theme.stopSound?.();
  save("sound", soundEnabled);
  updateSound();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    theme.stopSound?.();
    theme.reset?.();
  }
});
let questions,
  index,
  session,
  busy = false;
let playing = false;
theme.mount($("#scene"), {
  soundEnabled: () => soundEnabled,
  canPlay: () => !busy && !dialog.open && !document.hidden,
  onPlaying(active) {
    if (playing === active) return;
    playing = active;
    syncTimer();
  },
});
function score() {
  $("#score").innerHTML = theme.score(index, questions.length);
  $("#score").setAttribute(
    "aria-label",
    index + t(" av ", " of ") + questions.length,
  );
}
let stopCelebration, rewardTimer;
function isHome() {
  return document.body.classList.contains("home");
}
function navigate() {
  const target = exercises.find(
    (x) => location.hash === "#/" + (x.route ?? x.id),
  );
  if (dialog.open) dialog.close();
  if (target) ex = target;
  document.body.classList.toggle("home", !target);
  start();
}
window.addEventListener("hashchange", navigate);
function settingsFor(item) {
  const saved = load(item.id, item.defaults);
  return item.validConfig(saved) ? saved : item.defaults;
}
function start() {
  clearTimeout(rewardTimer);
  busy = false;
  pause();
  theme.stopSound?.();
  stopCelebration?.();
  stopCelebration = undefined;
  theme.setFinished?.(false);
  theme.reset?.();
  updateSound();
  document.documentElement.lang = lang;
  theme.localize?.(t);
  $("#parents").innerHTML =
    icon(UsersRound) + "<span>" + t("Föräldrar", "Parents") + "</span>";
  $("#parents").setAttribute("aria-label", t("Föräldrar", "Parents"));
  $("#settings").innerHTML = icon(Settings);
  $("#settings").setAttribute("aria-label", t("Inställningar", "Settings"));
  $("#home").innerHTML = icon(House);
  $("#home").setAttribute("aria-label", t("Startsida", "Home"));
  main.inert = false;
  window.scrollTo(0, 0);
  if (isHome()) {
    document.title = "Solskola";
    return home(main, exercises, t);
  }
  document.title = ex.name(t) + " · Solskola";
  questions = ex.generate(settingsFor(ex));
  session = { id: Date.now(), exercise: ex.id, total: questions.length };
  index = 0;
  score();
  show();
}
function show() {
  main.inert = false;
  takeTime();
  if (index === questions.length) {
    main.innerHTML = `<div class="finish"><h1>${t("Bra jobbat!", "Great job!")}</h1><p>${t("Du klarade alla frågor!", "You solved every question!")}</p><button class="primary">${t("Spela igen", "Play again")}</button></div>`;
    $(".finish button").onclick = start;
    theme.setFinished?.(true);
    theme.arrive?.(index);
    stopCelebration = celebrate();
    return;
  }
  ex.mount(main, questions[index], { t, lang, submit, help: icon(Lightbulb) });
  theme.arrive?.(index);
  resume();
}
function submit(value, correct) {
  if (busy) return;
  theme.reset?.();
  const { answer, mode } = questions[index];
  const ms = takeTime();
  if (session) record(session, { index, mode, answer, value, correct, ms });
  if (!correct) {
    resume();
    return;
  }
  busy = true;
  index++;
  score();
  const rewardDuration = theme.reward({
    soundEnabled,
    final: index === questions.length,
  });
  rewardTimer = setTimeout(() => {
    busy = false;
    show();
  }, rewardDuration ?? 1400);
}
function syncTimer() {
  if (
    isHome() ||
    playing ||
    dialog.open ||
    document.hidden ||
    busy ||
    index === questions.length
  )
    pause();
  else resume();
}
document.addEventListener("visibilitychange", syncTimer);
dialog.onclose = syncTimer;
function open(title, body) {
  theme.reset?.();
  pause();
  dialog.innerHTML = `<button class="close" aria-label="${t("Stäng", "Close")}">${icon(X)}</button><h2 id="heading">${title}</h2>${body}`;
  $(".close").onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
$("#parents").onclick = () => {
  if (busy) return;
  open(t("Föräldrar", "Parents"), report(exercises, t, lang));
  if ($("#clear"))
    $("#clear").onclick = () => {
      if (
        confirm(t("Radera alla sparade svar?", "Delete all saved answers?"))
      ) {
        save("history", []);
        dialog.close();
      }
    };
};
$("#settings").onclick = () => {
  if (busy) return;
  if (isHome()) generalSettings();
  else exerciseSettings(ex);
};

function generalSettings(returnTo) {
  open(
    t("Inställningar", "Settings"),
    `
    <fieldset class="general"><legend>${t("Allmänt", "General")}</legend>
      <label>${t("Språk", "Language")}<select name="lang"><option value="sv">Svenska</option><option value="en">English</option></select></label>
      <label>${t("Ljudeffekter", "Sound effects")}<input type="checkbox" name="sound" role="switch"></label>
      <label>${t("Animationer", "Animations")}<input type="checkbox" name="animations" role="switch"></label>
      <small>${t("Enheten har minskad rörelse aktiverad.", "Your device has reduced motion enabled.")}</small>
    </fieldset>
    <fieldset><legend>${t("Övningar", "Exercises")}</legend>
    ${exercises
      .map(
        (item) => `<button class="exercise-settings">
      ${item.icon ? icon(item.icon) : ""}
      <span>${item.name(t)}<small>${item.summary?.(settingsFor(item), t) ?? ""}</small></span>
      ${icon(ChevronRight)}</button>`,
      )
      .join("")}
    </fieldset>`,
  );
  const language = $("[name=lang]");
  language.value = lang;
  language.onchange = () => {
    lang = language.value;
    save("lang", lang);
    start();
    generalSettings();
    $("[name=lang]").focus();
  };
  const sound = $("[name=sound]");
  sound.checked = soundEnabled;
  sound.onchange = () => setSound(sound.checked);
  bindAnimations($("[name=animations]"));
  dialog.querySelectorAll(".exercise-settings").forEach((button, i) => {
    button.onclick = () => exerciseSettings(exercises[i]);
    if (exercises[i] === returnTo) button.focus();
  });
}

function exerciseSettings(item) {
  const fromHome = isHome();
  const back = fromHome
    ? `<button class="back" aria-label="${t("Tillbaka", "Back")}">${icon(ArrowLeft)}</button>`
    : "";
  open(
    back + item.name(t),
    `<form>
    ${item.fields(settingsFor(item), t)}
    <p role="alert"></p>
    <button class="primary">${fromHome ? t("Spara", "Save") : t("Starta ny runda", "Start new round")}</button></form>`,
  );
  if (fromHome) {
    $(".back").onclick = () => generalSettings(item);
    $(".back").focus();
  }
  const form = $("form");
  form.onsubmit = (event) => {
    event.preventDefault();
    const config = item.parse(new FormData(form));
    if (!config) {
      $("form p").textContent = item.invalidMessage(t);
      return;
    }
    save(item.id, config);
    if (fromHome) return generalSettings(item);
    dialog.close();
    start();
  };
}
if (import.meta.env.DEV) {
  function shortcut(selector, action) {
    $(selector).addEventListener("click", (event) => {
      if (!isDevShortcut(event) || busy || dialog.open) return;
      action();
    });
  }

  shortcut("#score", () => {
    if (isHome() || index === questions.length) return;
    theme.reset?.();
    session = null; // Preview attempts stay out of the parent report.
    index = questions.length - 1;
    score();
    show();
  });
}
navigate();
