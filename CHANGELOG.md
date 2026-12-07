# Changelog

## v1.3.0

- Added four independently toggled Cartesian graph layers, axis bounds, pan and zoom.
- Added numbered crossings and an inspector that shows each function's value.
- Checks both functions before marking a crossing and breaks paths at detected poles.
- Preserves the 3D Surface Lab, ordinary calculator, base conversion, and UTF-8 tools.

## v1.2.0

- Added the offline 3D Surface Lab with rotation, zoom, point probes, and
  self-contained SVG/PNG exports with equation, bounds and axis labels.
- Samples the interior of mesh cells and leaves gaps at undefined values and
  detected discontinuities. Sampled ranges are not global extrema.
- Preserves the calculator, programmer tools, and UTF-8 converter.

The v1.1.x and older entries below are the qualified snapshots kept from Ubuntu Station.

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
