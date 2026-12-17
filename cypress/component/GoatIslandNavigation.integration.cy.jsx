/* global cy, describe, it, beforeEach */
import React from "react";
import GoatIslandGame from "../../src/Goat island components/GoatIslandGame";

describe("Top-Down Integration: Question Advancement -> Trail Navigation -> Landmark Unlock", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.window().then((win) => {
      win.localStorage.clear();
    });
  });

  it("drives the character token along segment waypoints after a correct answer and unlocks the next landmark", () => {
    cy.mount(<GoatIslandGame />);

    cy.contains("button", "Female").click();
    cy.get('[data-cy="start-flag"]').click();

    // Confirm token starts at STAND_POINTS[0] (21.4%, 41.6%)
    cy.get('[data-cy="player-token"]')
      .should("be.visible")
      .and("have.attr", "style")
      .and("include", "left: 21.4%")
      .and("include", "top: 41.6%");

    // Complete landmark 0 question and continue
    cy.get('[data-cy="landmark-0"]').click();
    cy.get('[data-cy="answer-correct-option"]').click();
    cy.get('[data-cy="correct-continue-btn"]').click();

    // Wait for trail movement along TRAIL_WAYPOINTS["1"] to STAND_POINTS[1] (70.7%, 49.4%)
    cy.get('[data-cy="player-token"]', { timeout: 12000 })
      .should("have.attr", "style")
      .and("include", "left: 70.7%")
      .and("include", "top: 49.4%");

    // Verify landmark 1 is now interactive
    cy.get('[data-cy="landmark-1"]').click();
    cy.get('[data-cy="answer-correct-option"]').should("be.visible");
  });
});