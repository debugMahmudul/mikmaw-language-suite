/**
 * CW-MOD-1 (Manually written component test)
 * Module: src/Goat island components/landmarks.js
 *
 * Verifies that the Goat Island landmarks are defined in the Tour Map sequence
 * and that every landmark has a valid position (x, y) and image (Img).
 * 
 * Author: Camille Williams (A00474876)
 */
import { Landmarks } from "../../src/Goat island components/landmarks";

// Order taken from the legend markers on the Goat Island Self-Guided Tour Map 
const TOUR_MAP_SEQUENCE = [
    "Bread", // 22 - technically this comes last in the tour map, but it's closest to the entrance.
    "ChildrenArea", // 5
    "Dance", // 6
    "Basket", // 10
    "Drum", // 13
    "Garden", // 15
    "Photo", // 16
    "HuntingAndFishing", // 17
    "Kayak", // 21
];

// "18%" -> 18, anything that is not a percentage string -> NaN
const toPercent = (value) => {
    const match = /^(\d+(?:\.\d+)?)%$/.exec(value);
    return match ? parseFloat(match[1]) : NaN;
};

describe("Landmarks data (landmarks.js)", () => {
    it("defines the 9 landmarks in Tour Map order", () => {
        expect(Landmarks).to.have.length(TOUR_MAP_SEQUENCE.length);
        expect(Landmarks.map((landmark) => landmark.name)).to.deep.equal(TOUR_MAP_SEQUENCE);

        Landmarks.forEach((landmark, index) => {
            expect(landmark.questIndex, `questIndex of ${landmark.name}`).to.equal(index);
        });
    });

    it("gives every landmark a valid x and y position (percentages from 0 to 100)", () => {
        Landmarks.forEach((landmark) => {
            ["x", "y"].forEach((axis) => {
                const value = toPercent(landmark[axis]);
                expect(value, `${landmark.name}.${axis} = ${landmark[axis]}`).to.be.within(0, 100);
            });
        });
    });

    it("gives every landmark an image", () => {
        Landmarks.forEach((landmark) => {
            expect(landmark.Img, `${landmark.name}.Img`).to.be.a("string").and.not.be.empty;
        });
    });

    it("has no duplicate names or duplicate positions", () => {
        const names = Landmarks.map((landmark) => landmark.name);
        const positions = Landmarks.map((landmark) => `${landmark.x},${landmark.y}`);

        expect(new Set(names).size, "unique names").to.equal(Landmarks.length);
        expect(new Set(positions).size, "unique positions").to.equal(Landmarks.length);
    });

    it("keeps the Tour Map's overall geometry (Dance furthest east, Hunting and Fishing furthest west)", () => {
        const xOf = (name) => toPercent(Landmarks.find((landmark) => landmark.name === name).x);
        const allX = Landmarks.map((landmark) => toPercent(landmark.x));

        expect(xOf("Dance")).to.equal(Math.max(...allX));
        expect(xOf("HuntingAndFishing")).to.equal(Math.min(...allX));
    });
});
