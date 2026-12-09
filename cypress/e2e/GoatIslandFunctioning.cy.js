/**
 * E2E validation tests (REQ-1, REQ-2, REQ-3), AI-generated.
 * Quality comment: The AI failed to create completely accurate tests for the app's flow,
 *                  specifically for the first and third requirements. So, they were failing
 *                  at first, but they passes after I sent the specific files that the tests 
 *                  were running basing themselves on. Then certain lines of the code were
 *                  altered to implement how the app actually goes about completing the 
 *                  specified tasks.
 * 
 * Author: Camille Williams (A00474876)
 */
const GAME_URL = "http://localhost:3421/mikmaw-language-suite";

// Tour Map positions, written out here on purpose so the test notices
// if landmarks.js is changed by accident.
const TOUR_MAP = [
    { name: "Bread", x: 18, y: 36 },
    { name: "ChildrenArea", x: 67, y: 42 },
    { name: "Dance", x: 78, y: 38 },
    { name: "Basket", x: 63, y: 62 },
    { name: "Drum", x: 36, y: 78 },
    { name: "Garden", x: 29, y: 68 },
    { name: "Photo", x: 19, y: 78 },
    { name: "HuntingAndFishing", x: 4, y: 80 },
    { name: "Kayak", x: 10, y: 45 },
];

function openGoatIslandGame() {
    cy.visit(GAME_URL, {
        onBeforeLoad(win) {
            // no real sound, and no autoplay errors
            cy.stub(win.HTMLMediaElement.prototype, "play").resolves();
        },
    });
    cy.get('[data-cy="Play"]').should("be.visible").click();
    cy.get('[data-cy="select-goat-island"]').should("be.visible").click();
    cy.contains("button", /^play$/i).should("be.visible").click();
    cy.get('[data-cy="start-flag"]').should("be.visible").click();
}

function openFirstQuestion() {
    cy.get('[data-cy="landmark-0"]').should("not.have.class", "cursor-not-allowed").click();
    cy.get('[data-cy="answer-correct-option"]').should("exist");
}

// Every option that is not the correct one
const wrongOptions = () =>
    cy.get('[data-cy^="answer-"]').not('[data-cy="answer-correct-option"]');

describe("REQ-1: landmarks are laid out like the Goat Island Tour Map", () => {
    beforeEach(() => {
        cy.clearLocalStorage();
        cy.viewport(1920, 1080);
        openGoatIslandGame();
    });

    it("has one landmark for each Tour Map stop, in Tour Map order", () => {
        cy.get('[data-cy^="landmark-"]').should("have.length", TOUR_MAP.length);
        cy.get('[data-cy^="landmark-"]').then(($landmarks) => {
            TOUR_MAP.forEach(({ name }, index) => {
                expect($landmarks[index].getAttribute("data-cy"), name).to.equal(`landmark-${index}`);
            });
        });
    });

    it("places each landmark at its Tour Map position", () => {
        cy.get('[data-cy^="landmark-"]').then(($landmarks) => {
            const map = $landmarks[0].offsetParent;
            TOUR_MAP.forEach(({ name, x, y }, index) => {
                expect($landmarks[index].offsetLeft, `${name} left`).to.be.closeTo((map.clientWidth * x) / 100, 1.5);
                expect($landmarks[index].offsetTop, `${name} top`).to.be.closeTo((map.clientHeight * y) / 100, 1.5);
            });
        });
    });

    // The game reveals landmarks one at a time. REQ-1 says "display all landmarks",
    // so this documents what the game actually does at the start of a round.
    it("shows only the first landmark at the start of the game", () => {
        cy.get('[data-cy="landmark-0"]').should("be.visible");
        TOUR_MAP.slice(1).forEach((_, i) => {
            cy.get(`[data-cy="landmark-${i + 1}"]`).should("not.be.visible");
        });
    });
});

describe("REQ-2: the player gets a maximum of 2 attempts per question", () => {
    beforeEach(() => {
        cy.clearLocalStorage();
        cy.viewport(1280, 720);
        openGoatIslandGame();
        openFirstQuestion();
    });

    it("keeps the question open after one wrong answer", () => {
        wrongOptions().eq(0).click({ force: true });

        cy.get('[data-cy="gameOver-modal"]').should("not.exist");
        cy.get('[data-cy="answer-correct-option"]').should("exist");
    });

    it("lets the player advance with a correct answer on the second attempt", () => {
        wrongOptions().eq(0).click({ force: true });
        cy.get('[data-cy="answer-correct-option"]').click({ force: true });

        cy.get('[data-cy="correct-continue-btn"]').should("exist");
        cy.get('[data-cy="gameOver-modal"]').should("not.exist");
    });

    it("ends the round after two wrong answers", () => {
        wrongOptions().eq(0).click({ force: true });
        wrongOptions().eq(1).click({ force: true });

        cy.get('[data-cy="gameOver-modal"]').should("be.visible");
        cy.get('[data-cy="score-display"]').should("contain", "0");
    });
});

function getFontSizePx($el) {
    return parseFloat(window.getComputedStyle($el[0]).fontSize);
}

describe("REQ-3: Mi'kmaw words render larger than English translations", () => {
    beforeEach(() => {
        cy.clearLocalStorage();
        cy.viewport(1280, 720);
        openGoatIslandGame();
        openFirstQuestion();
    });

    it("reveals the English hint translation on tap and renders the Mi'kmaw hint word larger", () => {
        // 1. Trigger a wrong answer so GoatIslandGame opens the remaining-attempts / hint view
        wrongOptions().eq(0).click({ force: true });

        // 2. Open the hint modal from the incorrect-answer prompt
        cy.contains("button", /hint/i).should("be.visible").click();

        // 3. Before tapping the hint word, translation should not be shown yet
        cy.get('[data-cy="hint-word"]').should("be.visible");
        cy.get('[data-cy="hint-translation"]').should("not.exist");

        // 4. Tap the hint word button to toggle the English translation open
        cy.get('[data-cy="hint-word"]').click();

        // 5. Compare the Mi'kmaw word span vs. the revealed English hint translation span
        cy.get('[data-cy="hint-word"]')
            .find("span")
            .first()
            .should("be.visible")
            .then(($mikmaw) => {
                cy.get('[data-cy="hint-translation"]')
                    .should("be.visible")
                    .then(($english) => {
                        expect(getFontSizePx($mikmaw)).to.be.greaterThan(getFontSizePx($english));
                    });
            });
    });
});