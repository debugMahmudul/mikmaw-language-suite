/**
 * HintsComponent.cy.jsx
 *
 * Purpose:
 *   Component (module) test for the Goat Island hint screen (HintsComponent).
 *   Checks tap-to-show English translation, the client's font-size rule
 *   (English smaller than the Mi'kmaw word) and the "Got it" button.
 *   Covers the module test planned in the STPP (manually written test).
 *
 *   Hint words have no recordings yet (HINT_AUDIO in wordAudio.js is empty),
 *   so this test does NOT check hint sound. It only checks that opening the
 *   screen does not try to play a sound that does not exist.
 *
 *   AI use: the STPP planned this as my manually written test. I chose what
 *   to check myself (the 5 checks listed in my STPP section), but an AI tool
 *   (Claude) helped me write the Cypress code. I reviewed every line and ran
 *   the test myself.
 *
 * Author: Mahmudul Hasan Hamim (A00466507)
 */

import React from "react";
import HintsComponent from "../../src/Goat island components/Modals/HintsComponent";
import { GOAT_ISLAND_LANGUAGE } from "../../src/Goat island components/GoatIslandLanguageContent";

// Sample question: only the fields the hint screen uses.
const sampleQuestion = {
    Word: "lentuk",
    Hint: "sune'wit",
    HintTranslation: "Fast",
};

const content = GOAT_ISLAND_LANGUAGE.english;

describe("<HintsComponent /> - hint screen", () => {
    beforeEach(() => {
        cy.viewport(1280, 720);
        // Stub audio so no real sound plays and we can count play() calls.
        cy.stub(HTMLMediaElement.prototype, "play").resolves().as("play");

        const close = cy.stub().as("close");
        cy.mount(
            <HintsComponent
                close={close}
                question={sampleQuestion}
                numHints={2}
                content={content}
            />
        );
    });

    it("shows the Mi'kmaw hint word, with the English hidden at first", () => {
        cy.get('[data-cy="hint-word"]').should("be.visible").and("contain", "sune'wit");
        cy.get('[data-cy="hint-translation"]').should("not.exist");
        cy.get('[data-cy="hint-word"]').should("have.attr", "aria-pressed", "false");
    });

    it("shows the English after one tap and hides it after a second tap", () => {
        cy.get('[data-cy="hint-word"]').click();
        cy.get('[data-cy="hint-translation"]').should("be.visible").and("have.text", "Fast");
        cy.get('[data-cy="hint-word"]').should("have.attr", "aria-pressed", "true");

        cy.get('[data-cy="hint-word"]').click();
        cy.get('[data-cy="hint-translation"]').should("not.exist");
    });

    it("shows the English smaller than the Mi'kmaw word (client rule)", () => {
        cy.get('[data-cy="hint-word"]').click();

        cy.get('[data-cy="hint-word"] span').first().then(($word) => {
            const wordSize = parseFloat(getComputedStyle($word[0]).fontSize);

            cy.get('[data-cy="hint-translation"]').then(($english) => {
                const englishSize = parseFloat(getComputedStyle($english[0]).fontSize);
                expect(englishSize, "English font size (px)").to.be.lessThan(wordSize);
            });
        });
    });

    it("shows how many hints are left", () => {
        cy.contains("You have 2 hints remaining").should("be.visible");
    });

    it("calls close once when the child taps 'Got it'", () => {
        cy.contains("button", "Got it").click();
        cy.get("@close").should("have.been.calledOnce");
    });

    it("does not play any sound, because hint words have no recordings yet", () => {
        cy.get('[data-cy="hint-word"]').click();
        cy.get("@play").should("not.have.been.called");
    });
});
