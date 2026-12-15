/* global cy, describe, it */
import React from "react";
import SpriteWalker from "../../src/components/spritewalker.jsx";

describe("SpriteWalker Module Tests", () => {
  it("renders idle image when not walking and switches to walking image when isWalking is true", () => {
    cy.mount(
      <SpriteWalker
        src="/walk.gif"
        idleSrc="/idle.png"
        isGif
        width="72px"
        isWalking={false}
        flipX={false}
      />
    );

    cy.get("img")
      .should("exist")
      .and("have.attr", "src")
      .and("include", "/idle.png");

    cy.mount(
      <SpriteWalker
        src="/walk.gif"
        idleSrc="/idle.png"
        isGif
        width="72px"
        isWalking={true}
        flipX={true}
      />
    );

    cy.get("img")
      .should("exist")
      .and("have.attr", "src")
      .and("include", "/walk.gif");
  });
});