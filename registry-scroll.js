"use strict";

function addRegistryScrollbar(panel, records, { label, rowHeight }) {
  const rail = document.createElement("div");
  rail.className = "registry-scrollbar";
  rail.hidden = true;
  const thumb = document.createElement("div");
  thumb.className = "registry-scrollbar__thumb";
  thumb.setAttribute("role", "scrollbar");
  thumb.setAttribute("aria-label", label);
  thumb.setAttribute("aria-controls", records.id);
  thumb.setAttribute("aria-orientation", "vertical");
  thumb.setAttribute("aria-valuemin", "0");
  thumb.setAttribute("aria-valuemax", "100");
  rail.append(thumb);
  panel.append(rail);

  let drag;
  const scrollLimit = () => Math.max(0, records.scrollHeight - records.clientHeight);
  const thumbTravel = () => Math.max(0, rail.clientHeight - thumb.offsetHeight);

  function update() {
    const limit = scrollLimit();
    const offset = Math.max(0, Math.min(records.scrollTop, limit));
    const ratio = limit ? offset / limit : 0;
    panel.style.setProperty("--registry-scroll-lift", `${Math.min(offset, 4)}px`);
    panel.dataset.scrolled = String(offset > 0);
    panel.dataset.more = String(limit - offset > 0.5);
    rail.hidden = limit === 0;
    thumb.tabIndex = limit ? 0 : -1;
    thumb.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
    thumb.style.transform = `translateY(${ratio * thumbTravel()}px)`;
  }

  records.addEventListener("scroll", update, { passive: true });
  panel.addEventListener("pointerenter", update);

  thumb.addEventListener("pointerdown", (event) => {
    const travel = thumbTravel();
    if (event.button !== 0 || drag || travel === 0) return;
    event.preventDefault();
    drag = { id: event.pointerId, y: event.clientY, offset: records.scrollTop, scale: scrollLimit() / travel };
    rail.classList.add("registry-scrollbar--dragging");
    thumb.setPointerCapture(event.pointerId);
  });

  thumb.addEventListener("pointermove", (event) => {
    if (drag?.id === event.pointerId) records.scrollTop = drag.offset + (event.clientY - drag.y) * drag.scale;
  });

  thumb.addEventListener("lostpointercapture", (event) => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    rail.classList.remove("registry-scrollbar--dragging");
  });

  thumb.addEventListener("wheel", (event) => {
    if (event.ctrlKey) return;
    event.preventDefault();
    const units = [1, 17, records.clientHeight];
    records.scrollTop += event.deltaY * units[event.deltaMode];
  }, { passive: false });

  thumb.addEventListener("keydown", (event) => {
    const offsets = {
      ArrowUp: -rowHeight, ArrowDown: rowHeight,
      PageUp: -records.clientHeight, PageDown: records.clientHeight,
      Home: -records.scrollTop, End: scrollLimit() - records.scrollTop,
    };
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    records.scrollTop += offsets[event.key];
  });

  return update;
}
