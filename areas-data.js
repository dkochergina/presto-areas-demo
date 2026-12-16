"use strict";

const demoAreas = [
  { id: "hot-dishes", name: "Горячие блюда", positions: demoPositions.length, locations: demoSalesPoints.length, minutes: 180, active: true, cardAvailable: true },
  { id: "bar", name: "Бар", positions: 124, locations: 6, minutes: 20, active: true },
  { id: "appetizers", name: "Закуски", positions: null, locations: null, minutes: null, active: false },
  { id: "cold-dishes", name: "Холодные блюда", positions: 16, locations: 9, minutes: 30, active: true },
  { id: "butchery", name: "Разделка", positions: 30, locations: 7, minutes: null, active: true },
  { id: "bread", name: "Хлеб", positions: 4, locations: 7, minutes: 120, active: true },
  { id: "bakery", name: "Выпечка", positions: 13, locations: null, minutes: null, active: false },
  { id: "confectionery", name: "Кодитерская", positions: 8, locations: 4, minutes: null, active: true },
];
