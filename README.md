# Kayock Calculator v1.1.0

Offline Scientific / Programmer Calculator

## Features

### Scientific Calculator
- Scientific calculator with trigonometric functions (sin, cos, tan, asin, acos, atan)
- Angle mode support: radians (default) and degrees
- Logarithmic functions: ln, log
- Exponentiation with correct right-associativity
- Modulo operator
- Parentheses for grouping
- Scientific notation (e.g., 1e2, 1.5e-3)
- Constants: pi, e
- Square root (sqrt) and absolute value (abs)
- Memory functions: M+, M-, MR, MC
- Calculation history

### Number System Conversion
- Base conversion between binary, octal, decimal, and hexadecimal
- Supports BigInt precision for large numbers
- Simultaneous display of all four number bases

### UTF-8 Text Encoding/Decoding
- Encode text to UTF-8 bytes
- Decode UTF-8 bytes to text
- Byte format support: hexadecimal, binary, decimal
- Copy controls for easy data transfer

### User Interface
- Dark Kayock branding with light mode support
- Responsive design for all screen sizes
- Accessible keypad with keyboard navigation
- Editable expression input with history
- Copy-to-clipboard functionality
- No external dependencies or CDNs

## API

### evaluate(src, mode)
Evaluate a mathematical expression.
- `src`: string expression
- `mode`: 'rad' or 'deg' (default: 'rad')

### toBase(value, base)
Convert a number to a string in the given base (2-36).
- Supports BigInt for precision with large integers

### fromBase(str, base)
Convert a string in the given base (2-36) to a number.
- Returns BigInt for values outside safe integer range

### utf8Encode(str)
Encode a string to UTF-8 bytes array.

### utf8Decode(bytes)
Decode UTF-8 bytes array to a string.

### convertNumber(value, fromBase, toBase)
Convert a number between bases.

### convertText(text, direction)
Convert text to/from UTF-8 bytes. Direction: 'encode' or 'decode'.

## Running Tests

```bash
node --test test_calculator.js
```

## Browser Usage

Include `calculator.js`, `styles.css`, and `ui.js`:

```html
<script src="calculator.js"></script>
<script src="ui.js"></script>
```

The calculator automatically initializes when the DOM is ready.

## File Structure

```
├── calculator.js      # Core calculation engine
├── test_calculator.js # Node.js test suite
├── index.html         # Main HTML interface
├── styles.css         # Dark/light theme styles
├── ui.js              # UI functionality and event handlers
└── README.md          # This file
```

## Version History

### v1.1.0
- Added dark Kayock branding with light mode support
- Added responsive accessible keypad
- Added memory functions (M+/M-/MR/MC)
- Added calculation history
- Added simultaneous binary/octal/decimal/hex displays with BigInt precision
- Added UTF-8 encode/decode with hex/binary/decimal formats
- Added copy-to-clipboard controls
- Added editable expression input
- Added no external dependencies

### v1.0.0
- Initial release
- Scientific and programmer calculator functionality
- Base conversion
- UTF-8 encoding/decoding

## License

MIT License