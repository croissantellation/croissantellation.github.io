const stars = [[650,298],[637,503],[660,601],[810,675],[1168,678],[1290,595],[1320,489],[1278,290],[1710,445],[1800,880],[1425,1394],[960,1657],[541,1406],[181,915],[240,473]];
const outline = [
  "C685 360 670 440 637 503","Q662 545 660 601","C720 600 770 640 810 675","C880 610 1080 600 1168 678",
  "C1200 640 1240 610 1290 595","C1290 560 1305 520 1320 489","C1275 420 1245 370 1278 290","C1450 230 1570 290 1710 445",
  "C1850 560 1900 800 1800 880","C1760 1150 1640 1380 1425 1394","C1300 1580 1180 1690 960 1657","C800 1630 640 1530 541 1406",
  "C300 1370 130 1120 181 915","C60 830 60 560 240 473","C260 320 500 210 650 298"
].map((curve, i) => `M${stars[i]}${curve}`);
const inner = [
  "M240 473C380 420 500 440 637 503","M181 915C330 700 500 620 660 601","M810 675C660 870 520 1200 541 1406",
  "M1168 678C1340 850 1450 1220 1425 1394","M1290 595C1450 600 1650 770 1800 880","M1320 489C1450 420 1600 400 1710 445"
];
const curve22 = "M650 300C500 300 350 450 355 630C370 900 650 1140 965 1140C1280 1140 1580 870 1578 600C1575 450 1420 300 1278 298";
const map = document.getElementById("map");
const note = document.getElementById("note");

const state = i => i < Progress.count() ? "done" : i === Progress.count() ? "open" : "locked";

function render() {
  const done = Progress.count();
  const fresh = Number(new URLSearchParams(location.search).get("new"));
  const all = Progress.finaleAvailable() ? " lit" : "";
  map.innerHTML =
    `<path class="inner${all}" d="${curve22}"/>` +
    inner.map(d => `<path class="${all}" d="${d}"/>`).join("") +
    outline.map((d, i) => `<path pathLength="1" class="${i < done ? "lit" : ""}${i + 1 === fresh && i < done ? " draw" : ""}" d="${d}"/>`).join("") +
    stars.map(([x, y], i) => `<g class="star ${state(i)}" data-i="${i}" tabindex="0" role="button" aria-label="Star ${i + 1}, ${state(i)}"><circle cx="${x}" cy="${y}" r="${state(i) === "locked" ? 22 : 36}"/></g>`).join("");
}

function choose(i) {
  if (state(i) === "locked") {
    note.textContent = "🔒 This star is still locked.";
  } else if (i === 14) {
    map.querySelectorAll("path").forEach(p => p.classList.add("lit"));
    note.textContent = "🥐 Finale coming soon.";
  } else {
    location.href = i === 0 ? "stars/terms/index.html" : `soon.html?n=${i + 1}`;
  }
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
addEventListener("pageshow", render);
