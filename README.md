# Kayock Scientific Calculator

Offline scientific calculator with programmer utilities, exact integer base conversion, and UTF-8 encoding and decoding.

**Current version: v1.3.0**

Project owner: Eric Z Fox (Kayock).

## Features

- Scientific expressions with `+`, `-`, `*`, `/`, `^`, modulo, and parentheses
- Trigonometry: `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, in radians or degrees
- `ln`, `log`, `sqrt`, `abs`, `pi`, and `e`
- Right-associative powers and scientific notation such as `1e2` and `1.5e-3`
- Memory (`M+`, `M-`, `MR`, `MC`) and a calculation history
- Simultaneous binary, octal, decimal, and hexadecimal display
- Exact integer conversion through `BigInt`, including large signed values
- UTF-8 encode and decode in hexadecimal, binary, or decimal bytes
- Dark Kayock theme with a light-mode option, a responsive keypad, and keyboard use
- Layered 2D graphs with up to four equations, pan and zoom, and a numerical crossing inspector
- 3D Surface Lab with a rotatable plot, click/tap and typed-coordinate probes, and offline SVG/PNG export
- No install step and no network libraries

## Installation

Clone or download this repository and open `index.html` in a current desktop or mobile browser. The page is self-contained: it does not call a server and it does not load a CDN.

```bash
git clone https://github.com/kayock/Kayock-Scientific-Calculator.git
```

Then open `index.html`.

## Usage

1. Type an expression such as `sin(pi/2) + 2^3`, or build it with the keypad.
2. Choose **Radians** or **Degrees**, then press **Evaluate** or Enter.
3. The result is shown at the top and, when it is an integer, in binary, octal, decimal, and hexadecimal. Use the copy buttons to copy a base.
4. **Programmer Converter** converts a value between bases 2, 8, 10, and 16. A leading `-` is accepted for signed integers.
5. **UTF-8 Text Encoder/Decoder** encodes text to bytes or decodes bytes back to text. Choose Hex, Binary, or Decimal first.
6. `MC`, `MR`, `M+`, and `M-` operate on the calculator memory. History stays on the page until you clear the expression.

### Layered 2D Graphs

Open **Layered 2D Graphs**. Enter up to four formulas in x and click **Plot layers**.
The lettered checkboxes show or hide individual curves. Drag or use arrow keys to pan,
and use +/− to zoom. Click a numbered crossing or choose it in the list to compare the
two function values. **Parabola vs line** shows crossings at (−2, 4) and (2, 4).
**Pole vs zero** shows two separate branches, not a crossing.

Crossings are approximate and limited to the current window. The graph checks candidate
points on both functions and skips sampled or known discontinuities. A finite sample can
miss crossings, tangencies, and narrow gaps. Coincident sampled curves are flagged rather
than labeled with arbitrary crossing markers.

### 3D Surface Lab

Use **Open 3D Surface Lab**, enter a formula in x and y, choose the domain, then select
**Plot surface**. Drag to rotate, use +/− to zoom, and click a face to evaluate the formula
at the picked x/y. You can also type coordinates directly. SVG and PNG include the
equation, axis labels, domain, and sampled range. The plot and exports work offline.

The reported z limits are finite **samples**, not global extrema. Cells that hit an
undefined value or cross a detected discontinuity are left blank. Sampling can still
miss thin features and other discontinuities; use a finer mesh or a narrower window.
The axes are scaled independently to fit the view.

The calculation engine is `calculator.js`. `ui.js` connects that engine to the page.

## Testing

Tests use the Node.js built-in test runner. No extra packages are required.

```bash
node --test test_calculator.js test_ui.js test_surface.js test_layers.js
```

v1.3.0 runs the original 81 calculator/UI checks, 15 surface tests, and 14 layered-graph tests. The plot uses the existing grammar with explicit x/y variables; no dynamic JavaScript evaluation is used.

## Version history

See [CHANGELOG.md](CHANGELOG.md).

## Credits

Eric Z Fox (Kayock) is the project owner.

Development was collaborative. Contributions came from Samwise, Autonomous Loop Studio, the participating AI agents, Codex, and Cursor. Autonomous Loop Studio is Bryce's project.

## License

Distributed under the [MIT License](LICENSE).

## Screenshots

Desktop:

![Kayock Scientific Calculator on a desktop browser](screenshots/desktop.png)

A narrow mobile layout:

![Kayock Scientific Calculator on a narrow screen](screenshots/mobile.png)
