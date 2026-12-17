"use strict";

function createSalesPointsFilter(trigger) {
  const panel = document.createElement("div");
  panel.id = "sales-points-filter";
  panel.className = "sales-points-filter";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "sales-points-filter-heading");
  panel.hidden = true;
  panel.innerHTML = `
    <header class="sales-points-filter__header">
      <h2 id="sales-points-filter-heading">
        <img src="assets/sales-point-filter-heading.svg" width="14" height="14" alt="">
        <span>Фильтр</span>
      </h2>
      <button type="button" class="sales-points-filter__close" aria-label="Закрыть фильтр">
        <img src="assets/sales-point-filter-close.svg" width="12" height="12" alt="">
      </button>
    </header>
    <div class="sales-points-filter__quick">
      <button type="button" aria-disabled="true" tabindex="-1">Все регионы</button>
      <button type="button" aria-disabled="true" tabindex="-1">Вся компания</button>
    </div>
    <div class="sales-points-filter__available">
      <h3>Можно отобрать</h3>
      <div class="sales-points-filter__options">
        <button type="button" aria-disabled="true" tabindex="-1">Проблемы с оборудованием</button>
        <button type="button" aria-disabled="true" tabindex="-1">Склад</button>
        <button type="button" aria-disabled="true" tabindex="-1">Уведомления</button>
      </div>
    </div>`;

  const dismiss = panel.querySelector(".sales-points-filter__close");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", panel.id);
  trigger.setAttribute("aria-expanded", "false");
  dismiss.addEventListener("click", () => {
    close();
    trigger.focus({ preventScroll: true });
  });

  function open() {
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    dismiss.focus({ preventScroll: true });
  }

  function close() {
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  }

  return { panel, open, close };
}
