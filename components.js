"use strict";

const prestoComponents = (() => {
  function icon(name, width, height) {
    const image = new Image(width, height);
    image.src = `assets/${name}.svg`;
    image.alt = "";
    return image;
  }

  function actionButton({ label, graphic, onClick, variant }) {
    const button = document.createElement("button");
    button.className = "action-button";
    if (variant) button.classList.add(`action-button--${variant}`);
    button.type = "button";

    const iconSlot = document.createElement("span");
    iconSlot.className = "action-button__icon";
    iconSlot.append(graphic);

    const caption = document.createElement("span");
    caption.className = "action-button__caption";
    caption.textContent = label;
    button.append(iconSlot, caption);

    if (onClick) {
      button.addEventListener("click", onClick);
    } else {
      button.setAttribute("aria-disabled", "true");
      button.tabIndex = -1;
    }
    return button;
  }

  function searchField({ placeholder, autofocus = false }) {
    const input = document.createElement("input");
    input.className = "search-field";
    input.type = "search";
    input.placeholder = placeholder;
    input.autofocus = autofocus;
    input.setAttribute("aria-label", placeholder);
    return input;
  }

  function switchControl({ label, checked }) {
    const input = document.createElement("input");
    input.className = "switch-control";
    input.type = "checkbox";
    input.checked = checked;
    input.setAttribute("role", "switch");
    input.setAttribute("aria-label", label);
    return input;
  }

  function registryTable({ columns, label, rows, renderRow }) {
    const table = document.createElement("table");
    table.className = "registry-table";
    table.setAttribute("aria-label", label);
    const columnGroup = document.createElement("colgroup");
    table.append(columnGroup);
    const headings = table.createTHead().insertRow();

    for (const { title, width, numeric } of columns) {
      const column = document.createElement("col");
      column.style.width = `${width}px`;
      columnGroup.append(column);

      const heading = document.createElement("th");
      heading.scope = "col";
      heading.textContent = title;
      heading.classList.toggle("registry-table__number", Boolean(numeric));
      headings.append(heading);
    }

    const body = table.createTBody();
    for (const row of rows) renderRow(body.insertRow(), row);
    return table;
  }

  return { actionButton, icon, registryTable, searchField, switchControl };
})();
