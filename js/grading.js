/* ==========================================================================
   grading.js
   --------------------------------------------------------------------------
   Reads, validates and saves the user's grading scale. No screen code and no
   formulas live here. The scale is stored in DataStore and sorted by boundary.
   Must load AFTER datastore.js.
   ========================================================================== */

const Grading = (function () {
  const SAVE_FAILED = "Could not save the grading scale. Browser storage may be full or blocked.";

  function getScale() {
    const scale = DataStore.load().gradingScale;
    const bands = scale && Array.isArray(scale.bands) ? scale.bands : [
      { grade: "A+", minPercent: 86, gradePoint: 5.0 },
      { grade: "A", minPercent: 76, gradePoint: 4.0 },
      { grade: "B+", minPercent: 68, gradePoint: 3.0 },
      { grade: "B", minPercent: 62, gradePoint: 2.0 },
      { grade: "C+", minPercent: 56, gradePoint: 1.0 },
      { grade: "C", minPercent: 50, gradePoint: 0.0 },
      { grade: "D+", minPercent: 40, gradePoint: 0.0 },
      { grade: "D", minPercent: 0, gradePoint: 0.0 },
    ];
    return bands
      .map(function (band) {
        return { grade: band.grade, minPercent: band.minPercent, gradePoint: band.gradePoint };
      })
      .sort(function (a, b) { return b.minPercent - a.minPercent; });
  }

  function validate(bands) {
    const errors = [];
    if (!Array.isArray(bands) || bands.length < 2) {
      return ["Add at least two grade bands, including the 0% band."];
    }

    const grades = new Set();
    const minimums = new Set();
    let hasZero = false;

    bands.forEach(function (band, index) {
      const grade = String(band.grade === undefined ? "" : band.grade).trim();
      const minimum = Number(band.minPercent);
      const point = Number(band.gradePoint);

      if (!grade) errors.push("Row " + (index + 1) + ": enter a grade label.");
      else if (grade.length > 12) errors.push("Row " + (index + 1) + ": grade labels must be 12 characters or fewer.");
      else if (grades.has(grade.toLowerCase())) errors.push("Grade labels must be unique: " + grade + ".");
      grades.add(grade.toLowerCase());

      if (band.minPercent === "" || !Number.isFinite(minimum) || minimum < 0 || minimum > 100) {
        errors.push("Row " + (index + 1) + ": minimum percentage must be from 0 to 100.");
      } else {
        if (minimums.has(minimum)) errors.push("Minimum percentages must be unique: " + minimum + "%.");
        minimums.add(minimum);
        if (minimum === 0) hasZero = true;
      }

      if (band.gradePoint === "" || !Number.isFinite(point) || point < 0) {
        errors.push("Row " + (index + 1) + ": grade points must be zero or greater.");
      }
    });

    if (!hasZero) errors.push("One grade band must start at 0% so every result can receive a grade.");
    return errors;
  }

  function saveScale(bands) {
    const errors = validate(bands);
    if (errors.length) return { ok: false, errors: errors };

    const data = DataStore.load();
    data.gradingScale = {
      bands: bands.map(function (band) {
        return {
          grade: String(band.grade).trim(),
          minPercent: Number(band.minPercent),
          gradePoint: Number(band.gradePoint),
        };
      }).sort(function (a, b) { return b.minPercent - a.minPercent; }),
    };

    if (!DataStore.save(data)) return { ok: false, errors: [SAVE_FAILED] };
    return { ok: true, bands: getScale() };
  }

  function resetDefaults() {
    const data = DataStore.load();
    const defaults = [
      { grade: "A+", minPercent: 86, gradePoint: 5.0 },
      { grade: "A", minPercent: 76, gradePoint: 4.0 },
      { grade: "B+", minPercent: 68, gradePoint: 3.0 },
      { grade: "B", minPercent: 62, gradePoint: 2.0 },
      { grade: "C+", minPercent: 56, gradePoint: 1.0 },
      { grade: "C", minPercent: 50, gradePoint: 0.0 },
      { grade: "D+", minPercent: 40, gradePoint: 0.0 },
      { grade: "D", minPercent: 0, gradePoint: 0.0 },
    ];
    data.gradingScale = { bands: defaults };
    return DataStore.save(data);
  }

  return { getScale, validate, saveScale, resetDefaults };
})();
