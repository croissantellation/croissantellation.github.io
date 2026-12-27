const stars = [[649,303],[628,506],[658,598],[814,678],[1169,667],[1292,580],[1324,484],[1280,290],[1711,440],[1796,890],[1415,1405],[956,1664],[549,1401],[189,922],[249,471]];
const outline = [
  "C680 370 660 440 628 506","Q655 545 658 598","C720 600 770 640 814 678","C880 610 1080 600 1169 667",
  "C1200 640 1240 600 1292 580","C1290 560 1305 520 1324 484","C1275 420 1245 370 1280 290","C1450 230 1570 290 1711 440",
  "C1850 560 1900 800 1796 890","C1760 1150 1640 1380 1415 1405","C1300 1580 1180 1690 956 1664","C800 1630 640 1530 549 1401",
  "C300 1370 130 1120 189 922","C60 830 60 560 249 471","C260 320 500 210 649 303"
].map((curve, i) => `M${stars[i]}${curve}`);
const inner = [
  "M240 473C380 420 500 440 637 503","M181 915C330 700 500 620 660 601","M810 675C660 870 520 1200 541 1406",
  "M1168 678C1340 850 1450 1220 1425 1394","M1290 595C1450 600 1650 770 1800 880","M1320 489C1450 420 1600 400 1710 445"
];
const sparkle = "M0-1C.1-.3.3-.1 1 0C.3.1.1.3 0 1C-.1.3-.3.1-1 0C-.3-.1-.1-.3 0-1Z";
const map = document.getElementById("map");
map.setAttribute("viewBox", "80 210 1790 1520");
const note = document.getElementById("note");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let busy = false;

function drawSky() {
  const sky = document.createElement("canvas");
  sky.id = "space";
  sky.width = innerWidth * devicePixelRatio;
  sky.height = screen.height * devicePixelRatio;
  const pen = sky.getContext("2d");
  for (let i = 0; i < 420; i++) {
    pen.fillStyle = `rgba(${i % 5 ? "255,255,255" : "130,170,255"},${.2 + Math.random() * .5})`;
    pen.beginPath();
    pen.arc(Math.random() * sky.width, Math.random() * sky.height, (.3 + Math.random() ** 3) * devicePixelRatio, 0, 7);
    pen.fill();
  }
  document.body.prepend(sky);
}

const state = i => i < Progress.count() ? "done" : i === Progress.count() ? "open" : "locked";
const line = (d, extra = "", delay = 0) => `<path class="line ${extra}" pathLength="1" style="animation-delay:${delay}s" d="${d}"/>`;

function burst([x, y], delay) {
  const rays = Array.from({ length: 10 }, (_, i) =>
    `<g transform="rotate(${i * 36})"><path class="ray" style="animation-delay:${delay}s" transform="scale(18)" d="${sparkle}"/></g>`).join("");
  return `<g transform="translate(${x} ${y})">${rays}</g>`;
}

function render() {
  busy = false;
  const done = Progress.count();
  const fresh = done > 0 && Number(new URLSearchParams(location.search).get("new")) === done;
  map.innerHTML =
    outline.slice(0, done).map((d, i) => line(d, fresh && i === done - 1 ? "draw" : "")).join("") +
    stars.map(([x, y], i) => {
      const status = state(i);
      const size = { done: 55, open: 75, locked: 42 }[status];
      const arriving = fresh && i === done ? "arrive" : "";
      return `<g class="star ${status} ${arriving}" data-i="${i}" tabindex="0" role="button" aria-label="Star ${i + 1}, ${status}" transform="translate(${x} ${y})"><g class="twinkle"><path transform="scale(${size})" d="${sparkle}"/><circle r="${size / 5}"/></g></g>`;
    }).join("") +
    (fresh && !calm ? burst(stars[done], 1.5) : "");
  if (fresh) {
    history.replaceState(null, "", "index.html");
    setTimeout(Sound.ready, 1500);
  }
}

function finale() {
  Sound.finale();
  map.insertAdjacentHTML("afterbegin", [outline[14], ...inner].map((d, i) => line(d, "draw", i * .25)).join(""));
  note.textContent = "🥐 Finale coming soon.";
}

function choose(i) {
  if (busy) return;
  if (state(i) === "locked") {
    Sound.locked();
    note.textContent = "🔒 This star is still locked.";
    return;
  }
  busy = true;
  if (i === 14) return finale();
  Sound.open();
  map.insertAdjacentHTML("beforeend", burst(stars[i], 0));
  setTimeout(() => location.href = i === 0 ? "stars/terms/index.html" : `soon.html?n=${i + 1}`, 500);
}

map.addEventListener("click", event => {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(map.getScreenCTM().inverse());
  const distances = stars.map(([x, y]) => Math.hypot(point.x - x, point.y - y));
  const nearest = distances.indexOf(Math.min(...distances));
  if (distances[nearest] < 110) choose(nearest);
});
map.addEventListener("keydown", event => {
  if (event.key === "Enter" && event.target.dataset.i) choose(Number(event.target.dataset.i));
});
document.getElementById("reset").addEventListener("click", () => {
  if (confirm("Reset all progress?")) {
    Progress.reset();
    location.href = "index.html";
  }
});
drawSky();
addEventListener("pageshow", render);
