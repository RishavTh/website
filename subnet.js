const slider = document.querySelector("#prefix");
const squares = document.querySelectorAll(".addresses span");
function showBlock() {
  const prefix = slider.valueAsNumber;
  const size = 2 ** (32 - prefix);
  const start = Math.floor(77 / size) * size;
  const end = start + size - 1;
  slider.setAttribute("aria-valuetext", "Slash " + prefix);
  document.querySelector("[data-prefix]").textContent = "/" + prefix;
  document.querySelector("[data-net]").textContent = "192.0.2." + start;
  document.querySelector("[data-last]").textContent = "192.0.2." + end;
  document.querySelector("[data-count]").textContent = String(size - 2);
  document.querySelector("[data-result]").textContent =
    100 < end
      ? "Both devices share this subnet."
      : "The printer is in another subnet.";
  squares.forEach((s, i) => {
    s.classList.toggle("inside", i >= start && i <= end);
    s.classList.toggle("edge", i === start || i === end);
  });
}
slider.disabled = false;
slider.addEventListener("input", showBlock);
showBlock();
