import { reducedMotion } from "./motion.js";
import confetti from "canvas-confetti";

// Times are in milliseconds. Each pair marks a burst in viewport coordinates.
const waves = [
  [0, [0.09, 0.69], [0.91, 0.69]],
  [370, [0.21, 0.28]],
  [670, [0.81, 0.21]],
  [980, [0.49, 0.13]],
  [1330, [0.14, 0.47], [0.89, 0.4]],
  [1750, [0.68, 0.32]],
  [2040, [0.29, 0.22]],
  [2450, [0.12, 0.24], [0.88, 0.24]],
  [2800, [0.32, 0.48], [0.68, 0.48], [0.5, 0.2]],
];

export function celebrate() {
  if (reducedMotion()) return;

  const canvas = document.createElement("canvas");
  canvas.className = "fireworks";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const burst = confetti.create(canvas, { resize: true });
  const timers = [];
  function stop() {
    timers.forEach(clearTimeout);
    burst.reset();
    canvas.remove();
  }
  for (const [delay, ...points] of waves) {
    timers.push(
      setTimeout(() => {
        const launch = delay === 0;
        const speed = Math.min(innerWidth, innerHeight) / 24;
        for (const [x, y] of points) {
          burst({
            origin: { x, y },
            particleCount: launch ? 75 : 52,
            angle: launch ? (x < 0.5 ? 66 : 114) : 90,
            spread: launch ? 70 : 360,
            startVelocity: launch
              ? Math.min(60, speed * 1.6)
              : Math.min(35, speed),
            gravity: 0.72,
            ticks: 75,
            shapes: ["star", "circle", "square"],
            colors: [
              "#ff416b",
              "#ffca27",
              "#8954fc",
              "#04ba97",
              "#ff782e",
              "#ffffff",
              "#237bf7",
            ],
          });
        }
      }, delay),
    );
  }
  timers.push(setTimeout(stop, 4100));
  return stop;
}
