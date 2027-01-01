import "./kitten.css";
import { isDevShortcut } from "../shortcuts.js";

const reactions = [
  ["wink", "trill"],
  ["smile", "mew"],
  ["wink", "peep"],
  ["lick", "chirp"],
];

// Decode once. Starting the context from a gesture also lets a later pointer
// move start a loop without needing its own user activation.
function catVoice(enabled) {
  let context, current;
  const clips = new Map();
  function unlock() {
    if (!enabled() || !window.AudioContext) return;
    context ??= new AudioContext();
    if (context.state !== "running") context.resume().catch(() => {});
    if (clips.size) return;
    for (const name of ["purr", ...reactions.map(([, call]) => call)]) {
      clips.set(
        name,
        fetch(`./${name}.mp3`)
          .then((response) => response.arrayBuffer())
          .then((bytes) => context.decodeAudioData(bytes))
          .catch(() => null),
      );
    }
  }
  function stop(fade = 0) {
    if (!current) return;
    const { source, gain } = current;
    current = null;
    if (!source) return;
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + fade);
    source.stop(now + fade);
  }
  async function play(name, rate = 1) {
    stop();
    if (!enabled() || !context) return;
    const request = (current = {});
    const clip = await clips.get(name);
    if (!clip || current !== request || !enabled()) return;
    const source = (request.source = context.createBufferSource());
    const gain = (request.gain = context.createGain());
    source.buffer = clip;
    source.playbackRate.value = rate;
    source.loop = name === "purr";
    source.connect(gain).connect(context.destination);
    if (source.loop) {
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(0.85, context.currentTime + 0.13);
    }
    source.start();
  }
  return { unlock, play, stop };
}

export function bindKitten(boat, { soundEnabled, canPlay, onPlaying }) {
  const voice = catVoice(soundEnabled);
  let active,
    pointer,
    timer,
    last = -1;
  function settle(fade = 0) {
    clearTimeout(timer);
    if (active) delete active.dataset.mood;
    active = null;
    voice.stop(fade);
    onPlaying(false);
  }
  function reset() {
    pointer = null;
    settle();
  }
  function tapTabby(event) {
    const rare = isDevShortcut(event) || Math.random() < 0.05;
    // Rotate randomly among the remaining calls so two taps sound different.
    last =
      last < 0
        ? Math.floor(Math.random() * reactions.length)
        : (last + 1 + Math.floor(Math.random() * (reactions.length - 1))) %
          reactions.length;
    const [face, call] = reactions[last];
    boat.dataset.mood = rare ? "cool" : face;
    voice.play(call);
    timer = setTimeout(reset, rare ? 2200 : 850);
  }

  // One shared gesture and voice at a time, even when fingers cross boats.
  function bind(button, cat, tap, purrRate) {
    function begin() {
      if (pointer || !canPlay()) return false;
      settle();
      active = cat;
      voice.unlock();
      onPlaying(true);
      return true;
    }
    button.addEventListener("touchstart", voice.unlock, { passive: true });
    button.oncontextmenu = (e) => e.preventDefault();
    button.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0 || !begin()) return;
      pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, stroked: false };
      button.setPointerCapture(e.pointerId);
    };
    button.onpointermove = (e) => {
      if (pointer?.id !== e.pointerId) return;
      const distance = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
      if (distance < (pointer.stroked ? 3 : 10)) return;
      pointer.stroked = true;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (cat.dataset.mood !== "purr") {
        active = cat;
        onPlaying(true);
        cat.dataset.mood = "purr";
        voice.play("purr", purrRate);
      }
      clearTimeout(timer);
      timer = setTimeout(() => settle(0.22), 450);
    };
    button.onpointerup = (e) => {
      if (pointer?.id !== e.pointerId) return;
      const { stroked } = pointer;
      pointer = null;
      if (stroked) settle(0.22);
      else tap(e);
    };
    button.onpointercancel = button.onlostpointercapture = (e) => {
      if (pointer?.id === e.pointerId) reset();
    };
    button.onclick = (e) => {
      if (e.detail === 0 && begin()) tap(e);
    };
  }
  function bindVisitor(button, number) {
    const young = button.dataset.kind === "kitten";
    // Neighbouring kittens start with different calls. Each kitten remembers
    // its next call and keeps its pitch for both greetings and strokes.
    const calls = ["mew", "peep", "trill", "chirp"];
    let next = number % calls.length;
    const rate = young ? 1.18 + (number % 5) * 0.045 : 1;
    bind(
      button,
      button,
      () => {
        button.dataset.mood = "greeting";
        voice.play(young ? calls[next] : "purr", rate);
        next = (next + 1) % calls.length;
        timer = setTimeout(() => settle(0.14), young ? 950 : 1600);
      },
      rate,
    );
  }
  bind(boat.querySelector(".pet"), boat, tapTabby, 1);
  return { reset, bindVisitor, mute: () => voice.stop() };
}
