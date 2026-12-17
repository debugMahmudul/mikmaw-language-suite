/* global cy, describe, it, beforeEach, expect */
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

describe("GoatIslandGame - Manual Component Test (Character Select, Modal Hiding & Waypoint Movement)", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it("selects a character, hides token during active modals, and moves token along segment waypoints after answering", () => {
    cy.mount(<GoatIslandGame />);

    // 1. Dismiss save modal, select character, and start the game
    startWithoutSaving("Female");

    // 2. Record initial token placement at starting landmark 0
    playerToken()
      .should("be.visible")
      .invoke("attr", "style")
      .as("startStyle");

    // 3. Open question modal at landmark 0 -> token must hide
    cy.get('[data-cy="landmark-0"]').click();
    cy.get('[data-cy="answer-correct-option"]').should("be.visible");
    playerToken().should("not.be.visible");

    // 4. Answer correctly -> AnsweredCorrectly pop-in opens and token stays hidden
    cy.get('[data-cy="answer-correct-option"]').click();
    cy.get('[data-cy="correct-popin"]').should("be.visible");
    playerToken().should("not.be.visible");

    // 5. Click Continue -> token reappears and moves along segment 1
    cy.get('[data-cy="correct-continue-btn"]').click();
    playerToken().should("be.visible");

    // Wait for trail movement to complete at landmark 1
    cy.get('[data-cy="landmark-1"]', { timeout: 15000 })
      .should("not.have.class", "cursor-not-allowed");

    cy.get("@startStyle").then((startStyle) => {
      playerToken()
        .should("have.attr", "style")
        .and("include", "left: 75.1%")
        .and("include", "top: 45.4%");
    });

    // 6. Open question at landmark 1 -> token must hide
    cy.get('[data-cy="landmark-1"]').click();
    cy.get('[data-cy="answer-correct-option"]').should("be.visible");
    playerToken().should("not.be.visible", { timeout: 10000 });
  });
});