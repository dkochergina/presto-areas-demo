"use strict";

function renderGroupedPositions(body, positions, mode, expandedGroups, renderPositionRow, onToggle) {
  const { icon } = prestoComponents;
  const byCategory = mode === "category";
  const groupType = byCategory ? "категорию" : "папку";
  const orderedPositions = byCategory
    ? [...positions].sort((a, b) => a.category.order - b.category.order)
    : positions;
  const sections = new Map();
  for (const position of orderedPositions) {
    const path = byCategory ? position.category.sectionPath : [];
    const key = JSON.stringify(path);
    if (!sections.has(key)) sections.set(key, { path, folders: new Map(), positions: [] });
    let parent = sections.get(key);
    const groupPath = byCategory ? [position.category.name] : position.catalogPath;
    for (const [level, name] of groupPath.entries()) {
      if (!parent.folders.has(name)) {
        const groupKey = JSON.stringify([path, groupPath.slice(0, level + 1)]);
        parent.folders.set(name, { name, key: groupKey, count: 0, folders: new Map(), positions: [] });
      }
      parent = parent.folders.get(name);
      parent.count += 1;
    }
    parent.positions.push(position);
  }

  const rows = [];

  function updateVisibility() {
    for (const { row, parent } of rows) {
      row.hidden = Boolean(parent && (parent.row.hidden || !parent.expanded));
    }
  }

  function renderSectionPath(path) {
    const row = body.insertRow();
    row.className = "position-section";
    const cell = row.insertCell();
    cell.colSpan = 3;
    const crumbs = document.createElement("div");
    crumbs.className = "position-section__path";
    for (const name of path) {
      const crumb = document.createElement("span");
      crumb.textContent = name;
      crumbs.append(crumb);
    }
    cell.append(crumbs);
  }

  function folderAction(kind, label, graphic) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `position-group__action position-group__action--${kind}`;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-disabled", "true");
    button.tabIndex = -1;
    button.append(graphic);
    return button;
  }

  function renderBranch(branch, depth, parent) {
    const folders = Array.from(branch.folders.values());
    if (!byCategory) folders.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    for (const folder of folders) {
      const row = body.insertRow();
      row.className = "position-group";
      row.style.setProperty("--position-group-indent", `${depth * 20}px`);
      const state = { row, parent, expanded: expandedGroups.has(folder.key) };
      rows.push(state);

      const cell = row.insertCell();
      cell.className = "position-group__cell";
      cell.colSpan = 3;
      const content = document.createElement("div");
      content.className = "position-group__content";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "position-group__button";
      button.setAttribute("aria-expanded", String(state.expanded));
      const checkbox = document.createElement("span");
      checkbox.className = "row-checkbox";
      checkbox.setAttribute("aria-hidden", "true");
      const name = document.createElement("span");
      name.className = "position-group__name";
      name.textContent = folder.name;
      const count = document.createElement("span");
      count.className = "position-group__count";
      count.textContent = `(${folder.count})`;
      button.append(checkbox, name, count);
      const open = folderAction("open", `Открыть ${groupType} ${folder.name}`, icon("positions-catalog-open", 11, 12));
      const remove = folderAction("delete", `Удалить ${groupType} ${folder.name}`, icon("row-delete", 17, 14));
      cell.addEventListener("click", (event) => {
        if (event.target.closest(".position-group__action")) return;
        state.expanded = !state.expanded;
        if (state.expanded) expandedGroups.add(folder.key);
        else expandedGroups.delete(folder.key);
        button.setAttribute("aria-expanded", String(state.expanded));
        updateVisibility();
        onToggle();
      });
      content.append(button, open, remove);
      cell.append(content);
      renderBranch(folder, depth + 1, state);
    }

    for (const position of branch.positions) {
      const row = body.insertRow();
      row.style.setProperty("--position-group-indent", `${depth * 20}px`);
      renderPositionRow(row, position);
      rows.push({ row, parent });
    }
  }

  const root = sections.get("[]");
  if (root) renderBranch(root, 0, null);
  for (const section of sections.values()) {
    if (!section.path.length) continue;
    renderSectionPath(section.path);
    renderBranch(section, 0, null);
  }
  updateVisibility();
}
