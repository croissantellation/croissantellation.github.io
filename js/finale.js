const Finale = (() => {
  const ns = "http://www.w3.org/2000/svg";
  const korean = "새해 복 많이 받아, 최고의 크루아상!";
  const english = "Happy New Year's to the best Croissant!";
  const route = "M234,455 C321,742 466,1090 861,1206 C1098,1212 1322,1171 1572,916 C1579,719 1572,453 1322,244 C993,139 663,70 334,93 C100,110 -100,130 -300,150";
  const left = [
    ["Yi Sang", [430,270, 650,295, 617,495, 430,430], -525, 0],
    ["Heathcliff", [234,455, 430,270, 430,430, 300,480], -700, 1],
    ["Faust", [430,430, 617,495, 648,589, 400,700], -350, 1],
    ["Ishmael", [234,455, 430,430, 400,700, 161,905], -700, 2],
    ["Don Quixote", [400,700, 648,589, 787,672, 532,1403], -350, 2],
    ["Rodion", [161,905, 400,700, 532,1403, 300,1300], -350, 3]
  ];
  const partners = ["Hong Lu", "Gregor", "Meursault", "Outis", "Ryōshū", "Sinclair"];
  const mirror = c => [c[2], c[3], c[0], c[1], c[6], c[7], c[4], c[5]].map((v, i) => i % 2 ? v : 1930 - v);
  const cast = [
    ...left,
    ...left.map(([, corners, dx, row], i) => [partners[i], mirror(corners), -dx, row]),
    ["Dante", [787,672, 1143,672, 1270,1000, 660,1000], 0, 2],
    ["Vergilius", [660,1000, 1270,1000, 1398,1403, 532,1403], 0, 3]
  ];
  let timers = [];
  let voice;
  const after = (ms, action) => timers.push(setTimeout(action, ms));
  const key = name => name.normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase();

  function speak(file) {
    voice?.pause();
    voice = new Audio(`voice/${file}.mp3`);
    voice.play().catch(() => {});
  }

  function add(parent, tag, attributes) {
    const element = document.createElementNS(ns, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    parent.append(element);
    return element;
  }

  const fade = (element, to, duration) => element.animate([{ opacity: to }], { duration, fill: "forwards" });

  function tween(duration, step, done) {
    let start;
    const frame = time => {
      if (!step.target.isConnected) return;
      start ??= time;
      const t = Math.min((time - start) / duration, 1);
      step(t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
      if (t < 1) requestAnimationFrame(frame);
      else done?.();
    };
    requestAnimationFrame(frame);
  }

  function shootingStar(map) {
    const d = tall(route);
    const trail = add(map, "path", { d, class: "trail" });
    const comet = add(map, "path", { d: sparkle, class: "comet" });
    const length = trail.getTotalLength();
    trail.style.strokeDasharray = `600 ${length + 600}`;
    fade(map.querySelector('.star[data-i="14"]'), 0, 100);
    const step = t => {
      const point = trail.getPointAtLength(t * length);
      comet.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${t * 900}) scale(110)`);
      trail.style.strokeDashoffset = 600 - t * length;
    };
    step.target = comet;
    Sound.complete();
    tween(2600, step, () => {
      comet.remove();
      trail.remove();
    });
  }

  const shape = (c, bulge) => {
    const cx = (c[0] + c[2] + c[4] + c[6]) / 4;
    const cy = (c[1] + c[3] + c[5] + c[7]) / 4;
    const points = [];
    for (let i = 0; i < 8; i += 2) {
      const x = c[i], y = c[i + 1], nx = c[(i + 2) % 8], ny = c[(i + 3) % 8];
      const mx = (x + nx) / 2, my = (y + ny) / 2;
      points.push(x, y, mx + (mx - cx) * bulge, my + (my - cy) * bulge);
    }
    return points;
  };
  const draw = p => `M${p[0]} ${p[1]}` + [0, 4, 8, 12].map(i => `Q${p[i + 2]} ${p[i + 3]} ${p[(i + 4) % 16]} ${p[(i + 5) % 16]}`).join("") + "Z";

  function morph(map) {
    const group = add(map, "g", { id: "cast" });
    const top = 970 * tallness - 880;
    const cells = cast.map(([name, corners, dx, row]) => {
      const x = 965 + dx - 160;
      const y = top + row * 440 + 80 - Math.abs(dx) * .12;
      const from = shape(corners.map((v, i) => i % 2 ? v * tallness : v), .3);
      const to = shape([x, y, x + 320, y, x + 320, y + 320, x, y + 320], 0);
      const tile = add(group, "g", { class: "tile", tabindex: 0, role: "button", "aria-label": name });
      const path = add(tile, "path", { d: draw(from), class: "cell" });
      return { name, x, y, from, to, tile, path };
    });
    fade(group, 0, 0);
    fade(group, 1, 900);
    map.querySelectorAll(".line, .star, #pastry").forEach(element => fade(element, 0, 900));
    after(1000, () => {
      const box = map.viewBox.baseVal;
      const start = [box.x, box.y, box.width, box.height];
      const end = [70, top - 60, 1790, 1860];
      const step = t => {
        for (const cell of cells) cell.path.setAttribute("d", draw(cell.from.map((v, i) => v + (cell.to[i] - v) * t)));
        map.setAttribute("viewBox", start.map((v, i) => v + (end[i] - v) * t).join(" "));
      };
      step.target = group;
      tween(2200, step, () => cells.forEach(reveal));
    });
  }

  function reveal({ name, x, y, tile, path }, i) {
    const size = { x, y, width: 320, height: 320 };
    const clip = add(tile, "clipPath", { id: `clip${i}` });
    add(clip, "rect", size);
    const art = add(tile, "g", {});
    add(art, "image", { ...size, href: `art/tile_${key(name)}.webp`, preserveAspectRatio: "xMidYMid slice", "clip-path": `url(#clip${i})` });
    add(art, "rect", { ...size, class: "frame" });
    add(art, "text", { x: x + 160, y: y + 385 }).textContent = name;
    art.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: i * 160, fill: "both" });
    if (name === "Dante") after(i * 160, () => speak("tick"));
    tile.addEventListener("click", () => talk(name));
    tile.addEventListener("keydown", event => event.key === "Enter" && talk(name));
  }

  function talk(name) {
    document.getElementById("talk")?.remove();
    const panel = document.createElement("div");
    panel.id = "talk";
    panel.innerHTML = `<img src="art/talk_${key(name)}.webp" alt="${name}"><div><strong>${name}</strong><p class="korean" lang="ko">${korean}</p><p class="english">${english}</p><small>Tap to close</small></div>`;
    panel.addEventListener("click", () => {
      voice?.pause();
      panel.remove();
    });
    document.body.append(panel);
    speak(key(name));
  }

  function fireworks(map) {
    const canvas = document.createElement("canvas");
    canvas.id = "fireworks";
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    map.before(canvas);
    const pen = canvas.getContext("2d");
    pen.scale(devicePixelRatio, devicePixelRatio);
    let rockets = [];
    let sparks = [];
    let next = 0;
    const dot = (x, y, radius, colour) => {
      pen.fillStyle = colour;
      pen.beginPath();
      pen.arc(x, y, radius, 0, 7);
      pen.fill();
    };
    const frame = time => {
      if (!canvas.isConnected) return;
      if (time > next) {
        next = time + 350 + Math.random() * 350;
        rockets.push({ x: innerWidth * (.1 + Math.random() * .8), y: innerHeight, end: innerHeight * (.08 + Math.random() * .45), hue: Math.random() * 360 });
      }
      pen.globalCompositeOperation = "destination-out";
      pen.fillStyle = "rgba(0,0,0,.2)";
      pen.fillRect(0, 0, innerWidth, innerHeight);
      pen.globalCompositeOperation = "lighter";
      rockets = rockets.filter(rocket => {
        rocket.y -= 9;
        dot(rocket.x, rocket.y, 2.5, "#fff3c4");
        if (rocket.y > rocket.end) return true;
        for (let i = 0; i < 110; i++) {
          const angle = Math.random() * 7;
          const speed = i < 70 ? 5 + Math.random() : Math.random() * 4;
          sparks.push({ x: rocket.x, y: rocket.y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed, hue: rocket.hue, life: 1 });
        }
        return false;
      });
      sparks = sparks.filter(spark => (spark.life -= .012) > 0);
      for (const spark of sparks) {
        spark.x += spark.dx;
        spark.y += spark.dy;
        spark.dx *= .95;
        spark.dy = spark.dy * .95 + .06;
        dot(spark.x, spark.y, 5, `hsla(${spark.hue},100%,60%,${spark.life * .25})`);
        dot(spark.x, spark.y, 1.8, `hsla(${spark.hue},100%,85%,${spark.life})`);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function play(map, onClose) {
    timers = [];
    const viewBox = map.getAttribute("viewBox");
    const view = document.createElement("div");
    view.id = "finale";
    view.innerHTML = `<h1>Happy New Year!</h1><p>Tap a character</p><button>Back to the stars</button>`;
    after(2200, () => shootingStar(map));
    after(5000, () => {
      const boxes = [...map.querySelectorAll(".line")].map(path => path.getBBox());
      const x = Math.min(...boxes.map(b => b.x));
      const y = Math.min(...boxes.map(b => b.y));
      const pastry = add(map, "image", { id: "pastry", href: "croissant.png", x, y, width: Math.max(...boxes.map(b => b.x + b.width)) - x, height: Math.max(...boxes.map(b => b.y + b.height)) - y, preserveAspectRatio: "none" });
      pastry.animate([{ opacity: 0 }, { opacity: 1 }], 1600);
    });
    after(7800, () => morph(map));
    after(13600, () => {
      document.body.append(view);
      document.body.classList.add("party");
      fireworks(map);
      Sound.finale();
    });
    view.querySelector("button").addEventListener("click", () => {
      timers.forEach(clearTimeout);
      voice?.pause();
      view.remove();
      document.getElementById("fireworks")?.remove();
      document.body.classList.remove("party");
      map.setAttribute("viewBox", viewBox);
      onClose();
    });
  }

  return { play };
})();
