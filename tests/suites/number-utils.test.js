import {
  expect,
} from '../utils.js';

import {
  utils,
} from '../../dist/modules/index.js';

import {
  roundPad,
  padStart,
  padEnd,
  wrap,
  mapRange,
  degToRad,
  radToDeg,
  snap,
  clamp,
  round,
  lerp,
  damp,
} from '../../dist/modules/utils/chainable.js';

import {
  random,
  createSeededRandom,
  randomPick,
  shuffle,
} from '../../dist/modules/utils/random.js';

suite('Number utils', () => {

  test('roundPad rounds to fixed decimal string', () => {
    expect(roundPad(3.14159, 2)).to.equal('3.14');
    expect(roundPad(3.14159, 4)).to.equal('3.1416');
    expect(roundPad(3, 3)).to.equal('3.000');
    expect(roundPad(0, 2)).to.equal('0.00');
  });

  test('padStart pads the start of a value', () => {
    expect(padStart(5, 3, '0')).to.equal('005');
    expect(padStart(42, 5, '0')).to.equal('00042');
    expect(padStart(1, 1, '0')).to.equal('1');
    expect(padStart(7, 4, ' ')).to.equal('   7');
  });

  test('padEnd pads the end of a value', () => {
    expect(padEnd(5, 3, '0')).to.equal('500');
    expect(padEnd(42, 5, '0')).to.equal('42000');
    expect(padEnd(1, 1, '0')).to.equal('1');
  });

  test('wrap wraps value within a range', () => {
    expect(wrap(5, 0, 10)).to.equal(5);
    expect(wrap(12, 0, 10)).to.equal(2);
    expect(wrap(-3, 0, 10)).to.equal(7);
    expect(wrap(10, 0, 10)).to.equal(0);
    expect(wrap(20, 0, 10)).to.equal(0);
    expect(wrap(0, 0, 10)).to.equal(0);
    expect(wrap(15, 5, 10)).to.equal(5);
  });

  test('mapRange maps value from one range to another', () => {
    expect(mapRange(5, 0, 10, 0, 100)).to.equal(50);
    expect(mapRange(0, 0, 10, 0, 100)).to.equal(0);
    expect(mapRange(10, 0, 10, 0, 100)).to.equal(100);
    expect(mapRange(5, 0, 10, 100, 200)).to.equal(150);
    expect(mapRange(0, -10, 10, 0, 100)).to.equal(50);
  });

  test('degToRad converts degrees to radians', () => {
    expect(degToRad(0)).to.equal(0);
    expect(degToRad(180)).to.be.closeTo(Math.PI, 0.0001);
    expect(degToRad(90)).to.be.closeTo(Math.PI / 2, 0.0001);
    expect(degToRad(360)).to.be.closeTo(Math.PI * 2, 0.0001);
    expect(degToRad(45)).to.be.closeTo(Math.PI / 4, 0.0001);
  });

  test('radToDeg converts radians to degrees', () => {
    expect(radToDeg(0)).to.equal(0);
    expect(radToDeg(Math.PI)).to.be.closeTo(180, 0.0001);
    expect(radToDeg(Math.PI / 2)).to.be.closeTo(90, 0.0001);
    expect(radToDeg(Math.PI * 2)).to.be.closeTo(360, 0.0001);
    expect(radToDeg(Math.PI / 4)).to.be.closeTo(45, 0.0001);
  });

  test('damp performs frame-rate independent damped lerp', () => {
    // factor of 0 returns start
    expect(damp(0, 100, 16, 0)).to.equal(0);
    // factor of 1 returns end
    expect(damp(0, 100, 16, 1)).to.equal(100);
    // Intermediate factor gives value between start and end
    const result = damp(0, 100, 16, 0.5);
    expect(result).to.be.above(0);
    expect(result).to.be.below(100);
    // Larger deltaTime means closer to end
    const result1 = damp(0, 100, 16, 0.1);
    const result2 = damp(0, 100, 160, 0.1);
    expect(result2).to.be.above(result1);
  });

  // Chainable utility tests

  test('clamp as chainable curried function', () => {
    const clamp0to100 = clamp(0, 100);
    expect(clamp0to100(-10)).to.equal(0);
    expect(clamp0to100(50)).to.equal(50);
    expect(clamp0to100(150)).to.equal(100);
  });

  test('round as chainable curried function', () => {
    const round2 = round(2);
    expect(round2(3.14159)).to.equal(3.14);
    expect(round2(2.999)).to.equal(3);
  });

  test('snap as chainable curried function', () => {
    const snap10 = snap(10);
    expect(snap10(7)).to.equal(10);
    expect(snap10(3)).to.equal(0);
    expect(snap10(15)).to.equal(20);
  });

  test('lerp as chainable curried function', () => {
    const lerp0to100 = lerp(0, 100);
    expect(lerp0to100(0)).to.equal(0);
    expect(lerp0to100(0.5)).to.equal(50);
    expect(lerp0to100(1)).to.equal(100);
  });

  test('wrap as chainable curried function', () => {
    const wrap0to10 = wrap(0, 10);
    expect(wrap0to10(5)).to.equal(5);
    expect(wrap0to10(12)).to.equal(2);
    expect(wrap0to10(-3)).to.equal(7);
  });

  test('mapRange as chainable curried function', () => {
    const mapToPercent = mapRange(0, 10, 0, 100);
    expect(mapToPercent(5)).to.equal(50);
    expect(mapToPercent(0)).to.equal(0);
    expect(mapToPercent(10)).to.equal(100);
  });

  test('degToRad as chainable function', () => {
    const toRad = degToRad();
    expect(toRad(180)).to.be.closeTo(Math.PI, 0.0001);
  });

  test('radToDeg as chainable function', () => {
    const toDeg = radToDeg();
    expect(toDeg(Math.PI)).to.be.closeTo(180, 0.0001);
  });

  test('Chaining multiple utilities together', () => {
    const chain = mapRange(0, 100, 0, 1).round(2);
    expect(chain(50)).to.equal(0.5);
    expect(chain(33)).to.equal(0.33);
  });

  test('Chaining clamp after mapRange', () => {
    const chain = mapRange(0, 100, 0, 1000).clamp(0, 500);
    expect(chain(10)).to.equal(100);
    expect(chain(60)).to.equal(500);
    expect(chain(0)).to.equal(0);
  });

});

suite('Random utils', () => {

  test('random generates a number between min and max', () => {
    for (let i = 0; i < 50; i++) {
      const r = random(0, 10);
      expect(r).to.be.at.least(0);
      expect(r).to.be.at.most(10);
    }
  });

  test('random default range is 0 to 1', () => {
    for (let i = 0; i < 50; i++) {
      const r = random();
      expect(r).to.be.at.least(0);
      expect(r).to.be.at.most(1);
    }
  });

  test('random with decimal precision', () => {
    for (let i = 0; i < 50; i++) {
      const r = random(0, 10, 2);
      expect(r).to.be.at.least(0);
      expect(r).to.be.at.most(10);
      // Check decimal places
      const decimalStr = `${r}`.split('.')[1] || '';
      expect(decimalStr.length).to.be.at.most(2);
    }
  });

  test('createSeededRandom generates deterministic numbers', () => {
    const rng1 = createSeededRandom(42);
    const rng2 = createSeededRandom(42);
    const results1 = [];
    const results2 = [];
    for (let i = 0; i < 10; i++) {
      results1.push(rng1());
      results2.push(rng2());
    }
    expect(results1).to.deep.equal(results2);
  });

  test('createSeededRandom with different seeds gives different results', () => {
    const rng1 = createSeededRandom(1);
    const rng2 = createSeededRandom(2);
    let different = false;
    for (let i = 0; i < 10; i++) {
      if (rng1() !== rng2()) {
        different = true;
        break;
      }
    }
    expect(different).to.equal(true);
  });

  test('createSeededRandom respects min and max defaults', () => {
    const rng = createSeededRandom(42, 5, 10);
    for (let i = 0; i < 50; i++) {
      const r = rng();
      expect(r).to.be.at.least(5);
      expect(r).to.be.at.most(10);
    }
  });

  test('createSeededRandom override defaults per call', () => {
    const rng = createSeededRandom(42, 0, 100);
    for (let i = 0; i < 50; i++) {
      const r = rng(50, 60);
      expect(r).to.be.at.least(50);
      expect(r).to.be.at.most(60);
    }
  });

  test('randomPick picks from an array', () => {
    const items = ['a', 'b', 'c', 'd'];
    for (let i = 0; i < 50; i++) {
      const picked = randomPick(items);
      expect(items).to.include(picked);
    }
  });

  test('randomPick picks from a string', () => {
    const str = 'abcd';
    for (let i = 0; i < 50; i++) {
      const picked = randomPick(str);
      expect(str).to.include(picked);
    }
  });

  test('shuffle shuffles array in place', () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const arr = [...original];
    const result = shuffle(arr);
    // Returns the same reference
    expect(result).to.equal(arr);
    // Same elements
    expect(result.sort((a, b) => a - b)).to.deep.equal(original);
  });

  test('shuffle preserves all elements', () => {
    const arr = [1, 2, 3, 4, 5];
    const sum = arr.reduce((a, b) => a + b, 0);
    for (let i = 0; i < 20; i++) {
      const copy = [...arr];
      shuffle(copy);
      expect(copy.reduce((a, b) => a + b, 0)).to.equal(sum);
      expect(copy.length).to.equal(arr.length);
    }
  });

});
