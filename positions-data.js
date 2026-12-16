"use strict";

const cafeteriaPath = ["Presto Мили", "Столовая"];
const demoPositionCategories = {
  breakfast: { name: "Завтрак", sectionPath: cafeteriaPath, order: 0 },
  soup: { name: "Суп", sectionPath: cafeteriaPath, order: 1 },
  main: { name: "Горячее", sectionPath: cafeteriaPath, order: 2 },
};

const demoPositions = [
  {
    catalogPath: ["Горячее с гарниром"],
    category: demoPositionCategories.main,
    positions: [
      { name: "Немецкие сосиски с картофельным пюре", shortName: "Сосиски с пюре", minutes: null },
      { name: "Плов с курицей", shortName: "Плов", minutes: null },
      { name: "Бефстроганов с картофельным пюре", shortName: "Бефстроганов", minutes: 18 },
      { name: "Куриная котлета с гречкой", shortName: "Котлета с гречкой", minutes: null },
      { name: "Говяжьи тефтели с рисом", shortName: null, minutes: null },
      { name: "Запечённая треска с овощами", shortName: null, minutes: 22 },
    ],
  },
  {
    catalogPath: ["Завтраки", "Блины", "Несладкие блины"],
    category: demoPositionCategories.breakfast,
    positions: [
      { name: "Блины с грибами и карамельным луком", shortName: "Блины грибы-лук", minutes: null },
      { name: "Блины с курицей в сливочном соусе", shortName: "Блины с курицей", minutes: null },
      { name: "Блины с лососем и сливочным сыром", shortName: null, minutes: 8 },
      { name: "Тонкие блины с ветчиной и сыром", shortName: "Блины ветчина-сыр", minutes: null },
    ],
  },
  {
    catalogPath: ["Завтраки", "Блины", "Сладкие блины"],
    category: demoPositionCategories.breakfast,
    positions: [
      { name: "Блины с творогом и сметаной", shortName: null, minutes: 10 },
      { name: "Блины с яблоками и корицей", shortName: "Блины с яблоком", minutes: null },
    ],
  },
  {
    catalogPath: ["Завтраки", "Каши"],
    category: demoPositionCategories.breakfast,
    positions: [
      { name: "Овсяная каша с ягодами", shortName: "Овсянка с ягодами", minutes: 12 },
      { name: "Рисовая каша на молоке", shortName: "Рисовая каша", minutes: null },
      { name: "Пшённая каша с тыквой", shortName: "Пшёнка с тыквой", minutes: null },
      { name: "Гречневая каша с молоком", shortName: null, minutes: null },
      { name: "Манная каша с вареньем", shortName: null, minutes: 9 },
    ],
  },
  {
    catalogPath: ["Завтраки", "Омлеты и яичницы"],
    category: demoPositionCategories.breakfast,
    positions: [
      { name: "Глазунья с хрустящим беконом", shortName: "Глазунья с беконом", minutes: null },
      { name: "Классический английский завтрак", shortName: "Английский", minutes: 15 },
      { name: "Французский омлет с грюйером", shortName: null, minutes: null },
    ],
  },
  {
    catalogPath: ["Пасты"],
    category: demoPositionCategories.main,
    positions: [
      { name: "Паста «Болоньезе»", shortName: "Болоньезе", minutes: 16 },
      { name: "Паста с морепродуктами в томатно-сливочном соусе", shortName: "Паста морепродукты", minutes: 20 },
      { name: "Спагетти «Карбонара»", shortName: "Карбонара", minutes: null },
      { name: "Пенне «Аррабьята»", shortName: "Аррабьята", minutes: null },
      { name: "Феттучине с курицей и грибами", shortName: "Феттучине курица-грибы", minutes: null },
      { name: "Тальятелле с лососем и шпинатом", shortName: "Тальятелле с лососем", minutes: null },
      { name: "Спагетти с креветками и чесноком", shortName: "Спагетти с креветками", minutes: null },
      { name: "Лазанья с говядиной", shortName: null, minutes: null },
      { name: "Паста с печёными овощами", shortName: null, minutes: null },
      { name: "Паста с соусом песто и томатами", shortName: null, minutes: null },
      { name: "Ригатони с томлёной говядиной", shortName: null, minutes: null },
      { name: "Равиоли со шпинатом и рикоттой", shortName: null, minutes: 14 },
    ],
  },
  {
    catalogPath: ["Супы"],
    category: demoPositionCategories.soup,
    positions: [
      { name: "Английский томатный суп", shortName: "Томатный суп", minutes: null },
      { name: "Борщ Сибирский с фрикадельками", shortName: "Борщ с фрикадельками", minutes: null },
      { name: "Грибная похлебка с гренками", shortName: "Грибная похлёбка", minutes: null },
      { name: "Суп «Том ям»", shortName: "Том ям", minutes: 16 },
      { name: "Уха по-фински", shortName: null, minutes: null },
      { name: "Солянка сборная мясная", shortName: null, minutes: null },
      { name: "Куриный суп с лапшой", shortName: null, minutes: 8 },
      { name: "Рассольник с перловкой", shortName: null, minutes: null },
    ],
  },
].flatMap(({ catalogPath, category, positions }) =>
  positions.map((position) => ({ ...position, catalogPath, category }))
).sort((a, b) => a.name.localeCompare(b.name, "ru"));
