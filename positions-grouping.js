"use strict";

const positionGroupings = [
  { value: "none", label: "Без группировки" },
  { value: "catalog", label: "По каталогу" },
  { value: "category", label: "По категориям" },
];

function createPositionsGrouping(value, onChange) {
  const { icon } = prestoComponents;
  const trigger = document.createElement("button");
  trigger.className = "positions-page__grouping";
  trigger.type = "button";
  trigger.setAttribute("aria-haspopup", "menu");
  trigger.setAttribute("aria-controls", "positions-grouping-options");
  trigger.setAttribute("aria-expanded", "false");

  const caption = document.createElement("span");
  caption.className = "positions-page__grouping-label";
  const arrow = icon("positions-grouping", 12, 7);
  arrow.className = "positions-page__grouping-arrow";
  const hoverArrow = icon("positions-grouping-hover", 12, 7);
  hoverArrow.className = "positions-page__grouping-arrow positions-page__grouping-arrow--hover";
  trigger.append(caption, arrow, hoverArrow);

  const popup = document.createElement("div");
  popup.className = "positions-grouping-menu";
  popup.id = "positions-grouping-menu";
  popup.setAttribute("popover", "auto");
  trigger.setAttribute("popovertarget", popup.id);

  const menu = document.createElement("div");
  menu.className = "positions-grouping-menu__options";
  menu.id = "positions-grouping-options";
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", "Вид отображения позиций");

  const close = document.createElement("button");
  close.className = "positions-grouping-menu__close";
  close.type = "button";
  close.setAttribute("aria-label", "Закрыть меню");
  close.setAttribute("popovertarget", popup.id);
  close.setAttribute("popovertargetaction", "hide");
  close.append(icon("positions-grouping-close", 28, 28));

  const items = positionGroupings.map((option, index) => {
    const item = document.createElement("button");
    item.className = "positions-grouping-menu__item";
    item.type = "button";
    const text = document.createElement("span");
    text.textContent = option.label;
    item.append(text);
    item.setAttribute("role", "menuitemradio");
    item.tabIndex = -1;
    item.addEventListener("click", () => {
      select(index);
      onChange(option.value);
      popup.hidePopover();
      trigger.focus({ preventScroll: true });
    });
    return item;
  });

  function select(index) {
    const selected = positionGroupings[index];
    caption.textContent = selected.label;
    trigger.dataset.grouping = selected.value;
    items.forEach((item, i) => {
      item.setAttribute("aria-checked", String(i === index));
      item.autofocus = i === index;
    });
  }

  popup.addEventListener("beforetoggle", (event) => {
    const opening = event.newState === "open";
    trigger.setAttribute("aria-expanded", String(opening));
    if (opening) {
      const { left, top } = caption.getBoundingClientRect();
      popup.style.setProperty("--trigger-text-left", `${left + window.scrollX}px`);
      popup.style.setProperty("--trigger-text-top", `${top + window.scrollY}px`);
    }
  });

  menu.addEventListener("keydown", (event) => {
    const index = items.indexOf(document.activeElement);
    if (index < 0) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      items[index].click();
      return;
    }
    const direction = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    items[(index + direction + items.length) % items.length].focus({ preventScroll: true });
  });
  popup.addEventListener("focusout", (event) => {
    const next = event.relatedTarget;
    if (next && next !== trigger && !popup.contains(next) && popup.matches(":popover-open")) popup.hidePopover();
  });

  menu.append(...items);
  popup.append(menu, close);
  select(Math.max(0, positionGroupings.findIndex((option) => option.value === value)));
  return [trigger, popup];
}
