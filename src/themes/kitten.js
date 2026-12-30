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
  async function play(name) {
    stop();
    if (!enabled() || !context) return;
    const request = (current = {});
    const clip = await clips.get(name);
    if (!clip || current !== request || !enabled()) return;
    const source = (request.source = context.createBufferSource());
    const gain = (request.gain = context.createGain());
    source.buffer = clip;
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
  const button = boat.querySelector(".pet");
  const voice = catVoice(soundEnabled);
  let pointer,
    timer,
    last = -1;
  function reset() {
    clearTimeout(timer);
    pointer = null;
    delete boat.dataset.mood;
    voice.stop();
    onPlaying(false);
  }
  function tap(event) {
    if (!canPlay()) return;
    voice.unlock();
    clearTimeout(timer);
    onPlaying(true);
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
  function settle() {
    voice.stop(0.22);
    delete boat.dataset.mood;
    onPlaying(false);
  }
  button.addEventListener("touchstart", voice.unlock, { passive: true });
  button.oncontextmenu = (e) => e.preventDefault();
  button.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || !canPlay() || pointer) return;
    voice.unlock();
    clearTimeout(timer);
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, stroked: false };
    button.setPointerCapture(e.pointerId);
    onPlaying(true);
  };
  button.onpointermove = (e) => {
    if (pointer?.id !== e.pointerId) return;
    const distance = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
    if (distance < (pointer.stroked ? 3 : 10)) return;
    pointer.stroked = true;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (boat.dataset.mood !== "purr") {
      onPlaying(true);
      boat.dataset.mood = "purr";
      voice.play("purr");
    }
    clearTimeout(timer);
    timer = setTimeout(settle, 450);
  };
  button.onpointerup = (e) => {
    if (pointer?.id !== e.pointerId) return;
    const { stroked } = pointer;
    pointer = null;
    if (!stroked) tap(e);
    else {
      clearTimeout(timer);
      settle();
    }
  };
  button.onpointercancel = button.onlostpointercapture = (e) => {
    if (pointer?.id === e.pointerId) reset();
  };
  button.onclick = (e) => {
    if (e.detail === 0) tap(e);
  };
  return { reset, mute: () => voice.stop() };
}
