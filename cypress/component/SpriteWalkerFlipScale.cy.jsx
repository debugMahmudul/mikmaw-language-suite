  /**
 * JH-MOD-2: SpriteWalker flipX and scale module test.
 * Purpose: check that flipX mirrors the sprite and that scale resizes the canvas.
 * Student: Jory Habab (A00479529).
 * AI use: generated with Claude, then run and reviewed by me.
 * Fixture: test-sheet.png is 100 x 50 (left half red, right half blue), used as one frame.
 */

import React from 'react';
import SpriteWalker from '../../src/components/spritewalker';
import testSheet from '../fixtures/test-sheet.png';

const SHEET = { width: 100, height: 50 };
const RED = [255, 0, 0, 255];
const BLUE = [0, 0, 255, 255];

describe('JH-MOD-2: SpriteWalker flipX and scale', () => {
  const mountWalker = (props = {}) =>
    cy.mount(
      <SpriteWalker
        src={testSheet}
        isGif={false}
        cols={1}
        rows={1}
        totalFrames={1}
        isWalking={false}
        {...props}
      />
    );

  const expectSides = (leftColour, rightColour) =>
    cy.get('canvas').should(($canvas) => {
      const canvas = $canvas[0];
      const ctx = canvas.getContext('2d');
      const pixelAt = (x) => Array.from(ctx.getImageData(x, canvas.height / 2, 1, 1).data);

      expect(canvas.width, 'canvas width after image load').to.equal(SHEET.width);
      expect(pixelAt(canvas.width * 0.25), 'left side colour').to.deep.equal(leftColour);
      expect(pixelAt(canvas.width * 0.75), 'right side colour').to.deep.equal(rightColour);
    });

  it('draws the sprite the normal way round when flipX is false', () => {
    mountWalker({ flipX: false });
    expectSides(RED, BLUE);
  });

  it('mirrors the sprite when flipX is true', () => {
    mountWalker({ flipX: true });
    expectSides(BLUE, RED);
  });

  [2, 3].forEach((scale) => {
    it(`resizes the canvas when scale is ${scale}`, () => {
      mountWalker({ scale });
      cy.get('canvas').should(($canvas) => {
        expect($canvas[0].width, 'canvas width').to.equal(SHEET.width * scale);
        expect($canvas[0].height, 'canvas height').to.equal(SHEET.height * scale);
      });
    });
  });
});
