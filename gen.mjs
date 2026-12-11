// node gen.mjs -> writes assets/collision.svg + assets/fetch.svg
import { writeFileSync, mkdirSync } from "node:fs";

mkdirSync("assets", { recursive: true });
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

// seeded rng so the event looks the same every regen
let seed = 451;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const f = (n) => n.toFixed(1);

// ---------- collision.svg: one fake lhc event ----------
const W = 1200, H = 420, CX = 860, CY = 210, R_OUT = 185, R_CAL = 150;
const COLORS = ["#f5d742", "#ff8c42", "#4fd1c5", "#9ae66e", "#c3a6ff", "#e8e8e8"];

// charged particle in a magnetic field: curves, loses energy, curls tighter
function track({ angle, radius, decay, maxR, step = 3 }) {
  let x = CX, y = CY, a = angle, r = radius;
  const sign = rnd() < 0.5 ? 1 : -1;
  const pts = [[x, y]];
  for (let i = 0; i < 600; i++) {
    a += (sign * step) / r;
    r *= decay;
    x += Math.cos(a) * step;
    y += Math.sin(a) * step;
    pts.push([x, y]);
    if (Math.hypot(x - CX, y - CY) > maxR || r < 7) break;
  }
  return { d: "M" + pts.map((p) => f(p[0]) + " " + f(p[1])).join("L"), end: pts.at(-1) };
}

let tracks = "", towers = "";
for (let i = 0; i < 26; i++) {
  const soft = rnd() < 0.2; // low momentum = tight spiral, never leaves the tracker
  const t = soft
    ? track({ angle: rnd() * 7, radius: 30 + rnd() * 40, decay: 0.993, maxR: R_CAL })
    : track({ angle: rnd() * 7, radius: 120 + rnd() * 900, decay: 0.999, maxR: R_OUT });
  const delay = (rnd() * 0.4).toFixed(2);
  tracks += `<path class="trk" pathLength="1" d="${t.d}" stroke="${pick(COLORS)}" style="animation-delay:${delay}s"/>`;
  const [ex, ey] = t.end;
  if (!soft && Math.hypot(ex - CX, ey - CY) >= R_CAL) {
    // energy dump in the calorimeter, bar length = energy
    const a = Math.atan2(ey - CY, ex - CX), e = 6 + rnd() * 18;
    const x1 = CX + Math.cos(a) * R_OUT, y1 = CY + Math.sin(a) * R_OUT;
    const x2 = CX + Math.cos(a) * (R_OUT + e), y2 = CY + Math.sin(a) * (R_OUT + e);
    towers += `<line class="tower" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" style="animation-delay:${delay}s"/>`;
  }
}
// two muons: straight-ish, punch through everything (kept on the right so they skip the text)
for (const angle of [-0.35, 0.5]) {
  const t = track({ angle, radius: 4000, decay: 1, maxR: 420, step: 4 });
  tracks += `<path class="trk muon" pathLength="1" d="${t.d}"/>`;
}

let rings = [40, 90, R_CAL, R_OUT].map((r) => `<circle cx="${CX}" cy="${CY}" r="${r}"/>`).join("");
for (let i = 0; i < 36; i++) {
  const a = (i / 36) * Math.PI * 2;
  rings += `<line x1="${f(CX + Math.cos(a) * R_CAL)}" y1="${f(CY + Math.sin(a) * R_CAL)}" x2="${f(CX + Math.cos(a) * R_OUT)}" y2="${f(CY + Math.sin(a) * R_OUT)}"/>`;
}

const collision = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="swapnil sharma, applied ai engineer">
<style>
.bg{fill:#0a0c0f}
.det{fill:none;stroke:#1a2430;stroke-width:1}
.trk{fill:none;stroke-width:1.4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 9s linear infinite}
.muon{stroke:#ff4d6d;stroke-width:2}
.tower{stroke:#f5d742;stroke-width:5;opacity:0;animation:pop 9s linear infinite}
.beam{stroke:#7fdbff;stroke-width:1.5;stroke-dasharray:1;stroke-dashoffset:1;animation:beam 9s linear infinite}
.flash{fill:#fff;opacity:0;transform-origin:${CX}px ${CY}px;animation:flash 9s linear infinite}
.hud{font:13px ${MONO};fill:#4a5a6a}
.name{font:600 54px ${MONO};fill:#e8e8e8}
.sub{font:18px ${MONO};fill:#8b98a5}
.cur{fill:#4fd1c5;animation:blink 1s steps(1) infinite}
@keyframes beam{0%{stroke-dashoffset:1;opacity:1}8%{stroke-dashoffset:0;opacity:1}12%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes flash{0%,8%{opacity:0;transform:scale(.2)}10%{opacity:1;transform:scale(1)}16%,100%{opacity:0;transform:scale(2.5)}}
@keyframes draw{0%,9%{stroke-dashoffset:1;opacity:1;animation-timing-function:cubic-bezier(.15,.7,.3,1)}32%{stroke-dashoffset:0}84%{stroke-dashoffset:0;opacity:1}94%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes pop{0%,26%{opacity:0}30%{opacity:1}84%{opacity:1}94%,100%{opacity:0}}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.trk{stroke-dashoffset:0}.tower{opacity:1}}
</style>
<rect class="bg" width="${W}" height="${H}" rx="12"/>
<g class="det">${rings}</g>
<line class="beam" pathLength="1" x1="560" y1="${CY}" x2="${CX}" y2="${CY}"/>
<line class="beam" pathLength="1" x1="${W}" y1="${CY}" x2="${CX}" y2="${CY}"/>
<g>${tracks}</g>
<g>${towers}</g>
<circle class="flash" cx="${CX}" cy="${CY}" r="10"/>
<text class="hud" x="60" y="60">run 2026 · event 0451 · √s = 13.6 tev · b = 3.8 t</text>
<text class="name" x="60" y="200">swapnil sharma</text>
<rect class="cur" x="530" y="160" width="26" height="48"/>
<text class="sub" x="60" y="248" fill="#4fd1c5" style="fill:#4fd1c5">applied ai engineer · mobile + backend</text>
<text class="sub" x="60" y="278">agents · rag · voice ai · on-device llms</text>
<text class="sub" x="60" y="308">react native · node · typescript</text>
<text class="sub" x="60" y="338">currently: running an llm on a phone, offline</text>
<text class="hud" x="60" y="388">bangalore, in</text>
<text class="hud" x="${W - 40}" y="60" text-anchor="end">tracks: ${tracks.split("<path").length - 1}</text>
</svg>`;
writeFileSync("assets/collision.svg", collision);

// ---------- fetch.svg: fastfetch, but about me ----------
const LOGO = `                  -\`
                 .o+\`
                \`ooo/
               \`+oooo:
              \`+oooooo:
              -+oooooo+:
            \`/:-:++oooo+:
           \`/++++/+++++++:
          \`/++++++++++++++:
         \`/+++ooooooooooooo/\`
        ./ooosssso++osssssso+\`
       .oossssso-\`\`\`\`/ossssss+\`
      -osssssso.      :ssssssso.
     :osssssss/        osssso+++.
    /ossssssss/        +ssssooo/-
  \`/ossssso+/:-        -:/+osssso+-
 \`+sso+:-\`                 \`.-/+oso:
\`++:.                           \`-/+/
.\`                                 \`/`.split("\n");

const INFO = [
  ["", "swap@arch"],
  ["", "---------"],
  ["os", "arch linux (btw)"],
  ["wm", "hyprland"],
  ["shell", "bash"],
  ["role", "applied ai engineer (mobile + backend)"],
  ["day job", "ai + mobile @ omelo (pet health)"],
  ["stack", "react native · node · bun · hono"],
  ["db", "postgres · sqlite · turso · redis"],
  ["ai", "agents · rag · voice ai · evals · on-device llms"],
  ["now", "tokn: qwen3 0.6b, offline, on a moto g34"],
  ["location", "bangalore"],
];

const LH = 18, TOP = 78, FW = 1200, FH = TOP + LOGO.length * LH + 30;
const logo = LOGO.map((l, i) => `<text x="40" y="${TOP + i * LH}" xml:space="preserve" class="logo" style="animation-delay:${(0.4 + i * 0.04).toFixed(2)}s">${l}</text>`).join("");
const info = INFO.map(([k, v], i) => {
  const y = TOP + 18 + i * (LH + 4), d = (1.0 + i * 0.12).toFixed(2);
  if (!k) return `<text x="470" y="${y}" class="ln ${i ? "dim" : "hi"}" style="animation-delay:${d}s">${v}</text>`;
  return `<text x="470" y="${y}" class="ln" style="animation-delay:${d}s" xml:space="preserve"><tspan class="k">${k.padEnd(10)}</tspan><tspan class="v">${v}</tspan></text>`;
}).join("");
const PALETTE = ["#1d1f21", "#ff4d6d", "#9ae66e", "#f5d742", "#1793d1", "#c3a6ff", "#4fd1c5", "#e8e8e8"];
const blocksY = TOP + 18 + INFO.length * (LH + 4) + 8;
const blocks = PALETTE.map((c, i) => `<rect x="${470 + i * 30}" y="${blocksY}" width="30" height="18" fill="${c}" class="ln" style="animation-delay:${(1.0 + INFO.length * 0.12).toFixed(2)}s"/>`).join("");

const fetchSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FW} ${FH}" width="${FW}" height="${FH}" role="img" aria-label="fastfetch-style card: arch linux, hyprland, react native, node, currently building tokn">
<style>
text{font:15px ${MONO};fill:#c9d1d9}
.logo{fill:#1793d1;opacity:0;animation:in .3s ease-out forwards}
.ln{opacity:0;animation:in .3s ease-out forwards}
.k{fill:#1793d1;font-weight:700}.v{fill:#c9d1d9}.hi{fill:#4fd1c5;font-weight:700}.dim{fill:#4a5a6a}
.p{fill:#9ae66e}.cur{fill:#c9d1d9;animation:blink 1s steps(1) infinite}
@keyframes in{to{opacity:1}}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}}
</style>
<rect width="${FW}" height="${FH}" rx="12" fill="#0a0c0f"/>
<text x="40" y="40"><tspan class="p">swap@arch</tspan> ~ $ fastfetch</text>
${logo}${info}${blocks}
<text x="40" y="${FH - 14}"><tspan class="p">swap@arch</tspan> ~ $ </text><rect class="cur" x="168" y="${FH - 28}" width="9" height="17"/>
</svg>`;
writeFileSync("assets/fetch.svg", fetchSvg);
console.log("wrote assets/collision.svg, assets/fetch.svg");
