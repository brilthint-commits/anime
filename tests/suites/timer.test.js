import {
  expect,
} from '../utils.js';

import {
  createTimer,
} from '../../dist/modules/index.js';

suite('Timers', () => {

  test('Create a basic timer with default parameters', () => {
    const timer = createTimer({ autoplay: false });
    expect(timer.paused).to.equal(true);
    expect(timer.began).to.equal(false);
    expect(timer.completed).to.equal(false);
    expect(timer.currentTime).to.equal(0);
    expect(timer.progress).to.equal(0);
    expect(timer.iterationDuration).to.equal(Infinity);
    timer.cancel();
  });

  test('Create a timer with a specific duration', () => {
    const timer = createTimer({ duration: 500, autoplay: false });
    expect(timer.iterationDuration).to.equal(500);
    expect(timer.duration).to.equal(500);
    expect(timer.paused).to.equal(true);
    timer.cancel();
  });

  test('Create a timer with a delay', () => {
    const timer = createTimer({ duration: 500, delay: 100, autoplay: false });
    expect(timer._delay).to.equal(100);
    expect(timer.iterationDuration).to.equal(500);
    timer.cancel();
  });

  test('Timer seek updates currentTime', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    timer.seek(500);
    expect(timer.currentTime).to.equal(500);
    timer.seek(0);
    expect(timer.currentTime).to.equal(0);
    timer.seek(1000);
    expect(timer.currentTime).to.equal(1000);
    timer.cancel();
  });

  test('Timer progress reflects position in duration', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    timer.seek(0);
    expect(timer.progress).to.equal(0);
    timer.seek(500);
    expect(timer.progress).to.equal(0.5);
    timer.seek(1000);
    expect(timer.progress).to.equal(1);
    timer.cancel();
  });

  test('Timer pause and resume', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    expect(timer.paused).to.equal(true);
    timer.resume();
    expect(timer.paused).to.equal(false);
    timer.pause();
    expect(timer.paused).to.equal(true);
    timer.cancel();
  });

  test('Timer pause callback is triggered', () => {
    let pauseCalled = 0;
    const timer = createTimer({
      duration: 1000,
      autoplay: false,
      onPause: () => { pauseCalled++; },
    });
    timer.resume();
    timer.pause();
    expect(pauseCalled).to.equal(1);
    timer.cancel();
  });

  test('Timer restart resets and resumes', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    timer.seek(500);
    expect(timer.currentTime).to.equal(500);
    timer.restart();
    expect(timer.paused).to.equal(false);
    expect(timer.began).to.equal(false);
    expect(timer.completed).to.equal(false);
    timer.cancel();
  });

  test('Timer cancel sets cancelled flag', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    timer.seek(500);
    timer.cancel();
    expect(timer._cancelled).to.equal(1);
    expect(timer.cancelled).to.equal(true);
    expect(timer.paused).to.equal(true);
  });

  test('Timer cancelled getter and setter', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    expect(timer.cancelled).to.equal(false);
    timer.cancel();
    expect(timer.cancelled).to.equal(true);
  });

  test('Timer complete seeks to end and cancels', () => {
    const timer = createTimer({ duration: 500, autoplay: false });
    timer.complete();
    expect(timer.currentTime).to.equal(500);
    expect(timer._cancelled).to.equal(1);
    expect(timer.paused).to.equal(true);
  });

  test('Timer reset restores initial state', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    timer.seek(500);
    expect(timer.currentTime).to.equal(500);
    timer.reset();
    expect(timer.currentTime).to.equal(0);
    expect(timer.paused).to.equal(true);
    expect(timer.began).to.equal(false);
    expect(timer.completed).to.equal(false);
    timer.cancel();
  });

  test('Timer with loop parameter', () => {
    const timer = createTimer({ duration: 100, loop: 2, autoplay: false });
    // 3 iterations (loop: 2 means 1 + 2 extra)
    expect(timer.iterationCount).to.equal(3);
    expect(timer.duration).to.equal(300);
    timer.cancel();
  });

  test('Timer with loopDelay parameter', () => {
    const timer = createTimer({ duration: 100, loop: 1, loopDelay: 50, autoplay: false });
    // 2 iterations with loopDelay: (100 + 50) * 2 - 50 = 250
    expect(timer.iterationCount).to.equal(2);
    expect(timer.duration).to.equal(250);
    timer.cancel();
  });

  test('Timer iterationProgress reflects position within current iteration', () => {
    const timer = createTimer({ duration: 100, loop: 2, autoplay: false });
    timer.seek(0);
    expect(timer.iterationProgress).to.equal(0);
    timer.seek(50);
    expect(timer.iterationProgress).to.equal(0.5);
    timer.seek(100);
    expect(timer.iterationProgress).to.equal(0);
    timer.seek(150);
    expect(timer.iterationProgress).to.equal(0.5);
    timer.cancel();
  });

  test('Timer currentIteration tracks loop index', () => {
    const timer = createTimer({ duration: 100, loop: 2, autoplay: false });
    timer.seek(0);
    expect(timer.currentIteration).to.equal(0);
    timer.seek(100);
    expect(timer.currentIteration).to.equal(1);
    timer.seek(200);
    expect(timer.currentIteration).to.equal(2);
    timer.cancel();
  });

  test('Timer with alternate flag', () => {
    const timer = createTimer({ duration: 100, loop: 1, alternate: true, autoplay: false });
    expect(timer._alternate).to.equal(true);
    expect(timer.iterationCount).to.equal(2);
    timer.cancel();
  });

  test('Timer with reversed flag', () => {
    const timer = createTimer({ duration: 100, reversed: true, autoplay: false });
    expect(timer._reversed).to.equal(1);
    expect(timer.reversed).to.equal(true);
    timer.cancel();
  });

  test('Timer with custom id', () => {
    const timer = createTimer({ id: 'my-timer', duration: 100, autoplay: false });
    expect(timer.id).to.equal('my-timer');
    timer.cancel();
  });

  test('Timer stretch changes duration proportionally', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    expect(timer.duration).to.equal(1000);
    timer.stretch(2000);
    expect(timer.duration).to.equal(2000);
    expect(timer.iterationDuration).to.equal(2000);
    timer.cancel();
  });

  test('Timer onBegin callback fires at start', () => {
    let beginCalled = 0;
    const timer = createTimer({
      duration: 100,
      autoplay: false,
      onBegin: () => { beginCalled++; },
    });
    expect(beginCalled).to.equal(0);
    timer.seek(10);
    expect(beginCalled).to.equal(1);
    // Seeking again should not trigger onBegin again
    timer.seek(50);
    expect(beginCalled).to.equal(1);
    timer.cancel();
  });

  test('Timer onUpdate callback fires on seek', () => {
    let updateCount = 0;
    const timer = createTimer({
      duration: 100,
      autoplay: false,
      onUpdate: () => { updateCount++; },
    });
    timer.seek(50);
    expect(updateCount).to.be.above(0);
    timer.cancel();
  });

  test('Timer onComplete callback fires when completed', resolve => {
    let completeCalled = 0;
    const timer = createTimer({
      duration: 30,
      onComplete: () => {
        completeCalled++;
        expect(completeCalled).to.equal(1);
        resolve();
      },
    });
  });

  test('Timer onLoop callback fires on loop', () => {
    let loopCount = 0;
    const timer = createTimer({
      duration: 100,
      loop: 2,
      autoplay: false,
      onLoop: () => { loopCount++; },
    });
    timer.seek(100);
    expect(loopCount).to.equal(1);
    timer.seek(200);
    expect(loopCount).to.equal(2);
    timer.cancel();
  });

  test('Timer onBeforeUpdate callback fires before onUpdate', () => {
    const callOrder = [];
    const timer = createTimer({
      duration: 100,
      autoplay: false,
      onBeforeUpdate: () => { callOrder.push('before'); },
      onUpdate: () => { callOrder.push('update'); },
    });
    timer.seek(50);
    expect(callOrder[0]).to.equal('before');
    expect(callOrder[1]).to.equal('update');
    timer.cancel();
  });

  test('Timer currentTime setter pauses, seeks, and resumes', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    timer.resume();
    timer.currentTime = 500;
    expect(timer.currentTime).to.equal(500);
    expect(timer.paused).to.equal(false);
    timer.cancel();
  });

  test('Timer progress setter', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    timer.progress = 0.5;
    expect(timer.currentTime).to.equal(500);
    timer.progress = 1;
    expect(timer.currentTime).to.equal(1000);
    timer.cancel();
  });

  test('Timer speed getter and setter', () => {
    const timer = createTimer({ duration: 1000, playbackRate: 2, autoplay: false });
    expect(timer.speed).to.equal(2);
    timer.speed = 0.5;
    expect(timer.speed).to.equal(0.5);
    timer.cancel();
  });

  test('Timer currentIteration setter', () => {
    const timer = createTimer({ duration: 100, loop: 3, autoplay: false });
    timer.currentIteration = 2;
    expect(timer.currentIteration).to.equal(2);
    expect(timer.currentTime).to.equal(200);
    timer.cancel();
  });

  test('Timer iterationCurrentTime getter and setter', () => {
    const timer = createTimer({ duration: 100, loop: 2, autoplay: false });
    timer.seek(150);
    expect(timer.iterationCurrentTime).to.equal(50);
    timer.iterationCurrentTime = 75;
    expect(timer.iterationCurrentTime).to.equal(75);
    timer.cancel();
  });

  test('Timer iterationProgress setter', () => {
    const timer = createTimer({ duration: 100, loop: 2, autoplay: false });
    timer.seek(100); // Start of second iteration
    timer.iterationProgress = 0.5;
    expect(timer.iterationProgress).to.equal(0.5);
    expect(timer.iterationCurrentTime).to.equal(50);
    timer.cancel();
  });

  test('Timer then() returns a promise', resolve => {
    createTimer({ duration: 30 }).then(timer => {
      expect(timer.completed).to.equal(true);
      expect(timer.currentTime).to.equal(30);
      resolve();
    });
  });

  test('Timer then() resolves immediately if already completed', resolve => {
    const timer = createTimer({ duration: 100, autoplay: false });
    timer.complete();
    timer.then(t => {
      expect(t.currentTime).to.equal(100);
      resolve();
    });
  });

  test('Timer revert seeks to 0 and cancels', () => {
    const timer = createTimer({ duration: 1000, autoplay: false });
    timer.seek(500);
    timer.revert();
    expect(timer._cancelled).to.equal(1);
    expect(timer.paused).to.equal(true);
  });

  test('Timer with loop: true creates infinite iterations', () => {
    const timer = createTimer({ duration: 100, loop: true, autoplay: false });
    expect(timer.iterationCount).to.equal(Infinity);
    timer.cancel();
  });

  test('Timer with loop: Infinity creates infinite iterations', () => {
    const timer = createTimer({ duration: 100, loop: Infinity, autoplay: false });
    expect(timer.iterationCount).to.equal(Infinity);
    timer.cancel();
  });

  test('Timer with negative loop creates infinite iterations', () => {
    const timer = createTimer({ duration: 100, loop: -1, autoplay: false });
    expect(timer.iterationCount).to.equal(Infinity);
    timer.cancel();
  });

  test('Timer frameRate parameter sets fps', () => {
    const timer = createTimer({ duration: 100, frameRate: 30, autoplay: false });
    expect(timer._fps).to.equal(30);
    timer.cancel();
  });

});
