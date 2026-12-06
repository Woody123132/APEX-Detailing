"use strict";

const programs = {
  polish: {
    name: "Полировка",
    intro: "Для глянцевого кузова, на котором под боковым светом видны мелкие круговые риски. Задача — вернуть отражению чёткие края.",
    steps: ["Осмотреть лак и измерить толщину покрытия", "На тестовом участке подобрать круг и пасту", "Скорректировать лак и проверить результат под лампой"]
  },
  ceramic: {
    name: "Керамика",
    intro: "Для кузова, за которым хочется проще ухаживать. Гидрофобный состав облегчает мойку и подчёркивает подготовленную поверхность.",
    steps: ["Подобрать состав под тип финиша", "Очистить и обезжирить поверхность", "Нанести покрытие и выдержать его по инструкции состава"]
  },
  film: {
    name: "Бронеплёнка",
    intro: "Для зон, которые первыми встречают камни с дороги. Прозрачная защитная плёнка принимает на себя мелкие механические повреждения.",
    steps: ["Определить зоны защиты и нужную фактуру", "Подготовить поверхность и раскроить материал", "Уложить плёнку, проверить кромки и прилегание"]
  }
};

const cars = {
  bmw: { name: "BMW M4", image: "gallery-one.jpg", service: "ceramic",
    text: "Матовый финиш рассеивает свет. Обычная абразивная полировка оставила бы на нём глянцевое пятно. Для такого кузова подбирают мягкую очистку и совместимое матовое покрытие.",
    focus: ["Проверить средство на малозаметном участке", "Сохранить одинаковую матовость панелей", "Осмотреть чистую поверхность под рассеянным светом"] },
  amg: { name: "Mercedes-AMG GT S", image: "gallery-two.jpg", service: "film",
    text: "Низкий капот и передний бампер попадают под дорожный гравий. Для графитового купе важно подобрать плёнку с фактурой, близкой к заводскому покрытию.",
    focus: ["Сравнить образец плёнки с соседней панелью", "Подобрать раскрой для капота, бампера и зеркал", "Проверить кромки на изгибах кузова"] }
};

const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector("#navigation");
function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
matchMedia("(min-width: 661px)").addEventListener("change", () => setMenu(false));

const slideNames = ["Porsche 911 GT3", cars.bmw.name, cars.amg.name];
const shots = [...document.querySelectorAll(".shot")];
const slideButtons = [...document.querySelectorAll("[data-slide]")];
let requestedSlide = 0;
async function showSlide(index) {
  requestedSlide = index;
  const image = shots[index];
  if (image.dataset.src && !image.getAttribute("src")) image.src = image.dataset.src;
  try { await image.decode(); } catch { if (!image.naturalWidth) return; }
  if (requestedSlide !== index) return;
  shots.forEach((shot, i) => shot.classList.toggle("current", i === index));
  slideButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  document.querySelector("#reel-number").textContent = String(index + 1).padStart(2, "0");
  document.querySelector("#reel-name").textContent = slideNames[index];
}
slideButtons.forEach(button => button.addEventListener("click", () => showSlide(Number(button.dataset.slide))));

const panel = document.querySelector("#panel");
const panelBody = document.querySelector("#panel-body");
const close = panel.querySelector(".close");
let opener;
function openPanel(markup) {
  if (!panel.open) opener = document.activeElement;
  panelBody.innerHTML = markup;
  if (!panel.open) panel.showModal();
  document.body.classList.add("locked");
  panel.scrollTop = 0;
  panelBody.querySelector("h2").focus({preventScroll:true});
}
close.addEventListener("click", () => panel.close());
panel.addEventListener("close", () => {
  document.body.classList.remove("locked");
  opener?.focus({preventScroll:true});
});
panel.addEventListener("click", event => {
  if (event.target !== panel) return;
  const b = panel.getBoundingClientRect();
  if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) panel.close();
});
function heading(title) { return '<h2 id="dialog-title" tabindex="-1">' + title + '</h2>'; }
function list(steps) { return '<ul class="steps">' + steps.map(step => '<li>' + step + '</li>').join("") + '</ul>'; }
function chooseButton(key) { return '<button class="button primary" type="button" data-plan="' + key + '">Подобрать уход</button>'; }

function openPlan(selected = "polish", model = "") {
  const choices = Object.entries(programs).map(([key, p]) => '<option value="' + key + '">' + p.name + '</option>').join("");
  openPanel(heading("Подобрать уход") + '<p>Соберите памятку для обсуждения с мастером. Её можно сохранить на устройство.</p>' +
    '<form id="plan-form"><label class="form-label" for="model">Ваш автомобиль</label><input id="model" name="model" placeholder="Например, Porsche 911" maxlength="80" required>' +
    '<label class="form-label" for="program">Программа ухода</label><select id="program" name="program">' + choices + '</select>' +
    '<button class="button primary" type="submit">Составить памятку</button></form>');
  const form = panelBody.querySelector("form");
  form.elements.model.value = model;
  form.elements.program.value = selected;
  form.addEventListener("input", () => form.elements.model.setCustomValidity(""));
  form.addEventListener("submit", event => {
    event.preventDefault();
    const car = form.elements.model.value.trim();
    if (!car) {
      form.elements.model.setCustomValidity("Укажите марку или модель автомобиля.");
      form.elements.model.reportValidity();
      return;
    }
    showPlan(form.elements.program.value, car);
  });
}
function showPlan(key, model) {
  const program = programs[key];
  const note = [model, program.name, "", ...program.steps.map(step => "• " + step)].join("\n");
  openPanel(heading("Памятка готова") + '<p>Возьмите этот список на осмотр кузова.</p><div class="plan-content"></div>' +
    '<button class="button primary" id="download" type="button">Скачать .txt</button><button type="button" class="back-link">Изменить</button>');
  panelBody.querySelector(".plan-content").textContent = note;
  panelBody.querySelector(".back-link").addEventListener("click", () => openPlan(key, model));
  panelBody.querySelector("#download").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob(["\uFEFFAPEX Detailing\n\n", note], {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "apex-care-plan.txt";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.hasAttribute("data-plan")) {
    setMenu(false);
    openPlan(button.dataset.plan || "polish", button.dataset.model || "");
  } else if (button.dataset.service) {
    const key = button.dataset.service;
    const program = programs[key];
    openPanel(heading(program.name) + '<p>' + program.intro + '</p>' + list(program.steps) + chooseButton(key));
  } else if (button.dataset.car) {
    const car = cars[button.dataset.car];
    openPanel('<img class="panel-photo" src="assets/' + car.image + '" alt="">' + heading(car.name) +
      '<p>' + car.text + '</p>' + list(car.focus) + chooseButton(car.service));
    panelBody.querySelector("[data-plan]").dataset.model = car.name;
  }
});

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove("waiting");
        observer.unobserve(entry.target);
      }
    }
  }, {threshold:0.05});
  document.querySelectorAll(".service, .car-card, .finish-inner").forEach(element => {
    if (element.getBoundingClientRect().top > innerHeight) {
      element.classList.add("in-view-ready", "waiting");
      observer.observe(element);
    }
  });
}
