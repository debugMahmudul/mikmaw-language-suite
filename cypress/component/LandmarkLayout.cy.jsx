/**
 * CW-MOD-2 (AI-generated component test)
 * Component: src/Goat island components/GoatIslandGame.js
 *
 * Verifies that each landmark is drawn at its landmark.x / landmark.y position
 * inside the map container, stays inside the container, and does not overlap
 * another landmark, at the three viewports named in the STPP.
 *
 * Quality comment: These tests ran smoothly, so I did not make any changes after analyzing
 *                  them to ensure they were testing the correct components and running them
 *                  to make sure they were passing as well.
 * 
 * Author: Camille Williams (A00474876)
 * 
 */
import React from "react";
import GoatIslandGame from "../../src/Goat island components/GoatIslandGame";
import { Landmarks } from "../../src/Goat island components/landmarks";

const VIEWPORTS = [
    { name: "desktop", width: 1920, height: 1080 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "mobile", width: 375, height: 667 },
];

// "18%" -> 18
const toPercent = (value) => parseFloat(value);

// Reads each landmark's layout box (offsetLeft/Top ignore the hover/pulse scale effect)
function measureLandmarks() {
    return cy.get('[data-cy^="landmark-"]').then(($landmarks) => {
        const container = $landmarks[0].offsetParent;
        return {
            container: { width: container.clientWidth, height: container.clientHeight },
            boxes: $landmarks.toArray().map((element, index) => ({
                name: Landmarks[index].name,
                left: element.offsetLeft,
                top: element.offsetTop,
                width: element.offsetWidth,
                height: element.offsetHeight,
            })),
        };
    });
}

const overlaps = (a, b) =>
    a.left < b.left + b.width &&
    b.left < a.left + a.width &&
    a.top < b.top + b.height &&
    b.top < a.top + a.height;

describe("<GoatIslandGame /> landmark placement (AI-generated)", () => {
    VIEWPORTS.forEach(({ name, width, height }) => {
        context(`${name} viewport (${width}x${height})`, () => {
            beforeEach(() => {
                cy.clearLocalStorage(); // no saved game from an earlier test
                cy.viewport(width, height);
                cy.mount(<GoatIslandGame />);
                cy.contains("button", "No, Just Play").click();
                cy.get('img[alt="Play Flag"]').click();
                cy.get('[data-cy^="landmark-"]').should("have.length", Landmarks.length);
            });

            it("renders each landmark at its landmark.x and landmark.y position", () => {
                measureLandmarks().then(({ container, boxes }) => {
                    boxes.forEach((box, index) => {
                        const expectedLeft = (container.width * toPercent(Landmarks[index].x)) / 100;
                        const expectedTop = (container.height * toPercent(Landmarks[index].y)) / 100;
                        expect(box.left, `${box.name} left`).to.be.closeTo(expectedLeft, 1.5);
                        expect(box.top, `${box.name} top`).to.be.closeTo(expectedTop, 1.5);
                    });
                });
            });

            it("keeps every landmark inside the map container", () => {
                measureLandmarks().then(({ container, boxes }) => {
                    boxes.forEach((box) => {
                        expect(box.left, `${box.name} left edge`).to.be.at.least(0);
                        expect(box.top, `${box.name} top edge`).to.be.at.least(0);
                        expect(box.left + box.width, `${box.name} right edge`).to.be.at.most(container.width);
                        expect(box.top + box.height, `${box.name} bottom edge`).to.be.at.most(container.height);
                    });
                });
            });

            it("does not let landmarks overlap each other", () => {
                measureLandmarks().then(({ boxes }) => {
                    const overlappingPairs = [];
                    boxes.forEach((a, i) => {
                        boxes.slice(i + 1).forEach((b) => {
                            if (overlaps(a, b)) overlappingPairs.push(`${a.name} / ${b.name}`);
                        });
                    });
                    expect(overlappingPairs, "overlapping landmark pairs").to.deep.equal([]);
                });
            });
        });
    });
});
