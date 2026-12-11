# Codebase guide

## How a page starts

Each HTML file declares its own markup and loads the shared modules it needs in dependency order. The inline startup catcher is intentionally loaded before application scripts so missing files and uncaught JavaScript errors can be reported.

The usual dependency flow is:

```text
datastore
  ├── grading
  ├── utils
  └── domain modules (years, programs, courses, assessments)
          └── calculations
                 └── app
                        └── page UI (ui-home, ui-program, ui-course, ui-settings)
```

The exact script list differs by page. Treat the script tags in each HTML file as the source of truth and update them deliberately when adding a dependency.

## Where a change belongs

- A new formula or change to a CA/GPA rule belongs in `js/calculations.js`, with a hand-calculated example added to diagnostics or a future automated test.
- A change to what makes a course, programme or assessment valid belongs in its domain module.
- A change to how a form, list or summary looks or behaves belongs in the corresponding `js/ui-*.js` file and HTML page.
- A change to persistence or data migration belongs in `js/datastore.js`.
- A global visual change belongs in `css/style.css`.

## Safe refactoring sequence

1. Identify the module's public functions and all callers.
2. Add or update a reproducible test case before changing behaviour.
3. Refactor one responsibility at a time; preserve existing public function names until callers are migrated.
4. Run diagnostics and the release checklist in the README.
5. Review desktop and mobile layouts before merging.

## Current maintenance opportunities

- Add an automated test runner for the pure domain and calculation modules.
- Consolidate the duplicated inline startup error catcher into a small shared script, while preserving its ability to report a missing script.
- Add a shared metadata partial/template strategy if the project adopts a build step; avoid introducing a build system solely to remove a few repeated tags.
- Consider extracting the UI HTML-string builders into smaller render helpers and adding focused tests for escaping.
- Introduce a schema migration path before changing the saved-data shape.

These are staged improvements, not prerequisites for the current static app to run.