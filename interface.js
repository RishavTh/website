document.documentElement.classList.add("js");

// Restore the still portrait explicitly even in tabs that show only a GIF's first frame.
function animateTabIcon() {
  const icon = document.querySelector('link[rel="icon"]');
  if (!icon) return;
  const still = icon.href;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let winkTimer, restoreTimer;
  function reset() {
    clearInterval(winkTimer);
    clearTimeout(restoreTimer);
    if (icon.href !== still) show(still, "image/png");
    if (document.hidden || reduced.matches) return;
    winkTimer = setInterval(() => {
      show("/images/rishav-face-wink.gif", "image/gif");
      restoreTimer = setTimeout(() => show(still, "image/png"), 350);
    }, 5000);
  }
  function show(src, type) {
    icon.type = type;
    icon.href = src;
  }
  document.addEventListener("visibilitychange", reset);
  reduced.addEventListener("change", reset);
  reset();
}
animateTabIcon();

const menu = document.querySelector("[data-menu]");
const nav = document.getElementById("main-nav");
function closeMenu() {
  menu?.setAttribute("aria-expanded", "false");
  nav?.classList.remove("open");
}
menu?.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav?.classList.contains("open")) {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest("header")) closeMenu();
});
for (const panel of document.querySelectorAll("[data-browser]")) {
  const items = [...panel.querySelectorAll("[data-item]")],
    query = panel.querySelector("input"),
    category = panel.querySelector("select"),
    more = panel.querySelector("[data-more]"),
    status = panel.querySelector("[data-results]");
  let limit = Number(panel.dataset.limit) || 12;
  function show() {
    const term = query?.value.trim().toLowerCase() || "";
    const featured = panel.parentElement.querySelector("[data-featured]");
    if (featured) featured.hidden = Boolean(term || category?.value);
    let count = 0;
    for (const item of items) {
      const match =
        (!category?.value || category.value === item.dataset.cat) &&
        item.dataset.search.includes(term);
      if (match) count++;
      item.hidden = !match || count > limit;
    }
    if (more) more.hidden = count <= limit;
    if (status)
      status.textContent =
        count === 0
          ? "No entries in this category."
          : count + " " + (count === 1 ? "entry" : "entries");
  }
  for (const control of [query, category])
    control?.addEventListener("input", () => {
      limit = Number(panel.dataset.limit) || 12;
      show();
    });
  more?.addEventListener("click", () => {
    limit += 12;
    show();
  });
  show();
}
async function copy(button, value) {
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Select and copy manually";
  }
  setTimeout(() => (button.textContent = label), 1800);
}
for (const pre of document.querySelectorAll(".prose pre")) {
  const button = document.createElement("button");
  button.className = "copy";
  button.textContent = "Copy code";
  button.addEventListener("click", () => copy(button, pre.textContent));
  pre.before(button);
}
document
  .querySelector("[data-copy-link]")
  ?.addEventListener("click", (e) =>
    copy(e.currentTarget, location.href.split("#")[0]),
  );
const progress = document.querySelector("progress");
const article = document.querySelector(".prose");
if (progress && article) {
  const update = () => {
    const rect = article.getBoundingClientRect();
    progress.value = Math.min(
      1,
      Math.max(0, (innerHeight - rect.top) / Math.max(1, rect.height)),
    );
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}
