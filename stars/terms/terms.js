(() => {
  const windowBox = document.getElementById("termsWindow");
  const ready = document.getElementById("ready");
  const hint = document.getElementById("scrollHint");

  function checkScroll() {
    const reachedBottom =
      windowBox.scrollTop + windowBox.clientHeight >=
      windowBox.scrollHeight - 12;

    if (reachedBottom) {
      ready.disabled = false;
      hint.textContent = "✓ You have reached the end of the document.";
      hint.classList.add("reached");
    }
  }

  windowBox.addEventListener("scroll", checkScroll, {
    passive: true
  });

  window.addEventListener("resize", checkScroll);

  checkScroll();
})();
