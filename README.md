# AcademicOS

AcademicOS is a lightweight, browser-based academic workspace. It helps students organise programmes, academic years, courses and assessments, then calculate continuous assessment, final grades and GPA.

## Getting started

This is a static website; there is no build step or package installation.

1. Clone or download the repository.
2. Serve the repository root with a local static HTTP server (for example, VS Code Live Server).
3. Open `index.html`.
4. Use the Programs page to create a programme and add academic years and courses.

Serving over HTTP is recommended over opening files directly, because browser storage and some browser APIs behave differently for `file://` pages.

## Project layout

| Path | Responsibility |
| --- | --- |
| `index.html` | Programme library and app entry point |
| `program.html` | One programme, its academic years and courses |
| `course.html` | Course summary, CA method, assignments, tests and exam |
| `settings.html` | Profile and grading-scale settings |
| `diagnostics.html` | Read-only checks for core modules and browser support |
| `css/style.css` | Shared visual system and responsive page styles |
| `js/datastore.js` | The only module that reads or writes browser local storage |
| `js/grading.js` | Grading-scale defaults and customisation |
| `js/utils.js` | Shared formatting, validation and small helpers |
| `js/years.js`, `js/programs.js`, `js/courses.js`, `js/assessments.js` | Domain rules and data operations |
| `js/calculations.js` | CA, exam, final-grade and GPA calculations |
| `js/app.js` | Shared startup, navigation and dialogs |
| `js/ui-*.js` | Page-specific rendering and user interaction |
| `docs/SRS.md`, `docs/SDD.md`, `docs/CODEBASE.md` | Requirements, design and codebase guidance |

## Architecture rules

- Keep calculations in `js/calculations.js`; do not duplicate grade or GPA formulas in UI files.
- Keep data validation and create/update/delete operations in domain modules, not in page rendering code.
- Keep all local-storage access inside `js/datastore.js`.
- Keep page-specific DOM work in the matching `js/ui-*.js` module.
- Use `textContent` for user-entered plain text. If building HTML strings, escape user-provided values with `Utils.escapeHtml`.
- Preserve the script dependency order documented at the bottom of each HTML page. A page should load a module only after its dependencies.
- Keep changes focused and avoid large refactors without regression tests.

## Data and privacy

AcademicOS currently stores a student's workspace in that browser's local storage. It does not currently provide account-based cloud sync. Clearing browser site data can remove the workspace, so users should not assume their records are backed up.

## Checks before a release

There is no automated build pipeline or package-based test suite yet. Before releasing a change:

1. Open `diagnostics.html` and confirm the checks pass.
2. Create a programme, add a course, add assignments and tests, and enter an exam result.
3. Check both pooled and weighted CA, including missing weights and partially marked assessments.
4. Check grade and GPA calculations with the active grading scale.
5. Check edit/delete flows and confirm existing data survives a page reload.
6. Check the homepage, programme page, course page and settings page at desktop and mobile widths.

## Search indexing

The public programme-library entry page is eligible for indexing. Workspace subpages and diagnostics are marked `noindex` because they are application screens, not public content pages. Search visibility still depends on the deployed public URL, crawler access and the hosting platform. Add a canonical URL and sitemap only after the production domain is fixed.