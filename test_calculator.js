'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert');
const calc = require('./calculator.js');
const { evaluate, toBase, fromBase, utf8Encode, utf8Decode, convertNumber, convertText } = calc;

describe('Arithmetic', () => {
  it('addition', () => {
    assert.strictEqual(evaluate('2 + 3'), 5);
    assert.strictEqual(evaluate('10 + -5'), 5);
  });

  it('subtraction', () => {
    assert.strictEqual(evaluate('10 - 3'), 7);
    assert.strictEqual(evaluate('5 - 10'), -5);
  });

  it('multiplication', () => {
    assert.strictEqual(evaluate('4 * 5'), 20);
    assert.strictEqual(evaluate('-3 * 4'), -12);
  });

  it('division', () => {
    assert.strictEqual(evaluate('20 / 4'), 5);
    assert.strictEqual(evaluate('7 / 2'), 3.5);
  });

  it('modulo', () => {
    assert.strictEqual(evaluate('10 % 3'), 1);
    assert.strictEqual(evaluate('-10 % 3'), -1);
  });

  it('exponentiation', () => {
    assert.strictEqual(evaluate('2 ^ 3'), 8);
    assert.strictEqual(evaluate('4 ^ 0.5'), 2);
    assert.strictEqual(evaluate('(-2) ^ 2'), 4);
  });
});

describe('Nesting and precedence', () => {
  it('parentheses grouping', () => {
    assert.strictEqual(evaluate('(2 + 3) * 4'), 20);
    assert.strictEqual(evaluate('2 * (3 + 4)'), 14);
  });

  it('operator precedence', () => {
    assert.strictEqual(evaluate('2 + 3 * 4'), 14);
    assert.strictEqual(evaluate('2 * 3 + 4'), 10);
  });

  it('nested expressions', () => {
    assert.strictEqual(evaluate('((2 + 3) * (4 - 1))'), 15);
    assert.strictEqual(evaluate('(2 + 3) ^ 2'), 25);
  });
});

describe('Unary and power', () => {
  it('unary minus', () => {
    assert.strictEqual(evaluate('-5'), -5);
    assert.strictEqual(evaluate('--5'), 5);
  });

  it('unary plus', () => {
    assert.strictEqual(evaluate('+5'), 5);
  });

  it('power right associativity', () => {
    assert.strictEqual(evaluate('2 ^ 3 ^ 2'), 512);
  });
});

describe('Trigonometric functions', () => {
  it('sin in radians', () => {
    assert.strictEqual(evaluate('sin(0)'), 0);
    assert.strictEqual(evaluate('sin(pi/2)'), 1);
  });

  it('cos in radians', () => {
    assert.strictEqual(evaluate('cos(0)'), 1);
    assert.strictEqual(evaluate('cos(pi)'), -1);
  });

  it('tan in radians', () => {
    assert.strictEqual(evaluate('tan(0)'), 0);
  });

  it('inverse trig in degrees', () => {
    const asin = evaluate('asin(1)', 'deg');
    assert.ok(Math.abs(asin - 90) < 0.0001);
  });
});

describe('Domain and error handling', () => {
  it('divide by zero', () => {
    assert.throws(() => evaluate('1 / 0'), /divide by zero/);
  });

  it('non-finite division', () => {
    assert.throws(() => evaluate('Infinity / 2'), /non-finite division|Infinity/);
  });

  it('bad number', () => {
    assert.throws(() => evaluate('1.2.3'), /bad number/);
  });

  it('unknown function', () => {
    assert.throws(() => evaluate('foo(1)'), /unknown fn/);
  });

  it('trailing input', () => {
    assert.throws(() => evaluate('1 + 2 +'), /trailing input|unexpected end/);
  });
});

describe('Scientific notation', () => {
  it('e notation', () => {
    assert.strictEqual(evaluate('1e2'), 100);
    assert.strictEqual(evaluate('1.5e2'), 150);
  });

  it('E notation', () => {
    assert.strictEqual(evaluate('2E3'), 2000);
  });

  it('negative exponent', () => {
    assert.strictEqual(evaluate('1e-2'), 0.01);
  });
});

describe('Constants', () => {
  it('pi', () => {
    assert.ok(Math.abs(evaluate('pi') - Math.PI) < 1e-10);
    assert.ok(Math.abs(evaluate('2 * pi') - 2 * Math.PI) < 1e-10);
  });

  it('e', () => {
    assert.ok(Math.abs(evaluate('e') - Math.E) < 1e-10);
  });
});

describe('Base conversion', () => {
  it('toBase decimal', () => {
    assert.strictEqual(toBase(255, 10), '255');
    assert.strictEqual(toBase(-255, 10), '-255');
  });

  it('toBase hex', () => {
    assert.strictEqual(toBase(255, 16), 'ff');
    assert.strictEqual(toBase(16, 16), '10');
  });

  it('toBase binary', () => {
    assert.strictEqual(toBase(10, 2), '1010');
  });

  it('toBase octal', () => {
    assert.strictEqual(toBase(8, 8), '10');
  });

  it('fromBase decimal', () => {
    assert.strictEqual(fromBase('255', 10), 255);
    assert.strictEqual(fromBase('-255', 10), -255);
  });

  it('fromBase hex', () => {
    assert.strictEqual(fromBase('ff', 16), 255);
    assert.strictEqual(fromBase('FF', 16), 255);
  });

  it('fromBase binary', () => {
    assert.strictEqual(fromBase('1010', 2), 10);
  });

  it('fromBase octal', () => {
    assert.strictEqual(fromBase('10', 8), 8);
  });
});

describe('Large signed base conversions', () => {
  it('large hex to decimal', () => {
    assert.strictEqual(toBase(9007199254740991, 16), '1fffffffffffff');
  });

  it('large decimal to hex', () => {
    assert.strictEqual(toBase(123456789012345, 16), '7048860ddf79');
  });
});

describe('UTF-8 encoding/decoding', () => {
  it('encode ASCII', () => {
    assert.deepStrictEqual(utf8Encode('hello'), [104, 101, 108, 108, 111]);
  });

  it('decode ASCII', () => {
    assert.strictEqual(utf8Decode([104, 101, 108, 108, 111]), 'hello');
  });

  it('encode Unicode', () => {
    assert.deepStrictEqual(utf8Encode('π'), [207, 128]);
  });

  it('decode Unicode', () => {
    assert.strictEqual(utf8Decode([207, 128]), 'π');
  });

  it('round-trip Unicode', () => {
    const text = 'Hello, 世界! 🌍';
    assert.strictEqual(utf8Decode(utf8Encode(text)), text);
  });
});

describe('Invalid encoded input', () => {
  it('invalid UTF-8 lead byte', () => {
    assert.throws(() => utf8Decode([0xff]), /invalid UTF-8/);
  });

  it('truncated UTF-8 sequence', () => {
    assert.throws(() => utf8Decode([0xc0]), /invalid UTF-8/);
  });

  it('invalid continuation byte', () => {
    assert.throws(() => utf8Decode([0xc0, 0x00]), /invalid UTF-8/);
  });

  it('overlong UTF-8', () => {
    assert.throws(() => utf8Decode([0xc0, 0x80]), /invalid UTF-8/);
  });

  it('bad digit in base conversion', () => {
    assert.throws(() => fromBase('xyz', 16), /digit out of range/);
  });

  it('digit out of range', () => {
    assert.throws(() => fromBase('9', 8), /digit out of range/);
  });

  it('empty string in base conversion', () => {
    assert.throws(() => fromBase('', 10), /empty/);
  });
});

describe('convertNumber', () => {
  it('hex to binary', () => {
    assert.strictEqual(convertNumber('ff', 16, 2), '11111111');
  });

  it('binary to decimal', () => {
    assert.strictEqual(convertNumber('1010', 2, 10), '10');
  });
});

describe('convertText', () => {
  it('encode direction', () => {
    assert.deepStrictEqual(convertText('AB', 'encode'), [65, 66]);
  });

  it('decode direction', () => {
    assert.strictEqual(convertText([65, 66], 'decode'), 'AB');
  });

  it('bad direction', () => {
    assert.throws(() => convertText('test', 'invalid'), /bad direction/);
  });
});

describe('Miscellaneous', () => {
  it('sqrt', () => {
    assert.strictEqual(evaluate('sqrt(4)'), 2);
  });

  it('ln', () => {
    assert.ok(Math.abs(evaluate('ln(1)')) < 0.0001);
  });

  it('log', () => {
    assert.strictEqual(evaluate('log(100)'), 2);
  });

  it('abs', () => {
    assert.strictEqual(evaluate('abs(-5)'), 5);
    assert.strictEqual(evaluate('abs(5)'), 5);
  });
});

describe('Additional regression cases', () => {
  it('unary precedence and nested negation', () => { assert.strictEqual(evaluate('-2^2'), -4); assert.strictEqual(evaluate('2^-2'), .25); assert.strictEqual(evaluate('-(2+3)'), -5); assert.strictEqual(evaluate('-sin(pi/2)'), -1); });
  it('nonfinite results', () => { for(const expr of ['sqrt(-1)','1e308*2','ln(0)','Infinity']) assert.throws(()=>evaluate(expr), /non-finite/); });
  it('large signed exact integers', () => { assert.strictEqual(convertNumber('-18446744073709551615',10,16),'-ffffffffffffffff'); assert.strictEqual(convertNumber('ffffffffffffffff',16,10),'18446744073709551615'); });
  it('invalid byte values', () => { for(const b of [-1,256,1.5,NaN]) assert.throws(()=>utf8Decode([b]), /invalid UTF-8/); });
});
