/*
  Fitness City — прототип сайта v2.
  Маршрутизация по хешу, вкладки и фильтры, демо-чат WhatsApp и демо-звонок.
  Без зависимостей: открывается двойным щелчком по index.html.
  В прототипе никакие сообщения и звонки на реальный номер не уходят.
*/
(function () {
  "use strict";

  var D = window.FC_DATA;
  if (!D) return;

  var html = document.documentElement;
  var body = document.body;
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- Утилиты ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var NBSP = " ";
  var MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  var DAYS = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];
  var DAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  var DAYS_WHEN = ["в понедельник", "во вторник", "в среду", "в четверг", "в пятницу", "в субботу", "в воскресенье"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function icon(id) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }
  function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP); }
  function byTime(a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; }
  function byDayTime(a, b) { return a.day - b.day || byTime(a, b); }
  function todayIdx() { var d = new Date().getDay(); return d === 0 ? 7 : d; }
  function byCode(code) {
    for (var i = 0; i < D.prices.length; i++) if (D.prices[i].code === code) return D.prices[i];
    return null;
  }
  function dateWords(d) { return d.getDate() + " " + MONTHS[d.getMonth()]; }
  function plural(n, f) { var a = n % 10, b = n % 100; return f[a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? 1 : 2]; }
  function fmtIsoDate(iso) { var p = iso.split("-"); return +p[2] + " " + MONTHS[+p[1] - 1] + " " + p[0]; }

  var store = {
    get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { /* хранилище недоступно */ } }
  };

  function replaceHash(h) {
    if (location.hash === h) return;
    try { history.replaceState(null, "", h); } catch (e) { /* некоторые браузеры запрещают это для file:// */ }
  }

  /* ---------- Повторяемые блоки из <template> ---------- */
  $$("[data-include]").forEach(function (slot) {
    var tpl = document.getElementById("tpl-" + slot.getAttribute("data-include"));
    if (!tpl) return;
    var frag = tpl.content.cloneNode(true);
    var first = frag.firstElementChild;
    if (first && slot.getAttribute("data-id")) first.id = slot.getAttribute("data-id");
    slot.parentNode.replaceChild(frag, slot);
  });

  /* ---------- Пояснения для заказчика ---------- */
  $$("[data-note]").forEach(function (el) {
    var wrap = document.createElement("div");
    wrap.className = "container note-wrap";
    wrap.innerHTML = '<p class="note"><b>Пояснение</b><span>' + esc(el.getAttribute("data-note")) + "</span></p>";
    el.insertBefore(wrap, el.firstChild);
  });

  /* Две кнопки: круглая в углу (десктоп) и пункт в меню (телефон) */
  var notesBtns = $$("#notesToggle, [data-notes-toggle]");
  function setNotes(on) {
    body.classList.toggle("show-notes", on);
    notesBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(on)); });
    store.set("fc-notes", on ? "1" : "0");
  }
  notesBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      setNotes(!body.classList.contains("show-notes"));
      if (b.hasAttribute("data-notes-toggle")) closeMenu(true);
    });
  });
  setNotes(store.get("fc-notes") === "1");

  /* ---------- Цены ---------- */
  var UNIT_ACC = { "тренировка": "тренировку", "процедура": "процедуру", "минута": "минуту", "консультация": "консультацию" };
  function unitText(u) { return !u || u === "бесплатно" ? "" : "за " + (UNIT_ACC[u] || u); }

  function priceValue(p) {
    if (!p) return null;
    if (p.price === 0) return "Бесплатно";
    if (typeof p.price === "number") return fmtNum(p.price) + NBSP + "₽";
    if (typeof p.price === "string") return /\d/.test(p.price) ? p.price + NBSP + "₽" : p.price;
    return null;
  }

  function tbdHTML(p) {
    var msg = "Здравствуйте! Подскажите, пожалуйста, стоимость: " + p.name + ".";
    return '<span class="price-tbd"><span class="price-tbd__text">Стоимость уточняется —</span>' +
      '<span class="price-tbd__actions"><button type="button" data-call>позвоните</button><span>или</span>' +
      '<button type="button" data-wa="' + esc(msg) + '">напишите в WhatsApp</button></span></span>';
  }

  function soonHTML(p) {
    var msg = "Здравствуйте! Сообщите, пожалуйста, когда откроется запись: " + p.name.toLowerCase() + ".";
    return '<span class="price-tbd"><span class="status status--soon">' + esc(p.soon || "Скоро") + "</span>" +
      '<span class="price-tbd__actions"><button type="button" data-wa="' + esc(msg) + '">узнать о старте записи</button></span></span>';
  }

  function valueHTML(p) {
    if (p.status === "soon") return soonHTML(p);
    var v = priceValue(p);
    if (v === null) return tbdHTML(p);
    var u = unitText(p.unit);
    return '<span class="price-row__value' + (p.price === 0 ? " price-row__value--free" : "") + '">' + esc(v) +
      (u ? "<small>" + esc(u) + "</small>" : "") + "</span>";
  }

  function priceRowHTML(p, official) {
    return '<div class="price-row"><div class="price-row__main">' +
      '<span class="price-row__name">' + esc(p.name) + "</span>" +
      (official && p.official ? '<span class="price-row__official">' + esc(p.official) + (p.price === 0 ? " — 0" + NBSP + "₽" : "") + "</span>" : "") +
      (p.note ? '<span class="price-row__note">' + esc(p.note) + "</span>" : "") +
      "</div>" + valueHTML(p) + "</div>";
  }

  $$("[data-price-list]").forEach(function (el) {
    var contour = el.getAttribute("data-price-list");
    var group = el.getAttribute("data-price-group");
    var only = el.getAttribute("data-price-code-only");
    var official = el.hasAttribute("data-show-official");
    var groups = [];
    D.prices.forEach(function (p) {
      if (p.contour !== contour || (group && p.group !== group) || (only && p.code !== only)) return;
      var g = null;
      for (var i = 0; i < groups.length; i++) if (groups[i].name === p.group) g = groups[i];
      if (!g) { g = { name: p.group, items: [] }; groups.push(g); }
      g.items.push(p);
    });
    var titled = groups.length > 1;
    el.innerHTML = groups.map(function (g) {
      return '<div class="price-group' + (titled ? "" : " price-group--plain") + '">' +
        (titled ? '<h3 class="price-group__title">' + esc(g.name) + "</h3>" : "") +
        g.items.map(function (p) { return priceRowHTML(p, official); }).join("") + "</div>";
    }).join("");
  });

  $$("[data-price-code]").forEach(function (el) {
    var p = byCode(el.getAttribute("data-price-code"));
    if (p) el.innerHTML = valueHTML(p);
  });

  $$("[data-updated]").forEach(function (el) { el.textContent = D.updated; });

  var plans = $("#plans");
  if (plans) {
    plans.innerHTML = D.prices.filter(function (p) { return p.group === "Абонементы в тренажёрный зал"; }).map(function (p) {
      var msg = "Здравствуйте! Хочу оформить " + p.name.charAt(0).toLowerCase() + p.name.slice(1) + " за " + fmtNum(p.price) + " ₽.";
      return '<article class="plan' + (p.featured ? " plan--featured" : "") + '">' +
        '<h3 class="plan__name">' + esc(p.name) + "</h3>" +
        '<p class="plan__price">' + fmtNum(p.price) + NBSP + "₽</p>" +
        '<span class="plan__unit">' + esc(unitText(p.unit)) + "</span>" +
        '<p class="plan__note">' + esc(p.note || "") + "</p>" +
        '<button class="btn ' + (p.featured ? "btn--act" : "btn--ghost") + ' btn--sm" type="button" data-wa="' + esc(msg) + '">Оформить</button>' +
        "</article>";
    }).join("");
  }

  var SUMMARY = [
    { c: "med", label: "Медицина", rows: [["Стартовая оценка тела", "start"], ["ЛФК, массаж, физиотерапия", "lfk-ind"]] },
    { c: "fit", label: "Фитнес", rows: [["Абонемент на месяц", "sub-1"], ["Разовое посещение зала", "one-gym"]] },
    { c: "kids", label: "Детям 5+", rows: [["Стартовая оценка ребёнку", "kids-start"], ["Детский фитнес и КУДО", "kids-fit"]] },
    { c: "care", label: "Уход", rows: [["Прессотерапия, кавитация", "press"], ["Консультация по питанию", "nutri"]] }
  ];
  var summary = $("#priceSummary");
  if (summary) {
    summary.innerHTML = SUMMARY.map(function (s) {
      return '<a class="ps-row" href="#/ceny/' + s.c + '">' +
        '<span class="ps-row__label"><span class="dot dot--' + s.c + '"></span>' + s.label + "</span>" +
        s.rows.map(function (r) {
          var p = byCode(r[1]), v = priceValue(p);
          return '<span class="ps-item"><span class="ps-item__name">' + esc(r[0]) + "</span>" +
            (v === null
              ? '<span class="ps-item__value ps-item__value--muted">уточняется</span>'
              : '<span class="ps-item__value' + (p.price === 0 ? " price-row__value--free" : "") + '">' + esc(v) + "</span>") +
            "</span>";
        }).join("") +
        '<span class="ps-row__go" aria-hidden="true">' + icon("arrow") + "</span></a>";
    }).join("");
  }

  /* Вкладки цен */
  var TABS = ["med", "fit", "kids", "care"];
  var priceTabs = $("#priceTabs");
  function selectPriceTab(key, focus) {
    if (!priceTabs) return;
    $$(".tab", priceTabs).forEach(function (t) {
      var on = t.getAttribute("data-tab") === key;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    $$(".price-panel").forEach(function (p) { p.hidden = p.id !== "panel-" + key; });
  }
  if (priceTabs) {
    priceTabs.addEventListener("click", function (e) {
      var t = e.target.closest(".tab");
      if (!t) return;
      selectPriceTab(t.getAttribute("data-tab"));
      replaceHash("#/ceny/" + t.getAttribute("data-tab"));
    });
    priceTabs.addEventListener("keydown", function (e) {
      var tabs = $$(".tab", priceTabs);
      var i = tabs.indexOf(document.activeElement), n = null;
      if (i < 0) return;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault();
      var key = tabs[n].getAttribute("data-tab");
      selectPriceTab(key, true);
      replaceHash("#/ceny/" + key);
    });
  }

  /* ---------- Стартовая оценка: выбор субботы ---------- */
  function nextSaturdays(n) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + 1);
    while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
    var out = [];
    for (var i = 0; i < n; i++) { out.push(new Date(d.getTime())); d.setDate(d.getDate() + 7); }
    return out;
  }
  function isHoliday(d) { return d.getMonth() === 0 && d.getDate() <= 8; }
  function startMessage(d, child) {
    var when = d ? "в субботу, " + dateWords(d) + "," : "в субботу";
    return child
      ? "Здравствуйте! Хочу записать ребёнка на бесплатную стартовую оценку тела " + when + " к 12:00. Ребёнку … лет."
      : "Здравствуйте! Хочу записаться на бесплатную стартовую оценку тела " + when + " к 12:00.";
  }

  var pickerSeq = 0;
  function initSatPicker(el) {
    var id = "satp" + (++pickerSeq);
    /* Нерабочие субботы просто не показываем — без отдельных оговорок.
       data-dates="off" (главная): без конкретных дат — только «для кого» и кнопки записи */
    var withDates = el.getAttribute("data-dates") !== "off";
    var sats = withDates ? nextSaturdays(7).filter(function (d) { return !isHoliday(d); }).slice(0, 5) : [];
    var state = { child: el.getAttribute("data-for") === "child", i: 0 };

    el.innerHTML =
      '<div class="seg" role="group" aria-label="Для кого запись">' +
        '<button type="button" data-who="self">Для себя</button>' +
        '<button type="button" data-who="child">Для ребёнка</button>' +
      "</div>" +
      (withDates ?
        '<p class="sat-picker__label" id="' + id + '">Ближайшие субботы, начало в 12:00</p>' +
        '<div class="sat-chips" role="radiogroup" aria-labelledby="' + id + '">' +
          sats.map(function (d, i) {
            return '<button type="button" class="sat-chip" role="radio" data-i="' + i + '"' +
              ' aria-label="' + esc(dateWords(d)) + '">' +
              '<span class="sat-chip__day">' + d.getDate() + "</span>" +
              '<span class="sat-chip__mon">' + MONTHS[d.getMonth()].slice(0, 3) + "</span></button>";
          }).join("") +
        "</div>" : "") +
      '<div class="sat-picker__cta">' +
        '<button class="btn btn--act" type="button" data-sat-cta>' + icon("chat") + "Записаться в WhatsApp</button>" +
        '<button class="btn btn--ghost" type="button" data-call>' + icon("phone") + "Позвонить</button>" +
      "</div>" +
      '<p class="sat-picker__msg" aria-live="polite"></p>';

    function sync() {
      $$(".seg button", el).forEach(function (b) {
        b.setAttribute("aria-pressed", String((b.getAttribute("data-who") === "child") === state.child));
      });
      $$(".sat-chip", el).forEach(function (b) {
        var on = +b.getAttribute("data-i") === state.i;
        b.setAttribute("aria-checked", String(on));
        b.tabIndex = on ? 0 : -1;
      });
      var msg = startMessage(withDates ? sats[state.i] : null, state.child);
      $("[data-sat-cta]", el).setAttribute("data-wa", msg);
      $(".sat-picker__msg", el).innerHTML = "Сообщение администратору: <q>" + esc(msg) + "</q>";
    }

    el.addEventListener("click", function (e) {
      var who = e.target.closest("[data-who]");
      if (who) { state.child = who.getAttribute("data-who") === "child"; sync(); return; }
      var chip = e.target.closest(".sat-chip");
      if (chip && !chip.disabled) { state.i = +chip.getAttribute("data-i"); sync(); }
    });
    el.addEventListener("keydown", function (e) {
      var chip = e.target.closest(".sat-chip");
      if (!chip) return;
      var enabled = $$(".sat-chip", el).filter(function (b) { return !b.disabled; });
      var pos = enabled.indexOf(chip), next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = enabled[(pos + 1) % enabled.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = enabled[(pos - 1 + enabled.length) % enabled.length];
      if (!next) return;
      e.preventDefault();
      state.i = +next.getAttribute("data-i");
      sync();
      next.focus();
    });
    sync();
  }
  $$("[data-sat-picker]").forEach(initSatPicker);

  /* ---------- Расписание ---------- */
  function slotMessage(s) {
    if (s.dir === "start") return startMessage(null, false);
    return "Здравствуйте! Хочу записаться на «" + s.title + "»" + (s.format === "split" ? " (сплит-группа)" : "") +
      " " + DAYS_WHEN[s.day - 1] + " в " + s.time + ". Есть свободные места?";
  }

  function slotRowHTML(s, withDay) {
    var badge = s.dir === "start"
      ? '<span class="badge-split">' + esc(s.note || "Бесплатно") + "</span>"
      : s.format === "split" ? '<span class="badge-split">Сплит-группа</span>' : "";
    return '<li class="slot-row">' +
      '<span class="slot-row__time">' + s.time + (withDay ? "<small>" + DAYS[s.day - 1] + "</small>" : "") + "</span>" +
      '<span class="slot-row__main">' +
        '<span class="slot-row__title"><span class="dot dot--' + s.contour + '" aria-hidden="true"></span>' + esc(s.title) + badge + "</span>" +
        '<span class="slot-row__who">' + esc(s.who) + "</span>" +
      "</span>" +
      '<button class="btn btn--ghost btn--sm" type="button" data-wa="' + esc(slotMessage(s)) + '">Записаться</button>' +
      "</li>";
  }

  /* Главная: ближайшие занятия начиная с этой минуты — в любой день недели блок полон.
     Вся неделя с фильтром по направлениям — в разделе «Расписание». */
  function toMin(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }
  function nextSlots(n) {
    var now = new Date(), today = todayIdx(), mins = now.getHours() * 60 + now.getMinutes(), out = [];
    for (var k = 0; k < 8 && out.length < n; k++) {
      var day = ((today - 1 + k) % 7) + 1;
      D.schedule.filter(function (s) { return s.day === day && (k > 0 || toMin(s.time) > mins); }).sort(byTime)
        .forEach(function (s) { if (out.length < n) out.push({ s: s, k: k }); });
    }
    return out;
  }
  function slotCardHTML(x) {
    var s = x.s;
    var when = x.k === 0 ? "Сегодня" : x.k === 1 ? "Завтра" : DAYS[s.day - 1];
    var badge = s.dir === "start" ? (s.note || "Бесплатно") : s.format === "split" ? "Сплит-группа" : "";
    return '<li class="slot-card">' +
      '<p class="slot-card__when">' + when + "</p>" +
      '<p class="slot-card__time">' + s.time + "</p>" +
      '<p class="slot-card__title"><span class="dot dot--' + s.contour + '" aria-hidden="true"></span>' + esc(s.title) + "</p>" +
      '<p class="slot-card__who">' + esc(s.who) + "</p>" +
      (badge ? '<span class="badge-split">' + esc(badge) + "</span>" : "") +
      '<button class="btn btn--ghost btn--sm slot-card__btn" type="button" data-wa="' + esc(slotMessage(s)) + '">Записаться</button>' +
      "</li>";
  }
  var homeNext = $("#homeNext");
  if (homeNext) homeNext.innerHTML = nextSlots(4).map(slotCardHTML).join("");

  $$("[data-schedule-list]").forEach(function (el) {
    var c = el.getAttribute("data-schedule-list");
    el.innerHTML = D.schedule.filter(function (s) { return s.contour === c; }).sort(byDayTime)
      .map(function (s) { return slotRowHTML(s, true); }).join("");
  });

  var schedState = { contour: "all", dir: "all" };
  var CONTOURS = [["all", "Все"], ["med", "Медицина"], ["fit", "Фитнес"], ["kids", "Детям 5+"]];
  var schedChips = $("#schedContours");
  var schedDir = $("#schedDir");
  var week = $("#week");

  function slotHTML(s) {
    var flag = s.dir === "start" ? (s.note || "Бесплатно") : s.format === "split" ? "Сплит-группа" : "";
    return '<li><button class="slot slot--' + s.contour + '" type="button" data-wa="' + esc(slotMessage(s)) + '"' +
      ' aria-label="' + esc(s.time + ", " + s.title + (flag ? ", " + flag : "") + ", " + s.who + ". Записаться через WhatsApp") + '">' +
      '<span class="slot__time">' + s.time + "</span>" +
      '<span class="slot__title">' + esc(s.title) + "</span>" +
      '<span class="slot__who">' + esc(s.who) + "</span>" +
      (flag ? '<span class="slot__flag">' + esc(flag) + "</span>" : "") +
      "</button></li>";
  }

  function renderWeek() {
    if (!week) return;
    $$(".chip", schedChips).forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-contour") === schedState.contour));
    });
    var dirs = Object.keys(D.directions).filter(function (k) {
      return D.schedule.some(function (s) { return s.dir === k && (schedState.contour === "all" || s.contour === schedState.contour); });
    });
    if (dirs.indexOf(schedState.dir) < 0) schedState.dir = "all";
    schedDir.innerHTML = '<option value="all">Все направления</option>' + dirs.map(function (k) {
      return '<option value="' + k + '"' + (k === schedState.dir ? " selected" : "") + ">" + esc(D.directions[k]) + "</option>";
    }).join("");
    var t = todayIdx();
    week.innerHTML = DAYS.map(function (name, i) {
      var n = i + 1;
      var items = D.schedule.filter(function (s) {
        return s.day === n &&
          (schedState.contour === "all" || s.contour === schedState.contour) &&
          (schedState.dir === "all" || s.dir === schedState.dir);
      }).sort(byTime);
      return '<section class="week__day' + (n === t ? " is-today" : "") + (items.length ? "" : " is-empty") + '">' +
        '<h3 class="week__head">' + name + (n === t ? "<span>сегодня</span>" : "") + "</h3>" +
        (items.length
          ? '<ul class="week__list">' + items.map(slotHTML).join("") + "</ul>"
          : '<p class="week__empty">Нет занятий</p>') +
        "</section>";
    }).join("");
  }

  if (schedChips) {
    schedChips.innerHTML = CONTOURS.map(function (o) {
      var n = o[0] === "all" ? D.schedule.length : D.schedule.filter(function (s) { return s.contour === o[0]; }).length;
      return '<button class="chip" type="button" aria-pressed="false" data-contour="' + o[0] + '">' +
        (o[0] !== "all" ? '<span class="dot dot--' + o[0] + '" aria-hidden="true"></span>' : "") +
        o[1] + ' <span class="chip__count">' + n + "</span></button>";
    }).join("");
    schedChips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      schedState.contour = b.getAttribute("data-contour");
      schedState.dir = "all";
      renderWeek();
      replaceHash("#/raspisanie" + (schedState.contour === "all" ? "" : "/" + schedState.contour));
    });
    schedDir.addEventListener("change", function () { schedState.dir = schedDir.value; renderWeek(); });
  }

  /* ---------- Специалисты ---------- */
  var GROUPS = [
    ["all", "Все"], ["med", "Медработники"], ["trainers", "Тренеры"], ["lfk", "Восстановление"],
    ["gym", "Тренажёрный зал"], ["group", "Групповые и танцы"], ["kids", "Детям и КУДО"], ["massage", "Массаж"]
  ];

  function initials(name) {
    return name.split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2);
  }

  function qualHTML(p) {
    return '<details class="person__qual"><summary>' + (p.med ? "Образование и сертификаты" : "Образование и опыт") + icon("chev") + "</summary><dl>" +
      '<div><dt>Образование</dt><dd><span class="todo">Учреждение, год, специальность</span></dd></div>' +
      (p.med
        ? '<div><dt>Сертификат или аккредитация</dt><dd><span class="todo">Номер и срок действия</span></dd></div>'
        : '<div><dt>Курсы и сертификаты</dt><dd><span class="todo">Список уточняется</span></dd></div>') +
      '<div><dt>Опыт работы</dt><dd><span class="todo">Стаж уточняется</span></dd></div>' +
      '<div><dt>Сканы документов</dt><dd><span class="todo">Дополнением к тексту, по кнопке</span></dd></div>' +
      "</dl></details>";
  }

  function personHTML(p, withQual) {
    var photo = '<div class="person__photo">' +
      '<span class="person__initials" aria-hidden="true">' + (p.placeholder ? icon("person") : esc(initials(p.name))) + "</span>" +
      '<span class="person__photo-note">Место для фото</span></div>';
    var name = p.placeholder ? '<span class="todo">ФИО и должность уточняются</span>' : esc(p.name);
    return '<li class="person' + (p.med ? " person--med" : "") + '">' + photo +
      '<div class="person__body">' +
        '<h3 class="person__name">' + name + "</h3>" +
        (p.med ? '<span class="tag tag--med"><span class="dot"></span>Медицинский работник</span>' : "") +
        (p.placeholder ? "" : '<p class="person__role">' + esc(p.role) + "</p>") +
        '<ul class="person__tags">' + p.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
        (p.note ? '<p class="person__note">' + esc(p.note) + "</p>" : "") +
        (withQual ? qualHTML(p) : "") +
      "</div></li>";
  }

  /* На главной — компактное знакомство: медработники отдельной карточкой, шесть тренеров разных направлений
     (аватар, имя, одна строка). Полные карточки с образованием и фильтрами — в разделе «Специалисты». */
  var HOME_TEAM = ["bereznitskaya", "morozov", "gazarov", "abrosimova", "alla", "bayanduryan"];
  function mateHTML(p) {
    var ava = p.placeholder ? icon("person") : esc(initials(p.name));
    /* Пока имён нет — спокойная строка «Медработник центра»; что имя уточняется, видно в режиме «Пояснения» */
    var name = p.placeholder ? 'Медработник центра<span class="todo notes-only">имя уточняется</span>' : esc(p.name);
    var role = p.placeholder ? p.tags.join(", ") : p.role;
    return '<li class="mate' + (p.med ? " mate--med" : "") + '"><span class="mate__ava" aria-hidden="true">' + ava + "</span>" +
      '<span class="mate__text"><span class="mate__name">' + name + '</span><span class="mate__role">' + esc(role) + "</span></span></li>";
  }
  var homeMed = $("#homeMedTeam"), homeTeam = $("#homeTeam");
  if (homeMed) homeMed.innerHTML = D.specialists.filter(function (p) { return p.med; }).map(mateHTML).join("");
  if (homeTeam) {
    homeTeam.innerHTML = HOME_TEAM.map(function (id) { return D.specialists.filter(function (p) { return p.id === id; })[0]; })
      .filter(Boolean).map(mateHTML).join("");
    var count = $("#homeTeamCount"), total = D.specialists.length;
    if (count) count.textContent = "В команде " + total + " " + plural(total, ["специалист", "специалиста", "специалистов"]);
  }

  var medSpecs = $("#medSpecialists");
  if (medSpecs) medSpecs.innerHTML = D.specialists.filter(function (p) { return p.med; }).map(function (p) { return personHTML(p, true); }).join("");

  var specFilter = "all";
  var specFilters = $("#specFilters");
  var specGrid = $("#specGrid");
  function renderSpecGrid() {
    if (!specGrid) return;
    $$(".chip", specFilters).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-group") === specFilter)); });
    specGrid.innerHTML = D.specialists.filter(function (p) {
      return specFilter === "all" || p.groups.indexOf(specFilter) >= 0;
    }).map(function (p) { return personHTML(p, true); }).join("");
  }
  if (specFilters) {
    specFilters.innerHTML = GROUPS.map(function (g) {
      var n = g[0] === "all" ? D.specialists.length : D.specialists.filter(function (p) { return p.groups.indexOf(g[0]) >= 0; }).length;
      return '<button class="chip" type="button" aria-pressed="false" data-group="' + g[0] + '">' +
        (g[0] === "med" ? '<span class="dot dot--med" aria-hidden="true"></span>' : "") +
        g[1] + ' <span class="chip__count">' + n + "</span></button>";
    }).join("");
    specFilters.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      specFilter = b.getAttribute("data-group");
      renderSpecGrid();
      replaceHash("#/specialisty" + (specFilter === "all" ? "" : "/" + specFilter));
    });
  }

  /* ---------- Новости и акции ---------- */
  var CONTOUR_TAG = { med: ["tag--med", "Медицинская услуга"], fit: ["tag--fit", "Фитнес"], care: ["tag--care", "Уход и образ жизни"] };
  function newsContour(n) {
    if (!n.link) return null;
    if (/^#\/(medicina|ocenka)/.test(n.link)) return "med";
    if (/^#\/(fitnes|deti)/.test(n.link)) return "fit";
    if (/^#\/uhod/.test(n.link)) return "care";
    return null;
  }
  function newsSorted() {
    return D.news.slice().sort(function (a, b) {
      if (!a.date) return 1;
      if (!b.date) return -1;
      return a.date < b.date ? 1 : -1;
    });
  }
  function newsHTML(n, lead) {
    if (n.placeholder) {
      return '<article class="news-card news-card--ph">' +
        '<h3 class="news-card__title"><span class="todo-tag">Заглушка</span>' + esc(n.title) + "</h3>" +
        '<p class="news-card__text">' + esc(n.text) + "</p>" +
        '<div class="news-card__meta"><span>' + esc(D.newsCats[n.cat]) + "</span>" +
          (n.until ? '<span class="status status--soon">' + esc(n.until) + "</span>" : "") + "</div>" +
        "</article>";
    }
    var c = newsContour(n);
    return '<article class="news-card' + (lead ? " news-card--lead" : "") + '">' +
      '<div class="news-card__body">' +
      '<h3 class="news-card__title">' + esc(n.title) + "</h3>" +
      '<p class="news-card__text">' + esc(n.text) + "</p>" +
      (n.link ? '<div class="news-card__actions"><a class="link-arrow" href="' + n.link + '">' + esc(n.cta) + icon("arrow") + "</a></div>" : "") +
      (n.med ? '<p class="news-card__legal">Имеются противопоказания. Необходима консультация специалиста.</p>' : "") +
      '<div class="news-card__meta"><time datetime="' + n.date + '">' + fmtIsoDate(n.date) + "</time>" +
        "<span>" + esc(D.newsCats[n.cat]) + "</span>" +
        (c ? '<span class="tag ' + CONTOUR_TAG[c][0] + '"><span class="dot"></span>' + CONTOUR_TAG[c][1] + "</span>" : "") +
      "</div></div></article>";
  }

  var homeNews = $("#homeNews");
  if (homeNews) {
    homeNews.innerHTML = newsSorted().filter(function (n) { return !n.placeholder; }).slice(0, 3)
      .map(function (n, i) { return newsHTML(n, i === 0); }).join("");
  }

  var newsFilter = "all";
  var newsFilters = $("#newsFilters");
  var newsList = $("#newsList");
  function renderNews() {
    if (!newsList) return;
    $$(".chip", newsFilters).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cat") === newsFilter)); });
    var items = newsSorted().filter(function (n) { return newsFilter === "all" || n.cat === newsFilter; });
    newsList.innerHTML = items.map(function (n, i) { return newsHTML(n, i === 0 && !n.placeholder); }).join("");
  }
  if (newsFilters) {
    var cats = [["all", "Все"]].concat(Object.keys(D.newsCats).map(function (k) { return [k, D.newsCats[k]]; }));
    newsFilters.innerHTML = cats.map(function (c) {
      var n = c[0] === "all" ? D.news.length : D.news.filter(function (x) { return x.cat === c[0]; }).length;
      return '<button class="chip" type="button" aria-pressed="false" data-cat="' + c[0] + '">' + esc(c[1]) +
        ' <span class="chip__count">' + n + "</span></button>";
    }).join("");
    newsFilters.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      newsFilter = b.getAttribute("data-cat");
      renderNews();
      replaceHash("#/novosti" + (newsFilter === "all" ? "" : "/" + newsFilter));
    });
  }

  /* ---------- Демо-чат WhatsApp и демо-звонок ---------- */
  var sheet = $("#sheet");
  var sheetBody = $("#sheetBody");
  var sheetFoot = $("#sheetFoot");
  var sheetSub = $("#sheetSub");
  var returnFocusTo = null;

  function nowTime() {
    var d = new Date();
    return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  function waURL(text) { return "https://wa.me/" + D.contacts.wa + "?text=" + encodeURIComponent(text); }

  function openSheet(mode, text, trigger) {
    if (trigger && !sheet.contains(trigger)) returnFocusTo = trigger;
    if (mode === "wa") {
      sheetSub.textContent = "администратор · WhatsApp";
      sheetBody.innerHTML =
        '<span class="sheet__date">Сегодня</span>' +
        '<div class="bubble"><div class="bubble__text" contenteditable="true" spellcheck="false" role="textbox" aria-multiline="true" aria-label="Текст сообщения, его можно изменить">' +
          esc(text) + "</div>" +
          '<span class="bubble__time">' + nowTime() + "</span></div>" +
        '<p class="sheet__hint">Так чат откроется у посетителя: текст уже набран под выбранную услугу, его можно поправить перед отправкой.</p>';
      sheetFoot.innerHTML =
        '<p class="sheet__url"></p>' +
        '<button class="btn btn--act" type="button" data-sheet-send>' + icon("send") + "Отправить</button>";
      var bubbleText = $(".bubble__text", sheetBody);
      var url = $(".sheet__url", sheetFoot);
      var update = function () {
        var txt = bubbleText.innerText.trim();
        url.textContent = "wa.me/" + D.contacts.wa + "?text=" + txt;
        url.title = waURL(txt);
      };
      bubbleText.addEventListener("input", update);
      update();
    } else {
      sheetSub.textContent = "администратор · телефон";
      sheetBody.innerHTML =
        '<div class="call-card"><p>Позвонить администратору</p>' +
          '<p class="call-card__number">' + esc(D.contacts.phone) + "</p>" +
          "<p>" + D.contacts.hours.map(function (h) { return h[0] + " " + h[1]; }).join(", ") + "</p></div>" +
        '<p class="sheet__hint">На телефоне кнопка сразу открывает набор номера. Из прототипа звонок не совершается.</p>';
      sheetFoot.innerHTML =
        '<button class="btn btn--act" type="button" data-copy-phone>' + icon("copy") + "Скопировать номер</button>" +
        '<button class="btn btn--ghost" type="button" data-wa="Здравствуйте! Хочу записаться в Fitness City. Подскажите, пожалуйста, свободное время.">' +
          icon("chat") + "Написать в WhatsApp</button>";
    }
    var wasHidden = sheet.hidden;
    sheet.hidden = false;
    if (wasHidden && !reduceMotion) {
      sheet.classList.remove("is-open");
      void sheet.offsetWidth;
      sheet.classList.add("is-open");
    }
    var first = $(".btn", sheetFoot);
    if (first) first.focus({ preventScroll: true });
  }

  function closeSheet() {
    if (sheet.hidden) return;
    sheet.hidden = true;
    if (returnFocusTo && body.contains(returnFocusTo)) returnFocusTo.focus({ preventScroll: true });
    returnFocusTo = null;
  }

  var toastEl = $("#toast");
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 3800);
  }

  function copyText(text) {
    function fallback() {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        body.removeChild(ta);
        if (ok) resolve(); else reject();
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(fallback);
    return fallback();
  }

  /* ---------- Меню, шапка, плашка ---------- */
  var header = $("#siteHeader");
  var burger = $(".burger");
  var menu = $("#menuPanel");

  function setBurger(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    $("use", burger).setAttribute("href", open ? "#i-close" : "#i-menu");
  }
  function openMenu() {
    menu.style.setProperty("--menu-top", Math.max(0, header.getBoundingClientRect().bottom) + "px");
    menu.hidden = false;
    setBurger(true);
    html.classList.add("menu-open");
    var a = $("a", menu);
    if (a) a.focus({ preventScroll: true });
  }
  function closeMenu(focusBurger) {
    if (menu.hidden) return;
    menu.hidden = true;
    setBurger(false);
    html.classList.remove("menu-open");
    if (focusBurger) burger.focus({ preventScroll: true });
  }
  burger.addEventListener("click", function () { if (menu.hidden) openMenu(); else closeMenu(true); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth >= 1200) closeMenu(false); });

  function onScroll() { header.classList.toggle("is-scrolled", window.pageYOffset > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var announce = $("#announce");
  if (store.get("fc-announce") === "closed") announce.hidden = true;

  /* ---------- Делегированные действия ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-wa], [data-call], [data-toast], [data-sheet-send], [data-copy-phone], .sheet__close, .announce__close, .skip");
    if (!t) return;

    if (t.hasAttribute("data-wa")) { e.preventDefault(); openSheet("wa", t.getAttribute("data-wa"), t); return; }
    if (t.hasAttribute("data-call")) { e.preventDefault(); openSheet("call", "", t); return; }
    if (t.hasAttribute("data-toast")) { e.preventDefault(); toast(t.getAttribute("data-toast")); return; }

    if (t.hasAttribute("data-sheet-send")) {
      var bt = $(".bubble__text", sheetBody);
      if (!bt || !bt.innerText.trim()) { toast("Напишите текст сообщения"); return; }
      $(".bubble", sheetBody).classList.add("is-sent");
      $(".bubble__time", sheetBody).textContent = nowTime() + " · демо";
      bt.setAttribute("contenteditable", "false");
      t.disabled = true;
      t.innerHTML = icon("check") + "Готово";
      toast("Демо: на сайте эта кнопка откроет WhatsApp с готовым текстом. Из прототипа ничего не отправляется.");
      return;
    }
    if (t.hasAttribute("data-copy-phone")) {
      copyText(D.contacts.phone)
        .then(function () { toast("Номер скопирован: " + D.contacts.phone); })
        .catch(function () { toast("Скопировать не получилось. Номер: " + D.contacts.phone); })
        .then(function () { if (body.contains(t)) t.focus({ preventScroll: true }); });
      return;
    }
    if (t.classList.contains("sheet__close")) { closeSheet(); return; }
    if (t.classList.contains("announce__close")) {
      announce.hidden = true;
      store.set("fc-announce", "closed");
      var m = $("#main");
      if (m) m.focus({ preventScroll: true });
      return;
    }
    if (t.classList.contains("skip")) {
      e.preventDefault();
      var main = $("#main");
      if (main) { main.focus({ preventScroll: true }); main.scrollIntoView(); }
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!sheet.hidden) { closeSheet(); return; }
    if (!menu.hidden) closeMenu(true);
  });

  /* ---------- Маршрутизация ---------- */
  var pages = {};
  $$(".page").forEach(function (p) { pages[p.getAttribute("data-page")] = p; });
  var currentPage = null;
  var booted = false;

  function parseHash() {
    var h = location.hash || "#/";
    if (h.indexOf("#/") !== 0) return null;
    var parts = h.slice(2).split("/").filter(Boolean).map(function (s) {
      try { return decodeURIComponent(s); } catch (err) { return s; }
    });
    var page = parts[0] || "home";
    var sub = parts[1] || null;
    if (page === "kontakty") { page = "o-centre"; sub = "kontakty"; }
    if (!pages[page]) { page = "home"; sub = null; }
    return { page: page, sub: sub };
  }

  function scrollToEl(el, smooth) {
    var top = el.getBoundingClientRect().top + window.pageYOffset - header.offsetHeight - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduceMotion ? "smooth" : "auto" });
  }

  function applySub(page, sub) {
    if (page === "ceny") {
      selectPriceTab(TABS.indexOf(sub) >= 0 ? sub : "med");
    } else if (page === "raspisanie") {
      schedState.contour = ["med", "fit", "kids"].indexOf(sub) >= 0 ? sub : "all";
      schedState.dir = "all";
      renderWeek();
    } else if (page === "specialisty") {
      specFilter = GROUPS.some(function (g) { return g[0] === sub; }) ? sub : "all";
      renderSpecGrid();
    } else if (page === "novosti") {
      newsFilter = D.newsCats[sub] ? sub : "all";
      renderNews();
    }
  }

  function route() {
    var r = parseHash();
    if (!r) return;
    closeMenu(false);

    var changed = r.page !== currentPage;
    if (changed) {
      Object.keys(pages).forEach(function (k) { pages[k].hidden = k !== r.page; });
      var pg = pages[r.page];
      document.title = pg.getAttribute("data-title") || document.title;
      if (booted && !reduceMotion) {
        pg.classList.remove("is-entering");
        void pg.offsetWidth;
        pg.classList.add("is-entering");
      }
      currentPage = r.page;
      var navKey = r.page === "home" ? "" : r.page;
      $$(".nav__link").forEach(function (a) {
        if (a.getAttribute("data-nav") === navKey) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
      $$(".menu-panel__nav a").forEach(function (a) {
        if (a.getAttribute("href") === "#/" + r.page) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
    }

    applySub(r.page, r.sub);

    var target = r.sub ? document.getElementById(r.sub) : null;
    if (target && !pages[r.page].contains(target)) target = null;
    if (target) {
      var smooth = booted && !changed;
      setTimeout(function () { scrollToEl(target, smooth); }, booted ? 0 : 150);
    } else if (changed && booted) {
      window.scrollTo(0, 0);
    }
    if (changed && booted) {
      var main = $("#main");
      if (main) main.focus({ preventScroll: true });
    }
    booted = true;
  }

  $$(".page").forEach(function (p) {
    p.addEventListener("animationend", function () { p.classList.remove("is-entering"); });
  });

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", route);
  route();
  /* Страницы, на которые ещё не заходили, тоже заполняем сразу */
  if (currentPage !== "raspisanie") renderWeek();
  if (currentPage !== "specialisty") renderSpecGrid();
  if (currentPage !== "novosti") renderNews();
  if (currentPage !== "ceny") selectPriceTab("med");

  /* Оглавление «Сведений»: подсветка текущего раздела */
  var docLinks = $$(".docs-index a");
  if ("IntersectionObserver" in window && docLinks.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        docLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#/svedeniya/" + en.target.id); });
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    $$(".doc-block").forEach(function (b) { io.observe(b); });
  }

  /* Маршрут на первом экране прорисовывается один раз, когда загрузились шрифты (локальные — это доли секунды) */
  var readyDone = false;
  function ready() {
    if (readyDone) return;
    readyDone = true;
    requestAnimationFrame(function () { requestAnimationFrame(function () { html.classList.add("is-ready"); }); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ready);
  setTimeout(ready, 300);
})();
