"use strict";

function createSalesPointsPanel(area, onCountChange) {
  const { actionButton, icon, registryEmptyState, registryTable, searchField, switchControl } = prestoComponents;
  const points = area.salesPoints ??= area.id === "hot-dishes" ? createDemoSalesPoints() : [];
  const columns = [
    { title: "Название, адрес", width: 198 },
    { title: "Склад", width: 160 },
    { title: "", width: 24 },
    { title: "Оборудование", width: 200 },
    { title: "Уведомления", width: 190 },
  ];
  let editingRow;

  function line(text) {
    const node = document.createElement("span");
    node.className = "sales-point__text";
    node.textContent = text;
    return node;
  }

  function button(className, label, graphic, onClick) {
    const node = document.createElement("button");
    node.className = className;
    node.type = "button";
    node.setAttribute("aria-label", label);
    node.append(graphic);
    if (onClick) node.addEventListener("click", onClick);
    else node.disabled = true;
    return node;
  }

  function iconButton(kind, label, size, onClick) {
    return button(`sales-point__icon sales-point__${kind}`, label, icon(`sales-point-${kind}`, size, size), onClick);
  }

  function popupTrigger(node, kind = "dialog") {
    node.setAttribute("aria-haspopup", kind);
    node.setAttribute("aria-expanded", "false");
    node.setAttribute("aria-controls", "sales-point-popup");
    node.setAttribute("popovertarget", "sales-point-popup");
    node.addEventListener("click", (event) => event.preventDefault());
    return node;
  }

  function mutationControl(node) {
    node.dataset.salesMutation = "";
    return node;
  }

  function syncMutationControls() {
    for (const control of table.querySelectorAll("[data-sales-mutation]")) {
      control.disabled = Boolean(editingRow && control.closest(".sales-point") !== editingRow);
    }
  }

  function tag(device, onRemove) {
    const node = document.createElement("span");
    node.className = "sales-point__tag";
    node.append(line(device.name));
    if (onRemove) {
      node.append(button("sales-point__clear", `Удалить оборудование: ${device.name}`,
        icon("sales-point-clear", 16, 16), onRemove));
    } else {
      node.classList.add("sales-point__tag--read-only");
    }
    return node;
  }

  function renderRow(row, point) {
    row.className = "sales-point";
    const name = document.createElement("th");
    name.className = "sales-point__name";
    name.scope = "row";
    const checkbox = document.createElement("span");
    checkbox.className = "row-checkbox";
    checkbox.setAttribute("aria-hidden", "true");
    const details = document.createElement("div");
    details.className = "sales-point__details";
    details.append(line(`${point.city} • ООО «Мили»`), line(point.address));
    name.append(checkbox, line(point.name), details);
    row.append(name);

    const warehouse = row.insertCell();
    warehouse.className = "sales-point__field-cell sales-point__field-cell--warehouse";
    const warehouseField = document.createElement("div");
    warehouseField.className = "sales-point__field";
    const warehouseValue = document.createElement("span");
    warehouseValue.className = "sales-point__field-value";
    const warehouseName = line("");
    const clearWarehouse = mutationControl(button("sales-point__field-icon sales-point__clear sales-point__field-clear",
      `Удалить склад: ${point.name}`, icon("sales-point-clear", 16, 16), () => {
        if (changeValues({ warehouse: null })) focusSave();
      }));
    const warehouseSelector = icon("sales-point-warehouse-selector", 16, 16);
    warehouseSelector.className = "sales-point__field-icon sales-point__field-selector sales-point__field-selector--warehouse";
    warehouseValue.append(warehouseName, clearWarehouse);
    warehouseField.append(warehouseValue, warehouseSelector);
    warehouse.append(warehouseField);

    const indicator = row.insertCell();
    indicator.className = "sales-point__indicator";
    const warning = popupTrigger(iconButton("warning", "Проблемы с печатью на оборудовании", 16, showWarnings));
    indicator.append(warning);

    const equipment = row.insertCell();
    equipment.className = "sales-point__equipment";
    const addEquipment = iconButton("equipment-add", "Добавить оборудование", 16);
    const more = popupTrigger(iconButton("more", "Всё оборудование", 16, showEquipment));

    const notification = row.insertCell();
    notification.className = "sales-point__field-cell sales-point__field-cell--notification";
    const notificationName = line("");
    const notificationSelector = icon("sales-point-notification-selector", 16, 16);
    notificationSelector.className = "sales-point__field-icon sales-point__field-selector sales-point__field-selector--notification";
    const notificationField = mutationControl(popupTrigger(
      button("sales-point__field sales-point__notification", "", notificationName, showNotifications), "menu"));
    notificationField.append(notificationSelector);

    const actions = document.createElement("div");
    actions.className = "sales-point__actions";
    const active = mutationControl(switchControl({ label: `Активность точки: ${point.name}`, checked: point.active }));
    active.addEventListener("change", () => {
      point.active = active.checked;
      row.classList.toggle("sales-point--inactive", !point.active);
    });
    const remove = mutationControl(button("sales-point__icon sales-point__delete-row", `Удалить точку: ${point.name}`,
      icon("row-delete", 17, 14), () => {
        points.splice(points.indexOf(point), 1);
        row.remove();
        updateEmptyState();
        onCountChange(points.length);
        updateScroll();
        (points.length ? search : panel).focus({ preventScroll: true });
      }));
    const save = button("sales-point__icon sales-point__save", `Сохранить: ${point.name}`,
      icon("area-dialog-check", 14, 11), () => finishEditing(true));
    const cancel = button("sales-point__icon sales-point__cancel", `Отменить: ${point.name}`,
      icon("position-edit-cancel", 9, 9), () => finishEditing(false));
    actions.append(remove, active, save, cancel);
    notification.append(notificationField, actions);

    let draft;
    const values = () => draft ?? point;
    const canEdit = () => !editingRow || editingRow === row;

    function changeValues(changes) {
      if (!canEdit()) return false;
      const { warehouse, equipment, notification } = values();
      const next = { warehouse, equipment, notification, ...changes };
      const changed = next.warehouse !== point.warehouse || next.equipment !== point.equipment
        || next.notification !== point.notification;
      draft = changed ? next : null;
      editingRow = draft ? row : null;
      showEditing();
      refreshValues();
      syncMutationControls();
      return true;
    }

    function showEditing() {
      row.classList.toggle("sales-point--editing", Boolean(draft));
      remove.hidden = active.hidden = Boolean(draft);
      save.hidden = cancel.hidden = !draft;
    }

    function finishEditing(keepChanges) {
      popup.close();
      if (keepChanges) Object.assign(point, draft);
      draft = null;
      editingRow = null;
      showEditing();
      refreshValues();
      syncMutationControls();
      notificationField.focus({ preventScroll: true });
    }

    function revealActions() {
      const overflow = actions.getBoundingClientRect().bottom - records.getBoundingClientRect().bottom;
      if (overflow > 0) records.scrollTop += overflow;
    }

    function focusSave() {
      revealActions();
      save.focus({ preventScroll: true });
    }

    function removeDevice(device) {
      return changeValues({ equipment: values().equipment.filter((item) => item !== device) });
    }

    function renderEquipment() {
      const devices = values().equipment;
      const visible = devices.slice(0, 2);
      const lines = visible.map((device, index) => {
        const node = document.createElement("div");
        node.className = "sales-point__equipment-line";
        node.classList.toggle("sales-point__equipment-line--top", index === 0 && visible.length > 1);
        const equipmentTag = tag(device, () => {
          if (removeDevice(device)) focusSave();
        });
        mutationControl(equipmentTag.querySelector(".sales-point__clear"));
        node.append(equipmentTag);
        return node;
      });
      if (!lines.length) {
        const node = document.createElement("div");
        node.className = "sales-point__equipment-line";
        const empty = line("-");
        empty.classList.add("sales-point__equipment-empty");
        node.append(empty);
        lines.push(node);
      }
      const last = lines.at(-1);
      if (devices.length > 2) last.append(more);
      last.append(addEquipment);
      equipment.replaceChildren(...lines);
      fitEquipmentLabels(equipment);
    }

    function refreshValues() {
      const current = values();
      warehouseName.textContent = current.warehouse ?? "-";
      warehouseName.classList.toggle("sales-point__field-placeholder", current.warehouse === null);
      clearWarehouse.hidden = current.warehouse === null;
      notificationName.textContent = current.notification;
      notificationField.setAttribute("aria-label", `Уведомления: ${current.notification}`);
      warning.hidden = !current.equipment.some(({ problem }) => problem);
      renderEquipment();
    }

    function showEquipment() {
      const list = document.createElement("div");
      list.className = "sales-point-popup__list";
      for (const device of values().equipment) {
        const item = tag(device, () => {
          if (!removeDevice(device)) return;
          const adjacent = item.nextElementSibling ?? item.previousElementSibling;
          if (!adjacent) {
            popup.close();
            focusSave();
            return;
          }
          adjacent.querySelector("button").focus({ preventScroll: true });
          item.remove();
          popup.position();
        });
        item.querySelector(".sales-point__clear").disabled = !canEdit();
        list.append(item);
      }
      popup.toggle(more, {
        kind: "equipment", title: "Оборудование", content: list, returnFocus: save,
      });
    }

    function showWarnings() {
      const list = document.createElement("div");
      list.className = "sales-point-popup__list sales-point-popup__list--problems";
      for (const device of values().equipment.filter(({ problem }) => problem)) {
        const item = document.createElement("div");
        item.className = "sales-point-popup__problem";
        const description = document.createElement("span");
        description.textContent = device.problem;
        item.append(tag(device), description);
        list.append(item);
      }
      popup.toggle(warning, {
        kind: "warning", title: "Отключена печать на\u00a0устройствах", content: list,
      });
    }

    function showNotifications() {
      if (!canEdit()) return;
      const current = values().notification;
      const choices = document.createElement("div");
      choices.className = "sales-point-popup__options";
      let focus;
      for (const { value, label } of salesPointNotifications) {
        const selected = value === current;
        const option = button("sales-point-popup__option", label,
          icon(selected ? "sales-point-notification-dot" : "sales-point-notification-dot-empty", 12, 12), () => {
            popup.close(true);
            if (value !== current && changeValues({ notification: value }) && draft) revealActions();
          });
        option.setAttribute("role", "menuitemradio");
        option.setAttribute("aria-checked", String(selected));
        option.tabIndex = -1;
        option.append(line(label));
        choices.append(option);
        if (selected) focus = option;
      }
      popup.toggle(notificationField, {
        kind: "notifications", title: "Уведомления", content: choices, focus,
      });
    }

    row.classList.toggle("sales-point--inactive", !point.active);
    showEditing();
    refreshValues();
  }

  const panel = document.createElement("div");
  panel.className = "registry registry--scrollable sales-points";
  panel.id = "sales-points-content";
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", "sales-points-tab");
  panel.tabIndex = -1;

  const controls = document.createElement("div");
  controls.className = "registry__scroll-controls sales-points__controls";
  const search = searchField({ placeholder: "Поиск по точкам" });
  search.classList.add("search-field--compact");
  const add = actionButton({ label: "Точка", graphic: icon("sales-point-add", 16, 16), variant: "filled" });
  add.disabled = true;
  const filterTrigger = iconButton("filter", "Фильтры", 24, () => filter.open());
  const filter = createSalesPointsFilter(filterTrigger);
  controls.append(search, add, filterTrigger);

  const records = document.createElement("div");
  records.className = "registry__scroll-records sales-points__records";
  records.id = "sales-points-records";
  records.tabIndex = 0;
  const emptyState = registryEmptyState({
    title: "Где работает участок",
    description: "Добавьте к участку точки продаж, в\u00a0которых он будет работать. Для каждой из них можно отдельно назначить склад, оборудование и настроить уведомления.",
    label: "Добавить точки",
    illustration: "sales-points-empty",
    size: 299,
  });
  panel.append(records, emptyState, filter.panel);
  const popup = createSalesPointPopup(panel, records);
  const updateScroll = addRegistryScrollbar(panel, records, {
    label: "Прокрутка таблицы точек продаж", rowHeight: 72,
  });
  const table = registryTable({ columns, label: "Точки продаж участка", rows: points, renderRow });
  records.append(controls, table);
  updateEmptyState();
  if (points.length) document.fonts.ready.then(() => fitEquipmentLabels(table));
  return { panel, search, updateScroll };

  function updateEmptyState() {
    records.hidden = points.length === 0;
    emptyState.hidden = !records.hidden;
    if (records.hidden) filter.close();
  }
}

function fitEquipmentLabels(container) {
  if (!container.isConnected) return;
  const measure = document.createElement("canvas").getContext("2d");
  if (!measure) return;

  for (const tag of container.querySelectorAll(".sales-point__tag")) {
    const [label, clear] = tag.children;
    if (label.classList.contains("sales-point__tag-label--truncated")) continue;
    const tagStyle = getComputedStyle(tag);
    const { fontSize, fontFamily, fontWeight, letterSpacing } = getComputedStyle(label);
    measure.font = `${fontWeight} ${fontSize} ${fontFamily}`;
    measure.letterSpacing = letterSpacing;
    const available = parseFloat(tagStyle.maxWidth) - parseFloat(tagStyle.paddingLeft)
      - parseFloat(tagStyle.paddingRight) - clear.firstChild.width;
    if (measure.measureText(label.textContent).width <= available) continue;

    const characters = Array.from(label.textContent);
    let shortened;
    do {
      characters.pop();
      shortened = `${characters.join("").trimEnd()}...`;
    } while (characters.length && measure.measureText(shortened).width > available);

    const preview = document.createElement("span");
    preview.className = "sales-point__tag-preview";
    preview.setAttribute("aria-hidden", "true");
    preview.textContent = shortened;
    label.classList.add("sales-point__tag-label--truncated");
    label.append(preview);
  }
}
