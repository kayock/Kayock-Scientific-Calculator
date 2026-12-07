# Calculator

Offline Scientific / Programmer Calculator

## Features

- Scientific calculator with trigonometric functions (sin, cos, tan, asin, acos, atan)
- Angle mode support: radians (default) and degrees
- Logarithmic functions: ln, log
- Exponentiation with correct right-associativity
- Modulo operator
- Parentheses for grouping
- Scientific notation (e.g., 1e2, 1.5e-3)
- Constants: pi, e
- Base conversion (binary, octal, decimal, hex)
- UTF-8 encoding/decoding via TextEncoder/TextDecoder
- UMD-style browser window.calc and CommonJS export

## API

### evaluate(src, mode)
Evaluate a mathematical expression.
- `src`: string expression
- `mode`: 'rad' or 'deg' (default: 'rad')

### toBase(value, base)
Convert a number to a string in the given base (2-36).

### fromBase(str, base)
Convert a string in the given base (2-36) to a number.

### utf8Encode(str)
Encode a string to UTF-8 bytes.

### utf8Decode(bytes)
Decode UTF-8 bytes to a string.

### convertNumber(value, fromBase, toBase)
Convert a number between bases.

### convertText(text, direction)
Convert text to/from UTF-8 bytes. Direction: 'encode' or 'decode'.

## Running Tests

```bash
node --test test_calculator.js
```

## Browser Usage

Include `calculator.js` and use `window.calc`:

```html
<script src="calculator.js"></script>
<script>
  const result = window.calc.evaluate('2^3 + 1'); // 9
</script>
```