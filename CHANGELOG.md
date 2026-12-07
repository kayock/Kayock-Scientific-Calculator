# Changelog

Versions below are the qualified snapshots kept from Ubuntu Station. Commit dates are the dates those snapshots were imported for publication. They are not reconstructed development timestamps.

## v1.1.1

- Integrated the scientific keypad into the calculator section and enlarged the responsive keys.
- Corrected the closing-parenthesis key. In v1.1.0 that key was labeled `(`.
- Left `calculator.js`, `ui.js`, and the regression tests unchanged from v1.1.0.
- The page title and footer identify this release as v1.1.1.

Verification of this published tree, using `node --test test_calculator.js test_ui.js`: 81 passed, 0 failed.

The screenshots were captured from this release in a browser. They were not part of the Station file set.

## v1.1.0

- Added the dark Kayock interface, light mode, responsive keypad, memory, history, and copy controls.
- Added simultaneous binary, octal, decimal, and hexadecimal displays.
- Added UTF-8 encode and decode in hexadecimal, binary, and decimal.
- Kept the v1.0.0 calculation engine. The only test-file difference from v1.0.0 is a trailing newline.

## v1.0.0

- First qualified calculator: scientific expressions, base conversion, and UTF-8 encoding and decoding.
- Browser page, calculation engine, regression tests, and the original short readme.
