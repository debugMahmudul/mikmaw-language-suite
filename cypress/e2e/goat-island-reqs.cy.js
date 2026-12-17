/* global cy, describe, it, expect */

/* ---------------------------- GLOBAL CONSTANTS ---------------------------- */

const APP_URL = "http://localhost:8801/mikmaw-language-suite";

// Wide enough for the website's desktop layout (it switches at 1024 px).
const DESKTOP_VIEWPORT = { width: 1280, height: 720 };

// Where the character stands for each landmark (STAND_POINTS in GoatIslandGame.js), in % of the map.
const STAND_POINTS = [
    { x: 26.0, y: 39.5 }, // 0 Bread
    { x: 75.1, y: 45.4 }, // 1 ChildrenArea
];

// The first stand point is set directly, so it is exact.
const START_TOLERANCE = 0.05;

// The walker stops once it is within 0.6 map units of the stand point (see GoatIslandGame.js),
// so 1 unit is allowed after a walk.
const WALK_TOLERANCE = 1;

// Walking segment 1 takes about 5 seconds, so this leaves plenty of room on a slow computer.
const WALK_TIMEOUT = 15000;

const TEXT = {
    dictionaryTitle: "Island Dictionary",
    female: "Female",
    close: "Close",
    noJustPlay: /no, just play/i,
};

const EXIT_DICTIONARY_BUTTON = '[aria-label="Exit dictionary"]';

const playerToken = (options = {}) =>
    cy.get('div.absolute[style*="translate(-50%, -100%)"]', options);

/* ---------------------------- HELPER FUNCTIONS ---------------------------- */

/**
 * Opens the website and goes to the "Choose Your Character" screen of Goat Island.
 * Saved games are cleared before the website starts, so the game always opens fresh.
 */
function enterGoatIslandCharacterScreen() {
    cy.viewport(DESKTOP_VIEWPORT.width, DESKTOP_VIEWPORT.height);
    cy.visit(APP_URL, {
        onBeforeLoad(win) {
            win.localStorage.clear();
        },
    });

    // Title screen -> game menu -> Goat Island "How to Play" screen -> character screen
    cy.get('[data-cy="Play"]').should("be.visible").click();
    cy.get('[data-cy="select-goat-island"]').should("be.visible").click();
    cy.get('[data-cy="Start-Game"]').should("be.visible").click();
    cy.contains("button", TEXT.noJustPlay).should("be.visible").click();

    cy.contains("button", TEXT.female, { timeout: 10000 }).should("be.visible");
    cy.get('img[alt="Play Flag"]').should("be.visible");
}

/**
 * Picks the female character and clicks the flag to start the game.
 */
function startGameWithFemaleCharacter() {
    enterGoatIslandCharacterScreen();
    cy.contains("button", TEXT.female).click();
    cy.get('img[alt="Play Flag"]').click();
    playerToken().should("be.visible");
}

/**
 * Reads the token's position (in % of the map) from its style attribute.
 */
function readTokenPosition($token) {
    const style = $token.attr("style") || "";
    const left = /left:\s*([\d.]+)%/.exec(style);
    const top = /top:\s*([\d.]+)%/.exec(style);
    return {
        left: left ? parseFloat(left[1]) : NaN,
        top: top ? parseFloat(top[1]) : NaN,
    };
}

/**
 * Waits until the player token is visible and standing at the given point (within the tolerance).
 */
function expectTokenAt(point, tolerance, timeout = 4000) {
    playerToken({ timeout })
        .should("be.visible")
        .should(($token) => {
            const position = readTokenPosition($token);
            expect(position.left, "token left (%)").to.be.closeTo(point.x, tolerance);
            expect(position.top, "token top (%)").to.be.closeTo(point.y, tolerance);
        });
}

/**
 * Opens the question on landmark 0, answers it correctly and clicks "Next Question".
 * The token then starts walking to landmark 1.
 */
function answerFirstQuestionCorrectly() {
    cy.get('[data-cy="landmark-0"]').click();
    cy.get('[data-cy="answer-correct-option"]').click();
    cy.get('[data-cy="correct-continue-btn"]').click();
}

/* ---------------------------------- TESTS ---------------------------------- */

describe("Goat Island Game - Requirements E2E Suite", () => {
    it("REQ-1: renders character selection and starts gameplay on landmark 0 at STAND_POINTS[0]", () => {
        enterGoatIslandCharacterScreen();

        cy.contains("button", TEXT.female).click();
        cy.get('img[alt="Play Flag"]').click();

        cy.get('[data-cy="landmark-0"]').should("be.visible");
        expectTokenAt(STAND_POINTS[0], START_TOLERANCE);

        cy.contains("Streak: 0/3").should("be.visible");
    });

    it("REQ-2: opens question on landmark click and hides the player token while active", () => {
        startGameWithFemaleCharacter();

        cy.get('[data-cy="landmark-0"]').click();
        cy.get('[data-cy="answer-correct-option"]').should("be.visible");
        playerToken().should("not.be.visible");
    });

    it("REQ-3: handles a correct answer, increments streak, shows feedback modal, and resumes on continue", () => {
        startGameWithFemaleCharacter();

        cy.get('[data-cy="landmark-0"]').click();
        cy.get('[data-cy="answer-correct-option"]').click();

        cy.get('[data-cy="correct-popin"]').should("be.visible");
        playerToken().should("not.be.visible");
        cy.contains("Streak: 1/3").should("be.visible");

        cy.get('[data-cy="correct-continue-btn"]').click();
        cy.get('[data-cy="correct-popin"]').should("not.exist");
        playerToken().should("be.visible");
    });

    it("REQ-4: advances player token along segment 1 waypoints to STAND_POINTS[1] (70.7%, 49.4%)", () => {
        startGameWithFemaleCharacter();

        answerFirstQuestionCorrectly();

        // TRAIL_WAYPOINTS["1"] walks at 10% map units/sec from (21.4%, 41.6%) to (70.7%, 49.4%)
        expectTokenAt(STAND_POINTS[1], WALK_TOLERANCE, WALK_TIMEOUT);
    });

    it("REQ-5: resets streak on an incorrect answer", () => {
        startGameWithFemaleCharacter();

        // Build a 1-point streak first
        answerFirstQuestionCorrectly();
        cy.contains("Streak: 1/3").should("be.visible");

        // Wait until the token reaches landmark 1 and it becomes clickable
        // (the game marks a landmark that cannot be clicked yet with "cursor-not-allowed").
        expectTokenAt(STAND_POINTS[1], WALK_TOLERANCE, WALK_TIMEOUT);
        cy.get('[data-cy="landmark-1"]', { timeout: WALK_TIMEOUT }).should("not.have.class", "cursor-not-allowed");

        cy.get('[data-cy="landmark-1"]').click();
        cy.get('[data-cy="answer-option"]').first().click();
        cy.contains("Streak: 0/3").should("be.visible");
    });

    it("REQ-6: opens and closes the dictionary and save slots modals", () => {
        startGameWithFemaleCharacter();

        cy.get('[data-cy="dictionary-button"]').click();
        cy.contains("h2", TEXT.dictionaryTitle).should("be.visible");
        cy.get(EXIT_DICTIONARY_BUTTON).should("be.visible").click();
        cy.contains("h2", TEXT.dictionaryTitle).should("not.exist");

        cy.contains("button", /just playing/i).click();
        cy.contains("h2", /who is playing\?/i).should("be.visible");
        cy.contains("button", TEXT.close).click();
        cy.contains("h2", /who is playing\?/i).should("not.exist");
    });
});