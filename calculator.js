'use strict';

const RAD = Math.PI / 180;

function clean(n) {
  if (!Number.isFinite(n)) return n;
  if (Object.is(n, -0)) return 0;
  return Number(n.toPrecision(15));
}

function toRad(x, mode) { return mode === 'deg' ? x * RAD : x; }
function fromRad(x, mode) { return mode === 'deg' ? x / RAD : x; }

function powOp(b, e) {
  if (b === 0 && e < 0) return Infinity;
  if (b === 0 && e === 0) return 1;
  if (b < 0 && !Number.isInteger(e)) return NaN;
  return Math.pow(b, e);
}

function parseExpr(src, mode) {
  let i = 0;
  const s = src;
  const n = s.length;

  function skip() { while (i < n && /\s/.test(s[i])) i++; }

  function parsePrimary() {
    skip();
    if (i >= n) throw new Error('unexpected end');
    const c = s[i];
    if (c === '(') {
      i++;
      const v = parseAdd();
      skip();
      if (s[i] !== ')') throw new Error('expected )');
      i++;
      return v;
    }
    
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < n && /[0-9.]/.test(s[j])) j++;
      let num = s.slice(i, j);
      if (s[j] === 'e' || s[j] === 'E') {
        let k = j + 1;
        if (s[k] === '+' || s[k] === '-') k++;
        if (/[0-9]/.test(s[k] || '')) {
          while (k < n && /[0-9]/.test(s[k])) k++;
          num = s.slice(i, k);
          j = k;
        }
      }
      i = j;
      const v = Number(num);
      if (!Number.isFinite(v)) throw new Error('bad number: ' + num);
      return v;
    }
    if (/[a-zA-Z_]/.test(c)) {
      let j = i;
      while (j < n && /[a-zA-Z0-9_]/.test(s[j])) j++;
      const name = s.slice(i, j);
      i = j;
      skip();
      if (s[i] === '(') {
        i++;
        const args = [parseAdd()];
        skip();
        while (s[i] === ',') { i++; args.push(parseAdd()); skip(); }
        if (s[i] !== ')') throw new Error('expected )');
        i++;
        return { fn: name, args };
      }
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      if (name === 'Infinity') return Infinity;
      throw new Error('unknown name: ' + name);
    }
    throw new Error('unexpected char: ' + c);
  }

  function parsePower() {
    const base = parsePrimary();
    skip();
    if (s[i] === '^') {
      i++;
      const exp = parseUnary();
      return { op: '^', l: base, r: exp };
    }
    return base;
  }

  function parseUnary() {
    skip();
    if (s[i] === '+' || s[i] === '-') { const sign = s[i++]; return { op: 'unary', sign, arg: parseUnary() }; }
    return parsePower();
  }

  function parseMul() {
    let l = parseUnary();
    for (;;) {
      skip();
      if (s[i] === '*') { i++; l = { op: '*', l, r: parseUnary() }; }
      else if (s[i] === '/') { i++; l = { op: '/', l, r: parseUnary() }; }
      else if (s[i] === '%') { i++; l = { op: '%', l, r: parseUnary() }; }
      else break;
    }
    return l;
  }

  function parseAdd() {
    let l = parseMul();
    for (;;) {
      skip();
      if (s[i] === '+') { i++; l = { op: '+', l, r: parseMul() }; }
      else if (s[i] === '-') { i++; l = { op: '-', l, r: parseMul() }; }
      else break;
    }
    return l;
  }

  const node = parseAdd();
  skip();
  if (i < n) throw new Error('trailing input');
  return node;
}

function evalNode(node, mode) {
  if (typeof node === 'number') return node;
  if (typeof node === 'object' && node.v !== undefined) return node.v;
  if (node.op === 'unary') return (node.sign === '-' ? -1 : 1) * evalNode(node.arg, mode);
  if (node.fn) {
    if (node.args.length !== 1) throw new Error('expected one argument');
    const a = node.args.map(x => evalNode(x, mode));
    switch (node.fn) {
      case 'sin': return Math.sin(toRad(a[0], mode));
      case 'cos': return Math.cos(toRad(a[0], mode));
      case 'tan': return Math.tan(toRad(a[0], mode));
      case 'asin': return fromRad(Math.asin(a[0]), mode);
      case 'acos': return fromRad(Math.acos(a[0]), mode);
      case 'atan': return fromRad(Math.atan(a[0]), mode);
      case 'sqrt': return Math.sqrt(a[0]);
      case 'ln': return Math.log(a[0]);
      case 'log': return Math.log10(a[0]);
      case 'abs': return Math.abs(a[0]);
      default: throw new Error('unknown fn: ' + node.fn);
    }
  }
  const l = evalNode(node.l, mode);
  const r = evalNode(node.r, mode);
  switch (node.op) {
    case '+': return l + r;
    case '-': return l - r;
    case '*': return l * r;
    case '/': 
      if (r === 0) throw new Error('divide by zero');
      if (!Number.isFinite(l) || !Number.isFinite(r)) throw new Error('non-finite division');
      return l / r;
    case '%': 
      if (r === 0) throw new Error('divide by zero');
      return l % r;
    case '^': return powOp(l, r);
  }
  throw new Error('bad node');
}

function evaluate(src, mode) {
  if (typeof src !== 'string') throw new Error('input must be a string');
  const node = parseExpr(src, mode);
  const result = evalNode(node, mode);
  if (!Number.isFinite(result)) throw new Error('non-finite result');
  return clean(result);
}

function toBase(value, base) {
  if (!Number.isInteger(base) || base < 2 || base > 36) throw new Error('bad base');
  if (typeof value !== 'bigint' && !Number.isSafeInteger(value)) throw new Error('safe integer or BigInt required');
  const neg = value < 0;
  let v = BigInt(value);
  if (v < 0n) v = -v;
  if (base === 10) return (neg ? '-' : '') + v.toString(10);
  let out = '';
  if (v === 0n) out = '0';
  while (v > 0n) {
    out = (Number(v % BigInt(base))).toString(base) + out;
    v = v / BigInt(base);
  }
  return (neg ? '-' : '') + out;
}

function fromBase(str, base) {
  if (!Number.isInteger(base) || base < 2 || base > 36) throw new Error('bad base');
  let s = String(str).trim();
  if (s === '') throw new Error('empty');
  let neg = false;
  if (s[0] === '-') { neg = true; s = s.slice(1); }
  else if (s[0] === '+') { s = s.slice(1); }
  if (s === '') throw new Error('bad sign');
  let v = 0n;
  const B = BigInt(base);
  for (const ch of s) {
    const d = ch.toLowerCase().charCodeAt(0);
    let digit;
    if (d >= 48 && d <= 57) digit = d - 48;
    else if (d >= 97 && d <= 122) digit = d - 97 + 10;
    else throw new Error('bad digit: ' + ch);
    if (digit >= base) throw new Error('digit out of range: ' + ch);
    v = v * B + BigInt(digit);
  }
  if (neg) v = -v;
  if (v > BigInt(Number.MAX_SAFE_INTEGER) || v < BigInt(-Number.MAX_SAFE_INTEGER)) {
    return v;
  }
  return Number(v);
}

function utf8Encode(str) {
  const encoder = new TextEncoder();
  return Array.from(encoder.encode(str));
}

function utf8Decode(bytes) {
  const arr = Array.from(bytes);
  if (arr.some(b => !Number.isInteger(b) || b < 0 || b > 255)) throw new Error('invalid UTF-8 byte');
  try { return new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(Uint8Array.from(arr)); }
  catch { throw new Error('invalid UTF-8 sequence'); }
}

function convertNumber(value, fromBaseVal, toBaseVal) {
  const dec = fromBase(value, fromBaseVal);
  return toBase(dec, toBaseVal);
}

function convertText(text, direction) {
  if (direction === 'encode') return utf8Encode(text);
  if (direction === 'decode') return utf8Decode(text);
  throw new Error('bad direction');
}

// UMD-style export
(function (root, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    root.calc = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  return {
    evaluate,
    toBase,
    fromBase,
    utf8Encode,
    utf8Decode,
    convertNumber,
    convertText,
  };
}));