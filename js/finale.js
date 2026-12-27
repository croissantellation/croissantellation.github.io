const Finale = (() => {
  const lines = {};
  const left = [
    ["Heathcliff", "110,150 225,95 190,325 40,330", 137, 240],
    ["Yi Sang", "225,95 340,40 350,320 190,325", 277, 210],
    ["Ishmael", "40,330 190,325 200,585 10,720", 108, 450],
    ["Faust", "190,325 350,320 390,450 200,585", 280, 430],
    ["Rodion", "10,720 200,585 185,1070 80,990", 108, 850],
    ["Don Quixote", "200,585 390,450 290,1150 185,1070", 262, 760]
  ];
  const partners = ["Gregor", "Hong Lu", "Outis", "Meursault", "Sinclair", "Ryōshū"];
  const flip = points => points.split(" ").map(p => p.split(",")).map(([x, y]) => `${1000 - x},${y}`).join(" ");
  const tiles = [
    ...left,
    ...left.map(([, points, x, y], i) => [partners[i], flip(points), 1000 - x, y]),
    ["Dante", "390,450 610,450 660,800 340,800", 500, 630],
    ["Vergilius", "340,800 660,800 710,1150 500,1260 290,1150", 500, 990]
  ];
  let timers = [];
  const after = (ms, action) => timers.push(setTimeout(action, ms));

  function shootingStar(map) {
    const box = map.viewBox.baseVal;
    const y = box.y + box.height / 2;
    map.insertAdjacentHTML("beforeend", `<g id="comet"><path d="M0 0L-520 -12L-520 12Z" fill="url(#tail)"/><circle r="28" fill="#fff"/></g><defs><linearGradient id="tail"><stop stop-color="#fff" stop-opacity="1" offset="1"/><stop stop-color="#ffd58a" stop-opacity="0" offset="0"/></linearGradient></defs>`);
    const comet = document.getElementById("comet");
    comet.animate([
      { transform: `translate(-100px, ${y - 420}px) rotate(22deg)` },
      { transform: `translate(2600px, ${y + 670}px) rotate(22deg)` }
    ], { duration: 1600, easing: "ease-in", fill: "forwards" });
  }

  function croissant(map) {
    const boxes = [...map.querySelectorAll(".line")].map(path => path.getBBox());
    const x = Math.min(...boxes.map(b => b.x));
    const y = Math.min(...boxes.map(b => b.y));
    const width = Math.max(...boxes.map(b => b.x + b.width)) - x;
    const height = Math.max(...boxes.map(b => b.y + b.height)) - y;
    map.insertAdjacentHTML("beforeend", `<image id="pastry" href="croissant.png" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`);
  }

  function flatten(map, onClose) {
    const view = document.createElement("div");
    view.id = "finale";
    view.innerHTML = `<h1>Happy New Year!</h1>
      <svg viewBox="0 20 1000 1260">${tiles.map(([name, points, x, y], i) =>
        `<g class="tile" tabindex="0" role="button" data-name="${name}" style="animation-delay:${.8 + i * .18}s"><polygon points="${points}"/><text x="${x}" y="${y}">${name.split(" ").map((word, row) => `<tspan x="${x}" dy="${row ? 34 : 0}">${word}</tspan>`).join("")}</text></g>`).join("")}</svg>
      <p id="speech">Tap a character</p>
      <button id="close">Back to the stars</button>`;
    document.body.append(view);
    map.classList.add("away");
    view.addEventListener("click", event => {
      const tile = event.target.closest(".tile");
      if (tile) {
        const name = tile.dataset.name;
        view.querySelector(".chosen")?.classList.remove("chosen");
        tile.classList.add("chosen");
        view.querySelector("#speech").textContent = `${name}: ${lines[name] || "[line goes here]"}`;
        Sound.ready();
      }
      if (event.target.id === "close") {
        timers.forEach(clearTimeout);
        view.remove();
        map.classList.remove("away", "turn");
        onClose();
      }
    });
  }

  function play(map, onClose) {
    timers = [];
    after(2400, () => { shootingStar(map); Sound.complete(); });
    after(3400, () => croissant(map));
    after(6600, () => { map.classList.add("turn"); Sound.finale(); });
    after(7500, () => flatten(map, onClose));
  }

  return { play };
})();
