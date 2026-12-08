/**
 * ReplayButton.cy.jsx
 *
 * Purpose:
 *   Component (module) test for the Goat Island replay button (ReplayButton).
 *   This is the AI-generated module test planned in the STPP.
 *
 *   Prompt given to the AI tool (Claude):
 *     "Write a Cypress 12 component test for this React component
 *      (ReplayButton.jsx, pasted below). Mount it with cy.mount, use the
 *      data-cy selector 'replay-word', pass a cy.stub() as onReplay and the
 *      word 'lentuk'. Check: the button is visible; one click calls onReplay
 *      exactly once; three clicks call it three times; the screen-reader
 *      label is 'Hear lentuk again'."
 *
 * Author: Mahmudul Hasan Hamim (A00466507) - test generated with AI (Claude), reviewed and run by me
 */

import React from "react";
import { ReplayButton } from "../../src/Goat island components/components/ReplayButton";

describe("<ReplayButton /> - hear the word again", () => {
    beforeEach(() => {
        cy.viewport(1280, 720);
        const onReplay = cy.stub().as("onReplay");
        cy.mount(<ReplayButton onReplay={onReplay} word="lentuk" />);
    });

    it("is visible", () => {
        cy.get('[data-cy="replay-word"]').should("be.visible");
    });

    it("calls onReplay exactly once for one click", () => {
        cy.get('[data-cy="replay-word"]').click();
        cy.get("@onReplay").should("have.been.calledOnce");
    });

    it("calls onReplay once per click when clicked 3 times", () => {
        cy.get('[data-cy="replay-word"]').click().click().click();
        cy.get("@onReplay").should("have.been.calledThrice");
    });

    it("has the screen-reader label 'Hear lentuk again'", () => {
        cy.get('[data-cy="replay-word"]').should("have.attr", "aria-label", "Hear lentuk again");
    });
});
