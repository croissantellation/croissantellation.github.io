const tallness = Math.min(1.35, Math.max(1, innerHeight / innerWidth * .65));
const tall = path => path.replace(/(\d+)[ ,](\d+)/g, (_, x, y) => `${x} ${Math.round(y * tallness)}`);
const points = [[650,295],[617,495],[648,589],[787,672],[1143,672],[1282,589],[1313,495],[1280,295],[1696,455],[1769,905],[1398,1403],[965,1664],[532,1403],[161,905],[234,455]];
const stars = points.map(([x, y]) => [x, Math.round(y * tallness)]);
const outline = [
  "C680 365 650 430 617 495","Q645 535 648 589","C710 592 750 635 787 672","C860 605 1070 605 1143 672",
  "C1180 635 1220 592 1282 589","Q1285 535 1313 495","C1280 430 1250 365 1280 295","C1430 205 1670 320 1696 455",
  "C1880 560 1880 820 1769 905","C1810 1120 1630 1370 1398 1403","C1290 1530 1140 1640 965 1664","C790 1640 640 1530 532 1403",
  "C300 1370 120 1120 161 905","C50 820 50 560 234 455","C260 320 500 205 650 295"
].map((curve, i) => tall(`M${points[i]}${curve}`));
const inner = [
  "M234 455C380 405 500 430 617 495","M161 905C320 690 490 620 648 589","M787 672C660 870 520 1200 532 1403",
  "M1143 672C1270 870 1410 1200 1398 1403","M1282 589C1440 620 1610 690 1769 905","M1313 495C1430 430 1550 405 1696 455"
].map(tall);
const sparkle = "M0-1C.1-.3.3-.1 1 0C.3.1.1.3 0 1C-.1.3-.3.1-1 0C-.3-.1-.1-.3 0-1Z";
const map = document.getElementById("map");
map.setAttribute("viewBox", `70 ${200 * tallness} 1790 ${1540 * tallness}`);
const note = document.getElementById("note");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let busy = false;
let noteTimer;

function notify(message) {
  note.textContent = message;
  clearTimeout(noteTimer);
  note.classList.add("show");
  noteTimer = setTimeout(() => note.classList.remove("show"), 2000);
}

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
  notify("🥐 Finale coming soon.");
}

function choose(i) {
  if (busy) return;
  if (state(i) === "locked") {
    Sound.locked();
    notify("🔒 This star is still locked.");
    return;
  }
  busy = true;
  if (i === 14) return finale();
  Sound.open();
  map.insertAdjacentHTML("beforeend", burst(stars[i], 0));
  setTimeout(() => location.href = i === 0 ? "stars/terms/index.html" : `soon.html?n=${i + 1}`, 500);
}

map.addEventListener("mousedown", event => event.preventDefault());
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
