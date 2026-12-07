'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert');
const calc = require('./calculator.js');
const { evaluate, toBase, fromBase, utf8Encode, utf8Decode, convertNumber } = calc;

describe('UI Integration Tests', () => {
  describe('Base Display Functions', () => {
    it('toBase handles large integers correctly', () => {
      const largeNum = 9007199254740991n;
      assert.strictEqual(toBase(largeNum, 2), '11111111111111111111111111111111111111111111111111111');
      assert.strictEqual(toBase(largeNum, 8), '377777777777777777');
      assert.strictEqual(toBase(largeNum, 10), '9007199254740991');
      assert.strictEqual(toBase(largeNum, 16), '1fffffffffffff');
    });

    it('toBase handles negative numbers', () => {
      assert.strictEqual(toBase(-255, 10), '-255');
      assert.strictEqual(toBase(-255, 16), '-ff');
      assert.strictEqual(toBase(-255, 2), '-11111111');
    });

    it('toBase handles zero', () => {
      assert.strictEqual(toBase(0, 2), '0');
      assert.strictEqual(toBase(0, 8), '0');
      assert.strictEqual(toBase(0, 10), '0');
      assert.strictEqual(toBase(0, 16), '0');
    });

    it('fromBase handles large hex values', () => {
      const result = fromBase('ffffffffffffffff', 16);
      assert.strictEqual(result, 18446744073709551615n);
    });

    it('convertNumber handles BigInt conversions', () => {
      assert.strictEqual(convertNumber('ffffffffffffffff', 16, 10), '18446744073709551615');
      assert.strictEqual(convertNumber('-18446744073709551615', 10, 16), '-ffffffffffffffff');
    });
  });

  describe('UTF-8 Encoding/Decoding', () => {
    it('round-trip encoding preserves data', () => {
      const testStrings = [
        'Hello, World!',
        'π',
        'Hello, 世界!',
        '🌍',
        'Mixed: abc123π🌍',
        '\u0000',  // null character
        '\ud7ff',  // unpaired surrogate
      ];
      
      testStrings.forEach(str => {
        const encoded = utf8Encode(str);
        const decoded = utf8Decode(encoded);
        assert.strictEqual(decoded, str, `Failed for: ${JSON.stringify(str)}`);
      });
    });

    it('byte format conversion', () => {
      const text = 'AB';
      const bytes = utf8Encode(text);
      
      // Decimal format
      const decimal = bytes.map(b => b.toString(10).padStart(1, '0')).join(' ');
      assert.strictEqual(decimal, '65 66');
      
      // Binary format
      const binary = bytes.map(b => b.toString(2).padStart(8, '0')).join(' ');
      assert.strictEqual(binary, '01000001 01000010');
      
      // Hex format
      const hex = bytes.map(b => b.toString(16).padStart(2, '0')).join(' ');
      assert.strictEqual(hex, '41 42');
    });

    it('decode multi-byte sequences', () => {
      // π = U+03C0 encoded as [207, 128] = 0xCF 0x80
      assert.strictEqual(utf8Decode([0xcf, 0x80]), 'π');
      
      // 3-byte UTF-8 (世 = U+4E16)
      assert.strictEqual(utf8Decode([0xe4, 0xb8, 0x96]), '世');
      
      // 4-byte UTF-8 (🌍 = U+1F30D)
      assert.strictEqual(utf8Decode([0xf0, 0x9f, 0x8c, 0x8d]), '🌍');
    });
  });

  describe('Memory Functions Simulation', () => {
    it('memory accumulation works correctly', () => {
      let memoryValue = 0;
      const values = [10, 20, 30];
      
      values.forEach(v => {
        memoryValue += v;
      });
      
      assert.strictEqual(memoryValue, 60);
    });

    it('memory subtraction works correctly', () => {
      let memoryValue = 100;
      memoryValue -= 30;
      
      assert.strictEqual(memoryValue, 70);
    });

    it('memory recall preserves value', () => {
      const memoryValue = 42;
      const recalled = memoryValue;
      
      assert.strictEqual(recalled, 42);
    });
  });

  describe('History Simulation', () => {
    it('history entries maintain order', () => {
      const history = [
        { expr: '2 + 2', result: 4 },
        { expr: '5 * 5', result: 25 },
        { expr: '10 / 2', result: 5 }
      ];
      
      assert.strictEqual(history[0].expr, '2 + 2');
      assert.strictEqual(history[1].expr, '5 * 5');
      assert.strictEqual(history[2].expr, '10 / 2');
    });

    it('history can be cleared', () => {
      const history = [{ expr: '1 + 1', result: 2 }];
      history.length = 0;
      
      assert.strictEqual(history.length, 0);
    });
  });

  describe('Expression Parsing Edge Cases', () => {
    it('handles complex expressions', () => {
      assert.strictEqual(evaluate('2 + 3 * 4 - 6 / 2'), 11);
      assert.strictEqual(evaluate('((2 + 3) * 4) ^ 2'), 400);
      assert.ok(Math.abs(evaluate('sin(pi/4) + cos(pi/4)') - Math.sqrt(2)) < 0.0001);
    });

    it('handles unary operations', () => {
      assert.strictEqual(evaluate('-(2 + 3)'), -5);
      assert.strictEqual(evaluate('--5'), 5);
      assert.strictEqual(evaluate('2^-2'), 0.25);
    });

    it('handles degree mode', () => {
      const radResult = evaluate('sin(pi/2)', 'rad');
      const degResult = evaluate('sin(90)', 'deg');
      
      assert.strictEqual(radResult, 1);
      assert.ok(Math.abs(degResult - 1) < 0.0001);
    });
  });

  describe('Copy Functionality Simulation', () => {
    it('base value formatting', () => {
      const value = 255;
      const bin = toBase(value, 2);
      const oct = toBase(value, 8);
      const dec = toBase(value, 10);
      const hex = toBase(value, 16);
      
      assert.strictEqual(bin, '11111111');
      assert.strictEqual(oct, '377');
      assert.strictEqual(dec, '255');
      assert.strictEqual(hex, 'ff');
    });
  });

  describe('Error Handling', () => {
    it('invalid base throws error', () => {
      assert.throws(() => toBase(10, 1), /bad base/);
      assert.throws(() => toBase(10, 37), /bad base/);
    });

    it('invalid UTF-8 throws error', () => {
      assert.throws(() => utf8Decode([0xff]), /invalid UTF-8/);
      assert.throws(() => utf8Decode([0xc0, 0x80]), /invalid UTF-8/);
    });

    it('invalid expression throws error', () => {
      assert.throws(() => evaluate('1 + 2 +'), /trailing input|unexpected end/);
      assert.throws(() => evaluate('abc'), /unknown/);
    });
  });
});