// node gen.mjs -> assets/collision.svg + assets/fetch.svg
// palette = my matugen colors (illogical-impulse), wallpaper = assets/wall.jpg
import { writeFileSync, readFileSync } from "node:fs";

const C = {
  bg: "#161312", surf: "#1e1b1a", fg: "#e9e1df", fgv: "#ccc5c3", outline: "#968f8e",
  dim: "#4a4645", primary: "#e0bfb9", primaryFix: "#fddbd4", onPrimary: "#402b27",
  tertiary: "#e7bdb4", sage: "#becab8", cyan: "#0DB7D4", stem: "#8fae7a", floret: "#f1eee4",
  crimson: "#d1314f", slate: "#e7bdb4",
};
const MONO = "ui-monospace,SFMono-Regular,'JetBrains Mono',Menlo,Consolas,'Liberation Mono',monospace";
const SANS = "'Google Sans Flex','Rubik','Inter',system-ui,'Noto Sans CJK JP',sans-serif";

let seed = 451;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const f = (n) => n.toFixed(1);
const path = (pts) => "M" + pts.map((p) => f(p[0]) + " " + f(p[1])).join("L");

// ---------- collision.svg: a collision that grows into my wallpaper ----------
const W = 1200, H = 420, CX = 860, CY = 210;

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

let stems = "", rays = "", florets = "", spirals = "";
const N = 9;
for (let i = 0; i < N; i++) {
  // primary track = stem. it ends at a secondary vertex (a decay) = the umbel node
  const a0 = (i / N) * Math.PI * 2 + rnd() * 0.5;
  const s = curve(CX, CY, a0, 70 + rnd() * 60, 160 + rnd() * 500);
  const dl = (rnd() * 0.5).toFixed(2);
  stems += `<path class="stem" pathLength="1" d="${s.d}" style="animation-delay:${dl}s"/>`;
  // decay products fan forward = umbel rays, each ends in a floret cluster = detector hits
  const k = 6 + Math.floor(rnd() * 5), spread = 1.3 + rnd() * 0.6;
  const fc = [C.floret, C.crimson, C.primaryFix, C.primary][i % 4];
  for (let j = 0; j < k; j++) {
    const a = s.a + (j / (k - 1) - 0.5) * spread, len = 14 + rnd() * 22;
    const ex = s.x + Math.cos(a) * len, ey = s.y + Math.sin(a) * len;
    rays += `<path class="ray" pathLength="1" d="${path([[s.x, s.y], [ex, ey]])}" style="animation-delay:${dl}s"/>`;
    for (let m = 0, n = 3 + Math.floor(rnd() * 4); m < n; m++) {
      const fd = (+dl + rnd() * 0.3).toFixed(2);
      florets += `<circle class="flo" cx="${f(ex + (rnd() - 0.5) * 8)}" cy="${f(ey + (rnd() - 0.5) * 8)}" r="${f(0.9 + rnd() * 1.5)}" fill="${fc}" style="animation-delay:${fd}s"/>`;
    }
  }
}
// low-energy junk curling in the field, and two muons punching out
for (let i = 0; i < 5; i++) spirals += `<path class="spi" pathLength="1" d="${curve(CX, CY, rnd() * 7, 400, 25 + rnd() * 35, 0.993).d}"/>`;
for (const a of [-0.35, 0.5]) spirals += `<path class="mu" pathLength="1" d="${curve(CX, CY, a, 420, 4000, 1, 4).d}"/>`;

// left side: drifting pollen + rare cosmic-ray streaks, behind the text
let dust = "";
for (let i = 0; i < 70; i++) {
  const x = 20 + rnd() * 640, y = 30 + rnd() * 380, dur = 9 + rnd() * 10;
  dust += `<circle class="dust" cx="${f(x)}" cy="${f(y)}" r="${f(0.6 + rnd() * 1.4)}" fill="${[C.floret, C.crimson, C.slate, C.sage, C.floret][i % 5]}" style="--o:${(0.2 + rnd() * 0.45).toFixed(2)};--dx:${f((rnd() - 0.5) * 60)}px;--dy:${f(-60 - rnd() * 90)}px;animation-duration:${f(dur)}s;animation-delay:-${f(rnd() * dur)}s"/>`;
}
for (const [x1, y1, x2, y2, d] of [[40, 380, 300, 20, 2], [620, 400, 380, 40, 6.5], [120, 20, 520, 300, 11]])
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
<line class="beam" pathLength="1" x1="600" y1="${CY}" x2="${CX}" y2="${CY}"/>
<line class="beam" pathLength="1" x1="${W}" y1="${CY}" x2="${CX}" y2="${CY}"/>
<g>${spirals}${stems}${rays}</g>
<g filter="url(#glow)">${florets}</g>
<circle class="flash" cx="${CX}" cy="${CY}" r="10"/></g>
<text class="hud" x="60" y="60">run 2026 · event 0451 · √s = 13.6 tev · b = 3.8 t</text>
<text class="name" x="60" y="200">swapnil sharma</text>
<rect class="cur" x="530" y="160" width="26" height="48"/>
<text class="sub acc" x="60" y="248">applied ai engineer · mobile + backend</text>
<text class="sub" x="60" y="278">agents · rag · voice ai · on-device llms</text>
<text class="sub" x="60" y="308">react native · node · typescript</text>
<text class="sub" x="60" y="338">currently: running an llm on a phone, offline</text>
<text class="hud" x="60" y="388">bangalore, in</text>
<text class="hud" x="${W - 40}" y="60" text-anchor="end">secondary vertices: ${N}</text>
</svg>`;
writeFileSync("assets/collision.svg", collision);

// ---------- fetch.svg: my actual desktop. wallpaper, ii bar, kitty + fastfetch ----------
// fastfetch logo = assets/neo.jpg as colored ascii (needs imagemagick)
import { execFileSync } from "node:child_process";
const AC = 76, AR = 31, ACW = 6, ALH = 12; // ascii cols, rows, char width, line height
const npx = execFileSync("magick", ["assets/neo.jpg", "-resize", `${AC}x${AR}!`, "-modulate", "135,120", "-depth", "8", "rgb:-"]);
const RAMP = " .,:;i1tfLCG08@";
const hex = (v) => Math.min(255, Math.round(v / 17) * 17).toString(16).padStart(2, "0"); // 16 levels -> longer same-color runs
const asciiRows = [];
for (let y = 0; y < AR; y++) {
  let row = "", run = "", col = "";
  for (let x = 0; x < AC; x++) {
    const i = (y * AC + x) * 3, [r, g, b] = [npx[i], npx[i + 1], npx[i + 2]];
    const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
    const ch = l < 0.2 ? " " : RAMP[Math.min(RAMP.length - 1, Math.round(Math.pow(l, 0.8) * (RAMP.length - 1)))];
    // tint by brightness: dark rose -> primary -> peach, crimson for the hottest spots
    const t = Math.min(1, l * 1.25), mix = (a, b, k) => a + (b - a) * k;
    const [lo, mid, hi] = [[0x58, 0x41, 0x3c], [0xe0, 0xbf, 0xb9], [0xfd, 0xdb, 0xd4]];
    const rgb = l > 0.92 ? [0xd1, 0x31, 0x4f] : t < 0.6 ? lo.map((v, k) => mix(v, mid[k], t / 0.6)) : mid.map((v, k) => mix(v, hi[k], (t - 0.6) / 0.4));
    const c = "#" + rgb.map(hex).join("");
    if (c !== col && run) { row += `<tspan fill="${col}">${run}</tspan>`; run = ""; }
    col = c; run += ch;
  }
  asciiRows.push(row + `<tspan fill="${col}">${run}</tspan>`);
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

const FW = 1200, FH = 600, WX = 24, WY = 60, WW = 1152, WH = 520, BODY = WY + 30;
const FS = 17, CW = FS * 0.6; // terminal font size, approx mono char width
const wall = readFileSync("assets/wall.jpg").toString("base64");
const AX = WX + 30, AY = BODY + 72, IX = AX + AC * ACW + 40;

// typing: text clipped by a rect that steps open one char at a time
let clipId = 0, clips = "";
function typed(x, y, str, delay, cls = "") {
  const id = "t" + clipId++, w = Math.ceil(str.length * CW) + 4;
  clips += `<clipPath id="${id}"><rect x="${x - w}" y="${y - FS}" width="${w}" height="${FS + 6}" class="typer" style="--w:${w}px;animation-timing-function:steps(${str.length});animation-duration:${(str.length * 0.07).toFixed(2)}s;animation-delay:${delay}s"/></clipPath>`;
  return `<text x="${x}" y="${y}" clip-path="url(#${id})" class="${cls}" xml:space="preserve">${str}</text>`;
}

const ascii = asciiRows.map((r, i) => `<text x="${AX}" y="${AY + i * ALH}" class="asc" xml:space="preserve" style="animation-delay:${(0.9 + i * 0.03).toFixed(2)}s">${r}</text>`).join("");
const info = INFO.map(([k, v], i) => {
  const y = AY + 10 + i * 26, d = (1.9 + i * 0.12).toFixed(2);
  if (!k) return `<text x="${IX}" y="${y}" class="ln ${i ? "dim" : "hi"}" style="animation-delay:${d}s">${v}</text>`;
  return `<text x="${IX}" y="${y}" class="ln" style="animation-delay:${d}s" xml:space="preserve"><tspan class="k">${k.padEnd(10)}</tspan><tspan>${v}</tspan></text>`;
}).join("");
const PAL = [C.bg, "#58413c", C.primary, C.primaryFix, C.tertiary, C.sage, C.cyan, C.fg];
const by = AY + 10 + INFO.length * 26 - 8;
const blocks = PAL.map((c, i) => `<rect x="${IX + i * 32}" y="${by}" width="32" height="18" fill="${c}" class="ln" style="animation-delay:${(1.9 + INFO.length * 0.12).toFixed(2)}s"/>`).join("");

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

const P = WX + 30, LASTY = WY + WH - 22, WAKE = "wake up, neo...";
const body = `
<text x="${P}" y="${BODY + 26}"><tspan class="p">~/code</tspan> <tspan class="g">main</tspan></text>
<text x="${P}" y="${BODY + 50}" class="p">❯</text>${typed(P + 2 * CW, BODY + 50, "fastfetch", 0.3)}
${ascii}
<rect x="${AX - 4}" y="${AY - ALH}" width="${AC * ACW + 8}" height="26" class="scan"/>
${info}${blocks}
<text x="${P}" y="${LASTY}" class="p ln" style="animation-delay:3.6s">❯</text>${typed(P + 2 * CW, LASTY, WAKE, 4.4, "neo")}
<rect class="cur" x="${P + 2 * CW + WAKE.length * CW + 4}" y="${LASTY - 15}" width="${CW - 1}" height="19"/>`;

const fetchSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FW} ${FH}" width="${FW}" height="${FH}" role="img" aria-label="my desktop: hyprland, kitty running fastfetch, wake up neo">
<defs><clipPath id="r"><rect width="${FW}" height="${FH}" rx="18"/></clipPath>
<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sage}" stop-opacity="0"/><stop offset=".5" stop-color="${C.sage}" stop-opacity=".18"/><stop offset="1" stop-color="${C.sage}" stop-opacity="0"/></linearGradient>
CLIPS</defs>
<style>
text{font:${FS}px ${MONO};fill:${C.fg}}
.bar{font:14px ${SANS};fill:${C.fg}}.bar2{font:11px ${SANS};fill:${C.outline}}
.ws{font:15px ${SANS};fill:${C.outline}}.on{fill:${C.onPrimary};font-weight:700}
.title{font:500 14px ${SANS};fill:#e4e2df}
.asc{font:bold 10px ${MONO};opacity:0;animation:in .2s ease-out forwards}
.ln{opacity:0;animation:in .3s ease-out forwards}
.k{fill:${C.tertiary};font-weight:700}.hi{fill:${C.primaryFix};font-weight:700}.dim{fill:${C.dim}}
.p{fill:${C.primary}}.g{fill:${C.sage}}.neo{fill:${C.crimson}}
.typer{animation-name:type;animation-fill-mode:both}
.scan{fill:url(#sg);opacity:0;animation:scan 5s linear 3s infinite}
.cur{fill:${C.fg};opacity:0;animation:blink 1s steps(1) 5.6s infinite}
@keyframes in{to{opacity:1}}
@keyframes type{from{transform:translateX(0)}to{transform:translateX(var(--w))}}
@keyframes scan{0%{opacity:1;transform:translateY(0)}90%{opacity:1;transform:translateY(${AR * ALH}px)}100%{opacity:0;transform:translateY(${AR * ALH}px)}}
@keyframes blink{0%{opacity:1}50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}.typer{transform:translateX(var(--w))}.scan{display:none}}
</style>
<g clip-path="url(#r)">
<image width="${FW}" height="${FH}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${wall}"/>
<rect width="${FW}" height="${FH}" fill="#000" fill-opacity=".1"/>
${pill(12, 40)}<circle cx="32" cy="28" r="12" fill="${C.primary}"/>
${pill(60, 150)}<text x="80" y="24" class="bar2">kitty</text><text x="80" y="40" class="bar">~/code</text>
${pill(218, 210)}<text x="238" y="33" class="bar" xml:space="preserve">cpu 14%   ram 61%   50°</text>
${pill(wsX, 200)}${ws}
${pill(FW - 172, 160)}<text x="${FW - 92}" y="33" class="bar" text-anchor="middle">thu 11 · 22:47</text>
<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="18" fill="${C.bg}" fill-opacity=".72" stroke="#91918e" stroke-opacity=".47"/>
<text x="${WX + WW / 2}" y="${WY + 20}" class="title" text-anchor="middle">kitty</text>
${[0, 1, 2].map((i) => `<circle cx="${WX + WW - 20 - i * 22}" cy="${WY + 15}" r="5.5" fill="#e4e2df" fill-opacity="${i ? 0.5 : 0.9}"/>`).join("")}
${body}
</g>
</svg>`.replace("CLIPS", clips);
writeFileSync("assets/fetch.svg", fetchSvg);

// ---------- project cards: one svg each, linked from the readme ----------
const CW2 = 600, CH2 = 300;
function card(file, { name, live, desc, stack, css = "", art }) {
  const lines = desc.map((l, i) => `<text x="32" y="${112 + i * 22}" class="d">${l}</text>`).join("");
  writeFileSync(`assets/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW2} ${CH2}" width="${CW2}" height="${CH2}" role="img" aria-label="${name}: ${desc.join(" ")}">
<style>
text{font:15px ${MONO};fill:${C.fgv}}
.n{font:600 26px ${MONO};fill:${C.fg}}.lv{font:13px ${MONO};fill:${C.sage}}.d{fill:${C.outline}}.s{font:13px ${MONO};fill:${C.dim}}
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
