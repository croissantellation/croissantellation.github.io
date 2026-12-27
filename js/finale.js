const Finale = (() => {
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
  const key = name => name.normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase();
  const korean = "새해 복 많이 받아, 최고의 크루아상!";
  const english = "Happy New Year's to the best Croissant!";
  let voice;
  function speak(file) {
    voice?.pause();
    voice = new Audio(`voice/${file}.mp3`);
    voice.play().catch(() => {});
  }

  function tileMarkup([name, points, x, y], i) {
    const corners = points.split(" ").map(p => p.split(",").map(Number));
    const xs = corners.map(c => c[0]);
    const ys = corners.map(c => c[1]);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const art = `<clipPath id="clip${i}"><polygon points="${points}"/></clipPath><image href="art/tile_${key(name)}.webp" x="${left}" y="${top}" width="${Math.max(...xs) - left}" height="${Math.max(...ys) - top}" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip${i})"/>`;
    const labelY = y + 80;
    return `<g class="tile" tabindex="0" role="button" data-name="${name}" style="animation-delay:${.8 + i * .18}s"><polygon class="base" points="${points}"/>${art}<polygon class="edge" points="${points}"/><text x="${x}" y="${labelY}">${name.split(" ").map((word, row) => `<tspan x="${x}" dy="${row ? 30 : 0}">${word}</tspan>`).join("")}</text></g>`;
  }

  function talk(view, name) {
    view.querySelector("#talk")?.remove();
    const panel = document.createElement("div");
    panel.id = "talk";
    const words = `<p class="korean" lang="ko">${korean}</p><p class="english">${english}</p>`;
    panel.innerHTML = `<img src="art/talk_${key(name)}.webp" alt="${name}"><div><strong>${name}</strong>${words}<small>Fan-made audio · Tap to close</small></div>`;
    panel.addEventListener("click", () => {
      voice?.pause();
      panel.remove();
    });
    view.append(panel);
    speak(key(name));
  }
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

  function fireworks(view) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.createElement("canvas");
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    view.prepend(canvas);
    const pen = canvas.getContext("2d");
    let sparks = [];
    let next = 0;
    const frame = time => {
      if (!canvas.isConnected) return;
      if (time > next) {
        next = time + 600;
        const x = canvas.width * (.1 + Math.random() * .8);
        const y = canvas.height * (.08 + Math.random() * .6);
        const hue = Math.random() * 360;
        for (let i = 0; i < 40; i++) {
          const angle = i / 40 * Math.PI * 2;
          const speed = 1 + Math.random() * 3;
          sparks.push({ x, y, hue, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed, life: 1 });
        }
      }
      pen.clearRect(0, 0, canvas.width, canvas.height);
      sparks = sparks.filter(spark => (spark.life -= .015) > 0);
      for (const spark of sparks) {
        spark.x += spark.dx;
        spark.y += spark.dy;
        spark.dy += .03;
        pen.fillStyle = `hsla(${spark.hue}, 100%, 70%, ${spark.life})`;
        pen.fillRect(spark.x, spark.y, 3, 3);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function flatten(map, onClose) {
    const view = document.createElement("div");
    view.id = "finale";
    view.innerHTML = `<h1>Happy New Year!</h1>
      <svg viewBox="0 20 1000 1260">${tiles.map(tileMarkup).join("")}</svg>
      <p>Tap a character</p>
      <button id="close">Back to the stars</button>`;
    document.body.append(view);
    after(800 + tiles.length * 180 + 600, () => {
      view.classList.add("celebrate");
      fireworks(view);
    });
    map.classList.add("away");
    after(800 + tiles.findIndex(tile => tile[0] === "Dante") * 180, () => speak("tick"));
    view.addEventListener("click", event => {
      const tile = event.target.closest(".tile");
      if (tile) talk(view, tile.dataset.name);
      if (event.target.id === "close") {
        timers.forEach(clearTimeout);
        voice?.pause();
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
