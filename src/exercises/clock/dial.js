const range = (n) => Array.from({ length: n }, (_, i) => i);
export function dial(time, interactive, t) {
  const ticks = range(60)
    .map((i) =>
      i % 5
        ? `<circle transform="rotate(${6 * i})" cy="-134" r="1.85" fill="#8b9db6"/>`
        : `<path transform="rotate(${6 * i})" d="M0 -137v8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
    )
    .join("");
  const labels = range(12)
    .map(
      (i) =>
        `<text x="${111 * Math.sin((i * Math.PI) / 6)}" y="${10 - 111 * Math.cos((i * Math.PI) / 6)}">${i || 12}</text>`,
    )
    .join("");
  function hand(hour) {
    const length = hour ? 54 : 85,
      color = hour ? "#f34651" : "#1979ed";
    const label = hour
      ? t("Timvisare", "Hour hand")
      : t("Minutvisare", "Minute hand");
    return `<g class="${hour ? "hour" : "minute"}" transform="rotate(${hour ? time / 2 : (time % 60) * 6})"
 ${interactive ? `tabindex="0" role="slider" aria-label="${label}" aria-valuemin="${hour ? 1 : 0}" aria-valuemax="${hour ? 12 : 59}" aria-valuenow="${hour ? Math.floor(time / 60) || 12 : time % 60}"` : ""}>
 <path d="M0 0V-${length}" stroke="${color}" stroke-linecap="round" stroke-width="${hour ? 14 : 10}"/>
 ${interactive ? `<circle cy="-${length}" r="10" fill="${color}" stroke="white" stroke-width="3"/><path d="M0 -16V-${length}" stroke="transparent" stroke-width="32" stroke-linecap="round"/>` : ""}</g>`;
  }
  return `<svg class="dial" viewBox="-166 -166 332 332" ${interactive ? "" : `role="img" aria-label="${t("Timvisarens läge", "Hour hand position")} ${time / 60 || 12}, ${t("minutvisaren på", "minute hand at")} ${(time % 60) / 5 || 12}"`}>
 <defs><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#ffe979"/><stop offset=".55" stop-color="#ffca34"/><stop offset="1" stop-color="#ffa420"/></linearGradient></defs>
 <circle cy="3" r="162" fill="#db7719"/>
 <circle r="161" fill="url(#gold)" stroke="#ffb227" stroke-width="2"/>
 <path d="M-145 -55A155 155 0 0 1 77 -135" fill="none" stroke="#fff6bd" stroke-width="4" stroke-linecap="round"/>
 <circle r="146" fill="#fffdf7" stroke="#ef9a21" stroke-width="3"/>
 ${ticks}${labels}${hand(false)}${hand(true)}
 <circle r="13" fill="currentColor"/><circle r="6" fill="white"/></svg>`;
}
// Only help on release, equally at all four quarters, including across 12.
function snap(raw) {
  const minute = Math.round(raw);
  const quarter = Math.round(minute / 15) * 15;
  return Math.abs(minute - quarter) <= 2 ? quarter : minute;
}
const wrap = (value, limit) => ((value % limit) + limit) % limit;
export function releasedMinute(raw) {
  return wrap(snap(raw), 60);
}

// Choose the adjacent turn at the 12 marker, in either direction.
export function followMinute(previous, angle) {
  const minute = angle / 6;
  return minute + 60 * Math.round((previous - minute) / 60);
}
export function releaseTime(raw) {
  return wrap(snap(raw), 720);
}

export function bindDial(svg, start, changed) {
  let h = Math.floor(start / 60),
    m = start % 60,
    drag;
  const hour = svg.querySelector(".hour"),
    minute = svg.querySelector(".minute");
  function draw(hourAngle, minuteAngle) {
    hour.setAttribute("transform", `rotate(${hourAngle})`);
    minute.setAttribute("transform", `rotate(${minuteAngle})`);
  }
  function update() {
    h = (h + 12) % 12;
    m = (m + 60) % 60;
    draw(h * 30 + m / 2, m * 6);
    hour.setAttribute("aria-valuenow", h || 12);
    minute.setAttribute("aria-valuenow", m);
    changed(h * 60 + m);
  }
  function advance(isHour, step) {
    if (isHour) h += step;
    else m += 15 * step;
    update();
  }
  svg.onkeydown = (e) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    advance(e.target === hour, step);
  };
  svg.onpointerdown = (e) => {
    const hand = e.target.closest("g");
    if (drag || !e.isPrimary || !hand) return;
    drag = {
      time: h * 60 + m,
      id: e.pointerId,
      hand,
      rect: svg.getBoundingClientRect(),
    };
    svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const r = drag.rect,
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) < r.width * 0.06) return;
    const angle = ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
    drag.angle = angle;
    // Preview the exact angle without changing the committed answer.
    if (drag.hand === hour) draw(angle, m * 6);
    else {
      drag.time = followMinute(drag.time, angle);
      draw(drag.time / 2, angle);
    }
  };
  svg.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return;
    const { hand, angle, time } = drag;
    drag = null;
    if (angle === undefined) return;
    if (hand === hour) h = Math.round((angle - m / 2) / 30);
    else {
      const value = releaseTime(time);
      h = Math.floor(value / 60);
      m = value % 60;
    }
    update();
  };
  svg.onpointercancel = svg.onlostpointercapture = (e) => {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    draw(h * 30 + m / 2, m * 6);
  };
  return advance;
}
