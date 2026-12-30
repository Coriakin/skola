import "./coast.css";

// Positions follow the painted landscape, including its extra width in portrait.
function gull(x, y, width, delay, period, direction) {
  return `<svg class="gull" viewBox="-20 -12 40 24"
    style="left:${x}%;top:${y}%;width:${width}%;--flight:${period}s;--phase:-${delay}s;--inland:${direction}%">
    ${[1, -1]
      .map(
        (side) => `<g transform="scale(${side} 1)">
      <path d="M-1 2 Q7 -10 19 -1 Q10 -4 2 5 Q0 7 -1 4Z"/>
    </g>`,
      )
      .join("")}
  </svg>`;
}

// Small broken crests, wider towards the viewer. Keep the horizon still.
const crests = [
  [5, 14, 64],
  [26, 8, 47],
  [42, 13, 39],
  [65, 11, 45],
  [86, 19, 60],
  [14, 34, 88],
  [35, 27, 64],
  [56, 36, 72],
  [74, 28, 64],
  [96, 39, 86],
  [1, 55, 111],
  [23, 58, 98],
  [44, 50, 78],
  [66, 60, 106],
  [81, 49, 85],
  [9, 78, 129],
  [32, 86, 118],
  [55, 73, 109],
  [74, 89, 142],
  [93, 71, 120],
];

function crest([x, y, width], i) {
  return `<svg class="crest" viewBox="0 0 100 16" style="left:${x}%;top:${y}%;width:${width / 10}%;animation-delay:-${i * 1.73}s;animation-duration:${4 + (i % 4) * 0.65}s">
    <path d="M0 10 Q16 11 33 7 T68 7 T100 10 Q79 13 64 10 T31 9 Q13 12 0 10" fill="#83fff4" opacity=".58"/>
    <path d="M1 10 L14 10 18 9 23 10 33 7 37 8 44 5 49 6 53 4 58 6 61 5 68 7 81 8 85 10 99 9" fill="none" stroke="white" stroke-width="1.7" stroke-dashoffset="${i * 13}" stroke-linecap="round" stroke-dasharray="2 6 6 3 1 4 8 2 3 5 1 5 2 3 1 2"/>
  </svg>`;
}

function glint(_, i) {
  // Scatter reflections around the vertical band of sunshine.
  const y = (i * 37) % 95;
  const x = 54 + Math.sin(i * 2.4) * (9 + y * 0.12);
  return `<i style="left:${x}%;top:${y}%;width:${0.45 + y * 0.007}%;animation-delay:-${i * 1.31}s;animation-duration:${2.3 + (i % 5) * 0.43}s"></i>`;
}

export const coast = `<div class="coast" aria-hidden="true">
  <div class="landscape">
    ${gull(6.5, 16.7, 2.65, 0, 17, 245)}
    ${gull(9.2, 19.8, 2.2, 1.3, 18, 195)}
    ${gull(92.4, 12.1, 2.8, 3, 23, -220)}
    ${gull(89.9, 22, 2.3, 2, 19, -155)}
    <div class="surf">${crests.map(crest).join("")}${Array.from({ length: 22 }, glint).join("")}</div>
  </div>
</div>`;
