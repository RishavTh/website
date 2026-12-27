for (const kit of document.querySelectorAll(".toolkit")) {
  const tabs = [...kit.querySelectorAll("[data-tool]")],
    panels = [...kit.querySelectorAll(".tool-panel")];
  function select(i) {
    tabs.forEach((b, j) => b.setAttribute("aria-current", String(j === i)));
    panels.forEach((p, j) => (p.hidden = i !== j));
  }
  select(0);
  tabs.forEach((b, i) =>
    b.addEventListener("click", (e) => {
      e.preventDefault();
      select(i);
    }),
  );
}
document
  .querySelector("[data-print]")
  ?.addEventListener("click", () => print());
const reading = document.querySelector("[data-reading]");
if (reading) {
  let size = 1,
    focus = false;
  try {
    const saved = localStorage.getItem("article-size");
    size = saved === null ? 1 : Number(saved);
    if (!Number.isFinite(size)) size = 1;
    focus = localStorage.getItem("article-focus") === "true";
  } catch {
    /* optional storage */
  }
  function apply() {
    size = Math.min(3, Math.max(0, size));
    document.body.dataset.readSize = String(size);
    document.body.classList.toggle("read-focus", focus);
    reading
      .querySelector("[data-focus]")
      .setAttribute("aria-pressed", String(focus));
    try {
      localStorage.setItem("article-size", String(size));
      localStorage.setItem("article-focus", String(focus));
    } catch {
      /* optional storage */
    }
  }
  reading.addEventListener("click", (e) => {
    if (e.target.closest("[data-larger]")) size++;
    if (e.target.closest("[data-smaller]")) size--;
    if (e.target.closest("[data-focus]")) focus = !focus;
    apply();
  });
  apply();
}
const zoom = document.querySelector("#zoom");
for (const img of document.querySelectorAll(".prose img,.hero-art img")) {
  if (!zoom) break;
  const button = document.createElement("button");
  button.className = "zoomable";
  button.setAttribute("aria-label", "Enlarge " + img.alt);
  img.before(button);
  button.append(img);
  button.onclick = () => {
    const copy = zoom.querySelector("img");
    copy.src = img.currentSrc;
    copy.alt = img.alt;
    zoom.showModal();
  };
}
document
  .querySelector("[data-email-copy]")
  ?.addEventListener("click", async (e) => {
    try {
      await navigator.clipboard.writeText(e.target.dataset.emailCopy);
      e.target.textContent = "Email copied";
    } catch {
      e.target.textContent = e.target.dataset.emailCopy;
    }
  });
const observer = new IntersectionObserver(
  (entries) => {
    for (const e of entries)
      if (e.isIntersecting)
        document
          .querySelectorAll(".chapterbar a")
          .forEach((a) =>
            a.classList.toggle("current", a.hash === "#" + e.target.id),
          );
  },
  { rootMargin: "-10% 0px -55%" },
);
document
  .querySelectorAll('section[id],div[id="experience"]')
  .forEach((el) => observer.observe(el));

for (const table of document.querySelectorAll(".prose table")) {
  table.tabIndex = 0;
  if (!table.hasAttribute("aria-label"))
    table.setAttribute(
      "aria-label",
      "Technical reference table; scroll horizontally if needed",
    );
}
