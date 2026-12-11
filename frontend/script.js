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

const SCREEN_POS = { Main: 0, Timeline: 1, Recommend: 1, Scan: 2, Ask: 3 };

const show = (id, dir = 0) => {
  const cur = document.querySelector(".screen.on");
  if (cur && cur.id === id) return;
  if (cur && cur.id === "Ask" && typeof window.speechSynthesis !== "undefined") {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  const openSheet = document.querySelector(".sheet-backdrop.open");
  if (openSheet) openSheet.classList.remove("open");
  if (!dir && cur && id in SCREEN_POS && cur.id in SCREEN_POS) {
    dir = SCREEN_POS[id] > SCREEN_POS[cur.id] ? 1 : SCREEN_POS[id] < SCREEN_POS[cur.id] ? -1 : 0;
  }
  document.querySelectorAll(".screen").forEach((s) => {
    const active = s.id === id;
    s.classList.toggle("on", active);
    const col = s.querySelector(".col");
    if (!col) return;
    col.classList.remove("slide-next", "slide-prev");
    if (active) {
      col.scrollTop = 0;
      if (dir !== 0) {
        void col.offsetWidth;
        col.classList.add(dir > 0 ? "slide-next" : "slide-prev");
      }
    }
  });
  document.dispatchEvent(new CustomEvent("screenchange", { detail: { id } }));
};

window.AgriShow = show;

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
