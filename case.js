const strip = document.querySelector(".case-track");
const sections = [...strip.children];
const forward = document.querySelector("[data-forward]");
const meter = document.querySelector(".case-rail span");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function updateRail() {
  const end = strip.scrollWidth - strip.clientWidth;
  forward.hidden = end <= 1;
  forward.textContent =
    strip.scrollLeft >= end - 2 ? "← Back to cover" : "Scroll to see more →";
  meter.style.transform =
    "scaleX(" +
    (strip.scrollLeft + strip.clientWidth) / strip.scrollWidth +
    ")";
}
function advance(dir) {
  const max = strip.scrollWidth - strip.clientWidth;
  const stops = [
    0,
    ...sections
      .slice(2)
      .map((s) =>
        Math.min(max, s.offsetLeft - (strip.clientWidth - s.clientWidth) / 2),
      ),
    max,
  ];
  const left =
    dir > 0
      ? stops.find((x) => x > strip.scrollLeft + 4)
      : stops.reverse().find((x) => x < strip.scrollLeft - 4);
  strip.scrollTo({
    left: left ?? 0,
    behavior: reduced.matches ? "instant" : "smooth",
  });
}
forward.addEventListener("click", () => advance(1));
strip.addEventListener("scroll", updateRail, { passive: true });
window.addEventListener("resize", updateRail);
window.addEventListener("keydown", (e) => {
  if (e.target.closest("input,select,textarea,[contenteditable]")) return;
  if (forward.hidden || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
    return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    advance(e.key === "ArrowRight" ? 1 : -1);
  }
});
window.addEventListener(
  "wheel",
  (e) => {
    if (forward.hidden || e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY))
      return;
    const panel = e.target.closest(".case-track > *");
    if (
      panel &&
      (e.deltaY < 0
        ? panel.scrollTop > 1
        : panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1)
    )
      return;
    e.preventDefault();
    strip.scrollLeft += e.deltaY * (e.deltaMode ? 32 : 1);
  },
  { passive: false },
);
updateRail();
