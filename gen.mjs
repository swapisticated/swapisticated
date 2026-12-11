// node gen.mjs -> assets/collision.svg + assets/fetch.svg
// palette = my matugen colors (illogical-impulse), wallpaper = assets/wall.jpg
import { writeFileSync, readFileSync } from "node:fs";

const C = {
  bg: "#161312", surf: "#1e1b1a", fg: "#e9e1df", fgv: "#ccc5c3", outline: "#968f8e",
  dim: "#4a4645", primary: "#e0bfb9", primaryFix: "#fddbd4", onPrimary: "#402b27",
  tertiary: "#e7bdb4", sage: "#becab8", cyan: "#0DB7D4", stem: "#8fae7a", floret: "#f1eee4",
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
  for (let j = 0; j < k; j++) {
    const a = s.a + (j / (k - 1) - 0.5) * spread, len = 14 + rnd() * 22;
    const ex = s.x + Math.cos(a) * len, ey = s.y + Math.sin(a) * len;
    rays += `<path class="ray" pathLength="1" d="${path([[s.x, s.y], [ex, ey]])}" style="animation-delay:${dl}s"/>`;
    for (let m = 0, n = 3 + Math.floor(rnd() * 4); m < n; m++) {
      const fd = (+dl + rnd() * 0.3).toFixed(2);
      florets += `<circle class="flo" cx="${f(ex + (rnd() - 0.5) * 8)}" cy="${f(ey + (rnd() - 0.5) * 8)}" r="${f(0.9 + rnd() * 1.5)}" style="animation-delay:${fd}s"/>`;
    }
  }
}
// low-energy junk curling in the field, and two muons punching out
for (let i = 0; i < 5; i++) spirals += `<path class="spi" pathLength="1" d="${curve(CX, CY, rnd() * 7, 400, 25 + rnd() * 35, 0.993).d}"/>`;
for (const a of [-0.35, 0.5]) spirals += `<path class="mu" pathLength="1" d="${curve(CX, CY, a, 420, 4000, 1, 4).d}"/>`;

const rings = [40, 90, 150, 185].map((r) => `<circle cx="${CX}" cy="${CY}" r="${r}"/>`).join("");

const collision = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="swapnil sharma, applied ai engineer">
<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="18"/></clipPath><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<style>
.det{fill:none;stroke:#2a2524;stroke-width:1}
.stem,.ray,.spi,.mu,.beam{fill:none;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
.stem{stroke:${C.stem};stroke-width:1.4;animation:stem 9s infinite}
.ray{stroke:${C.stem};stroke-width:.8;animation:ray 9s infinite}
.flo{fill:${C.floret};opacity:0;animation:flo 9s infinite}
.spi{stroke:${C.primary};stroke-width:.8;opacity:.55;animation:stem 9s infinite}
.mu{stroke:${C.cyan};stroke-width:1.6;animation:stem 9s infinite}
.beam{stroke:${C.primary};stroke-width:1.2;animation:beam 9s linear infinite}
.flash{fill:${C.floret};opacity:0;transform-origin:${CX}px ${CY}px;animation:flash 9s linear infinite}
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
@media (prefers-reduced-motion:reduce){*{animation:none!important}.stem,.ray,.spi,.mu{stroke-dashoffset:0}.flo{opacity:1}}
</style>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="${C.bg}"/>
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
  ["wm", "hyprland · illogical-impulse"],
  ["term", "kitty"],
  ["role", "applied ai engineer (mobile + backend)"],
  ["day job", "ai + mobile @ omelo (pet health)"],
  ["stack", "react native · node · bun · hono"],
  ["db", "postgres · sqlite · turso · redis"],
  ["ai", "agents · rag · voice ai · evals · on-device llms"],
  ["now", "tokn: qwen3 0.6b, offline, on a moto g34"],
  ["location", "bangalore"],
];

const FW = 1200, FH = 600, WX = 24, WY = 60, WW = 1152, WH = 520, BODY = WY + 30;
const wall = readFileSync("assets/wall.jpg").toString("base64");
const LH = 17, LOGO_Y = BODY + 62;
const logo = LOGO.map((l, i) => `<text x="${WX + 30}" y="${LOGO_Y + i * LH}" xml:space="preserve" class="logo" style="animation-delay:${(0.4 + i * 0.04).toFixed(2)}s">${l}</text>`).join("");
const info = INFO.map(([k, v], i) => {
  const y = LOGO_Y + 4 + i * 23, d = (1.0 + i * 0.12).toFixed(2);
  if (!k) return `<text x="470" y="${y}" class="ln ${i ? "dim" : "hi"}" style="animation-delay:${d}s">${v}</text>`;
  return `<text x="470" y="${y}" class="ln" style="animation-delay:${d}s" xml:space="preserve"><tspan class="k">${k.padEnd(10)}</tspan><tspan>${v}</tspan></text>`;
}).join("");
const PAL = [C.bg, "#58413c", C.primary, C.primaryFix, C.tertiary, C.sage, C.cyan, C.fg];
const by = LOGO_Y + 4 + INFO.length * 23;
const blocks = PAL.map((c, i) => `<rect x="${470 + i * 30}" y="${by}" width="30" height="18" fill="${c}" class="ln" style="animation-delay:${(1.0 + INFO.length * 0.12).toFixed(2)}s"/>`).join("");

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

const fetchSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FW} ${FH}" width="${FW}" height="${FH}" role="img" aria-label="my desktop: hyprland, kitty running fastfetch">
<defs><clipPath id="r"><rect width="${FW}" height="${FH}" rx="18"/></clipPath></defs>
<style>
text{font:15px ${MONO};fill:${C.fg}}
.bar{font:14px ${SANS};fill:${C.fg}}.bar2{font:11px ${SANS};fill:${C.outline}}
.ws{font:15px ${SANS};fill:${C.outline}}.on{fill:${C.onPrimary};font-weight:700}
.title{font:500 14px ${SANS};fill:#e4e2df}
.logo{fill:${C.primary};opacity:0;animation:in .3s ease-out forwards}
.ln{opacity:0;animation:in .3s ease-out forwards}
.k{fill:${C.tertiary};font-weight:700}.hi{fill:${C.primaryFix};font-weight:700}.dim{fill:${C.dim}}
.p{fill:${C.primary}}.g{fill:${C.sage}}
.cur{fill:${C.fg};animation:blink 1s steps(1) infinite}
@keyframes in{to{opacity:1}}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}}
</style>
<g clip-path="url(#r)">
<image width="${FW}" height="${FH}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${wall}"/>
<rect width="${FW}" height="${FH}" fill="#000" fill-opacity=".2"/>
${pill(12, 40)}<circle cx="32" cy="28" r="12" fill="${C.primary}"/>
${pill(60, 150)}<text x="80" y="24" class="bar2">kitty</text><text x="80" y="40" class="bar">~/code</text>
${pill(218, 210)}<text x="238" y="33" class="bar" xml:space="preserve">cpu 14%   ram 61%   50°</text>
${pill(wsX, 200)}${ws}
${pill(FW - 172, 160)}<text x="${FW - 92}" y="33" class="bar" text-anchor="middle">thu 11 · 22:47</text>
<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="18" fill="${C.bg}" fill-opacity=".84" stroke="#91918e" stroke-opacity=".47"/>
<text x="${WX + WW / 2}" y="${WY + 20}" class="title" text-anchor="middle">kitty</text>
${[0, 1, 2].map((i) => `<circle cx="${WX + WW - 20 - i * 22}" cy="${WY + 15}" r="5.5" fill="#e4e2df" fill-opacity="${i ? 0.5 : 0.9}"/>`).join("")}
<text x="${WX + 30}" y="${BODY + 22}"><tspan class="p">~/code</tspan> <tspan class="g">main</tspan></text>
<text x="${WX + 30}" y="${BODY + 42}"><tspan class="p">❯</tspan> fastfetch</text>
${logo}${info}${blocks}
<text x="${WX + 30}" y="${WY + WH - 20}"><tspan class="p">❯</tspan></text><rect class="cur" x="${WX + 48}" y="${WY + WH - 34}" width="9" height="17"/>
</g>
</svg>`;
writeFileSync("assets/fetch.svg", fetchSvg);
console.log("wrote assets/collision.svg, assets/fetch.svg");
