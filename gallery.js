const gallery = document.querySelector(".showcase");
const track = gallery.querySelector(".track");
const pages = [...track.querySelectorAll(".sheet")];
const steps = gallery.querySelectorAll("[data-step]");
const caption = gallery.querySelector(".gallery-label a");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const rotation = gallery.querySelector("[data-rotation]");
const menu = document.querySelector("[data-menu]");
const menuOpen = () => menu.getAttribute("aria-expanded") === "true";
const interval = 5000;
let paused = motion.matches;
let timer;
const count = pages.length;
const wrap = (n) => ((n % count) + count) % count;
let width = 0,
  target = 0,
  position = 0,
  spacing = 1,
  frame = 0,
  previous = 0,
  drag = null,
  suppressClick = false;
const fromHash = () =>
  pages.findIndex(
    (p) => p.pathname === "/projects/" + location.hash.slice(1) + "/",
  );
// Preserve bookmarks from the original single-page portfolio.
function followBookmark() {
  const destination = new Map([
    ["#about", "/about/"],
    ["#experience", "/about/#experience"],
    ["#skills", "/about/#skills"],
    ["#projects", "/projects/"],
    ["#certifications", "/certifications/"],
    ["#contact", "/contact/"],
  ]).get(location.hash);
  if (destination && fromHash() < 0) location.replace(destination);
}
followBookmark();
if (fromHash() > 0) position = target = fromHash();
function layout() {
  width = pages[0].offsetWidth;
  spacing = width * 0.7;
  paint();
}
function paint() {
  pages.forEach((page, i) => {
    let d = wrap(i - position + count / 2) - count / 2;
    if (count === 2 && d === -1) d = 1;
    const a = Math.abs(d);
    const visible = a < 2;
    page.style.visibility = visible ? "visible" : "hidden";
    if (!visible) return;
    const side = Math.min(1, a);
    const direction = Math.sign(d);
    // Bring the moving print forward past the edge of the stack.
    const offset = 0.29 * side + 0.28 * Math.sin(side * Math.PI);
    const angle = 3 * (1 - side) + direction * 13 * side;
    page.style.transform = `translate3d(${direction * offset * width}px,${side * 4}%,0) rotate(${angle}deg) scale(${1 - 0.115 * side})`;
    page.style.opacity = String(Math.min(1, 2 - a));
    page.style.zIndex = String(Math.round(100 - a * 30));
    page.style.pointerEvents = a < 1.45 ? "auto" : "none";
  });
}
function tick(now) {
  frame = 0;
  const elapsed = Math.min(50, now - previous || 16);
  previous = now;
  position += (target - position) * (1 - Math.exp(-elapsed / 105));
  if (Math.abs(position - target) < 0.001 || motion.matches) position = target;
  paint();
  if (position !== target) frame = requestAnimationFrame(tick);
}
function scheduleRotation() {
  clearTimeout(timer);
  if (count < 2 || paused || document.hidden || menuOpen() || drag) return;
  timer = setTimeout(() => {
    // Keep the homepage URL clean until a visitor selects a specific print.
    select(target + 1, fromHash() > 0);
  }, interval);
}
function setPaused(value) {
  paused = value;
  rotation.dataset.paused = String(paused);
  rotation.textContent = paused ? "Play slideshow" : "Pause slideshow";
  caption.parentElement.setAttribute("aria-live", paused ? "polite" : "off");
  scheduleRotation();
}
function select(next, save = true) {
  target = next;
  const active = pages[wrap(target)];
  active.style.visibility = "visible";
  pages.forEach((p) => {
    p.tabIndex = p === active ? 0 : -1;
    p.setAttribute("aria-hidden", String(p !== active));
  });
  if (document.activeElement?.classList.contains("sheet"))
    active.focus({ preventScroll: true });
  caption.href = active.href;
  caption.querySelector("strong").textContent = active.dataset.title;
  if (save) {
    const path = active.pathname.split("/")[2];
    history.replaceState(
      history.state,
      "",
      location.pathname + location.search + (path ? "#" + path : ""),
    );
  }
  if (!frame) frame = requestAnimationFrame(tick);
  scheduleRotation();
}
gallery.classList.add("enhanced");
layout();
select(target, false);
window.addEventListener("resize", layout);
window.addEventListener("hashchange", () => {
  followBookmark();
  select(Math.max(0, fromHash()), false);
});
if (count > 1) {
  rotation.hidden = false;
  setPaused(paused);
  rotation.addEventListener("click", () => setPaused(!paused));
  motion.addEventListener("change", () => {
    if (motion.matches) setPaused(true);
  });
  document.addEventListener("visibilitychange", scheduleRotation);
  window.addEventListener("pageshow", scheduleRotation);
  window.addEventListener("pagehide", () => clearTimeout(timer));
  new MutationObserver(scheduleRotation).observe(menu, {
    attributes: true,
    attributeFilter: ["aria-expanded"],
  });
  document.addEventListener("pointerdown", (event) => {
    if (event.isPrimary && event.button === 0) clearTimeout(timer);
  });
  gallery.addEventListener("click", scheduleRotation);
  gallery.addEventListener("focusin", (event) => {
    if (event.target !== rotation && event.target.matches(":focus-visible"))
      setPaused(true);
  });
  steps.forEach((b) => {
    b.hidden = false;
    b.addEventListener("click", () => select(target + Number(b.dataset.step)));
  });
  document.addEventListener("keydown", (event) => {
    if (menuOpen() || event.ctrlKey || event.altKey || event.metaKey) return;
    const dir = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[
      event.key
    ];
    if (
      dir &&
      (event.key === "ArrowLeft" ||
        event.key === "ArrowRight" ||
        document.documentElement.scrollHeight <= innerHeight + 2)
    ) {
      event.preventDefault();
      select(target + dir);
    }
  });
  let sum = 0,
    lastWheel = -Infinity,
    lastStep = -Infinity;
  window.addEventListener(
    "wheel",
    (event) => {
      if (
        menuOpen() ||
        drag ||
        event.ctrlKey ||
        event.metaKey ||
        document.documentElement.scrollHeight > innerHeight + 2
      )
        return;
      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;
      if (!delta) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 145 || Math.sign(delta) !== Math.sign(sum)) sum = 0;
      const newGesture = now - lastWheel > 145;
      lastWheel = now;
      if (!newGesture && now - lastStep < 480) return;
      sum += delta * (event.deltaMode ? 32 : 1);
      if (Math.abs(sum) >= 24) {
        select(target + Math.sign(sum));
        lastStep = now;
        sum = 0;
      }
    },
    { passive: false },
  );
  track.addEventListener("dragstart", (e) => e.preventDefault());
  track.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    suppressClick = false;
    // Avoid moving focus to a background print while it is hidden from assistive technology.
    if (e.target.closest('.sheet[aria-hidden="true"]')) e.preventDefault();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: position };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (!suppressClick) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - drag.y))
        return;
      suppressClick = true;
      track.setPointerCapture(e.pointerId);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    position = drag.start - dx / spacing;
    paint();
  });
  function release(e) {
    if (!drag) {
      if (e.isPrimary) scheduleRotation();
      return;
    }
    if (drag.id !== e.pointerId) return;
    if (suppressClick) {
      const amount = position - drag.start;
      const step =
        Math.abs(amount) > 0.12
          ? Math.sign(amount) * Math.max(1, Math.round(Math.abs(amount)))
          : 0;
      select(Math.round(drag.start) + (e.type === "pointercancel" ? 0 : step));
    }
    drag = null;
    scheduleRotation();
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  track.addEventListener("click", (event) => {
    if (event.detail && suppressClick) {
      event.preventDefault();
      return;
    }
    const page = event.target.closest(".sheet");
    if (!page || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const i = pages.indexOf(page);
    if (i === wrap(target)) return;
    event.preventDefault();
    const dist = wrap(i - target);
    select(target + (dist > count / 2 ? dist - count : dist));
  });
}
