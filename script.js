const header = document.querySelector(".header");
const menu = document.querySelector(".menu");
const nav = document.querySelector("#nav");
const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.title = open ? "Cerrar menú" : "Abrir menú";
  menu.setAttribute("aria-label", menu.title);
}

menu.hidden = false;
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener("focusout", event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
window.matchMedia("(max-width: 760px)").addEventListener("change", () => setMenu(false));

let highlighted = -1;
function highlightSection() {
  const top = header.offsetHeight + 50;
  const current = sections.filter(section => section.getBoundingClientRect().top <= top).length - 1;
  if (current === highlighted) return;
  highlighted = current;
  links.forEach((link, index) => {
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
highlightSection();

const prices = document.querySelector(".prices");
const view = prices.querySelector(".view");

function setCompact(compact) {
  prices.classList.toggle("compact", compact);
  view.querySelector("span").textContent = compact ? "Ver con fotos" : "Vista compacta";
  view.querySelector("img").src = "assets/icons/" + (compact ? "layout-grid" : "list") + ".svg";
}

view.hidden = false;
view.addEventListener("click", () => setCompact(!prices.classList.contains("compact")));

// Apply the target layout before the browser scrolls to the anchor.
document.querySelectorAll('a[href="#precios"], a[href="#servicios"], .tile').forEach(link => {
  link.addEventListener("click", () => setCompact(link.hash === "#precios"));
});
function syncHash() {
  if (location.hash === "#precios") setCompact(true);
  else if (document.getElementById(location.hash.slice(1))?.closest(".catalog")) setCompact(false);
}
syncHash();
window.addEventListener("hashchange", syncHash);

const hero = document.querySelector(".hero");
const slides = [...hero.querySelectorAll(".slide")];
const controls = hero.querySelector(".controls");
const [previous, next] = controls.querySelectorAll("button");
let current = 0;

function advance(step) {
  slides[current].classList.remove("active");
  slides[current].setAttribute("aria-hidden", "true");
  current = (current + step + slides.length) % slides.length;
  slides[current].classList.add("active");
  slides[current].removeAttribute("aria-hidden");
  controls.querySelector(".counter span").textContent = String(current + 1).padStart(2, "0");
  controls.style.setProperty("--offset", current * 100 + "%");
  controls.querySelector(".sr").textContent = `Foto ${current + 1} de ${slides.length}. ${slides[current].alt}`;
}

controls.hidden = false;
previous.addEventListener("click", () => advance(-1));
next.addEventListener("click", () => advance(1));
controls.addEventListener("keydown", event => {
  if (event.key === "ArrowRight") advance(1);
  if (event.key === "ArrowLeft") advance(-1);
});

let start;
hero.addEventListener("touchstart", event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
hero.addEventListener("touchend", event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) advance(dx < 0 ? 1 : -1);
  start = null;
});
