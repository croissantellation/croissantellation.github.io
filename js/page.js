(() => {
  const root = document.body.dataset.root || "";
  const n = Number(document.body.dataset.star || new URLSearchParams(location.search).get("n"));
  const main = document.querySelector("main");
  if (!Progress.isUnlocked(n)) {
    main.innerHTML = `<h1>🔒 Locked</h1><a href="${root}index.html">Back to the constellation</a>`;
    return;
  }
  const done = document.getElementById("done");
  const ready = document.getElementById("ready");
  ready.addEventListener("click", () => {
    Sound.ready();
    done.hidden = false;
    ready.hidden = true;
  });
  done.addEventListener("click", () => {
    const isNew = n > Progress.count();
    done.disabled = true;
    Progress.complete(n);
    Sound.complete();
    setTimeout(() => location.href = `${root}index.html${isNew ? `?new=${n}` : ""}`, 800);
  });
})();
