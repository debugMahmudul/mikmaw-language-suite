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

describe("Top-Down Integration: Question Advancement -> Trail Navigation -> Landmark Unlock", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.window().then((win) => {
      win.localStorage.clear();
    });
  });

  it("drives the character token along segment waypoints after a correct answer and unlocks the next landmark", () => {
    cy.mount(<GoatIslandGame />);

    startWithoutSaving("Female");

    // Confirm token starts at STAND_POINTS[0] (26.0%, 39.5%)
    playerToken()
      .should("be.visible")
      .and("have.attr", "style")
      .and("include", "left: 26%")
      .and("include", "top: 39.5%");

    // Complete landmark 0 question and continue
    cy.get('[data-cy="landmark-0"]').click();
    cy.get('[data-cy="answer-correct-option"]').click();
    cy.get('[data-cy="correct-continue-btn"]').click();

    // Wait for trail movement along TRAIL_WAYPOINTS["1"] to STAND_POINTS[1] (70.7%, 49.4%)
    cy.get('[data-cy="landmark-1"]', { timeout: 15000 })
      .should("not.have.class", "cursor-not-allowed");

    playerToken({ timeout: 15000 })
      .should("have.attr", "style")
      .and("include", "left: 75.1%")
      .and("include", "top: 45.4%");

    // Verify landmark 1 is now interactive
    cy.get('[data-cy="landmark-1"]').click();
    cy.get('[data-cy="answer-correct-option"]').should("be.visible");
  });
});