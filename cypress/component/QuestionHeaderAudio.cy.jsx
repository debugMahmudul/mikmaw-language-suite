/**
 * QuestionHeaderAudio.cy.jsx
 *
 * Purpose:
 *   Top-down integration test, as planned in the STPP:
 *     QuestionHeader (top module) -> ReplayButton + the useWordAudio hook.
 *   The real components are used together; only the browser's sound
 *   functions are stubbed.
 *
 *   Driver: this test file. It mounts QuestionHeader and passes it the props
 *           that GoatIslandGame would normally pass (it takes the game's place).
 *   Stubs:  HTMLMediaElement.prototype.play and .pause, so no real sound plays
 *           and the browser's autoplay blocking cannot make the test fail.
 *
 *   The expected sound files come from WORD_AUDIO in wordAudio.js (the same
 *   list the game uses), so the test keeps working if the MP3 files change.
 *
 *   AI use: this test was written with help from an AI tool (Claude).
 *
 *   My comment on how useful the AI was:
 *     Very useful for the hard parts of this test. It showed how to stub
 *     play() and pause() so each call records which sound file it was for and
 *     where it started (currentTime), and how to use rerender() so this test
 *     file can act as the driver and change the question like the game does.
 *     It read the real code instead of my plan: the word uses
 *     data-cy="mikmaw-word" in QuestionHeader, not "question-word" from the
 *     STPP, and it took the sound files from WORD_AUDIO, so the test still
 *     passed after we swapped the computer voices for real recordings.
 *     Limits: I had to give it the real component and hook code, and check
 *     each expected result myself (for example that the old sound is paused
 *     when the question changes). It saved me a lot of time, but I still had
 *     to understand and review every line.
 *
 * Author: Mahmudul Hasan Hamim (A00466507)
 */

import React from "react";
import { QuestionHeader } from "../../src/Goat island components/components/QuestionHeader";
import { WORD_AUDIO } from "../../src/Goat island components/wordAudio";
import { GOAT_ISLAND_LANGUAGE } from "../../src/Goat island components/GoatIslandLanguageContent";

const content = GOAT_ISLAND_LANGUAGE.english;

// The full URL the browser gives an Audio object made from this file.
const fullUrl = (file) => new URL(file, document.baseURI).href;

describe("QuestionHeader + ReplayButton + useWordAudio (top-down integration)", () => {
    // Every play() / pause() call, with the sound file and start position at that moment.
    let plays;
    let pauses;

    beforeEach(() => {
        cy.viewport(1280, 720);
        plays = [];
        pauses = [];

        cy.stub(HTMLMediaElement.prototype, "play").callsFake(function () {
            plays.push({ src: this.src, currentTime: this.currentTime });
            return Promise.resolve();
        });
        cy.stub(HTMLMediaElement.prototype, "pause").callsFake(function () {
            pauses.push({ src: this.src });
        });
    });

    it("plays the word's sound once when the question is shown", () => {
        cy.mount(<QuestionHeader currentQuestion={{ Word: "lentuk" }} content={content} />);

        cy.get('[data-cy="mikmaw-word"]').should("have.text", "lentuk");
        cy.wrap(plays).should("have.length", 1);
        cy.then(() => {
            expect(plays[0].src).to.equal(fullUrl(WORD_AUDIO["lentuk"]));
        });
    });

    it("plays the same sound again from the beginning when the replay button is clicked", () => {
        cy.mount(<QuestionHeader currentQuestion={{ Word: "lentuk" }} content={content} />);
        cy.wrap(plays).should("have.length", 1);

        cy.get('[data-cy="replay-word"]').click();

        cy.wrap(plays).should("have.length", 2);
        cy.then(() => {
            expect(plays[1].src).to.equal(fullUrl(WORD_AUDIO["lentuk"]));
            expect(plays[1].currentTime, "starts from the beginning").to.equal(0);
        });
    });

    it("stops the old sound and plays the new one when the question changes", () => {
        cy.mount(<QuestionHeader currentQuestion={{ Word: "lentuk" }} content={content} />)
            .then(({ rerender }) => {
                cy.wrap(plays).should("have.length", 1);
                // The driver moves on to the next question, like the game would.
                rerender(<QuestionHeader currentQuestion={{ Word: "kitpu" }} content={content} />);
            });

        cy.get('[data-cy="mikmaw-word"]').should("have.text", "kitpu");
        cy.wrap(plays).should("have.length", 2);
        cy.then(() => {
            expect(pauses.map((p) => p.src), "old sound paused").to.include(fullUrl(WORD_AUDIO["lentuk"]));
            expect(plays[1].src, "new sound played").to.equal(fullUrl(WORD_AUDIO["kitpu"]));
        });
    });

    it("plays no sound and shows no replay button when there is no question", () => {
        cy.mount(<QuestionHeader currentQuestion={null} content={content} />);

        cy.contains(content.clickLandmark).should("be.visible");
        cy.get('[data-cy="replay-word"]').should("not.exist");
        cy.then(() => {
            expect(plays, "play() calls").to.have.length(0);
        });
    });
});
