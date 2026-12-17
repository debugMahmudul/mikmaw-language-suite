/* global cy, describe, it, beforeEach */
import React from "react";
import GoatIslandGame from "../../src/Goat island components/GoatIslandGame";

function startWithoutSaving(characterLabel) {
  cy.contains("button", /no, just play/i).should("be.visible").click();
  if (characterLabel) {
    cy.contains("button", characterLabel).should("be.visible").click();
  }
  cy.get('img[alt="Play Flag"]').should("be.visible").click();
}

const playerToken = () => cy.get('div.absolute[style*="translate(-50%, -100%)"]');

describe("GoatIslandGame - AI-Generated Waypoint Arrival & Lock Test", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it("blocks clicking the target landmark while moving and enables it upon arrival", () => {
    cy.mount(<GoatIslandGame />);

    // Dismiss save modal, select character, and start game
    startWithoutSaving("Male");

    // Character starts already arrived at landmark 0
    playerToken().should("be.visible");
    cy.get('[data-cy="landmark-0"]').should("be.visible").click();

    // Token must hide while the question modal is open
    playerToken().should("not.be.visible");

    // Answer correctly and continue
    cy.get('[data-cy="answer-correct-option"]').click();
    cy.get('[data-cy="correct-popin"]').should("be.visible");
    cy.get('[data-cy="correct-continue-btn"]').click();

    // While walking from landmark 0 -> landmark 1:
    // Token is visible, and clicking landmark 1 should not open a question yet
    playerToken().should("be.visible");
    cy.get('[data-cy="landmark-1"]').click();
    cy.get('[data-cy="answer-correct-option"]').should("not.exist");

    // Wait for trail walk to finish and landmark 1 to unlock
    cy.get('[data-cy="landmark-1"]', { timeout: 15000 })
      .should("not.have.class", "cursor-not-allowed");

    // Once arrived, clicking landmark 1 opens the next question
    cy.get('[data-cy="landmark-1"]').click();
    cy.get('[data-cy="answer-correct-option"]').should("be.visible");
  });
});