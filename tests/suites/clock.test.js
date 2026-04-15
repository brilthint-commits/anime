import {
  expect,
} from '../utils.js';

import {
  Clock,
} from '../../dist/modules/core/clock.js';

import {
  K,
  maxFps,
  minValue,
  tickModes,
} from '../../dist/modules/core/consts.js';

suite('Clock', () => {

  test('Clock constructor initializes with default values', () => {
    const clock = new Clock();
    expect(clock.deltaTime).to.equal(0);
    expect(clock._currentTime).to.equal(0);
    expect(clock._lastTickTime).to.equal(0);
    expect(clock._startTime).to.equal(0);
    expect(clock._lastTime).to.equal(0);
    expect(clock._scheduledTime).to.equal(0);
    expect(clock._fps).to.equal(maxFps);
    expect(clock._speed).to.equal(1);
    expect(clock._hasChildren).to.equal(false);
    expect(clock._head).to.equal(null);
    expect(clock._tail).to.equal(null);
  });

  test('Clock constructor accepts an initial time', () => {
    const clock = new Clock(500);
    expect(clock._currentTime).to.equal(500);
    expect(clock._lastTickTime).to.equal(500);
    expect(clock._startTime).to.equal(500);
    expect(clock._lastTime).to.equal(500);
  });

  test('fps getter returns the frame rate', () => {
    const clock = new Clock();
    expect(clock.fps).to.equal(maxFps);
  });

  test('fps setter updates frame rate and frame duration', () => {
    const clock = new Clock();
    clock.fps = 60;
    expect(clock._fps).to.equal(60);
    expect(clock._frameDuration).to.be.closeTo(K / 60, 0.01);
  });

  test('fps setter clamps to minValue', () => {
    const clock = new Clock();
    clock.fps = 0;
    expect(clock._fps).to.equal(minValue);
  });

  test('speed getter returns the playback rate', () => {
    const clock = new Clock();
    expect(clock.speed).to.equal(1);
  });

  test('speed setter updates the playback rate', () => {
    const clock = new Clock();
    clock.speed = 2;
    expect(clock._speed).to.equal(2);
  });

  test('speed setter clamps to minValue', () => {
    const clock = new Clock();
    clock.speed = 0;
    expect(clock._speed).to.equal(minValue);
  });

  test('requestTick returns NONE if not enough time has passed', () => {
    const clock = new Clock();
    // Set scheduled time ahead
    clock._scheduledTime = 1000;
    const result = clock.requestTick(500);
    expect(result).to.equal(tickModes.NONE);
    expect(clock._lastTickTime).to.equal(500);
  });

  test('requestTick returns AUTO when enough time has passed', () => {
    const clock = new Clock();
    clock._scheduledTime = 0;
    const result = clock.requestTick(100);
    expect(result).to.equal(tickModes.AUTO);
    expect(clock._lastTickTime).to.equal(100);
    expect(clock._scheduledTime).to.be.above(0);
  });

  test('requestTick advances scheduledTime correctly', () => {
    const clock = new Clock();
    clock._scheduledTime = 0;
    clock._frameDuration = 16; // ~60fps
    const result = clock.requestTick(20);
    expect(result).to.equal(tickModes.AUTO);
    // scheduledTime should advance by at least frameDuration
    expect(clock._scheduledTime).to.be.at.least(16);
  });

  test('computeDeltaTime calculates time difference', () => {
    const clock = new Clock();
    clock._lastTime = 100;
    const delta = clock.computeDeltaTime(150);
    expect(delta).to.equal(50);
    expect(clock.deltaTime).to.equal(50);
    expect(clock._lastTime).to.equal(150);
  });

  test('computeDeltaTime consecutive calls', () => {
    const clock = new Clock();
    clock._lastTime = 0;
    clock.computeDeltaTime(16);
    expect(clock.deltaTime).to.equal(16);
    clock.computeDeltaTime(32);
    expect(clock.deltaTime).to.equal(16);
    clock.computeDeltaTime(50);
    expect(clock.deltaTime).to.equal(18);
  });

});
