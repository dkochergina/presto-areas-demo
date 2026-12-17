"use strict";

function createPositionsPage(area, onActiveChange, onSalesPointCountChange, tabFromRoute) {
  const { actionButton, icon, registryEmptyState, registryTable, searchField, switchControl } = prestoComponents;
  const section = document.querySelector("#positions-page");
  const sideActions = document.querySelector("#positions-system-actions");
  const positions = area.id === "hot-dishes" ? demoPositions : [];

  const top = document.createElement("header");
  const toolbar = document.createElement("div");
  toolbar.className = "workspace__toolbar positions-page__toolbar";
  toolbar.append(actionButton({ label: "Участок", graphic: icon("positions-area-add", 14, 14),
    variant: "outline", onClick: (event) => areaDialog.open(null, event.currentTarget) }));

  const heading = document.createElement("div");
  heading.className = "positions-page__heading";
  const areaTitle = document.createElement("h1");
  areaTitle.className = "positions-page__title";
  const back = document.createElement("a");
  back.className = "positions-page__back";
  back.href = "#";
  back.title = "Вернуться к списку участков";
  const title = document.createElement("span");
  back.append(icon("positions-back", 8, 15), title);
  areaTitle.append(back);
  heading.append(areaTitle);
  const readiness = document.createElement("button");
  readiness.className = "positions-page__readiness";
  readiness.type = "button";
  readiness.setAttribute("aria-haspopup", "dialog");
  readiness.setAttribute("aria-controls", "area-dialog");
  readiness.addEventListener("click", (event) => {
    areaDialog.open(area, event.currentTarget, { focusField: "minutes" });
  });
  heading.append(readiness);

  function tab(id, label, count) {
    const node = document.createElement("button");
    node.className = "area-tab";
    node.type = "button";
    node.id = `${id}-tab`;
    node.setAttribute("role", "tab");
    node.setAttribute("aria-controls", `${id}-content`);
    const caption = document.createElement("span");
    caption.className = "area-tab__label";
    caption.textContent = label;
    const counter = document.createElement("span");
    counter.className = "area-tab__counter";
    counter.textContent = count;
    counter.hidden = !count;
    node.append(caption, counter);
    return node;
  }

  const tabs = document.createElement("div");
  tabs.className = "positions-page__tabs";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Участок");
  const positionsTab = tab("positions", "Позиции", area.positions);
  const salesPointsTab = tab("sales-points", "Точки продаж", area.locations);
  tabs.append(positionsTab, salesPointsTab);
  heading.append(tabs);
  top.append(toolbar, heading);

  const panel = document.createElement("div");
  panel.className = "registry registry--scrollable positions-page__panel";
  panel.id = "positions-content";
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", "positions-tab");
  const controls = document.createElement("div");
  controls.className = "registry__scroll-controls positions-page__controls";
  const search = searchField({ placeholder: "Поиск по позициям" });
  search.classList.add("search-field--compact");
  const addPosition = actionButton({ label: "Позиция", graphic: icon("positions-add", 14, 14), variant: "filled" });
  const grouping = area.positionGrouping ?? "none";
  const expandedGroups = area.expandedPositionGroups ??= { catalog: new Set(), category: new Set() };
  controls.append(search, addPosition, ...createPositionsGrouping(grouping, (value) => {
    if (records.dataset.grouping === value) return;
    area.positionGrouping = value;
    renderPositions(value);
  }));

  const columns = [
    { title: "Название", width: 454 },
    { title: "Короткое название", width: 200 },
    { title: "Готовность, мин", width: 118, numeric: true },
  ];

  function showFieldValue(preview, value) {
    preview.textContent = value ?? "";
    preview.classList.toggle("position-field__preview--empty", preview.textContent === "");
  }

  function editableField(cell, label, value, startEditing, digitsOnly = false) {
    const preview = document.createElement("button");
    preview.type = "button";
    preview.className = "position-field position-field__preview";
    preview.setAttribute("aria-label", label);
    showFieldValue(preview, value);
    const input = document.createElement("input");
    input.type = "text";
    input.className = "position-field position-field__input";
    input.setAttribute("aria-label", label);
    input.autocomplete = "off";
    input.spellcheck = false;
    input.hidden = true;
    if (digitsOnly) {
      input.inputMode = "numeric";
      input.addEventListener("input", () => {
        const digits = input.value.replace(/[^0-9]/g, "");
        if (digits === input.value) return;
        const caret = input.value.slice(0, input.selectionStart).replace(/[^0-9]/g, "").length;
        input.value = digits;
        input.setSelectionRange(caret, caret);
      });
    }
    const field = { preview, input };
    preview.addEventListener("click", () => startEditing(field));
    cell.append(preview, input);
    return field;
  }

  function positionAction(kind, label, graphic, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `area-row__action position-row__action--${kind}`;
    button.setAttribute("aria-label", label);
    button.append(graphic);
    if (handler) {
      button.addEventListener("click", handler);
      button.hidden = true;
    } else {
      button.classList.add("area-row__action--row-delete");
      button.setAttribute("aria-disabled", "true");
      button.tabIndex = -1;
    }
    return button;
  }

  function renderPositionRow(row, position) {
    row.className = "position-row";
    const name = document.createElement("th");
    name.scope = "row";
    const checkbox = document.createElement("span");
    checkbox.className = "row-checkbox";
    checkbox.setAttribute("aria-hidden", "true");
    name.append(checkbox, position.name);
    row.append(name);
    const shortNameCell = row.insertCell();
    shortNameCell.className = "position-row__short-name";
    const minutesCell = row.insertCell();
    minutesCell.className = "registry-table__number position-row__minutes";
    const actions = document.createElement("span");
    actions.className = "area-row__actions position-row__actions";
    let activeField;

    function showEditor(editing) {
      row.classList.toggle("position-row--editing", editing);
      for (const { preview, input } of fields) {
        preview.hidden = editing;
        input.hidden = !editing;
      }
      remove.hidden = editing;
      save.hidden = !editing;
      cancel.hidden = !editing;
    }

    function startEditing(field) {
      activeField = field;
      shortName.input.value = position.shortName ?? "";
      minutes.input.value = position.minutes ?? "";
      showEditor(true);
      field.input.focus({ preventScroll: true });
      field.input.setSelectionRange(field.input.value.length, field.input.value.length);
      const scroller = row.closest(".positions-page__records");
      const overflow = actions.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom;
      if (overflow > 0) scroller.scrollTop += overflow;
    }

    function finishEditing(keepChanges) {
      if (keepChanges) {
        position.shortName = shortName.input.value || null;
        position.minutes = minutes.input.value || null;
        showFieldValue(shortName.preview, position.shortName);
        showFieldValue(minutes.preview, position.minutes);
      }
      showEditor(false);
      activeField.preview.focus({ preventScroll: true });
    }

    const shortName = editableField(shortNameCell, `Короткое название: ${position.name}`, position.shortName, startEditing);
    const minutes = editableField(minutesCell, `Готовность, мин: ${position.name}`, position.minutes, startEditing, true);
    const fields = [shortName, minutes];
    const remove = positionAction("delete", `Удалить: ${position.name}`, icon("row-delete", 17, 14));
    const save = positionAction("save", `Сохранить: ${position.name}`, icon("area-dialog-check", 14, 11),
      () => finishEditing(true));
    const cancel = positionAction("cancel", `Отменить: ${position.name}`, icon("position-edit-cancel", 9, 9),
      () => finishEditing(false));
    actions.append(remove, save, cancel);
    minutesCell.append(actions);
  }
  const records = document.createElement("div");
  records.className = "registry__scroll-records positions-page__records";
  records.id = "positions-records";
  records.tabIndex = 0;
  const table = registryTable({ columns, label: "Позиции участка", rows: [], renderRow: renderPositionRow });
  records.append(controls, table);
  panel.append(records);
  if (!positions.length) {
    records.hidden = true;
    panel.append(registryEmptyState({
      title: "Состав участка",
      description: "Соберите состав участка и используйте его в выбранных точках продаж. Чтобы добавить позиции, выберите их из каталога или создайте новые.",
      label: "Добавить позиции",
      illustration: "positions-empty",
      size: 300,
    }));
  }
  const updateScroll = addRegistryScrollbar(panel, records, {
    label: "Прокрутка таблицы позиций", rowHeight: 38,
  });
  const salesPoints = createSalesPointsPanel(area, (count) => {
    const counter = salesPointsTab.querySelector(".area-tab__counter");
    counter.textContent = count;
    counter.hidden = count === 0;
    onSalesPointCountChange(count);
  });
  const views = [
    { tab: positionsTab, panel, search, updateScroll },
    { tab: salesPointsTab, ...salesPoints },
  ];

  function focusTarget(view) {
    return view.search.closest("[hidden]") ? view.tab : view.search;
  }

  function selectView(activeView, updateRoute = true) {
    for (const view of views) {
      const selected = view === activeView;
      view.tab.setAttribute("aria-selected", String(selected));
      view.tab.tabIndex = selected ? 0 : -1;
      if (!selected) view.panel.querySelector(":popover-open")?.hidePopover();
      view.panel.hidden = !selected;
    }
    activeView.updateScroll();
    if (updateRoute) {
      const tabPath = activeView.tab === salesPointsTab ? "/sales-points" : "";
      history.replaceState(history.state, "", `#${area.id}${tabPath}`);
    }
  }

  for (const view of views) {
    view.tab.addEventListener("click", (event) => {
      if (view.tab.getAttribute("aria-selected") === "true") return;
      selectView(view);
      if (event.detail > 0) focusTarget(view).focus({ preventScroll: true });
    });
  }
  tabs.addEventListener("keydown", (event) => {
    const activeIndex = views.findIndex((view) => view.tab === event.target);
    const targetByKey = {
      ArrowLeft: 1 - activeIndex, ArrowRight: 1 - activeIndex, Home: 0, End: views.length - 1,
    };
    if (activeIndex === -1 || !Object.hasOwn(targetByKey, event.key)) return;
    event.preventDefault();
    const view = views[targetByKey[event.key]];
    selectView(view);
    view.tab.focus();
  });

  section.replaceChildren(top, panel, salesPoints.panel);

  function renderPositions(mode) {
    const body = table.tBodies[0];
    body.replaceChildren();
    records.dataset.grouping = mode;
    if (mode === "catalog" || mode === "category") {
      renderGroupedPositions(body, positions, mode, expandedGroups[mode], renderPositionRow, updateScroll);
    } else {
      for (const position of positions) renderPositionRow(body.insertRow(), position);
    }
    records.scrollTop = 0;
    updateScroll();
  }

  renderPositions(grouping);
  const initialView = tabFromRoute === "sales-points" ? views[1] : views[0];
  selectView(initialView, false);

  function sideAction(kind, label, graphic, onClick) {
    const button = document.createElement("button");
    button.className = `system-panel__item positions-side-action positions-side-action--${kind}`;
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.append(graphic);
    if (onClick) {
      button.addEventListener("click", onClick);
    } else {
      button.setAttribute("aria-disabled", "true");
      button.tabIndex = -1;
    }
    return button;
  }

  const active = switchControl({ label: area.name, checked: area.active });
  active.addEventListener("change", () => onActiveChange(active.checked));
  const activeSlot = document.createElement("div");
  activeSlot.className = "system-panel__item positions-side-action--switch";
  activeSlot.append(active);
  sideActions.replaceChildren(
    activeSlot,
    sideAction("link", "Ссылка", icon("link", 18, 18)),
    sideAction("history", "История изменений", icon("positions-history", 23, 19)),
    sideAction("edit", "Редактировать участок", icon("positions-edit", 17, 18),
      (event) => areaDialog.open(area, event.currentTarget)),
    sideAction("delete", "Удалить участок", icon("positions-side-delete", 20, 17)),
  );

  function updateDetails() {
    document.title = `${area.name} · Presto`;
    title.textContent = area.name;
    readiness.hidden = area.minutes === null;
    readiness.textContent = readiness.hidden ? "" : `Готовность: ${area.minutes} мин`;
    active.setAttribute("aria-label", area.name);
  }

  updateDetails();
  return { focusTarget: focusTarget(initialView), updateDetails };
}
