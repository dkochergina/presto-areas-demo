"use strict";

const salesPointNotifications = [
  { value: "Задание, готовность", label: "Задания, готовность" },
  { value: "Только задание", label: "Только задания" },
  { value: "Не отправлять", label: "Не отправлять" },
];

const demoSalesPoints = [
  {
    name: "Мили Кострома",
    city: "Кострома",
    address: "ул. Лесная, д. 11",
    warehouse: "Столовая (Кострома)",
    equipment: [
      { name: "Монитор для производства горячих блюд" },
      { name: "Принтер кухни" },
      { name: "Монитор участка приготовления соусов" },
      { name: "Принтер заданий для линии выдачи" },
    ],
    notification: "Задание, готовность",
  },
  {
    name: "Мили Новосибирск",
    city: "Новосибирск",
    address: "ул. Кавалирийская, д. 1",
    warehouse: "Столовая (Новосибирск)",
    equipment: [],
    notification: "Не отправлять",
  },
  {
    name: "Мили Санкт-Петербург",
    city: "Санкт-Петербург",
    address: "ул. Малая Митрофаньевская, д. 1 лит. А",
    warehouse: "Столовая СПБ",
    equipment: [{ name: "Принтер СПБ Столовая" }, { name: "Монитор Повар" }],
    notification: "Задание, готовность",
  },
  {
    name: "Ресторан Мили",
    city: "Ярославль",
    address: "ул. Углическая, д. 36/44",
    warehouse: "Кухня",
    equipment: [
      { name: "Монитор горячего цеха", problem: "Статус «Не используется»" },
      { name: "Принтер станции шеф-повара", problem: "Выключен флаг «Производство»" },
      { name: "Монитор сборки заказов" },
      { name: "Принтер заданий для заготовочного цеха" },
    ],
    notification: "Только задание",
  },
  {
    name: "Бар Седьмое Небо",
    city: "Ярославль",
    address: "ул. Углическая, д. 36/44",
    warehouse: null,
    equipment: [],
    notification: "Не отправлять",
  },
  {
    name: "Бар в атриуме",
    city: "Ярославль",
    address: "ул. Углическая, д. 36/44",
    warehouse: null,
    equipment: [],
    notification: "Не отправлять",
  },
  {
    name: "Столовая",
    city: "Ярославль",
    address: "ул. Углическая, д. 36/44",
    warehouse: "Кухня",
    equipment: [{ name: "Принтер Столовая Углическая", problem: "Статус «Не используется»" }],
    notification: "Только задание",
  },
  {
    name: "Кафе на Наумова",
    city: "Ярославль",
    address: "ул. Наумова, д. 20",
    warehouse: "Склад Кафе",
    equipment: [{ name: "Принтер Кафе Наумова" }, { name: "Монитор горячий Наумова" }],
    notification: "Задание, готовность",
  },
  {
    name: "Столовая на Наумова",
    city: "Ярославль",
    address: "ул. Наумова, д. 20",
    warehouse: "Склад Столовая",
    equipment: [{ name: "Принтер Наумова" }],
    notification: "Задание, готовность",
  },
];

function createDemoSalesPoints() {
  return structuredClone(demoSalesPoints).map((point) => ({ ...point, active: true }));
}

function createNewAreaSalesPoints() {
  const pointsWithEquipment = new Set(["Мили Кострома", "Мили Санкт-Петербург"]);
  return createDemoSalesPoints().map((point) => {
    const keepResources = pointsWithEquipment.has(point.name);
    const equipment = keepResources ? point.equipment.filter((device) => !device.problem) : [];
    return {
      ...point,
      warehouse: keepResources ? point.warehouse : null,
      equipment,
      notification: equipment.length ? "Задание, готовность" : "Не отправлять",
    };
  });
}
