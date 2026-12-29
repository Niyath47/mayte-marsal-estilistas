// Mayte Marsal Estilistas · Albal
// Interacciones del sitio: abanico de color, estado de apertura, carta,
// formulario de cita por WhatsApp y animaciones de entrada.

const PHONE_INTL = "34678656169";
const WA_BASE = `https://wa.me/${PHONE_INTL}`;

/* ---------- Datos del abanico ---------- */
const COLORS = {
  vanilla: { img: "./img/trabajo-vanilla.jpg", name: "Vanilla girl", note: "Balayage y babylights en rubio bebé", alt: "Balayage en rubio bebé con ondas" },
  miel: { img: "./img/trabajo-miel.jpg", name: "Miel", note: "Ondas con mechas miel, rubio cálido", alt: "Ondas rubias con mechas miel" },
  cobre: { img: "./img/trabajo-cobre.jpg", name: "Cobre", note: "Mechas tricolor a tono con el otoño", alt: "Ondas cobrizas con mechas tricolor" },
  borgona: { img: "./img/trabajo-borgona.jpg", name: "Borgoña", note: "Color vino intenso con brillo espejo", alt: "Melena lisa en tono borgoña" },
  castano: { img: "./img/trabajo-castano.jpg", name: "Castaño caramelo", note: "Castaño iluminado con reflejos cálidos", alt: "Castaño iluminado con reflejos cálidos" },
  rizos: { img: "./img/trabajo-rizos.jpg", name: "Rizos cobre", note: "Cambio de look: rizo definido y cobre", alt: "Rizos definidos en tono cobre" }
};

/* ---------- Cabecera ---------- */
const header = document.querySelector(".top");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const menuBtn = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");
if (menuBtn && nav) {
  const setMenu = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    menuBtn.querySelector(".sr-only").textContent = open ? "Cerrar menú" : "Abrir menú";
  };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("is-open") && !e.target.closest(".top")) setMenu(false);
  });
}

/* ---------- El abanico de color ---------- */
const fan = document.getElementById("fan");
const blades = fan ? [...fan.querySelectorAll(".fan__blade")] : [];
const shot = document.querySelector(".shot");
const shotImg = document.getElementById("shot-img");
const shotCap = document.getElementById("shot-cap");

if (fan && blades.length) {
  // Precarga de las fotos para que el cambio de color sea inmediato.
  Object.values(COLORS).forEach(({ img }) => { const i = new Image(); i.src = img; });

  requestAnimationFrame(() => requestAnimationFrame(() => fan.classList.add("is-open")));

  const selectColor = (key) => {
    const data = COLORS[key];
    if (!data) return;
    blades.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.color === key)));
    if (!shot || !shotImg || !shotCap) return;
    shotImg.src = data.img;
    shotImg.alt = data.alt;
    shotCap.innerHTML = "";
    const strong = document.createElement("strong");
    strong.textContent = data.name;
    shotCap.append(strong, " " + data.note);
    shot.classList.remove("is-swap");
    void shot.offsetWidth; // reinicia la animación
    shot.classList.add("is-swap");
  };

  blades.forEach((blade) => {
    blade.addEventListener("click", () => selectColor(blade.dataset.color));
  });
}

/* ---------- La carta: foto que acompaña a cada servicio ---------- */
const peekImg = document.getElementById("peek-img");
const peekCap = document.getElementById("peek-cap");
const rows = [...document.querySelectorAll(".carta__row")];

if (peekImg && peekCap && rows.length) {
  let current = peekImg.getAttribute("src");
  const showPeek = (row) => {
    const src = row.dataset.img;
    if (!src || src === current) return;
    current = src;
    peekImg.src = src;
    peekCap.textContent = row.dataset.cap || "";
    peekImg.classList.remove("is-swap");
    void peekImg.offsetWidth;
    peekImg.classList.add("is-swap");
  };
  rows.forEach((row) => {
    row.addEventListener("mouseenter", () => showPeek(row));
    row.addEventListener("focus", () => showPeek(row));
  });
}

/* ---------- Horario: estado en directo (hora de Madrid) ---------- */
// Minutos desde medianoche. Índice = día de la semana (0 = domingo).
const SCHEDULE = {
  1: null,
  2: [9 * 60 + 30, 19 * 60],
  3: [9 * 60 + 30, 19 * 60],
  4: [9 * 60 + 30, 19 * 60],
  5: [9 * 60 + 30, 19 * 60],
  6: [9 * 60, 15 * 60],
  0: null
};
const DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function madridNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return { day: WEEKDAY_INDEX[get("weekday")], minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

const fmt = (mins) => String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");

function statusAt(now) {
  const today = SCHEDULE[now.day];
  if (today) {
    const [open, close] = today;
    if (now.minutes < open) return { open: false, text: `Cerrado · abre hoy a las ${fmt(open)}` };
    if (now.minutes < close) return { open: true, text: `Abierto ahora · cierra a las ${fmt(close)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const day = (now.day + i) % 7;
    if (SCHEDULE[day]) return { open: false, text: `Cerrado · abre el ${DAY_NAMES[day]} a las ${fmt(SCHEDULE[day][0])}` };
  }
  return { open: false, text: "Cerrado" };
}

const hoursNow = document.getElementById("hours-now");
const hoursText = document.getElementById("hours-text");
const dayRows = [...document.querySelectorAll(".hours__table tr[data-day]")];

function paintStatus() {
  if (!hoursNow || !hoursText) return;
  const now = madridNow();
  const status = statusAt(now);
  hoursNow.classList.toggle("is-open", status.open);
  hoursText.textContent = status.text;
  dayRows.forEach((tr) => tr.classList.toggle("is-today", Number(tr.dataset.day) === now.day));
}
paintStatus();
setInterval(paintStatus, 60000);

/* ---------- Formulario de cita → WhatsApp ---------- */
const form = document.getElementById("cita-form");
if (form) {
  const nameInput = form.querySelector("#f-nombre");
  const serviceSelect = form.querySelector("#f-servicio");
  const msgInput = form.querySelector("#f-mensaje");
  const errorBox = document.getElementById("cita-error");

  const fail = (text, fields) => {
    errorBox.textContent = text;
    errorBox.hidden = false;
    fields.forEach((f) => f && f.setAttribute("aria-invalid", "true"));
    fields[0]?.focus();
  };
  const clearInvalid = () => {
    [nameInput, serviceSelect].forEach((f) => f && f.removeAttribute("aria-invalid"));
    errorBox.hidden = true;
  };
  [nameInput, serviceSelect].forEach((f) => f && f.addEventListener("input", clearInvalid));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const service = serviceSelect.value;
    if (!name || !service) {
      fail(!name ? "Escribe tu nombre para preparar el mensaje." : "Elige para qué servicio quieres la cita.", !name ? [nameInput] : [serviceSelect]);
      return;
    }
    clearInvalid();
    let text = `Hola, soy ${name}. Me gustaría pedir cita: ${service}.`;
    const extra = msgInput.value.trim();
    if (extra) text += ` ${extra}`;
    const url = `${WA_BASE}?text=${encodeURIComponent(text)}`;
    const win = window.open(url, "_blank", "noopener");
    if (!win) window.location.href = url;
  });
}

/* ---------- Animaciones de entrada ---------- */
const revealEls = [...document.querySelectorAll("[data-reveal]")];
if (revealEls.length) {
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }
}

/* ---------- Año del pie ---------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
