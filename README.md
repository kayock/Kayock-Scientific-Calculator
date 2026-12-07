# Kayock Scientific Calculator

Offline scientific calculator with programmer utilities, exact integer base conversion, and UTF-8 encoding and decoding.

**Current release: v1.1.1**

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

The calculation engine is `calculator.js`. `ui.js` connects that engine to the page.

## Testing

Tests use the Node.js built-in test runner. No extra packages are required.

```bash
node --test test_calculator.js test_ui.js
```

The v1.1.1 source in this repository was re-run with that command: 81 tests passed and 0 failed. `calculator.js` is byte-for-byte the same engine shipped in v1.0.0 and v1.1.0.

## Version history

See [CHANGELOG.md](CHANGELOG.md).

## Credits

Eric Z Fox (Kayock) is the project owner.

Development was collaborative. Contributions came from Samwise, Autonomous Loop Studio, the participating AI agents, Codex, and Cursor. Autonomous Loop Studio is Bryce's project.

## License

The v1.1.0 and v1.1.1 source notes name the MIT License. This repository does not add a separate `LICENSE` file; that choice is left to the project owner.

## Screenshots

Desktop:

![Kayock Scientific Calculator on a desktop browser](screenshots/desktop.png)

A narrow mobile layout:

![Kayock Scientific Calculator on a narrow screen](screenshots/mobile.png)
