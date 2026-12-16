/**
 * CW-INT-1 (top-down integration test)
 * Components: GoatIslandGame.js + ActiveQuestionComponent.js, integrated with
 *             landmarks.js and questions.js.
 *
 * The test is the driver: it mounts GoatIslandGame, plays the first two landmarks,
 * and checks that selecting a landmark loads that landmark's question.
 * The stub: the browser's audio play() is replaced so autoplay blocking cannot
 * fail the test. The dictionary and the language content are never opened or
 * asserted on, so this test exercises only the components named above.
 *
 * Author: Camille Williams (A00474876)
 */
import React from "react";
import GoatIslandGame from "../../src/Goat island components/GoatIslandGame";
import { Landmarks } from "../../src/Goat island components/landmarks";
import { Questions } from "../../src/Goat island components/questions";

describe("Integration: GoatIslandGame + ActiveQuestionComponent + landmarks + questions", () => {
    beforeEach(() => {
        cy.viewport(1280, 720);
        cy.clearLocalStorage();

        // Stub: no real sound, and no NotAllowedError from the autoplay policy
        cy.window().then((win) => {
            cy.stub(win.HTMLMediaElement.prototype, "play").resolves();
        });

        cy.mount(<GoatIslandGame />);
        cy.contains("button", "No, Just Play").click();
        cy.get('img[alt="Play Flag"]').click();
    });

    it("has a question available for every landmark", () => {
        expect(Questions.length).to.be.at.least(Landmarks.length);
    });

    it("does not open a question when a landmark other than the target is clicked", () => {
        cy.get('[data-cy="landmark-1"]').click({ force: true });
        cy.get('[data-cy="answer-correct-option"]').should("not.exist");
    });

    it("loads a question when the target landmark is selected", () => {
        cy.get('[data-cy="landmark-0"]').should("not.have.class", "cursor-not-allowed").click();

        cy.get('[data-cy="answer-correct-option"]').should("be.visible");
        // the landmark that was clicked gives way to its question
        cy.get('[data-cy="landmark-0"]').should("not.be.visible");
    });

    it("loads a different question when the next landmark is selected", () => {
        let firstQuestion;

        cy.get('[data-cy="landmark-0"]').should("not.have.class", "cursor-not-allowed").click();
        cy.get('[data-cy="answer-correct-option"]')
            .should("be.visible")
            .then(($option) => {
                firstQuestion = $option[0].outerHTML;
            })
            .click();
        cy.get('[data-cy="correct-continue-btn"]').click({ force: true });

        // the character walks to the next landmark; the landmark becomes clickable on arrival
        cy.get('[data-cy="landmark-1"]', { timeout: 30000 })
            .should("not.have.class", "cursor-not-allowed")
            .click();

        cy.get('[data-cy="answer-correct-option"]')
            .should("be.visible")
            .then(($option) => {
                expect($option[0].outerHTML).to.not.equal(firstQuestion);
            });
    });
});
