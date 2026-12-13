/*
  Данные прототипа Fitness City v2.
  В рабочей версии эти списки читаются из таблицы, которую ведёт администратор
  (листы «Цены», «Расписание», «Специалисты», «Новости»). Колонки совпадают
  с описанными в документе «Структура v2», раздел 5.
  placeholder: true — заглушка, которую заменит реальный контент.
*/
window.FC_DATA = {
  updated: "12.12.2026",

  contacts: {
    phone: "+7 (938) 313-77-17",
    phoneRaw: "+79383137717",
    wa: "79383137717",
    address: "г. Пятигорск, ул. Коллективная, д. 3Б, стр. 2, 2 этаж",
    hours: [
      ["Пн–Сб", "08:00–22:00"],
      ["Вс", "08:00–20:00"]
    ]
  },

  /* Лист «Цены». contour: med | fit | kids | care. price: число, строка-диапазон или null (заглушка). status: show | soon */
  prices: [
    { contour: "med", group: "Первый визит", code: "start", name: "Стартовая оценка тела", official: "Первичная функциональная оценка (тестирование)", price: 0, unit: "бесплатно", note: "По субботам с 12:00, проводит медработник", status: "show" },
    { contour: "med", group: "ЛФК", code: "lfk-ind", name: "ЛФК — индивидуальное занятие", official: "Лечебная физкультура (наименование по номенклатуре — уточняется)", price: null, unit: "занятие", status: "show" },
    { contour: "med", group: "ЛФК", code: "lfk-split", name: "ЛФК — занятие в сплит-группе", official: "Лечебная физкультура в малой группе", price: null, unit: "занятие", note: "Малая группа, запись обязательна", status: "show" },
    { contour: "med", group: "ЛФК", code: "kinezio", name: "Кинезиотерапия", official: "Методика в рамках ЛФК", price: null, unit: "занятие", status: "show" },
    { contour: "med", group: "Медицинский массаж", code: "massage", name: "Медицинский массаж", official: "Наименование по номенклатуре — уточняется", price: null, unit: "сеанс", status: "show" },
    { contour: "med", group: "Физиотерапия", code: "magnet", name: "Магнитотерапия", price: null, unit: "процедура", status: "show" },
    { contour: "med", group: "Физиотерапия", code: "laser", name: "Лазеротерапия", price: null, unit: "процедура", status: "show" },
    { contour: "med", group: "Физиотерапия", code: "electro", name: "Электрофорез", price: null, unit: "процедура", status: "soon", soon: "С января 2027" },

    { contour: "fit", group: "Абонементы в тренажёрный зал", code: "sub-1", name: "Абонемент на 1 месяц", price: 3300, unit: "30 дней", note: "Безлимитное посещение", status: "show", featured: true },
    { contour: "fit", group: "Абонементы в тренажёрный зал", code: "sub-family", name: "Семейный абонемент на 1 месяц", price: 3000, unit: "30 дней", note: "Безлимитное посещение для семьи", status: "show" },
    { contour: "fit", group: "Абонементы в тренажёрный зал", code: "sub-3", name: "Абонемент на 3 месяца", price: 8000, unit: "3 месяца", note: "Продление на 2 недели · экономия 1 900 ₽", status: "show" },
    { contour: "fit", group: "Абонементы в тренажёрный зал", code: "sub-6", name: "Абонемент на 6 месяцев", price: 12000, unit: "6 месяцев", note: "Продление на 1 месяц · экономия 7 800 ₽", status: "show" },
    { contour: "fit", group: "Абонементы в тренажёрный зал", code: "sub-12", name: "Абонемент на 12 месяцев", price: 18000, unit: "12 месяцев", note: "Продление на 2 месяца · экономия 21 600 ₽", status: "show" },
    { contour: "fit", group: "Разовые посещения", code: "one-gym", name: "Разовое посещение тренажёрного зала", price: 600, unit: "посещение", status: "show" },
    { contour: "fit", group: "Разовые посещения", code: "one-group", name: "Разовое посещение группового зала", price: 500, unit: "посещение", status: "show" },
    { contour: "fit", group: "Тренировки с тренером", code: "personal", name: "Персональная тренировка", price: "1 200–1 300", unit: "тренировка", status: "show" },
    { contour: "fit", group: "Тренировки с тренером", code: "split", name: "Сплит-тренировка", price: "700–1 000", unit: "тренировка", status: "show" },
    { contour: "fit", group: "Тренировки с тренером", code: "dance", name: "Танцы: High Heels и пластика", price: null, unit: "занятие", status: "show" },
    { contour: "fit", group: "Дополнительно", code: "bia", name: "Анализ состава тела (биоимпеданс)", price: 1500, unit: "замер", note: "Контроль прогресса", status: "show" },
    { contour: "fit", group: "Дополнительно", code: "taping", name: "Кинезиотейпирование", price: null, unit: "процедура", status: "show" },
    { contour: "fit", group: "Дополнительно", code: "gift", name: "Подарочный сертификат", price: "Любая сумма", unit: "", status: "show" },

    { contour: "kids", group: "Детям от 5 лет", code: "kids-start", name: "Стартовая оценка для ребёнка", price: 0, unit: "бесплатно", note: "В присутствии родителей, по субботам с 12:00", status: "show" },
    { contour: "kids", group: "Детям от 5 лет", code: "kids-fit", name: "Детский фитнес", price: null, unit: "занятие", status: "show" },
    { contour: "kids", group: "Детям от 5 лет", code: "kudo", name: "КУДО", price: null, unit: "занятие", status: "show" },

    { contour: "care", group: "Уход за телом", code: "press", name: "Прессотерапия", price: 1000, unit: "сеанс", status: "show" },
    { contour: "care", group: "Уход за телом", code: "cavit", name: "Кавитация", price: 1000, unit: "сеанс", status: "show" },
    { contour: "care", group: "Солярий", code: "solar", name: "Вертикальный солярий, 18+", price: "25–30", unit: "минута", status: "show" },
    { contour: "care", group: "Консультации", code: "nutri", name: "Консультация по питанию", price: 1500, unit: "консультация", status: "show" },
    { contour: "care", group: "Консультации", code: "longevity", name: "Консультация «Активное долголетие»: питание и образ жизни", price: 2000, unit: "консультация", status: "show" },
    { contour: "care", group: "Генетические тесты", code: "dna", name: "Генетический тест в партнёрской лаборатории", price: null, unit: "тест", status: "show" }
  ],

  /* Лист «Расписание». day: 1 = понедельник. format: group | split. Демо, кроме танцев (анонс) и субботней оценки */
  schedule: [
    { day: 1, time: "09:00", title: "ЛФК", format: "split", contour: "med", dir: "lfk", who: "Медработник центра" },
    { day: 1, time: "10:30", title: "Пилатес", format: "group", contour: "fit", dir: "pilates", who: "Анастасия Абросимова" },
    { day: 1, time: "18:00", title: "Детский фитнес 5+", format: "group", contour: "kids", dir: "kids", who: "Тренер уточняется" },
    { day: 1, time: "19:00", title: "Стретчинг", format: "group", contour: "fit", dir: "stretch", who: "Дарья Панкратова" },

    { day: 2, time: "09:00", title: "Здоровая спина", format: "group", contour: "fit", dir: "back", who: "Александр Морозов" },
    { day: 2, time: "11:00", title: "ЛФК", format: "split", contour: "med", dir: "lfk", who: "Медработник центра" },
    { day: 2, time: "17:30", title: "High Heels", format: "group", contour: "fit", dir: "dance", who: "Алла", real: true },
    { day: 2, time: "18:30", title: "КУДО 5+", format: "group", contour: "kids", dir: "kudo", who: "Бениамин Баяндурян" },
    { day: 2, time: "19:30", title: "Функциональный тренинг", format: "group", contour: "fit", dir: "functional", who: "Андрей Каневец" },

    { day: 3, time: "09:00", title: "ЛФК", format: "split", contour: "med", dir: "lfk", who: "Медработник центра" },
    { day: 3, time: "10:30", title: "Стретчинг", format: "group", contour: "fit", dir: "stretch", who: "Дарья Панкратова" },
    { day: 3, time: "18:00", title: "Детский фитнес 5+", format: "group", contour: "kids", dir: "kids", who: "Тренер уточняется" },
    { day: 3, time: "19:00", title: "Пилатес", format: "group", contour: "fit", dir: "pilates", who: "Анастасия Абросимова" },

    { day: 4, time: "11:00", title: "ЛФК", format: "split", contour: "med", dir: "lfk", who: "Медработник центра" },
    { day: 4, time: "17:30", title: "Пластика", format: "group", contour: "fit", dir: "dance", who: "Алла", real: true },
    { day: 4, time: "18:30", title: "КУДО 5+", format: "group", contour: "kids", dir: "kudo", who: "Бениамин Баяндурян" },
    { day: 4, time: "19:30", title: "Функциональный тренинг", format: "group", contour: "fit", dir: "functional", who: "Тренер уточняется" },

    { day: 5, time: "09:00", title: "ЛФК", format: "split", contour: "med", dir: "lfk", who: "Медработник центра" },
    { day: 5, time: "10:30", title: "Пилатес", format: "group", contour: "fit", dir: "pilates", who: "Анастасия Абросимова" },
    { day: 5, time: "18:00", title: "Детский фитнес 5+", format: "group", contour: "kids", dir: "kids", who: "Тренер уточняется" },
    { day: 5, time: "19:00", title: "Стретчинг", format: "group", contour: "fit", dir: "stretch", who: "Дарья Панкратова" },

    { day: 6, time: "10:00", title: "Функциональный тренинг", format: "group", contour: "fit", dir: "functional", who: "Тренер уточняется" },
    { day: 6, time: "12:00", title: "Стартовая оценка тела", format: "split", contour: "med", dir: "start", who: "Медработник центра", real: true, note: "Бесплатно, по записи" },
    { day: 6, time: "13:00", title: "КУДО 5+", format: "group", contour: "kids", dir: "kudo", who: "Бениамин Баяндурян" },

    { day: 7, time: "10:00", title: "Стретчинг", format: "group", contour: "fit", dir: "stretch", who: "Дарья Панкратова" }
  ],

  directions: {
    lfk: "ЛФК", start: "Стартовая оценка", pilates: "Пилатес", stretch: "Стретчинг",
    back: "Здоровая спина", functional: "Функциональный тренинг", dance: "Танцы", kids: "Детский фитнес", kudo: "КУДО"
  },

  /* Лист «Специалисты». med: true — медицинский работник (подтверждённое медобразование) */
  specialists: [
    { id: "med-1", placeholder: true, med: true, name: "Медицинский работник", role: "ФИО и должность уточняются", tags: ["ЛФК", "Медицинский массаж", "Физиотерапия"], groups: ["med", "lfk"] },
    { id: "med-2", placeholder: true, med: true, name: "Медицинский работник", role: "ФИО и должность уточняются", tags: ["ЛФК", "Стартовая оценка"], groups: ["med", "lfk"] },
    { id: "bereznitskaya", name: "Наталья Березницкая", role: "Владелица центра, функциональный тренинг", tags: ["Восстановительный фитнес", "Функциональный тренинг", "Программа 45+"], groups: ["trainers", "lfk", "gym"] },
    { id: "morozov", name: "Александр Морозов", role: "Силовой и функциональный тренинг", tags: ["Силовой тренинг", "Здоровая спина", "Восстановительный фитнес"], groups: ["trainers", "lfk", "gym"] },
    { id: "gazarov", name: "Давид Газаров", role: "Восстановительный фитнес, коррекция осанки", tags: ["Коррекция осанки", "Работа с дыханием", "Силовой тренинг"], groups: ["trainers", "lfk", "gym"] },
    { id: "perepelitsyn", name: "Игорь Перепелицын", role: "Восстановительный фитнес, коррекция осанки", tags: ["Коррекция осанки", "Коррекция сколиоза", "Работа с дыханием"], groups: ["trainers", "lfk", "gym"] },
    { id: "filatova", name: "Анна Филатова", role: "Силовой тренинг, стретчинг", tags: ["Силовой тренинг", "Стретчинг", "Коррекция осанки"], groups: ["trainers", "gym", "group"] },
    { id: "balaboyko", name: "Людмила Балабойко", role: "Функциональный тренинг, восстановление", tags: ["Функциональный тренинг", "Коррекция осанки", "Восстановительный фитнес"], groups: ["trainers", "lfk", "gym"] },
    { id: "kanevets", name: "Андрей Каневец", role: "Силовой и функциональный тренинг", tags: ["Силовой тренинг", "Функциональный тренинг"], groups: ["trainers", "gym"] },
    { id: "abrosimova", name: "Анастасия Абросимова", role: "Групповые занятия, пилатес", tags: ["Пилатес", "Групповые занятия"], groups: ["trainers", "group"] },
    { id: "pankratova", name: "Дарья Панкратова", role: "Групповые занятия, стретчинг", tags: ["Стретчинг", "Групповые занятия"], groups: ["trainers", "group"] },
    { id: "alla", name: "Алла", role: "Танцы: High Heels и пластика", tags: ["Тренирует девушек с 2021 года"], groups: ["trainers", "group"], note: "Фамилия уточняется" },
    { id: "bayanduryan", name: "Бениамин Баяндурян", role: "КУДО, групповые занятия", tags: ["КУДО", "Детям 5+"], groups: ["trainers", "kids"] },
    { id: "strokun", name: "Александра Строкун", role: "Массаж", tags: ["Массаж"], groups: ["trainers", "massage"], note: "Статус медработника уточняется" }
  ],

  /* Лист «Новости». cat: promo | new | team | events. until — срок акции */
  news: [
    { id: "start", date: "2026-12-12", cat: "new", title: "Стартовая оценка тела теперь бесплатно — по субботам", text: "Даём понятные рекомендации, с чего начать.", link: "#/ocenka", cta: "Выбрать субботу", med: true },
    { id: "electro", date: "2026-12-08", cat: "new", title: "С января — электрофорез в кабинете физиотерапии", text: "К магниту и лазеру добавится электрофорез.", link: "#/medicina/fizio", cta: "О физиотерапии", med: true },
    { id: "dance", date: "2026-11-20", cat: "events", title: "Набор в группы High Heels и пластики", text: "Вторник и четверг, 17:30. Ведёт Алла.", link: "#/fitnes/tancy", cta: "О танцах" },
    { id: "license", date: "2026-10-09", cat: "new", title: "Центр получил медицинскую лицензию", text: "ЛФК, медицинский массаж, физиотерапия.", link: "#/svedeniya", cta: "Сведения о медорганизации" },
    { id: "promo", placeholder: true, date: null, cat: "promo", title: "Акция месяца", text: "Здесь будет акция: условия, срок «до …», организатор и где прочитать правила. У акций на медуслуги — предупреждение о противопоказаниях.", until: "до [дата]" },
    { id: "team", placeholder: true, date: null, cat: "team", title: "Новый специалист в команде", text: "Фото, имя, направление и образование нового тренера или медработника." }
  ],

  newsCats: { promo: "Акции", new: "Новое в центре", team: "Команда", events: "Наборы и события" }
};
