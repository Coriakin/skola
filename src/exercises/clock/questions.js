// Minutes since twelve, modulo one full turn of the hour hand.
const numbers = {
  sv: "tolv ett två tre fyra fem sex sju åtta nio tio elva".split(" "),
  en: "twelve one two three four five six seven eight nine ten eleven".split(
    " ",
  ),
};
export function words(time, lang) {
  const hour = Math.floor(time / 60),
    current = numbers[lang][hour],
    next = numbers[lang][(hour + 1) % 12];
  if (time % 15 !== 0)
    return `${hour || 12}:${String(time % 60).padStart(2, "0")}`;
  return (
    lang === "sv"
      ? [current, "kvart över " + current, "halv " + next, "kvart i " + next]
      : [
          current + " o’clock",
          "quarter past " + current,
          "half past " + current,
          "quarter to " + next,
        ]
  )[(time % 60) / 15];
}
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
export const defaults = { read: 5, set: 5, minutes: [0, 15, 30, 45] };

export function validConfig(config) {
  if (!config) return false;
  const { read, set, minutes } = config;
  return (
    [read, set].every((n) => Number.isInteger(n) && n >= 0 && n <= 20) &&
    read + set > 0 &&
    Array.isArray(minutes) &&
    minutes.length > 0 &&
    minutes.length <= 4 &&
    minutes.every((m) => defaults.minutes.includes(m)) &&
    new Set(minutes).size === minutes.length
  );
}

export function validAttempt({ mode, answer, value, correct }) {
  const validTime = (n) => Number.isInteger(n) && n >= 0 && n < 720;
  return (
    (mode === "read" || mode === "set") &&
    validTime(answer) &&
    answer % 15 === 0 &&
    validTime(value) &&
    (mode === "set" || value % 15 === 0) &&
    correct === (answer === value)
  );
}

export function generate(config) {
  let { read, set, minutes } = validConfig(config) ? config : defaults;
  const pool = Array.from({ length: 12 }, (_, h) =>
    minutes.map((m) => 60 * h + m),
  ).flat();
  let bag = [];
  // Start by reading, then alternate while both activities remain.
  const modes = [];
  while (read || set) {
    if (read) {
      modes.push("read");
      read--;
    }
    if (set) {
      modes.push("set");
      set--;
    }
  }
  let last;
  return modes.map((mode) => {
    if (!bag.length) {
      bag = shuffle([...pool]);
      if (bag.at(-1) === last) bag.unshift(bag.pop());
    }
    const answer = bag.pop();
    last = answer;
    const near = pool.filter(
      (x) =>
        x !== answer &&
        (Math.floor(x / 60) === Math.floor(answer / 60) ||
          [60, 660].includes(Math.abs(x - answer))),
    );
    const others = shuffle(near).slice(0, 2);
    const rest = shuffle(
      pool.filter((x) => x !== answer && !others.includes(x)),
    );
    const choices = shuffle([
      answer,
      ...others,
      ...rest.slice(0, 3 - others.length),
    ]);
    return {
      mode,
      answer,
      choices,
      start:
        (answer + 60 * (1 + Math.floor(Math.random() * 11)) - (answer % 60)) %
        720,
    };
  });
}
