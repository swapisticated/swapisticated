// node gen.mjs -> assets/collision.svg + assets/fetch.svg
// palette = my matugen colors (illogical-impulse), wallpaper = assets/wall.jpg
import { writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process"; // needs imagemagick for the ascii wallpaper

const C = {
  bg: "#161312", surf: "#1e1b1a", fg: "#e9e1df", fgv: "#ccc5c3", outline: "#968f8e",
  dim: "#4a4645", primary: "#e0bfb9", primaryFix: "#fddbd4", onPrimary: "#402b27",
  tertiary: "#e7bdb4", sage: "#becab8", cyan: "#0DB7D4", stem: "#8fae7a", floret: "#f1eee4",
  crimson: "#c98b8f", slate: "#e7bdb4",
};
const MONO = "ui-monospace,SFMono-Regular,'JetBrains Mono',Menlo,Consolas,'Liberation Mono',monospace";
const SANS = "'Google Sans Flex','Rubik','Inter',system-ui,'Noto Sans CJK JP',sans-serif";

let seed = 451;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const f = (n) => n.toFixed(1);
const path = (pts) => "M" + pts.map((p) => f(p[0]) + " " + f(p[1])).join("L");

// ---------- collision.svg: a collision that grows into my wallpaper ----------

// charged track in a magnetic field: constant curvature, optional energy loss
function curve(x, y, a, len, radius, decay = 1, step = 3) {
  const s = rnd() < 0.5 ? 1 : -1, pts = [[x, y]];
  for (let d = 0; d < len && radius > 6; d += step) {
    a += (s * step) / radius;
    radius *= decay;
    x += Math.cos(a) * step;
    y += Math.sin(a) * step;
    pts.push([x, y]);
  }
  return { d: path(pts), x, y, a };
}

function makeCollision(file, { W, H, CX, CY, beamFrom, dustBox, crays, text }) {
seed = 451;
let stems = "", rays = "", florets = "", spirals = "";
const N = 9;
for (let i = 0; i < N; i++) {
  // primary track = stem. it ends at a secondary vertex (a decay) = the umbel node
  const a0 = (i / N) * Math.PI * 2 + rnd() * 0.5;
  const s = curve(CX, CY, a0, 85 + rnd() * 55, 160 + rnd() * 500);
  const dl = (rnd() * 0.5).toFixed(2);
  stems += `<path class="stem" pathLength="1" d="${s.d}" style="animation-delay:${dl}s"/>`;
  // decay products fan forward = umbel rays, each ends in a floret cluster = detector hits
  const k = 7 + Math.floor(rnd() * 5), spread = 1.5 + rnd() * 0.6;
  const fc = [C.floret, C.tertiary, C.primaryFix, C.primary][i % 4];
  for (let j = 0; j < k; j++) {
    const a = s.a + (j / (k - 1) - 0.5) * spread, len = 20 + rnd() * 28;
    const ex = s.x + Math.cos(a) * len, ey = s.y + Math.sin(a) * len;
    rays += `<path class="ray" pathLength="1" d="${path([[s.x, s.y], [ex, ey]])}" style="animation-delay:${dl}s"/>`;
    for (let m = 0, n = 5 + Math.floor(rnd() * 4); m < n; m++) {
      const fd = (+dl + rnd() * 0.3).toFixed(2);
      florets += `<circle class="flo" cx="${f(ex + (rnd() - 0.5) * 12)}" cy="${f(ey + (rnd() - 0.5) * 12)}" r="${f(1.4 + rnd() * 2)}" fill="${fc}" style="animation-delay:${fd}s"/>`;
    }
  }
}
// low-energy junk curling in the field, and two muons punching out
for (let i = 0; i < 5; i++) spirals += `<path class="spi" pathLength="1" d="${curve(CX, CY, rnd() * 7, 400, 25 + rnd() * 35, 0.993).d}"/>`;
for (const a of [-0.35, 0.5]) spirals += `<path class="mu" pathLength="1" d="${curve(CX, CY, a, 420, 4000, 1, 4).d}"/>`;

// left side: drifting pollen + rare cosmic-ray streaks, behind the text
let dust = "";
for (let i = 0; i < 70; i++) {
  const x = dustBox[0] + rnd() * dustBox[2], y = dustBox[1] + rnd() * dustBox[3], dur = 9 + rnd() * 10;
  dust += `<circle class="dust" cx="${f(x)}" cy="${f(y)}" r="${f(0.6 + rnd() * 1.4)}" fill="${[C.floret, C.primary, C.slate, C.sage, C.floret][i % 5]}" style="--o:${(0.2 + rnd() * 0.45).toFixed(2)};--dx:${f((rnd() - 0.5) * 60)}px;--dy:${f(-60 - rnd() * 90)}px;animation-duration:${f(dur)}s;animation-delay:-${f(rnd() * dur)}s"/>`;
}
for (const [x1, y1, x2, y2, d] of crays)
  dust += `<line class="ray-c" pathLength="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="animation-delay:${d}s"/>`;

const rings = [40, 90, 150, 185].map((r) => `<circle cx="${CX}" cy="${CY}" r="${r}"/>`).join("");

const collision = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="swapnil sharma, applied ai engineer">
<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="18"/></clipPath><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<style>
.det{fill:none;stroke:#2a2524;stroke-width:1}
.stem,.ray,.spi,.mu,.beam{fill:none;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
.stem{stroke:${C.stem};stroke-width:1.4;animation:stem 9s infinite}
.ray{stroke:${C.stem};stroke-width:.8;animation:ray 9s infinite}
.flo{opacity:0;animation:flo 9s infinite}
.spi{stroke:${C.primary};stroke-width:.8;opacity:.55;animation:stem 9s infinite}
.mu{stroke:${C.cyan};stroke-width:1.6;animation:stem 9s infinite}
.beam{stroke:${C.primary};stroke-width:1.2;animation:beam 9s linear infinite}
.flash{fill:${C.floret};opacity:0;transform-origin:${CX}px ${CY}px;animation:flash 9s linear infinite}
.dust{opacity:0;animation:drift linear infinite}
.ray-c{stroke:${C.slate};stroke-width:.7;stroke-dasharray:.08 1;stroke-dashoffset:1.1;animation:cray 13s linear infinite}
@keyframes drift{0%{opacity:0;transform:none}15%{opacity:var(--o)}85%{opacity:var(--o)}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}
@keyframes cray{0%{stroke-dashoffset:1.1}8%,100%{stroke-dashoffset:0}}
.hud{font:13px ${MONO};fill:${C.dim}}
.name{font:600 54px ${MONO};fill:${C.fg}}
.sub{font:18px ${MONO};fill:${C.outline}}
.acc{fill:${C.primary}}
.cur{fill:${C.primary};animation:blink 1s steps(1) infinite}
@keyframes beam{0%{stroke-dashoffset:1;opacity:1}8%{stroke-dashoffset:0;opacity:1}12%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes flash{0%,8%{opacity:0;transform:scale(.2)}10%{opacity:.9;transform:scale(1)}16%,100%{opacity:0;transform:scale(2.5)}}
@keyframes stem{0%,9%{stroke-dashoffset:1;opacity:1;animation-timing-function:cubic-bezier(.15,.7,.3,1)}30%{stroke-dashoffset:0}84%{stroke-dashoffset:0;opacity:1}94%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes ray{0%,27%{stroke-dashoffset:1;opacity:1;animation-timing-function:ease-out}37%{stroke-dashoffset:0}84%{stroke-dashoffset:0;opacity:1}94%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes flo{0%,35%{opacity:0}41%{opacity:1}84%{opacity:1}94%,100%{opacity:0}}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.stem,.ray,.spi,.mu{stroke-dashoffset:0}.flo{opacity:1}.dust{opacity:var(--o)}.ray-c{display:none}}
</style>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="${C.bg}"/>
<g>${dust}</g>
<g class="det">${rings}</g>
<line class="beam" pathLength="1" x1="${beamFrom}" y1="${CY}" x2="${CX}" y2="${CY}"/>
<line class="beam" pathLength="1" x1="${W}" y1="${CY}" x2="${CX}" y2="${CY}"/>
<g>${spirals}${stems}${rays}</g>
<g>${florets}</g>
<circle class="flash" cx="${CX}" cy="${CY}" r="10"/></g>
${text}
</svg>`;
writeFileSync(`assets/${file}.svg`, collision);

}

const SUBS = ["applied ai engineer · mobile + backend", "agents · rag · voice ai · on-device llms", "react native · node · typescript", "currently: running an llm on a phone, offline"];
makeCollision("collision", {
  W: 1200, H: 420, CX: 860, CY: 210, beamFrom: 600, dustBox: [20, 30, 640, 380],
  crays: [[40, 380, 300, 20, 2], [620, 400, 380, 40, 6.5], [120, 20, 520, 300, 11]],
  text: `<text class="hud" x="60" y="60">run 2026 · event 0451 · √s = 13.6 tev · b = 3.8 t</text>
<text class="name" x="60" y="200">swapnil sharma</text><rect class="cur" x="530" y="160" width="26" height="48"/>
${SUBS.map((t, i) => `<text class="sub${i ? "" : " acc"}" x="60" y="${248 + i * 30}">${t}</text>`).join("")}
<text class="hud" x="60" y="388">bangalore, in</text>
<text class="hud" x="1160" y="60" text-anchor="end">secondary vertices: 9</text>`,
});
// phone: event on top, text stacked under it, everything bigger
makeCollision("collision-m", {
  W: 600, H: 760, CX: 300, CY: 250, beamFrom: 0, dustBox: [10, 20, 580, 720],
  crays: [[20, 740, 260, 460, 2], [580, 720, 380, 480, 7]],
  text: `<text class="hud" x="30" y="40" style="font-size:14px">run 2026 · event 0451 · √s = 13.6 tev</text>
<text class="name" x="30" y="530" style="font-size:46px">swapnil sharma</text><rect class="cur" x="${30 + 14 * 27.6 + 8}" y="496" width="22" height="42"/>
${SUBS.map((t, i) => `<text class="sub${i ? "" : " acc"}" x="30" y="${580 + i * 32}" style="font-size:${i === 3 ? 19 : 21}px">${t}</text>`).join("")}
<text class="hud" x="30" y="730" style="font-size:15px">bangalore, in</text>`,
});

// ---------- fetch.svg: my actual desktop. wallpaper, ii bar, kitty + fastfetch ----------
// fastfetch logo = a studio-lit retro pc on a crimson pedestal, screen glowing SWAP in pixel type
const ART_W = 340, ART_H = 330;
const GLYPH = {
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
};
function retroPc() {
  const px = 5, word = "SWAP", gw = 5 * px, gap = 6, tw = word.length * gw + (word.length - 1) * gap;
  const sx = 160 - tw / 2 - 6, sy = 78;
  let pix = "";
  [...word].forEach((ch, k) => GLYPH[ch].forEach((row, y) => [...row].forEach((on, x) => {
    if (on === "1") pix += `<rect x="${sx + k * (gw + gap) + x * px}" y="${sy + y * px}" width="${px - .6}" height="${px - .6}"/>`;
  })));
  seed = 99;
  let term = "";
  for (let i = 0; i < 22; i++) term += `<rect x="${86 + (rnd() < .3 ? 14 : 0)}" y="${58 + i * 6}" width="${f(20 + rnd() * 110)}" height="2" rx="1"/>`;
  let keys = "";
  for (let r = 0; r < 3; r++) for (let c = 0; c < 15; c++) keys += `<rect x="${22 + c * 11.5 + r * 2}" y="${268 + r * 5}" width="9" height="3.6" rx="1"/>`;
  // screen sequence, one shared 16s loop
  const LOOP = 19, LINES = [["wake up, swap..."], ["the matrix", "has you..."], ["follow the", "white rabbit."], ["knock, knock,", "swap."]];
  const pct = (t) => f((t / LOOP) * 100), CHW = 8.4; // 14px mono
  let t0 = 3, css = "", text = "", clips = "", n = 0;
  LINES.forEach((rows, i) => {
    const hold = i === 3 ? 2.2 : 1.4, total = rows.join("").length * 0.08;
    const clearAt = pct(t0 + total + hold);
    let tr = t0;
    rows.forEach((l, r) => {
      const w = Math.ceil(l.length * CHW) + 4, type = l.length * 0.08, y = rows.length === 1 ? 114 : 104 + r * 20;
      const a = pct(tr), b = pct(tr + type);
      css += `@keyframes ln${n}{0%,${a}%{transform:translateX(0);animation-timing-function:steps(${l.length})}${b}%,${clearAt}%{transform:translateX(${w}px)}${f(+clearAt + 0.1)}%,100%{transform:translateX(0)}}`;
      clips += `<clipPath id="sl${n}"><rect x="${88 - w}" y="${y - 15}" width="${w}" height="20" style="animation:ln${n} ${LOOP}s infinite"/></clipPath>`;
      text += `<text x="88" y="${y}" class="scrtxt" xml:space="preserve" clip-path="url(#sl${n})" filter="url(#bloom)">${l}</text>`;
      tr += type; n++;
    });
    t0 += total + hold + 0.3;
  });
  css += `.swap{animation:swap ${LOOP}s steps(1) infinite}@keyframes swap{0%{opacity:1}${pct(2.8)}%{opacity:0}${pct(t0)}%,100%{opacity:1}}`;
  const seq = { text: `<style>${css}</style>` + text, clips };
  let vent = "";
  for (let i = 0; i < 9; i++) vent += `<rect x="${58 + i * 6}" y="222" width="2.5" height="40" rx="1"/>`;
  let grill = "";
  for (let i = 0; i < 8; i++) grill += `<rect x="${84 + i * 5}" y="180" width="2" height="14" rx="1"/>`;
  return `<defs>
<linearGradient id="beige" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1e9de"/><stop offset=".55" stop-color="#d6cbbb"/><stop offset="1" stop-color="#a99d8b"/></linearGradient>
<linearGradient id="side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a99d8b"/><stop offset="1" stop-color="#7d7264"/></linearGradient>
<linearGradient id="ped" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6862"/><stop offset="1" stop-color="#2e2321"/></linearGradient>
<radialGradient id="scr" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#241a19"/><stop offset="1" stop-color="#0c0707"/></radialGradient>
<radialGradient id="spot" cx=".45" cy=".35" r=".6"><stop offset="0" stop-color="#fddbd4" stop-opacity=".10"/><stop offset="1" stop-color="#fddbd4" stop-opacity="0"/></radialGradient>
<filter id="bloom" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="scrclip"><rect x="80" y="54" width="160" height="108" rx="14"/></clipPath>
<pattern id="lines" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" fill-opacity=".35"/></pattern>
</defs>
<ellipse cx="160" cy="170" rx="190" ry="170" fill="url(#spot)"/>
<rect x="0" y="282" width="320" height="48" fill="url(#ped)"/><rect x="0" y="276" width="320" height="7" fill="#e0bfb9"/>
<rect x="40" y="208" width="232" height="70" rx="4" fill="url(#beige)"/><rect x="272" y="212" width="14" height="66" fill="url(#side)"/>
<g fill="#8a7f70">${vent}</g>
<rect x="160" y="222" width="96" height="14" rx="2" fill="#2a2524"/><rect x="160" y="244" width="96" height="14" rx="2" fill="#2a2524"/>
<rect x="170" y="228" width="40" height="2" fill="#4a4645"/><circle cx="248" cy="266" r="2.2" fill="#9ae66e" class="led2"/>
<rect x="56" y="30" width="210" height="176" rx="12" fill="url(#beige)"/><path d="M266 40 L288 48 L288 196 L266 204 Z" fill="url(#side)"/>
<rect x="70" y="44" width="180" height="128" rx="10" fill="#1b1716"/>
<rect x="80" y="54" width="160" height="108" rx="14" fill="url(#scr)"/>
<g clip-path="url(#scrclip)">
<g fill="#6b5450" fill-opacity=".45" class="term">${term}${term.replace(/y="(\d+)"/g, (m, y) => `y="${+y + 132}"`)}</g>
<g class="swap"><g fill="#fddbd4" filter="url(#bloom)" class="glyph">${pix}<rect x="${sx + tw + 8}" y="${sy + 5}" width="${px * 2}" height="${px * 6}" class="blk"/></g></g>
${seq.text}
<rect x="80" y="54" width="160" height="108" fill="url(#lines)"/>
<rect x="80" y="54" width="160" height="24" fill="#fddbd4" fill-opacity=".05" class="roll"/>
</g>
${seq.clips}
<path d="M84 60 Q120 54 160 56" stroke="#fff" stroke-opacity=".12" stroke-width="3" fill="none" stroke-linecap="round"/>
<g fill="#8a7f70">${grill}</g>
<rect x="150" y="183" width="22" height="6" rx="2" fill="#bfb3a2"/><circle cx="190" cy="186" r="3" fill="#bfb3a2"/><circle cx="202" cy="186" r="3" fill="#bfb3a2"/>
<rect x="226" y="180" width="14" height="12" rx="3" fill="#bfb3a2" stroke="#8a7f70"/><circle cx="246" cy="186" r="2.2" fill="#fddbd4" class="led"/>
<path d="M14 266 L208 266 L214 286 L8 286 Z" fill="url(#beige)"/><g fill="#a99d8b">${keys}</g>
<rect x="228" y="266" width="32" height="20" rx="10" fill="url(#beige)"/><rect x="236" y="266" width="16" height="7" rx="3.5" fill="#e0bfb9"/>`;
}

const INFO = [
  ["", "swap@arch"],
  ["", "---------"],
  ["os", "arch linux (btw)"],
  ["wm", "hyprland · illogical-impulse"],
  ["term", "kitty"],
  ["role", "applied ai engineer (mobile + backend)"],
  ["day job", "ai + mobile @ omelo (pet health)"],
  ["stack", "react native · node · bun · hono"],
  ["db", "postgres · sqlite · turso · redis"],
  ["ai", "agents · rag · voice ai · on-device llms"],
  ["now", "tokn: qwen3 0.6b, offline, on a moto g34"],
  ["location", "bangalore"],
];

const INFO_M = [
  ["", "swap@arch"],
  ["", "---------"],
  ["os", "arch linux (btw)"],
  ["wm", "hyprland"],
  ["role", "applied ai engineer"],
  ["also", "mobile + backend"],
  ["day job", "ai + mobile @ omelo"],
  ["stack", "react native · node"],
  ["ai", "agents · rag · voice ai"],
  ["now", "tokn: llm on a phone"],
  ["location", "bangalore"],
];
function makeFetch(file, L) {
let clipId = 0, clips = "";
const { FW, FH, WX, WY, FS, PAD, ROW, artX, artY, artS, infoX, infoY, petalN, full } = L;
const WW = FW - 2 * WX, WH = FH - WY - 16, BODY = WY + 30, CW = FS * 0.6;
// wallpaper as colored ascii: each char takes its pixel's color, brighter = denser char
const BC = Math.round(FW / 7.2), BR = Math.round(FH / 13), BLH = FH / BR;
const bpx = execFileSync("magick", ["assets/wall.jpg", "-resize", `${BC}x${BR}!`, "-modulate", "150,135", "-gamma", "1.3", "-depth", "8", "rgb:-"]);
const BRAMP = " .,:;+*%#@";
const q = (v) => Math.min(255, Math.round(v / 24) * 24).toString(16).padStart(2, "0"); // coarse colors -> long runs
let bg = "";
for (let y = 0; y < BR; y++) {
  let row = "", run = "", col = "";
  for (let x = 0; x < BC; x++) {
    const i = (y * BC + x) * 3, l = (0.3 * bpx[i] + 0.59 * bpx[i + 1] + 0.11 * bpx[i + 2]) / 255;
    const ch = BRAMP[Math.max(1, Math.min(9, Math.round(Math.pow(l, 0.7) * 10)))], c = "#" + q(bpx[i]) + q(bpx[i + 1]) + q(bpx[i + 2]);
    if (c !== col && run) { row += `<tspan fill="${col}">${run}</tspan>`; run = ""; }
    col = c; run += ch;
  }
  bg += `<text x="0" y="${f((y + 0.85) * BLH)}" class="bga" xml:space="preserve" textLength="${FW}" lengthAdjust="spacingAndGlyphs">${row}<tspan fill="${col}">${run}</tspan></text>`;
}
// a few petals drifting down
seed = 5;
let petals = "";
for (let i = 0; i < petalN; i++) {
  const dur = 6 + rnd() * 6;
  petals += `<text x="${f(rnd() * FW)}" y="${f(-20 - rnd() * 40)}" class="petal" style="--dx:${f(-80 + rnd() * 60)}px;--dy:${f(FH + 60)}px;animation-duration:${f(dur)}s;animation-delay:-${f(rnd() * dur)}s;fill:${[C.primaryFix, C.primary, C.tertiary, "#f3c6dc"][i % 4]}">${["*", "+", "·", "*"][i % 4]}</text>`;
}
const IX = infoX;

// typing: text clipped by a rect that steps open one char at a time
function typed(x, y, str, delay, cls = "") {
  const id = "t" + clipId++, w = Math.ceil(str.length * CW) + 4;
  clips += `<clipPath id="${id}"><rect x="${x - w}" y="${y - FS}" width="${w}" height="${FS + 6}" class="typer" style="--w:${w}px;animation-timing-function:steps(${str.length});animation-duration:${(str.length * 0.07).toFixed(2)}s;animation-delay:${delay}s"/></clipPath>`;
  return `<text x="${x}" y="${y}" clip-path="url(#${id})" class="${cls}" xml:space="preserve">${str}</text>`;
}

const ascii = `<g transform="translate(${artX} ${artY}) scale(${artS})"><g class="ln" style="animation-delay:.9s">${retroPc()}</g></g>`;
const info = L.info.map(([k, v], i) => {
  const y = infoY + i * ROW, d = (1.9 + i * 0.12).toFixed(2);
  if (!k) return `<text x="${IX}" y="${y}" class="ln ${i ? "dim" : "hi"}" style="animation-delay:${d}s">${v}</text>`;
  return `<text x="${IX}" y="${y}" class="ln" style="animation-delay:${d}s" xml:space="preserve"><tspan class="k">${k.padEnd(PAD)}</tspan><tspan>${v}</tspan></text>`;
}).join("");
const PAL = [C.bg, "#58413c", C.primary, C.primaryFix, C.tertiary, C.sage, C.cyan, C.fg];
const by = infoY + L.info.length * ROW - ROW + 12;
const blocks = PAL.map((c, i) => `<rect x="${IX + i * 32}" y="${by}" width="32" height="18" fill="${c}" class="ln" style="animation-delay:${(1.9 + L.info.length * 0.12).toFixed(2)}s"/>`).join("");

// ii-style pill bar
const pill = (x, w) => `<rect x="${x}" y="8" width="${w}" height="40" rx="20" fill="${C.bg}" fill-opacity=".9"/>`;
const WS = ["一", "二", "三", "四", "五"];
const wsX = FW / 2 - 100;
const ws = WS.map((g, i) => {
  const x = wsX + 20 + i * 40;
  return i === 1
    ? `<circle cx="${x}" cy="28" r="14" fill="${C.primary}"/><text x="${x}" y="33" text-anchor="middle" class="ws on">${g}</text>`
    : `<text x="${x}" y="33" text-anchor="middle" class="ws">${g}</text>`;
}).join("");

const P = WX + 30, LASTY = WY + WH - 22;
const body = `
<text x="${P}" y="${BODY + 26}"><tspan class="p">~/code</tspan> <tspan class="g">main</tspan></text>
<text x="${P}" y="${BODY + 50}" class="p">❯</text>${typed(P + 2 * CW, BODY + 50, "fastfetch", 0.3)}
${ascii}
${info}${blocks}
<text x="${P}" y="${LASTY}" class="p ln" style="animation-delay:3.6s">❯</text>
<rect class="cur" x="${P + 2 * CW}" y="${LASTY - 15}" width="${CW - 1}" height="19"/>`;

const fetchSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FW} ${FH}" width="${FW}" height="${FH}" role="img" aria-label="my desktop: hyprland, kitty running fastfetch, wake up neo">
<defs><clipPath id="r"><rect width="${FW}" height="${FH}" rx="18"/></clipPath>
<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sage}" stop-opacity="0"/><stop offset=".5" stop-color="${C.sage}" stop-opacity=".18"/><stop offset="1" stop-color="${C.sage}" stop-opacity="0"/></linearGradient>
CLIPS</defs>
<style>
text{font:${FS}px ${MONO};fill:${C.fg}}
.bar{font:14px ${SANS};fill:${C.fg}}.bar2{font:11px ${SANS};fill:${C.outline}}
.ws{font:15px ${SANS};fill:${C.outline}}.on{fill:${C.onPrimary};font-weight:700}
.title{font:500 14px ${SANS};fill:#e4e2df}
.bga{font:bold ${f(BLH * 0.95)}px ${MONO}}
.petal{font:bold 16px ${MONO};animation:fall linear infinite}
@keyframes fall{from{transform:translate(0,0) rotate(0)}to{transform:translate(var(--dx),var(--dy)) rotate(200deg)}}
.scrtxt{font:bold 14px ${MONO};fill:#fddbd4}
@media (prefers-reduced-motion:reduce){.scrtxt{display:none}}
.blk{animation:blink 1s steps(1) infinite}
.led{animation:led 2.4s ease-in-out infinite}.led2{animation:led 1.3s steps(1) infinite}
@keyframes led{50%{opacity:.25}}
.term{animation:term 9s linear infinite}@keyframes term{to{transform:translateY(-132px)}}
.roll{animation:roll 4s linear infinite}@keyframes roll{from{transform:translateY(-24px)}to{transform:translateY(108px)}}
.glyph{animation:flick 6s steps(1) infinite}@keyframes flick{0%,100%{opacity:1}31%{opacity:.75}32%{opacity:1}67%{opacity:.85}68%{opacity:1}}
.ln{opacity:0;animation:in .3s ease-out forwards}
.k{fill:${C.tertiary};font-weight:700}.hi{fill:${C.primaryFix};font-weight:700}.dim{fill:${C.dim}}
.p{fill:${C.primary}}.g{fill:${C.sage}}.neo{fill:${C.crimson}}
.typer{animation-name:type;animation-fill-mode:both}

.cur{fill:${C.fg};opacity:0;animation:blink 1s steps(1) 5.6s infinite}
@keyframes in{to{opacity:1}}
@keyframes type{from{transform:translateX(0)}to{transform:translateX(var(--w))}}
@keyframes blink{0%{opacity:1}50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}.typer{transform:translateX(var(--w))}.scan{display:none}}
</style>
<g clip-path="url(#r)">
<rect width="${FW}" height="${FH}" fill="#0e0b0b"/>
<g>${bg}</g>
${pill(12, 40)}<circle cx="32" cy="28" r="12" fill="${C.primary}"/>
${full ? `${pill(60, 150)}<text x="80" y="24" class="bar2">kitty</text><text x="80" y="40" class="bar">~/code</text>
${pill(218, 210)}<text x="238" y="33" class="bar" xml:space="preserve">cpu 14%   ram 61%   50°</text>` : ""}
${pill(wsX, 200)}${ws}
${pill(FW - 172, 160)}<text x="${FW - 92}" y="33" class="bar" text-anchor="middle">thu 11 · 22:47</text>
<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="18" fill="${C.bg}" fill-opacity=".74" stroke="#91918e" stroke-opacity=".47"/>
<text x="${WX + WW / 2}" y="${WY + 20}" class="title" text-anchor="middle">kitty</text>
${[0, 1, 2].map((i) => `<circle cx="${WX + WW - 20 - i * 22}" cy="${WY + 15}" r="5.5" fill="#e4e2df" fill-opacity="${i ? 0.5 : 0.9}"/>`).join("")}
<g opacity=".9">${petals}</g>
${body}
</g>
</svg>`.replace("CLIPS", clips);
writeFileSync(`assets/${file}.svg`, fetchSvg);
}

makeFetch("fetch", { FW: 1200, FH: 600, WX: 24, WY: 60, FS: 17, PAD: 10, ROW: 26, artX: 64, artY: 150, artS: 1, infoX: 454, infoY: 162, petalN: 60, full: true, info: INFO });
makeFetch("fetch-m", { FW: 600, FH: 1080, WX: 16, WY: 60, FS: 20, PAD: 9, ROW: 31, artX: 62, artY: 160, artS: 1.4, infoX: 52, infoY: 670, petalN: 50, full: false, info: INFO_M });


// ---------- project cards: one svg each, linked from the readme ----------
const CW2 = 600, CH2 = 300;
function card(file, { name, live, desc, stack, css = "", art }) {
  const lines = desc.map((l, i) => `<text x="32" y="${112 + i * 23}" class="d">${l}</text>`).join("");
  writeFileSync(`assets/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW2} ${CH2}" width="410" height="205" role="img" aria-label="${name}: ${desc.join(" ")}">
<style>
text{font:16px ${MONO};fill:${C.fgv}}
.n{font:600 28px ${MONO};fill:${C.fg}}.lv{font:13px ${MONO};fill:${C.sage}}.d{fill:${C.outline}}.s{font:13px ${MONO};fill:${C.dim}}
.ol{fill:none;stroke:${C.dim};stroke-width:1.5}.sm{font:11px ${MONO};fill:${C.outline}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect width="${CW2}" height="${CH2}" rx="18" fill="${C.bg}" stroke="#91918e" stroke-opacity=".3"/>
<text x="32" y="58" class="n">${name}</text>
${live ? `<text x="32" y="80" class="lv">● live: ${live}</text>` : ""}
${lines}
<text x="32" y="270" class="s">${stack}</text>
${art}
</svg>`);
}

// tokn: a phone streaming tokens, no network
const TOK = ["cats", "purr", "when", "they", "feel", "safe", "and", "calm."];
card("p-tokn", {
  name: "tokn",
  desc: ["ai chat that runs on your", "phone. fully offline.", "no server, no api key. wip"],
  stack: "react native · llama.rn · qwen3 0.6b",
  css: `.tk{opacity:0;animation:tk 7s infinite}@keyframes tk{0%{opacity:0}4%,85%{opacity:1}95%,100%{opacity:0}}`,
  art: `<rect x="410" y="26" width="140" height="248" rx="22" fill="${C.surf}" stroke="${C.dim}" stroke-width="1.5"/>
<rect x="458" y="34" width="44" height="6" rx="3" fill="${C.dim}"/>
<rect x="470" y="58" width="68" height="24" rx="10" fill="${C.primary}"/><text x="480" y="75" class="sm" style="fill:${C.onPrimary}">why purr?</text>
<rect x="420" y="94" width="112" height="78" rx="10" fill="#2d2928"/>
${TOK.map((t, i) => `<text x="${428 + (i % 2) * 50}" y="${114 + Math.floor(i / 2) * 16}" class="sm tk" style="fill:${C.fg};animation-delay:${(0.4 + i * 0.35).toFixed(2)}s">${t}</text>`).join("")}
<text x="480" y="250" class="sm" text-anchor="middle" style="fill:${C.crimson}">✕ no network</text>`,
});

// kiosk: a site with the widget popping open
card("p-kiosk", {
  name: "kiosk", live: "kiosk-nine-puce.vercel.app",
  desc: ["multi-tenant rag chatbot you", "plug into any site. domain-", "locked keys, isolated data."],
  stack: "bun · hono · turso · drizzle · pinecone",
  css: `.pop{transform-origin:540px 230px;animation:pop 7s infinite}@keyframes pop{0%,15%{transform:scale(0)}22%,85%{transform:scale(1)}92%,100%{transform:scale(0)}}
.m{opacity:0;animation:m 7s infinite}@keyframes m{0%,25%{opacity:0}30%,85%{opacity:1}92%,100%{opacity:0}}
.pl{animation:pl 1.4s ease-in-out infinite}@keyframes pl{50%{opacity:.6}}`,
  art: `<rect x="330" y="30" width="240" height="240" rx="12" fill="${C.surf}" stroke="${C.dim}"/>
<circle cx="346" cy="46" r="4" fill="${C.dim}"/><circle cx="360" cy="46" r="4" fill="${C.dim}"/><circle cx="374" cy="46" r="4" fill="${C.dim}"/>
<text x="390" y="50" class="sm">acme.com</text>
${[0, 1, 2, 3, 4].map((i) => `<rect x="346" y="${72 + i * 18}" width="${[190, 150, 170, 120, 160][i]}" height="8" rx="4" fill="#2d2928"/>`).join("")}
<g class="pop"><rect x="410" y="110" width="146" height="110" rx="12" fill="#2d2928" stroke="${C.dim}"/>
<rect x="470" y="122" width="78" height="22" rx="9" fill="${C.primary}" class="m" style="animation-delay:0s"/><text x="478" y="137" class="sm m" style="fill:${C.onPrimary}">refund policy?</text>
<rect x="418" y="152" width="120" height="40" rx="9" fill="${C.bg}" class="m" style="animation-delay:.6s"/><text x="426" y="168" class="sm m" style="fill:${C.fg};animation-delay:.6s">30 days, from</text><text x="426" y="183" class="sm m" style="fill:${C.fg};animation-delay:.6s">your own docs.</text></g>
<circle cx="540" cy="244" r="14" fill="${C.crimson}" class="pl"/>`,
});

// graphit: a repo as a slowly turning force graph
seed = 7;
const gn = Array.from({ length: 16 }, () => [455 + (rnd() - 0.5) * 210, 150 + (rnd() - 0.5) * 210]);
const ge = [];
gn.forEach((a, i) => gn.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 80) ge.push([a, b]); }));
card("p-graphit", {
  name: "graphit", live: "astro-repo.vercel.app",
  desc: ["drop a github repo, get a 3d", "graph of it and an ai that", "explains every file."],
  stack: "next · three.js · gemini · groq",
  css: `.rot{transform-origin:455px 150px;animation:rot 24s linear infinite}@keyframes rot{to{transform:rotate(360deg)}}
.nd{animation:nd 2.4s ease-in-out infinite}@keyframes nd{50%{opacity:.35}}`,
  art: `<g class="rot">${ge.map(([a, b]) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${C.dim}"/>`).join("")}
${gn.map(([x, y], i) => `<circle cx="${f(x)}" cy="${f(y)}" r="${i % 5 ? 4 : 7}" fill="${[C.primary, C.sage, C.crimson, C.cyan, C.slate][i % 5]}" class="nd" style="animation-delay:${(i * 0.15).toFixed(2)}s"/>`).join("")}</g>`,
});

// rag: the query vector swinging toward the closest doc
card("p-rag", {
  name: "rag-from-scratch",
  desc: ["rag with zero frameworks.", "chunker, embeddings, store,", "cosine similarity, retrieval.", "all written by hand."],
  stack: "typescript · node",
  css: `.q{transform-origin:350px 250px;animation:q 6s ease-in-out infinite}@keyframes q{0%,10%{transform:rotate(-38deg)}45%,85%{transform:rotate(0deg)}100%{transform:rotate(-38deg)}}
.sc{opacity:0;animation:sc 6s infinite}@keyframes sc{0%,45%{opacity:0}52%,85%{opacity:1}95%,100%{opacity:0}}`,
  art: `<line x1="350" y1="250" x2="570" y2="250" class="ol"/><line x1="350" y1="250" x2="350" y2="40" class="ol"/>
<line x1="350" y1="250" x2="530" y2="80" stroke="${C.primary}" stroke-width="2"/><circle cx="530" cy="80" r="4" fill="${C.primary}"/><text x="536" y="76" class="sm" style="fill:${C.primary}">cats</text>
<line x1="350" y1="250" x2="555" y2="215" stroke="${C.sage}" stroke-width="2"/><circle cx="555" cy="215" r="4" fill="${C.sage}"/><text x="545" y="236" class="sm" style="fill:${C.sage}">dogs</text>
<g class="q"><line x1="350" y1="250" x2="490" y2="105" stroke="${C.crimson}" stroke-width="2.5"/><circle cx="490" cy="105" r="5" fill="${C.crimson}"/></g>
<text x="372" y="60" class="sm" style="fill:${C.crimson}">q: why do cats purr?</text>
<text x="372" y="80" class="sm sc">cats 0.707 · dogs 0.308</text>`,
});

// meeting-notes: a live waveform turning into minutes
seed = 21;
card("p-meeting", {
  name: "meeting-notes",
  desc: ["records your calls, transcribes", "with whisper, writes minutes", "and action items."],
  stack: "python · groq whisper",
  css: `.wv{transform-box:fill-box;transform-origin:center;animation:wv 1s ease-in-out infinite alternate}@keyframes wv{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
.wr{transform-box:fill-box;transform-origin:left;animation:wr 6s infinite}@keyframes wr{0%{transform:scaleX(0)}30%,85%{transform:scaleX(1)}100%{transform:scaleX(0)}}`,
  art: `${Array.from({ length: 26 }, (_, i) => { const h = 20 + rnd() * 70; return `<rect x="${340 + i * 9}" y="${110 - h / 2}" width="5" height="${f(h)}" rx="2.5" fill="${i % 7 ? C.primary : C.crimson}" class="wv" style="animation-delay:${(rnd() * 0.8).toFixed(2)}s;animation-duration:${(0.5 + rnd() * 0.7).toFixed(2)}s"/>`; }).join("")}
${[0, 1, 2, 3].map((i) => `<text x="340" y="${185 + i * 22}" class="sm" style="fill:${C.sage}">—</text><rect x="356" y="${177 + i * 22}" width="${[180, 140, 200, 110][i]}" height="8" rx="4" fill="#2d2928" class="wr" style="animation-delay:${(i * 0.5).toFixed(1)}s"/>`).join("")}`,
});

// x-growth-engine: /post in telegram -> it's on x
card("p-xgrowth", {
  name: "x-growth-engine",
  desc: ["telegram bot that posts to x", "for me, because i never did.", "/post, send, done."],
  stack: "typescript · telegram · x api",
  css: `.a1{opacity:0;animation:a1 6s infinite}@keyframes a1{0%,5%{opacity:0;transform:translateY(8px)}12%,85%{opacity:1;transform:none}95%,100%{opacity:0}}
.a2{opacity:0;animation:a2 6s infinite}@keyframes a2{0%,35%{opacity:0;transform:translateX(-20px)}45%,85%{opacity:1;transform:none}95%,100%{opacity:0}}
.ar{stroke-dasharray:1;stroke-dashoffset:1;animation:ar 6s infinite}@keyframes ar{0%,18%{stroke-dashoffset:1}32%,85%{stroke-dashoffset:0}95%,100%{stroke-dashoffset:1}}`,
  art: `<g class="a1"><rect x="330" y="60" width="140" height="44" rx="14" fill="#2d2928"/><text x="344" y="87" style="fill:${C.fg}">/post</text><text x="398" y="87" class="sm">shipped</text></g>
<path d="M400 112 C400 160 440 170 470 170" pathLength="1" fill="none" stroke="${C.primary}" stroke-width="1.5" class="ar"/>
<g class="a2"><rect x="470" y="140" width="110" height="96" rx="12" fill="${C.surf}" stroke="${C.dim}"/><text x="484" y="166" style="fill:${C.fg};font-weight:700">𝕏</text>
<rect x="484" y="180" width="80" height="7" rx="3.5" fill="#2d2928"/><rect x="484" y="194" width="60" height="7" rx="3.5" fill="#2d2928"/><text x="484" y="222" class="sm" style="fill:${C.sage}">posted ✓</text></g>`,
});

// dotflo: minimal text launcher, highlight walking down the list
const APPS = ["phone", "messages", "camera", "kitty", "spotify", "notes", "settings"];
card("p-dotflo", {
  name: "dotflo",
  desc: ["linux-inspired minimal", "android launcher. text,", "not icons."],
  stack: "react native",
  css: `.hl{animation:hl 7s steps(1) infinite}@keyframes hl{${APPS.map((_, i) => `${f((i / APPS.length) * 100)}%{transform:translateY(${i * 24}px)}`).join("")}}`,
  art: `<rect x="410" y="26" width="140" height="248" rx="22" fill="${C.surf}" stroke="${C.dim}" stroke-width="1.5"/>
<text x="428" y="66" style="font:600 26px ${MONO};fill:${C.fg}">22:47</text><text x="428" y="84" class="sm">thu, 11 dec</text>
<rect x="420" y="100" width="120" height="22" rx="8" fill="#2d2928" class="hl"/>
${APPS.map((a, i) => `<text x="430" y="${116 + i * 24}" class="sm" style="font-size:13px;fill:${C.fgv}">${a}</text>`).join("")}`,
});

// focusdial: the pomodoro dial running down
card("p-focusdial", {
  name: "focusdial",
  desc: ["retro modern pomodoro app.", "made for fun."],
  stack: "typescript",
  css: `.pr{stroke-dasharray:1;animation:pr 10s linear infinite}@keyframes pr{from{stroke-dashoffset:0}to{stroke-dashoffset:1}}`,
  art: `${Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2, r1 = i % 5 ? 100 : 94; return `<line x1="${f(460 + Math.cos(a) * r1)}" y1="${f(150 + Math.sin(a) * r1)}" x2="${f(460 + Math.cos(a) * 106)}" y2="${f(150 + Math.sin(a) * 106)}" stroke="${C.dim}" stroke-width="${i % 5 ? 1 : 2}"/>`; }).join("")}
<circle cx="460" cy="150" r="82" fill="none" stroke="#2d2928" stroke-width="10"/>
<circle cx="460" cy="150" r="82" fill="none" stroke="${C.crimson}" stroke-width="10" stroke-linecap="round" pathLength="1" class="pr" transform="rotate(-90 460 150)"/>
<text x="460" y="158" text-anchor="middle" style="font:600 28px ${MONO};fill:${C.fg}">25:00</text><text x="460" y="180" text-anchor="middle" class="sm">focus</text>`,
});

// contact pills, ii-bar style
for (const [file, label] of [["btn-linkedin", "linkedin"], ["btn-mail", "mail"]]) {
  const w = 40 + label.length * 11;
  writeFileSync(`assets/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 44" width="${w}" height="44" role="img" aria-label="${label}"><rect width="${w}" height="44" rx="22" fill="${C.bg}" stroke="#91918e" stroke-opacity=".4"/><circle cx="20" cy="22" r="5" fill="${C.crimson}"/><text x="34" y="28" style="font:15px ${MONO};fill:${C.fg}">${label}</text></svg>`);
}
console.log("wrote all assets");
