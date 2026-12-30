const memory = new Map();
export function load(key, fallback) {
  if (memory.has(key)) return memory.get(key);
  try {
    return JSON.parse(localStorage.getItem("solskola:" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem("solskola:" + key, JSON.stringify(value));
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
}
// Count visible practice time between submissions. Dialogs pause the timer.
let since = null,
  elapsed = 0;
export function pause() {
  if (since !== null) elapsed += performance.now() - since;
  since = null;
}
export function resume() {
  if (!document.hidden && since === null) since = performance.now();
}
export function takeTime() {
  pause();
  const ms = Math.round(elapsed);
  elapsed = 0;
  return ms;
}
// Keep other exercises’ rounds when recording, even if a module is unavailable.
function rounds() {
  const stored = load("history", []);
  if (!Array.isArray(stored)) return [];
  return stored
    .filter(
      (r) =>
        r &&
        typeof r.exercise === "string" &&
        Number.isSafeInteger(r.id) &&
        r.id >= 0 &&
        r.id <= 8640000000000000 &&
        Number.isSafeInteger(r.total) &&
        r.total > 0 &&
        Array.isArray(r.attempts),
    )
    .slice(0, 50);
}

function validRow(row, total, ex) {
  return (
    row &&
    Number.isInteger(row.index) &&
    row.index >= 0 &&
    row.index < total &&
    typeof row.correct === "boolean" &&
    Number.isSafeInteger(row.ms) &&
    row.ms >= 0 &&
    ex.validAttempt(row)
  );
}

// Exercise formatters return plain text, including for future free-text answers.
function text(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function record(session, attempt) {
  const history = rounds();
  let entry = history.find((x) => x.id === session.id);
  if (!entry) {
    entry = { ...session, attempts: [] };
    history.unshift(entry);
  }
  entry.attempts.push(attempt);
  save("history", history.slice(0, 50));
}
export function report(exercises, t, lang) {
  const history = rounds().flatMap(({ exercise, id, attempts, total }) => {
    const ex = exercises.find((x) => x.id === exercise);
    if (!ex) return [];
    const rows = attempts.filter((row) => validRow(row, total, ex));
    return rows.length ? [{ ex, id, attempts: rows, total }] : [];
  });
  return (
    `<p>${t("De senaste 50 rundorna sparas i den här webbläsaren.", "The last 50 rounds are stored in this browser.")}</p>` +
    (history.length
      ? history
          .map(({ ex, id, attempts, total }, i) => {
            const right = attempts.filter((a) => a.correct).length;
            const first = attempts.filter(
              (a, j) => a.correct && a.index !== attempts[j - 1]?.index,
            ).length;
            const date = new Date(id).toLocaleString(
              lang === "sv" ? "sv-SE" : "en-GB",
              { dateStyle: "short", timeStyle: "short" },
            );
            const seconds = (ms) => (ms / 1000).toFixed(1) + " s";
            return `<details ${i === 0 ? "open" : ""}><summary>${date} · ${text(ex.name(t))} · ${right}/${total}</summary>
 <p>${first} ${t("rätt på första försöket", "right on the first try")} · ${seconds(attempts.reduce((sum, a) => sum + a.ms, 0))}</p>
 <table><thead><tr><th>#</th><th>${t("Rätt svar", "Target")}</th><th>${t("Svar", "Answer")}</th><th>${t("Tid", "Time")}</th></tr></thead><tbody>
 ${attempts.map((a) => `<tr><td>${a.index + 1}<small>${text(ex.mode(a.mode, t))}</small></td><td>${text(ex.format(a.answer, lang))}</td><td>${a.correct ? "✓" : "✗"} ${text(ex.format(a.value, lang))}</td><td>${seconds(a.ms)}</td></tr>`).join("")}</tbody></table></details>`;
          })
          .join("") +
        `<button id="clear">${t("Radera historik", "Clear history")}</button>`
      : t("Inga svar ännu.", "No answers yet."))
  );
}
