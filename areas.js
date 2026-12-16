"use strict";

{
  const { actionButton, icon, registryTable, searchField, switchControl } = prestoComponents;
  const areaRows = new Map();
  const listPage = document.querySelector("#areas-page");
  const cardPage = document.querySelector("#positions-page");
  const listSystemLink = document.querySelector("#areas-system-link");
  const cardActions = document.querySelector("#positions-system-actions");
  let visibleCard;
  const columns = [
    { title: "", width: 20 },
    { title: "Название", width: 433 },
    { title: "Позиции", width: 62, numeric: true },
    { title: "Точки подаж", width: 87, numeric: true },
    { title: "Готовность, мин", width: 106, numeric: true },
    { title: "", width: 64 },
  ];

  function setActive(area, active) {
    area.active = active;
    const row = areaRows.get(area.id);
    row.querySelector(".switch-control").checked = active;
    row.classList.toggle("area-row--inactive", !active);
  }

  function rowAction({ label, graphic, width, height, onClick }) {
    const button = document.createElement("button");
    button.className = `area-row__action area-row__action--${graphic}`;
    button.type = "button";
    button.setAttribute("aria-label", label);
    if (onClick) {
      button.addEventListener("click", onClick);
    } else {
      button.setAttribute("aria-disabled", "true");
      button.tabIndex = -1;
    }
    button.append(icon(graphic, width, height));
    return button;
  }

  function areaRow(row, area) {
    areaRows.set(area.id, row);
    row.className = "area-row";
    row.classList.toggle("area-row--inactive", !area.active);
    const selection = row.insertCell();
    selection.className = "area-row__selection";
    const checkbox = document.createElement("span");
    checkbox.className = "row-checkbox";
    checkbox.setAttribute("aria-hidden", "true");
    selection.append(checkbox);

    const name = document.createElement("th");
    name.scope = "row";
    const title = document.createElement(area.cardAvailable ? "a" : "span");
    title.className = "area-row__name";
    title.textContent = area.name;
    if (area.cardAvailable) {
      title.href = `#${area.id}`;
      row.addEventListener("click", (event) => {
        if (!event.target.closest("a, button, input, .area-row__actions")) location.hash = title.hash;
      });
    }
    name.append(title);
    row.append(name);

    for (const value of [area.positions, area.locations, area.minutes]) {
      const cell = row.insertCell();
      cell.className = "registry-table__number";
      cell.classList.toggle("registry-table__empty", value === null);
      cell.textContent = value ?? "-";
    }
    const switchCell = row.insertCell();
    switchCell.className = "area-row__switch";
    const control = switchControl({ label: area.name, checked: area.active });
    control.addEventListener("change", () => setActive(area, control.checked));
    const actions = document.createElement("span");
    actions.className = "area-row__actions";
    actions.append(
      rowAction({ label: `Удалить: ${area.name}`, graphic: "row-delete", width: 17, height: 14 }),
      rowAction({ label: `Редактировать: ${area.name}`, graphic: "row-edit", width: 15, height: 16,
        onClick: () => areaDialog.open(area, control) }),
    );
    switchCell.append(control, actions);
  }

  const listSearch = searchField({ placeholder: "Найти", autofocus: true });
  document.querySelector("#areas-toolbar").append(
    actionButton({ label: "Участок", graphic: icon("add", 17, 17),
      onClick: (event) => areaDialog.open(null, event.currentTarget) }),
    listSearch,
  );
  const sortedAreas = [...demoAreas].sort((a, b) => a.name.localeCompare(b.name, "ru"));
  const list = registryTable({ columns, label: "Участки", rows: sortedAreas, renderRow: areaRow });
  document.querySelector("#areas-registry").append(list);

  function placeAreaRow(row, name) {
    const body = list.tBodies[0];
    const next = Array.from(body.rows).find((candidate) =>
      candidate !== row && name.localeCompare(candidate.cells[1].textContent, "ru") < 0);
    if (row.parentElement !== body || row.nextElementSibling !== (next ?? null)) {
      body.insertBefore(row, next ?? null);
    }
  }

  document.querySelector("#area-dialog").addEventListener("area-save", ({ detail }) => {
    const { area, name, minutes, addAllSalesPoints } = detail;
    if (area) {
      area.name = name;
      area.minutes = minutes;
      const row = areaRows.get(area.id);
      row.querySelector(".area-row__name").textContent = name;
      row.querySelector(".switch-control").setAttribute("aria-label", name);
      row.querySelector(".area-row__action--row-delete").setAttribute("aria-label", `Удалить: ${name}`);
      row.querySelector(".area-row__action--row-edit").setAttribute("aria-label", `Редактировать: ${name}`);
      row.cells[4].textContent = minutes ?? "-";
      row.cells[4].classList.toggle("registry-table__empty", minutes === null);
      placeAreaRow(row, name);
      visibleCard?.updateDetails();
      return;
    }

    const salesPoints = addAllSalesPoints
      ? demoSalesPoints.map(({ name, city, address }) => ({
          name, city, address, warehouse: null, equipment: [], notification: "Не отправлять", active: true,
        }))
      : [];
    const newArea = {
      id: crypto.randomUUID(), name, minutes, positions: null,
      locations: salesPoints.length, salesPoints, active: true, cardAvailable: true,
    };
    demoAreas.push(newArea);
    const row = document.createElement("tr");
    areaRow(row, newArea);
    placeAreaRow(row, name);
    location.hash = newArea.id;
  });

  function showRoute() {
    cardPage.querySelector(":popover-open")?.hidePopover();
    const [areaId, tab] = location.hash.slice(1).split("/");
    const area = demoAreas.find(({ id, cardAvailable }) => areaId === id && cardAvailable);
    listPage.hidden = Boolean(area);
    listSystemLink.hidden = Boolean(area);
    cardPage.hidden = !area;
    cardActions.hidden = !area;
    if (!area) document.title = "Участки · Presto";
    visibleCard = area ? createPositionsPage(area, (active) => setActive(area, active), (count) => {
      area.locations = count;
      areaRows.get(area.id).cells[3].textContent = count;
    }, tab) : null;
    (visibleCard?.search ?? listSearch).focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", showRoute);
  if (location.hash) showRoute();
}
