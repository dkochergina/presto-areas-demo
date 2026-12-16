"use strict";

function createSalesPointPopup(panel, records) {
  const { icon } = prestoComponents;
  const popup = document.createElement("div");
  popup.id = "sales-point-popup";
  popup.className = "sales-point-popup";
  popup.setAttribute("popover", "auto");
  panel.append(popup);
  let anchor;
  let row;
  let listeners;
  let anchorOffset;
  let focusFallback;

  function close(restoreFocus = false) {
    if (!popup.matches(":popover-open")) return;
    const trigger = anchor.isConnected ? anchor : focusFallback;
    popup.hidePopover();
    if (restoreFocus) trigger?.focus({ preventScroll: true });
  }

  function position() {
    if (!anchor) return;
    const rowBounds = row.getBoundingClientRect();
    const liveBounds = anchor.getBoundingClientRect();
    if (liveBounds.width) {
      anchorOffset = {
        left: liveBounds.left - rowBounds.left, top: liveBounds.top - rowBounds.top,
        width: liveBounds.width, height: liveBounds.height,
      };
    }
    if (!anchorOffset) return;
    const { width, height } = anchorOffset;
    const triggerLeft = rowBounds.left + anchorOffset.left;
    const triggerTop = rowBounds.top + anchorOffset.top;
    const triggerBottom = triggerTop + height;
    const workspace = panel.closest(".workspace").getBoundingClientRect();
    const isMenu = popup.dataset.kind === "notifications";
    const gap = isMenu ? -1 : 3;
    const minX = Math.max(workspace.left, 0) + 6;
    const maxX = Math.min(workspace.right, document.documentElement.clientWidth) - 6;
    const minY = Math.max(workspace.top, 0) + 6;
    const maxY = Math.min(workspace.bottom, document.documentElement.clientHeight) - 6;
    const header = records.querySelector("thead").getBoundingClientRect();
    const centerY = triggerTop + height / 2;
    if (centerY < header.bottom || centerY > maxY) {
      close();
      return;
    }

    popup.style.maxWidth = `${Math.max(0, Math.min(352, maxX - minX))}px`;
    popup.style.removeProperty("--popup-surface-height");
    const natural = popup.getBoundingClientRect();
    const below = maxY - triggerBottom - gap;
    const above = triggerTop - minY - gap;
    const opensAbove = natural.height > below && (natural.height <= above || above > below);
    popup.dataset.side = opensAbove ? "above" : "below";
    const space = opensAbove ? above : below;
    if (natural.height > space) {
      popup.style.setProperty("--popup-surface-height", `${Math.max(0, space - (isMenu ? 0 : 8))}px`);
    }

    const centerX = triggerLeft + width / 2;
    const desiredLeft = isMenu ? triggerLeft - 14 : centerX - 18;
    const left = Math.max(minX, Math.min(desiredLeft, maxX - natural.width));
    const top = opensAbove ? triggerTop - gap - popup.getBoundingClientRect().height : triggerBottom + gap;
    popup.style.left = `${left}px`;
    popup.style.top = `${top}px`;
    popup.style.setProperty("--popup-nose-left", `${centerX - left}px`);
  }

  function toggle(trigger, { kind, title, content, focus, returnFocus }) {
    if (anchor === trigger) {
      close(true);
      return;
    }
    close();
    anchor = trigger;
    row = trigger.closest(".sales-point");
    focusFallback = returnFocus;
    row.classList.add("sales-point--popup-open");
    anchor.setAttribute("aria-expanded", "true");
    popup.dataset.kind = kind;
    popup.dataset.side = "below";
    popup.setAttribute("aria-label", title);
    const isMenu = kind === "notifications";
    popup.setAttribute("role", isMenu ? "menu" : "dialog");

    const surface = document.createElement("div");
    surface.className = "sales-point-popup__surface";
    surface.append(content);
    if (isMenu) {
      popup.replaceChildren(surface);
    } else {
      const nose = new Image();
      nose.alt = "";
      nose.className = "sales-point-popup__nose";
      nose.src = `assets/sales-point-nose-${kind}.svg`;
      const heading = document.createElement("h2");
      heading.className = "sales-point-popup__heading";
      heading.textContent = title;
      const dismiss = document.createElement("button");
      dismiss.className = "sales-point-popup__close";
      dismiss.type = "button";
      dismiss.setAttribute("aria-label", "Закрыть");
      dismiss.append(icon("sales-point-popup-close", 28, 28));
      dismiss.addEventListener("click", () => close(true));
      surface.prepend(heading);
      surface.append(dismiss);
      popup.replaceChildren(nose, surface);
      focus = dismiss;
    }

    popup.showPopover({ source: trigger });
    position();
    if (!anchor) return;
    focus?.focus({ preventScroll: true });
    listeners = new AbortController();
    const { signal } = listeners;
    records.addEventListener("scroll", position, { passive: true, signal });
    window.addEventListener("scroll", position, { passive: true, signal });
    window.addEventListener("resize", position, { signal });
  }

  popup.addEventListener("beforetoggle", (event) => {
    if (event.newState !== "closed") return;
    anchor?.setAttribute("aria-expanded", "false");
    row?.classList.remove("sales-point--popup-open");
    listeners?.abort();
    anchor = null;
    row = null;
    anchorOffset = null;
    focusFallback = null;
  });

  popup.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }
    if (popup.dataset.kind !== "notifications") return;
    const items = [...popup.querySelectorAll('[role="menuitemradio"]')];
    const index = items.indexOf(document.activeElement);
    if (index >= 0 && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      items[index].click();
      return;
    }
    const byKey = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    if (!Object.hasOwn(byKey, event.key)) return;
    event.preventDefault();
    items[byKey[event.key]].focus({ preventScroll: true });
  });

  popup.addEventListener("focusout", ({ relatedTarget }) => {
    if (anchor && relatedTarget && relatedTarget !== anchor && !popup.contains(relatedTarget)) close();
  });

  return { toggle, close, position };
}
