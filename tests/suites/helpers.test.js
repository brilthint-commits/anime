import {
  expect,
} from '../utils.js';

import {
  animate,
  createTimer,
  utils,
} from '../../dist/modules/index.js';

import {
  toLowerCase,
  stringStartsWith,
  isArr,
  isObj,
  isNum,
  isStr,
  isFnc,
  isUnd,
  isNil,
  isHex,
  isRgb,
  isHsl,
  isCol,
  isKey,
  parseNumber,
  clamp,
  round,
  snap,
  lerp,
  clampInfinity,
  normalizeTime,
  cloneArray,
  mergeObjects,
  forEachChildren,
  removeChild,
  addChild,
} from '../../dist/modules/core/helpers.js';

import {
  minValue,
  maxValue,
} from '../../dist/modules/core/consts.js';

suite('Helpers', () => {

  // String helpers

  test('toLowerCase converts camelCase to kebab-case', () => {
    expect(toLowerCase('backgroundColor')).to.equal('background-color');
    expect(toLowerCase('borderTopWidth')).to.equal('border-top-width');
    expect(toLowerCase('fontSize')).to.equal('font-size');
    expect(toLowerCase('width')).to.equal('width');
  });

  test('stringStartsWith checks if a string starts with a substring', () => {
    expect(stringStartsWith('rgb(0,0,0)', 'rgb')).to.equal(true);
    expect(stringStartsWith('hsl(0,0%,0%)', 'hsl')).to.equal(true);
    expect(stringStartsWith('translateX', 'translate')).to.equal(true);
    expect(stringStartsWith('translateX', 'rotate')).to.equal(false);
    expect(stringStartsWith('hello', 'world')).to.equal(false);
  });

  // Type checkers

  test('isArr detects arrays', () => {
    expect(isArr([])).to.equal(true);
    expect(isArr([1, 2, 3])).to.equal(true);
    expect(isArr('string')).to.equal(false);
    expect(isArr({})).to.equal(false);
    expect(isArr(null)).to.equal(false);
    expect(isArr(undefined)).to.equal(false);
  });

  test('isObj detects plain objects', () => {
    expect(isObj({})).to.equal(true);
    expect(isObj({ a: 1 })).to.equal(true);
    expect(isObj([])).to.equal(false);
    expect(isObj(null)).to.equal(false);
    expect(isObj('string')).to.equal(false);
    expect(isObj(42)).to.equal(false);
  });

  test('isNum detects numbers', () => {
    expect(isNum(0)).to.equal(true);
    expect(isNum(42)).to.equal(true);
    expect(isNum(-1)).to.equal(true);
    expect(isNum(3.14)).to.equal(true);
    expect(isNum(Infinity)).to.equal(true);
    expect(isNum(NaN)).to.equal(false);
    expect(isNum('42')).to.equal(false);
    expect(isNum(null)).to.equal(false);
    expect(isNum(undefined)).to.equal(false);
  });

  test('isStr detects strings', () => {
    expect(isStr('')).to.equal(true);
    expect(isStr('hello')).to.equal(true);
    expect(isStr(42)).to.equal(false);
    expect(isStr(null)).to.equal(false);
    expect(isStr(undefined)).to.equal(false);
  });

  test('isFnc detects functions', () => {
    expect(isFnc(() => {})).to.equal(true);
    expect(isFnc(function() {})).to.equal(true);
    expect(isFnc(Math.round)).to.equal(true);
    expect(isFnc(42)).to.equal(false);
    expect(isFnc('string')).to.equal(false);
    expect(isFnc(null)).to.equal(false);
  });

  test('isUnd detects undefined', () => {
    expect(isUnd(undefined)).to.equal(true);
    expect(isUnd(void 0)).to.equal(true);
    expect(isUnd(null)).to.equal(false);
    expect(isUnd(0)).to.equal(false);
    expect(isUnd('')).to.equal(false);
    expect(isUnd(false)).to.equal(false);
  });

  test('isNil detects null and undefined', () => {
    expect(isNil(null)).to.equal(true);
    expect(isNil(undefined)).to.equal(true);
    expect(isNil(0)).to.equal(false);
    expect(isNil('')).to.equal(false);
    expect(isNil(false)).to.equal(false);
  });

  test('isHex detects hex color strings', () => {
    expect(isHex('#fff')).to.equal(true);
    expect(isHex('#ffffff')).to.equal(true);
    expect(isHex('#ffff')).to.equal(true);
    expect(isHex('#ffffffff')).to.equal(true);
    expect(isHex('#FFF')).to.equal(true);
    expect(isHex('#FFFFFF')).to.equal(true);
    expect(isHex('fff')).to.equal(false);
    expect(isHex('#gg')).to.equal(false);
    expect(isHex('rgb(0,0,0)')).to.equal(false);
  });

  test('isRgb detects rgb strings', () => {
    expect(isRgb('rgb(0,0,0)')).to.equal(true);
    expect(isRgb('rgba(0,0,0,1)')).to.equal(true);
    expect(isRgb('hsl(0,0%,0%)')).to.equal(false);
    expect(isRgb('#fff')).to.equal(false);
  });

  test('isHsl detects hsl strings', () => {
    expect(isHsl('hsl(0,0%,0%)')).to.equal(true);
    expect(isHsl('hsla(0,0%,0%,1)')).to.equal(true);
    expect(isHsl('rgb(0,0,0)')).to.equal(false);
    expect(isHsl('#fff')).to.equal(false);
  });

  test('isCol detects color strings', () => {
    expect(isCol('#fff')).to.equal(true);
    expect(isCol('#ffffff')).to.equal(true);
    expect(isCol('rgb(255, 0, 0)')).to.equal(true);
    expect(isCol('rgba(255, 0, 0, 1)')).to.equal(true);
    expect(isCol('hsl(0, 100%, 50%)')).to.equal(true);
    expect(isCol('hsla(0, 100%, 50%, 1)')).to.equal(true);
    expect(isCol('not-a-color')).to.equal(false);
    expect(isCol(42)).to.equal(false);
  });

  test('isKey detects non-default properties', () => {
    // Properties that are defaults (like duration, delay) should not be keys
    expect(isKey('duration')).to.equal(false);
    expect(isKey('delay')).to.equal(false);
    expect(isKey('loop')).to.equal(false);
    // Custom properties should be keys
    expect(isKey('translateX')).to.equal(true);
    expect(isKey('width')).to.equal(true);
    expect(isKey('customProp')).to.equal(true);
  });

  // Number helpers

  test('parseNumber parses strings to numbers', () => {
    expect(parseNumber('42')).to.equal(42);
    expect(parseNumber('3.14')).to.be.closeTo(3.14, 0.001);
    expect(parseNumber('-10')).to.equal(-10);
    expect(parseNumber(42)).to.equal(42);
  });

  // Math helpers

  test('clamp constrains a value between min and max', () => {
    expect(clamp(5, 0, 10)).to.equal(5);
    expect(clamp(-5, 0, 10)).to.equal(0);
    expect(clamp(15, 0, 10)).to.equal(10);
    expect(clamp(0, 0, 10)).to.equal(0);
    expect(clamp(10, 0, 10)).to.equal(10);
  });

  test('round rounds numbers to specified decimal places', () => {
    expect(round(3.14159, 2)).to.equal(3.14);
    expect(round(3.14159, 4)).to.equal(3.1416);
    expect(round(3.14159, 0)).to.equal(3);
    expect(round(3.5, 0)).to.equal(4);
    // Negative decimalLength returns original value
    expect(round(3.14159, -1)).to.equal(3.14159);
  });

  test('snap snaps to nearest increment', () => {
    expect(snap(7, 5)).to.equal(5);
    expect(snap(8, 5)).to.equal(10);
    expect(snap(12, 10)).to.equal(10);
    expect(snap(15, 10)).to.equal(20);
    // Snap to array values
    expect(snap(7, [0, 5, 10, 20])).to.equal(5);
    expect(snap(8, [0, 5, 10, 20])).to.equal(10);
    expect(snap(16, [0, 5, 10, 20])).to.equal(20);
    // Snap with 0 increment returns value
    expect(snap(42, 0)).to.equal(0);
  });

  test('lerp performs linear interpolation', () => {
    expect(lerp(0, 100, 0)).to.equal(0);
    expect(lerp(0, 100, 1)).to.equal(100);
    expect(lerp(0, 100, 0.5)).to.equal(50);
    expect(lerp(10, 20, 0.25)).to.equal(12.5);
    expect(lerp(-10, 10, 0.5)).to.equal(0);
  });

  test('clampInfinity replaces Infinity with max safe value', () => {
    expect(clampInfinity(Infinity)).to.equal(maxValue);
    expect(clampInfinity(-Infinity)).to.equal(-maxValue);
    expect(clampInfinity(42)).to.equal(42);
    expect(clampInfinity(0)).to.equal(0);
  });

  test('normalizeTime normalizes time values', () => {
    expect(normalizeTime(100)).to.equal(100);
    expect(normalizeTime(0)).to.equal(minValue);
    expect(normalizeTime(-1)).to.equal(minValue);
    expect(normalizeTime(minValue)).to.equal(minValue);
    expect(normalizeTime(Infinity)).to.equal(maxValue);
  });

  // Array helpers

  test('cloneArray creates a shallow copy of an array', () => {
    const original = [1, 2, 3];
    const cloned = cloneArray(original);
    expect(cloned).to.deep.equal(original);
    expect(cloned).to.not.equal(original);
    // Non-array returns as-is
    expect(cloneArray('not-array')).to.equal('not-array');
  });

  // Object helpers

  test('mergeObjects merges two objects with o1 taking priority', () => {
    const o1 = { a: 1, b: 2 };
    const o2 = { b: 3, c: 4 };
    const result = mergeObjects(o1, o2);
    expect(result.a).to.equal(1);
    expect(result.b).to.equal(2); // o1 has priority
    expect(result.c).to.equal(4);
  });

  test('mergeObjects uses o2 values when o1 values are undefined', () => {
    const o1 = { a: 1, b: undefined };
    const o2 = { b: 3, c: 4 };
    const result = mergeObjects(o1, o2);
    expect(result.a).to.equal(1);
    expect(result.b).to.equal(3); // o1.b is undefined, so o2.b is used
    expect(result.c).to.equal(4);
  });

  // Linked list helpers

  test('forEachChildren iterates in forward order', () => {
    const parent = { _head: null, _tail: null };
    const c1 = { id: 1, _prev: null, _next: null };
    const c2 = { id: 2, _prev: null, _next: null };
    const c3 = { id: 3, _prev: null, _next: null };
    addChild(parent, c1);
    addChild(parent, c2);
    addChild(parent, c3);

    const ids = [];
    forEachChildren(parent, child => ids.push(child.id));
    expect(ids).to.deep.equal([1, 2, 3]);
  });

  test('forEachChildren iterates in reverse order', () => {
    const parent = { _head: null, _tail: null };
    const c1 = { id: 1, _prev: null, _next: null };
    const c2 = { id: 2, _prev: null, _next: null };
    const c3 = { id: 3, _prev: null, _next: null };
    addChild(parent, c1);
    addChild(parent, c2);
    addChild(parent, c3);

    const ids = [];
    forEachChildren(parent, child => ids.push(child.id), true);
    expect(ids).to.deep.equal([3, 2, 1]);
  });

  test('removeChild handles removing the only child', () => {
    const parent = { _head: null, _tail: null };
    const c1 = { id: 1, _prev: null, _next: null };
    addChild(parent, c1);
    expect(parent._head.id).to.equal(1);
    expect(parent._tail.id).to.equal(1);

    removeChild(parent, c1);
    expect(parent._head).to.equal(null);
    expect(parent._tail).to.equal(null);
    expect(c1._prev).to.equal(null);
    expect(c1._next).to.equal(null);
  });

  test('removeChild handles removing from the middle', () => {
    const parent = { _head: null, _tail: null };
    const c1 = { id: 1, _prev: null, _next: null };
    const c2 = { id: 2, _prev: null, _next: null };
    const c3 = { id: 3, _prev: null, _next: null };
    addChild(parent, c1);
    addChild(parent, c2);
    addChild(parent, c3);

    removeChild(parent, c2);
    expect(parent._head.id).to.equal(1);
    expect(parent._tail.id).to.equal(3);
    expect(c1._next.id).to.equal(3);
    expect(c3._prev.id).to.equal(1);
    expect(c2._prev).to.equal(null);
    expect(c2._next).to.equal(null);
  });

});
