"use strict";

// Agrega aquí los nombres exactos de las fotos, incluida su extensión.
const FOTOS = [
  "WhatsApp Image 2026-12-20 at 1.01.33 AM.jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.34 AM.jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.34 AM (1).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.34 AM (2).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.34 AM (3).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.35 AM.jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.35 AM (1).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.35 AM (2).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.35 AM (3).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.36 AM.jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.40 AM.jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.40 AM (1).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.40 AM (2).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.40 AM (3).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.40 AM (4).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.40 AM (5).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.40 AM (6).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.41 AM.jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.41 AM (1).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.41 AM (2).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.41 AM (3).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.41 AM (4).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.41 AM (5).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.41 AM (6).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.42 AM.jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.42 AM (1).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.42 AM (2).jpeg",
  "WhatsApp Image 2026-12-20 at 1.01.42 AM (3).jpeg",
  "WhatsApp Image 2026-12-20 at 1.06.18 AM.jpeg",
  "WhatsApp Image 2026-12-24 at 8.46.53 PM.jpeg",
  "WhatsApp Image 2026-12-24 at 8.46.54 PM.jpeg",
  "WhatsApp Image 2026-12-24 at 8.46.54 PM (1).jpeg",
];
const FIRMA = "Su niño.";
// Se usa si el navegador no permite leer la carta local.
const RESPALDO = `Mi Pia,

A veces me pasa algo bonito: estoy en medio de un día cualquiera, me acuerdo de cómo se ríe y, sin darme cuenta, ya estoy sonriendo yo también.

Me gusta que sea usted la primera persona a la que quiero contarle las cosas, hasta las más pequeñas. Quiero seguir juntando fotos, tardes sin apuro y mil historias que solo nosotros entendamos.

La amo con todo mi corazón.`;

const $ = selector => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const modal = $("dialog");
let current = 0;

// Las miniaturas también precargan las fotos del carrusel.
const images = FOTOS.map((name, index) => {
  const button = document.createElement("button");
  const image = new Image();
  image.alt = `Foto de Pia y yo, recuerdo ${index + 1} de ${FOTOS.length}`;
  image.decoding = "async";
  image.src = `FotosPia/${encodeURIComponent(name)}`;
  button.append(image);
  $("#gallery").append(button);
  button.addEventListener("click", event => {
    if (event.pointerType === "touch" && !button.classList.contains("zoom")) {
      $(".zoom")?.classList.remove("zoom");
      button.classList.add("zoom");
      return;
    }
    button.classList.remove("zoom");
    showPhoto(index);
    modal.showModal();
  });
  return image;
});
$("#album").hidden = !images.length;
document.addEventListener("click", event => {
  if (!event.target.closest("#gallery button")) $(".zoom")?.classList.remove("zoom");
});

function showPhoto(index) {
  current = (index + images.length) % images.length;
  $("#photo").src = images[current].src;
  $("#photo").alt = images[current].alt;
  $("output").textContent = `${current + 1} / ${images.length}`;
}
$("#prev").onclick = () => showPhoto(current - 1);
$("#next").onclick = () => showPhoto(current + 1);
$("#close").onclick = () => modal.close();
modal.addEventListener("click", event => {
  if (event.target === modal) modal.close();
});
modal.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") showPhoto(current - 1);
  if (event.key === "ArrowRight") showPhoto(current + 1);
});

function startSlides() {
  if (!images.length) return;
  const frames = images.slice(0, 4).map(image => {
    const frame = document.createElement("div");
    const photo = image.cloneNode();
    photo.alt = "";
    photo.className = "active";
    frame.append(photo, photo.cloneNode());
    frame.lastElementChild.className = "";
    $("#slides").append(frame);
    return frame;
  });
  if (images.length <= frames.length) return;

  // Cambia un solo marco por turno para dar tiempo a mirar cada recuerdo.
  let step = 0;
  setInterval(() => {
    if (document.hidden || modal.open || reduced.matches) return;
    const frame = frames[step % frames.length];
    const next = frame.querySelector("img:not(.active)");
    next.src = images[(step + frames.length) % images.length].src;
    frame.querySelector(".active").classList.remove("active");
    next.classList.add("active");
    step++;
  }, 3500);
}

async function loadLetter() {
  try {
    const response = await fetch("doc/Teamo", { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return RESPALDO;
    return (await response.text()).trim() || RESPALDO;
  } catch {
    return RESPALDO;
  }
}

const letter = loadLetter();
function renderLetter(text) {
  // La despedida del documento original se presenta en el pie decorativo.
  const body = text.replace(/Con muchísimo amor,\s*Su niño\.\s*$/i, "").trim();
  $("#signature").textContent = FIRMA;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
  for (const paragraph of body.split(/\r?\n\s*\r?\n/)) {
    const p = document.createElement("p");
    p.textContent = paragraph;
    $("#text").append(p);
    observer.observe(p);
  }
}

$("#open").addEventListener("click", async () => {
  $("#cover").classList.add("opening");
  const delay = reduced.matches ? 0 : 1890;
  const [text] = await Promise.all([letter, new Promise(done => setTimeout(done, delay))]);
  renderLetter(text);
  $("#cover").hidden = true;
  $("#reading").hidden = false;
  window.scrollTo(0, 0);
  $("article h2").focus({ preventScroll: true });
  startSlides();
}, { once: true });

// Los símbolos se dibujan una vez en el HTML y se reutilizan en el cielo.
function decorate(symbol, x, y, size, delay) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href", `#${symbol}`);
  svg.append(use);
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.classList.add(symbol === "star" ? "spark" : "drift");
  Object.assign(svg.style, {
    left: `${x}%`, top: `${y}%`, width: `${size}px`, animationDelay: `-${delay}s`
  });
  $("#lights").append(svg);
}
for (let i = 0; i < 47; i++) {
  decorate("star", (i * 37) % 99, (i * 53) % 98, 5 + (i * 7) % 19, i * .71);
}
for (let i = 0; i < 18; i++) {
  decorate("heart", (i * 29) % 94, 0, 12 + (i * 7) % 23, i * 1.78);
}

// Nunca iniciar la reproducción sin una acción de la persona.
const music = $("#music");
const audio = new Audio();
audio.preload = "metadata";
audio.loop = true;
audio.onloadedmetadata = () => { music.hidden = false; };
audio.onerror = () => { music.hidden = true; };
audio.onplay = () => music.setAttribute("aria-pressed", "true");
audio.onpause = () => music.setAttribute("aria-pressed", "false");
music.onclick = async () => {
  if (!audio.paused) return audio.pause();
  try { await audio.play(); }
  catch { music.setAttribute("aria-pressed", "false"); }
};
audio.src = "musica.mp3";
