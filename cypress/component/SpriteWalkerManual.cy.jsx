/**
 * JH-MOD-1: SpriteWalker canvas module test.
 * Purpose: check scaled canvas size, a stable idle frame, and walking animation.
 * Student: Jory Habab (A00479529).
 * Covers the STPP's sprite-sheet/canvas mode. GoatIslandGame uses GIF mode.
 */

import React from 'react';
import SpriteWalker from '../../src/components/spritewalker';
import testSheet from '../fixtures/test-sheet.png';

const FRAME_SIZE = 50;
const IDLE_BLUE_PIXEL = [0, 0, 255, 255];
const IDLE_TIMES = [100, 200, 300];

describe('JH-MOD-1: SpriteWalker canvas mode', () => {
  let nextFrame;

  const stubAnimation = (win) => {
    cy.stub(win.performance, 'now').returns(0);
    cy.stub(win, 'requestAnimationFrame').callsFake((callback) => {
      nextFrame = callback;
      return 1;
    });
    cy.stub(win, 'cancelAnimationFrame');
  };

  const mountWalker = (props = {}) =>
    cy.mount(
      <SpriteWalker
        src={testSheet}
        isGif={false}
        cols={2}
        rows={1}
        totalFrames={2}
        fps={10}
        {...props}
      />
    );

  const getCanvas = () => cy.get('canvas').then(($canvas) => $canvas[0]);

  const loadedCanvas = (size = FRAME_SIZE) =>
    cy.get('canvas').should(($canvas) => {
      const canvas = $canvas[0];
      const ctx = canvas.getContext('2d');

      expect(canvas.width, 'canvas width after image load').to.equal(size);
      expect(canvas.height, 'canvas height after image load').to.equal(size);
      expect(
        ctx.getImageData(0, 0, 1, 1).data[3],
        'a painted, opaque frame'
      ).to.equal(255);
    });

  const advanceFrame = (time) =>
    cy.then(() => {
      expect(nextFrame, 'scheduled animation frame').to.be.a('function');
      const render = nextFrame;
      nextFrame = undefined;
      render(time);
    });

  const expectPixel = (canvas, expected) =>
    expect(
      Array.from(canvas.getContext('2d').getImageData(0, 0, 1, 1).data),
      'sampled pixel'
    ).to.deep.equal(expected);

  beforeEach(() => {
    nextFrame = undefined;
    cy.window().then(stubAnimation);
  });

  it('sizes the canvas to one 50 x 50 frame multiplied by scale', () => {
    mountWalker({ scale: 2, isWalking: false });
    loadedCanvas(100);
  });

  it('keeps the idle frame unchanged while isWalking is false', () => {
    mountWalker({ isWalking: false, idleFrame: 1 });

    loadedCanvas().then(($canvas) => {
      const canvas = $canvas[0];
      expectPixel(canvas, IDLE_BLUE_PIXEL);
      const idleImage = canvas.toDataURL();

      IDLE_TIMES.forEach((time) => {
        advanceFrame(time).then(() => {
          expect(canvas.toDataURL(), `idle image at ${time} ms`).to.equal(idleImage);
        });
      });
    });
  });

  it('changes frames over time while isWalking is true', () => {
    mountWalker({ isWalking: true });

    loadedCanvas().then(($canvas) => {
      const canvas = $canvas[0];
      const firstImage = canvas.toDataURL();

      advanceFrame(100)
        .then(() => {
          expect(canvas.toDataURL(), 'next frame after 100 ms').not.to.equal(firstImage);
          expectPixel(canvas, IDLE_BLUE_PIXEL);
        })
        .then(() => advanceFrame(200))
        .then(() => {
          expect(canvas.toDataURL(), 'animation loops back after 200 ms').to.equal(firstImage);
        });
    });
  });
});
