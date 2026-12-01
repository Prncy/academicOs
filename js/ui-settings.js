/* ==========================================================================
   ui-settings.js
   --------------------------------------------------------------------------
   Grading-scale settings screen. All validation and persistence are handled
   by Grading; this file only renders controls and reports the result.
   Must load AFTER app.js and grading.js.
   ========================================================================== */

const SettingsUI = (function () {
  const el = App.getEl;
  let bands = [];

  function makeField(value, label, type) {
    const input = document.createElement("input");
    input.type = type;
    input.value = String(value);
    input.setAttribute("aria-label", label);
    if (type === "number") input.step = "any";
    return input;
  }

  function renderRows() {
    const list = el("grade-rows");
    list.replaceChildren();

    bands.forEach(function (band, index) {
      const row = document.createElement("div");
      row.className = "grade-row";
      row.dataset.index = String(index);

      const gradeCell = document.createElement("div");
      gradeCell.className = "grade-cell";
      const grade = makeField(band.grade, "Grade label", "text");
      grade.maxLength = 12;
      gradeCell.appendChild(grade);

      const minimumCell = document.createElement("div");
      minimumCell.className = "grade-cell";
      const minimum = makeField(band.minPercent, "Minimum percentage", "number");
      minimum.min = "0";
      minimum.max = "100";
      minimumCell.appendChild(minimum);

      const pointCell = document.createElement("div");
      pointCell.className = "grade-cell";
      const point = makeField(band.gradePoint, "Grade points", "number");
      point.min = "0";
      pointCell.appendChild(point);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn-danger btn-small";
      remove.textContent = "Remove";
      remove.addEventListener("click", function () {
        bands.splice(index, 1);
        renderRows();
      });

      row.append(gradeCell, minimumCell, pointCell, remove);
      list.appendChild(row);
    });
  }

  function readRows() {
    return Array.prototype.map.call(el("grade-rows").children, function (row) {
      const inputs = row.querySelectorAll("input");
      return {
        grade: inputs[0].value,
        minPercent: inputs[1].value,
        gradePoint: inputs[2].value,
      };
    });
  }

  function showErrors(errors) {
    const box = el("grading-errors");
    box.replaceChildren();
    box.hidden = errors.length === 0;
    errors.forEach(function (message) {
      const item = document.createElement("li");
      item.textContent = message;
      box.appendChild(item);
    });
  }

  function loadScale() {
    bands = Grading.getScale();
    renderRows();
    showErrors([]);
  }

  function save() {
    const result = Grading.saveScale(readRows());
    if (!result.ok) {
      showErrors(result.errors);
      return;
    }
    bands = result.bands;
    renderRows();
    showErrors([]);
    el("grading-success").hidden = false;
    el("grading-success").textContent = "Grading scale saved. Course grades and GPA have been recalculated.";
  }

  function init() {
    loadScale();
    el("grade-add").addEventListener("click", function () {
      bands.push({ grade: "", minPercent: "", gradePoint: "" });
      renderRows();
      el("grading-success").hidden = true;
    });
    el("grade-form").addEventListener("submit", function (event) {
      event.preventDefault();
      el("grading-success").hidden = true;
      save();
    });
    el("grade-reset").addEventListener("click", function () {
      if (!window.confirm("Restore the default A–F grading scale? Your custom scale will be replaced.")) return;
      if (!Grading.resetDefaults()) {
        showErrors(["Could not restore defaults. Browser storage may be full or blocked."]);
        return;
      }
      loadScale();
      el("grading-success").hidden = false;
      el("grading-success").textContent = "Default grading scale restored.";
    });
  }

  init();
  return { loadScale };
})();
