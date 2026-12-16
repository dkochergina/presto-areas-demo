"use strict";

const areaDialog = (() => {
  const dialog = document.querySelector("#area-dialog");
  const form = dialog.querySelector("form");
  const heading = document.querySelector("#area-dialog-heading");
  const name = document.querySelector("#area-dialog-name");
  const minutes = document.querySelector("#area-dialog-minutes");
  const salesPoints = document.querySelector("#area-dialog-sales-points");
  const salesCount = document.querySelector("#area-dialog-sales-count");
  const salesMode = form.elements["sales-points"];
  const error = dialog.querySelector(".area-dialog__error");
  const errorInstruction = error.querySelector(".area-dialog__error-instruction");
  const linkLine = error.querySelector(".area-dialog__error-link");
  const existingAreaLink = linkLine.querySelector("a");
  let editedArea;
  let returnFocus;

  function clearDuplicateError() {
    error.hidden = true;
    name.removeAttribute("aria-invalid");
    name.removeAttribute("aria-describedby");
  }

  function validateName() {
    const key = name.value.trim().toLocaleLowerCase("ru");
    const match = demoAreas.find((area) => area !== editedArea && area.name.trim().toLocaleLowerCase("ru") === key);
    if (!match) {
      clearDuplicateError();
      return true;
    }

    linkLine.hidden = !match.cardAvailable;
    if (match.cardAvailable) {
      errorInstruction.textContent = "другое название или откройте";
      existingAreaLink.href = `#${match.id}`;
      existingAreaLink.textContent = `«${match.name}»`;
    } else {
      errorInstruction.textContent = "другое название.";
      existingAreaLink.removeAttribute("href");
      existingAreaLink.textContent = "";
    }
    name.setAttribute("aria-invalid", "true");
    name.setAttribute("aria-describedby", "area-dialog-name-error");
    error.hidden = false;
    return false;
  }

  function open(area, focusAfterClose = document.activeElement, { focusField = "name" } = {}) {
    editedArea = area;
    heading.textContent = area ? "Редактировать участок" : "Создать участок";
    name.value = area?.name ?? "";
    minutes.value = area ? (area.minutes ?? "") : 180;
    salesPoints.hidden = Boolean(area);
    salesCount.textContent = demoSalesPoints.length;
    salesMode.value = "all";
    clearDuplicateError();
    returnFocus = focusAfterClose;
    const field = focusField === "minutes" ? minutes : name;
    name.autofocus = field === name;
    minutes.autofocus = field === minutes;
    dialog.showModal();
    field.focus({ preventScroll: true });
    if (field === name) name.setSelectionRange(name.value.length, name.value.length);
  }

  name.addEventListener("input", clearDuplicateError);
  name.addEventListener("blur", validateName);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateName() || !form.reportValidity()) return;
    const areaName = name.value.trim();
    if (!areaName) {
      name.focus();
      return;
    }

    dialog.dispatchEvent(new CustomEvent("area-save", {
      detail: {
        area: editedArea,
        name: areaName,
        minutes: minutes.value === "" ? null : minutes.valueAsNumber,
        addAllSalesPoints: !editedArea && salesMode.value === "all",
      },
    }));
    dialog.close();
  });

  error.querySelector("button").addEventListener("click", () => {
    error.hidden = true;
    name.removeAttribute("aria-describedby");
    name.focus({ preventScroll: true });
  });
  existingAreaLink.addEventListener("click", () => dialog.close());
  dialog.querySelector(".area-dialog__close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => returnFocus?.focus({ preventScroll: true }));

  return { open };
})();
