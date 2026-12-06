/* =========================================================
   Fitness City — скрипты главной страницы
   1) загрузка данных из папки data
   2) заполнение страницы (контакты, часы, тренеры, цена)
   3) меню, шапка, вкладки «состояние», маршрут диагностики
   4) форма записи -> WhatsApp
   ========================================================= */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Загрузка данных ---------- */
  async function loadJSON(name) {
    const res = await fetch(`data/${name}.json`, { cache: "no-cache" });
    if (!res.ok) throw new Error(`${name}: ${res.status}`);
    return res.json();
  }

  async function loadAll() {
    const names = ["site", "schedule", "trainers", "prices"];
    const results = await Promise.allSettled(names.map(loadJSON));
    const data = {};
    let failed = false;
    results.forEach((r, i) => {
      if (r.status === "fulfilled") data[names[i]] = r.value;
      else failed = true;
    });
    if (failed) $("#data-notice").hidden = false;
    return data;
  }

  /* ---------- 2. Заполнение страницы ---------- */
  function bind(key, fn) {
    $$(`[data-bind="${key}"]`).forEach(fn);
  }

  function applySite(site) {
    if (!site) return;
    bind("phone-display", (el) => (el.textContent = site.phone.display));
    bind("phone-link", (el) => (el.href = `tel:${site.phone.tel}`));
    bind("whatsapp-link", (el) => (el.href = site.whatsapp.url));
    bind("telegram-link", (el) => (el.href = site.telegram.url));
    bind("address", (el) => (el.textContent = site.address.full));
    bind("address-short", (el) => (el.textContent = site.address.short));
    bind("yandex-link", (el) => (el.href = site.maps.yandex));
    bind("twogis-link", (el) => (el.href = site.maps.twogis));
    bind("years", (el) => (el.textContent = site.yearsOfWork));
    bind("license-number", (el) => (el.textContent = `№ ${site.license.number}`));
    bind("license-date", (el) => (el.textContent = site.license.date));
    bind("license-full", (el) => (el.textContent = `№ ${site.license.number} от ${site.license.date}`));
    bind("medical-warning", (el) => (el.textContent = site.medicalWarning));
  }

  function applyHours(schedule) {
    if (!schedule) return;
    const today = ((new Date().getDay() + 6) % 7) + 1; // 1 = понедельник
    const body = $("#hours tbody");
    body.replaceChildren(
      ...schedule.hours.map((row) => {
        const tr = document.createElement("tr");
        if (row.dayNumbers.includes(today)) tr.className = "is-today";
        const th = document.createElement("th");
        th.scope = "row";
        th.textContent = row.dayNumbers.includes(today) ? `${row.days} · сегодня` : row.days;
        const td = document.createElement("td");
        td.textContent = `${row.open} – ${row.close}`;
        tr.append(th, td);
        return tr;
      })
    );
    bind("holiday-note", (el) => (el.textContent = schedule.holidayNote));
  }

  function formatPrice(item, currency) {
    if (typeof item.price !== "number") return null;
    return `${item.price.toLocaleString("ru-RU")} ${currency}`;
  }

  function applyPrices(prices) {
    if (!prices) return;
    const diag = prices.groups
      .flatMap((g) => g.items)
      .find((i) => i.id === "primary-diagnostics");
    const text = diag && formatPrice(diag, prices.currency);
    if (text) bind("diag-price", (el) => (el.textContent = text));
  }

  function initials(name) {
    return name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("");
  }

  function applyTrainers(list) {
    const strip = $("#trainer-strip");
    if (!list) {
      strip.replaceChildren(Object.assign(document.createElement("li"), {
        className: "trainer trainer-loading",
        textContent: "Список тренеров не загрузился.",
      }));
      return;
    }
    strip.replaceChildren(
      ...list.trainers.map((t) => {
        const li = document.createElement("li");
        li.className = "trainer";

        const photo = document.createElement("div");
        photo.className = "trainer-photo";
        if (t.photo) {
          const img = document.createElement("img");
          img.src = t.photo;
          img.alt = t.name;
          img.loading = "lazy";
          photo.append(img);
        } else {
          photo.innerHTML = `<span class="initials" aria-hidden="true"></span><span class="ph-label">Фото тренера</span>`;
          photo.firstChild.textContent = initials(t.name);
        }

        const name = document.createElement("h3");
        name.className = "trainer-name";
        name.textContent = t.name;

        const role = document.createElement("p");
        role.className = "trainer-role";
        role.textContent = t.role;

        const tags = document.createElement("ul");
        tags.className = "trainer-tags";
        tags.setAttribute("aria-label", "Направления");
        t.tags.slice(0, 3).forEach((tag) => {
          const tli = document.createElement("li");
          tli.textContent = tag;
          tags.append(tli);
        });

        li.append(photo, name, role, tags);
        return li;
      })
    );
  }

  /* ---------- 3. Интерфейс ---------- */
  function initHeader() {
    const header = $(".site-header");
    const toggle = $(".menu-toggle");
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const close = () => {
      header.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Открыть меню");
    };
    toggle.addEventListener("click", () => {
      const open = !header.classList.contains("menu-open");
      header.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
    $$(".nav a").forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  function initStates() {
    const tabs = $$(".state");
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        $(`#${t.getAttribute("aria-controls")}`).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab, false));
      tab.addEventListener("keydown", (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (step) {
          e.preventDefault();
          select(tabs[(i + step + tabs.length) % tabs.length], true);
        } else if (e.key === "Home") { e.preventDefault(); select(tabs[0], true); }
        else if (e.key === "End") { e.preventDefault(); select(tabs[tabs.length - 1], true); }
      });
    });
  }

  function initRoute() {
    const route = $("[data-route]");
    if (!route) return;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      route.classList.add("is-drawn");
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          route.classList.add("is-drawn");
          io.disconnect();
        }
      });
    }, { threshold: 0.35 });
    io.observe(route);
  }

  function initStrip() {
    const strip = $("#trainer-strip");
    $$("[data-strip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = btn.dataset.strip === "next" ? 1 : -1;
        strip.scrollBy({ left: dir * strip.clientWidth * 0.8, behavior: reducedMotion ? "auto" : "smooth" });
      });
    });
  }

  /* Клик по направлению заранее выбирает его в форме */
  function initDirectionLinks() {
    const select = $("#f-direction");
    $$("[data-direction]").forEach((link) => {
      link.addEventListener("click", () => {
        const value = link.dataset.direction;
        if ([...select.options].some((o) => o.value === value)) select.value = value;
      });
    });
  }

  /* ---------- 4. Форма записи -> WhatsApp ---------- */
  function digitsOnly(value) {
    let d = value.replace(/\D/g, "");
    if (d.length === 11 && (d[0] === "8" || d[0] === "7")) d = d.slice(1);
    return d;
  }

  function formatPhone(d) {
    const p = d.padEnd(10, "_");
    return `+7 (${p.slice(0, 3)}) ${p.slice(3, 6)}-${p.slice(6, 8)}-${p.slice(8, 10)}`;
  }

  function initForm(getSite) {
    const form = $("#booking-form");
    const name = $("#f-name");
    const phone = $("#f-phone");
    const consent = $("#f-consent");
    const direction = $("#f-direction");
    const status = $("#form-status");

    const setError = (input, errorId, show) => {
      input.setAttribute("aria-invalid", show ? "true" : "false");
      $(`#${errorId}`).hidden = !show;
    };

    phone.addEventListener("blur", () => {
      const d = digitsOnly(phone.value);
      if (d.length === 10) phone.value = formatPhone(d);
    });

    [name, phone].forEach((input) =>
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") input.setAttribute("aria-invalid", "false");
      })
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameOk = name.value.trim().length >= 2;
      const d = digitsOnly(phone.value);
      const phoneOk = d.length === 10;
      const consentOk = consent.checked;

      setError(name, "e-name", !nameOk);
      setError(phone, "e-phone", !phoneOk);
      setError(consent, "e-consent", !consentOk);

      if (!nameOk) return name.focus();
      if (!phoneOk) return phone.focus();
      if (!consentOk) return consent.focus();

      const site = getSite();
      const number = (site && site.whatsapp.number) || "79383137717";
      const choice = direction.options[direction.selectedIndex].text;
      const message =
        `Здравствуйте! Хочу записаться в Fitness City.\n` +
        `Имя: ${name.value.trim()}\n` +
        `Телефон: ${formatPhone(d)}\n` +
        `Интересует: ${choice}`;

      window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
      status.textContent = "Открываем WhatsApp — останется нажать «Отправить» в чате.";
    });
  }

  /* ---------- Запуск ---------- */
  document.addEventListener("DOMContentLoaded", async () => {
    initHeader();
    initStates();
    initRoute();
    initStrip();
    initDirectionLinks();

    let site = null;
    initForm(() => site);

    bind("year", (el) => (el.textContent = new Date().getFullYear()));

    const data = await loadAll();
    site = data.site || null;
    applySite(data.site);
    applyHours(data.schedule);
    applyPrices(data.prices);
    applyTrainers(data.trainers);
  });
})();
