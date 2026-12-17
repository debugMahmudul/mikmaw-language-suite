/* global cy, describe, it, beforeEach, expect */
import React from "react";
import GoatIslandGame from "../../src/Goat island components/GoatIslandGame";

describe("GoatIslandGame - Manual Component Test (Character Select, Modal Hiding & Waypoint Movement)", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it("selects a character, hides token during active modals, and moves token along segment waypoints after answering", () => {
    cy.mount(<GoatIslandGame />);

    // 1. Select character and start the game
    cy.contains("button", "Female").click();
    cy.get('[data-cy="start-flag"]').click();

    // 2. Record initial token placement at starting landmark 0
    cy.get('[data-cy="player-token"]')
      .should("be.visible")
      .invoke("attr", "style")
      .as("startStyle");

    // 3. Open question modal at landmark 0 -> token must hide
    cy.get('[data-cy="landmark-0"]').click();
    cy.get('[data-cy="answer-correct-option"]').should("be.visible");
    cy.get('[data-cy="player-token"]').should("not.be.visible");

    // 4. Answer correctly -> AnsweredCorrectly pop-in opens and token stays hidden
    cy.get('[data-cy="answer-correct-option"]').click();
    cy.get('[data-cy="correct-popin"]').should("be.visible");
    cy.get('[data-cy="player-token"]').should("not.be.visible");

    // 5. Click Continue -> token reappears and moves along segment 1
    cy.get('[data-cy="correct-continue-btn"]').click();
    cy.get('[data-cy="player-token"]').should("be.visible");

    // Wait for trail movement to complete at landmark 1
    cy.wait(8500);

    cy.get("@startStyle").then((startStyle) => {
      cy.get('[data-cy="player-token"]')
        .invoke("attr", "style")
        .should("not.eq", startStyle);
    });
  });
});