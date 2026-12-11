const isPhoneViewport = () =>
  innerWidth <= 540 || matchMedia("(hover: none) and (pointer: coarse)").matches;

const fit = () => {
  if (isPhoneViewport()) {
    document.documentElement.style.removeProperty("--s");
    return;
  }
  const active = document.activeElement;
  if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;
  document.documentElement.style.setProperty("--s", Math.min(innerWidth / 390, innerHeight / 844));
};

const show = (id) => {
  const cur = document.querySelector(".screen.on");
  if (cur && cur.id === id) return;
  document.querySelectorAll(".screen").forEach((s) => {
    const active = s.id === id;
    s.classList.toggle("on", active);
    if (active) {
      const col = s.querySelector(".col");
      if (col) col.scrollTop = 0;
    }
  });
};

// Pre-decode screen background images so switching tabs never flashes an unloaded background.
document.querySelectorAll("img.bg").forEach((img) => {
  if (typeof img.decode === "function") img.decode().catch(() => {});
});

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const label = b.getAttribute("aria-label") || b.textContent.trim();
  const cur = document.querySelector(".screen.on");
  const now = cur ? cur.id : "Main";
  const to = {
    Home: "Main",
    Ask: "Ask",
    Scan: "Scan",
    "Ask by voice": "Ask",
    "My Crop": now === "Timeline" ? "Recommend" : "Timeline",
  }[label];
  if (to) show(to);
});

addEventListener("resize", fit);
fit();
show("Main");
