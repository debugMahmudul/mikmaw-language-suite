/* global cy, describe, it, beforeEach */
import React from "react";
import GoatIslandGame from "../../src/Goat island components/GoatIslandGame";

describe("GoatIslandGame - AI-Generated Waypoint Arrival & Lock Test", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it("blocks clicking the target landmark while moving and enables it upon arrival", () => {
    cy.mount(<GoatIslandGame />);

    // Select character and start game
    cy.contains("button", "Male").click();
    cy.get('[data-cy="start-flag"]').click();

    // Character starts already arrived at landmark 0
    cy.get('[data-cy="player-token"]').should("be.visible");
    cy.get('[data-cy="landmark-0"]').should("be.visible").click();

    // Token must hide while the question modal is open
    cy.get('[data-cy="player-token"]').should("not.be.visible");

    // Answer correctly and continue
    cy.get('[data-cy="answer-correct-option"]').click();
    cy.get('[data-cy="correct-popin"]').should("be.visible");
    cy.get('[data-cy="correct-continue-btn"]').click();

    // While walking from landmark 0 -> landmark 1:
    // Token is visible, and clicking landmark 1 should not open a question yet
    cy.get('[data-cy="player-token"]').should("be.visible");
    cy.get('[data-cy="landmark-1"]').click();
    cy.get('[data-cy="answer-correct-option"]').should("not.exist");

    // Wait for trail walk to finish
    cy.wait(8500);

    // Once arrived, clicking landmark 1 opens the next question
    cy.get('[data-cy="landmark-1"]').click();
    cy.get('[data-cy="answer-correct-option"]').should("be.visible");
  });
});