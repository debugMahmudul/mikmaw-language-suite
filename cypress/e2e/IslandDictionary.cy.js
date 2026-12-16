/**
 * IslandDictionary.cy.js
 *
 * Purpose:
 *   End-to-end tests for the Goat Island "Island Dictionary". They play the real game in the
 *   browser and open the dictionary from every screen that has a dictionary button:
 *      1. Start screen    – "Learn Words" shows every animal.
 *      2. In-game         – the paw button shows only the words unlocked so far.
 *      3. "Correct!"      – the paw button shows the word that was just unlocked.
 *      4. Game over       – shows the corrected message and every animal.
 *   Each test also checks that the exit door closes the dictionary and returns to the same screen.
 *   The last test resizes the browser to check the layout at different screen sizes and zoom levels.
 *
* Notes:
 *   - The website must be running first (npm.cmd start) on port 8801, or via CYPRESS_BASE_URL
 *     (e.g. pointing to localhost:8801 or ugdev on port 8801).
 *   - onBeforeLoad clears localStorage when opening the start screen so each run starts fresh.
 *   - Run with: npx.cmd cypress open --e2e
 *
 * Author: Sahir Amaan A00489657
 */

/* ---------------------------- GLOBAL CONSTANTS ---------------------------- */

const DESKTOP_VIEWPORT = { width: 1280, height: 720 };

const SCREEN_SIZES = [
    { name: 'a 1920x1080 desktop', width: 1920, height: 1080 },
    { name: 'a 768x1024 tablet', width: 768, height: 1024 },
    { name: 'a 390x844 phone', width: 390, height: 844 },
    { name: '200% zoom on a 1280x720 laptop', width: 640, height: 360 },
];

const TOTAL_ANIMALS = 9;

const TEXT = {
    dictionaryTitle: 'Island Dictionary',
    learnWords: 'Learn Words',
    checkDictionary: 'Check it out in the dictionary',
    tryAgain: 'Try Again',
    gameOver: 'Game Over',
    ranOutOfAttempts: 'You ran out of attempts. Check out the dictionary',
};

const PAPER_BOX_IMAGE = 'img[alt="Dictionary Background"]';
const ANIMAL_PICTURES = `${PAPER_BOX_IMAGE} ~ div img`;
const EXIT_BUTTON = '[aria-label="Exit dictionary"]';
const TARGET_LANDMARK = '[data-cy^="landmark-"]:not(.cursor-not-allowed)';

/* ---------------------------- HELPER FUNCTIONS ---------------------------- */

/**
 * Opens the website and goes to the Goat Island start screen.
 *
 * Author: Sahir Amaan A00489657
 */
function openGoatIslandStartScreen() {
    cy.viewport(DESKTOP_VIEWPORT.width, DESKTOP_VIEWPORT.height);
    cy.visit("", {
        onBeforeLoad(win) {
            win.localStorage.clear();
        },
    });
    cy.get('[data-cy="Play"]', { timeout: 10000 }).should('be.visible').click();
    cy.get('[data-cy="select-goat-island"]', { timeout: 10000 }).should('be.visible').click();
    cy.contains('button', TEXT.learnWords, { timeout: 10000 }).should('be.visible');
}

/**
 * Starts a new game from the start screen and picks the default character.
 *
 * Author: Sahir Amaan A00489657
 */
function startNewGame() {
    cy.get('[data-cy="Start-Game"]', { timeout: 10000 }).should('be.visible').click();
    cy.contains('button', /no, just play/i, { timeout: 10000 }).should('be.visible').click();
    cy.get('img[alt="Play Flag"]', { timeout: 10000 }).should('be.visible').click();
}

/**
 * Opens the question at the current landmark flag.
 *
 * Author: Sahir Amaan A00489657
 */
function openCurrentQuestion() {
    cy.get(TARGET_LANDMARK, { timeout: 10000 }).filter(':visible').first().click();
    cy.get('[data-cy="mikmaw-word"]').should('be.visible');
}

/**
 * Answers the current question correctly and saves its Mi'kmaw word as the alias "@unlockedWord".
 *
 * Author: Sahir Amaan A00489657
 */
function answerCurrentQuestionCorrectly() {
    openCurrentQuestion();
    cy.get('[data-cy="mikmaw-word"]').invoke('text').then((word) => {
        cy.wrap(word.trim()).as('unlockedWord');
    });
    cy.get('[data-cy="answer-correct-option"]').click();
    cy.get('[data-cy="correct-continue-btn"]').should('be.visible');
}

/**
 * Answers the current question wrong.
 *
 * Author: Sahir Amaan A00489657
 */
function answerCurrentQuestionWrong() {
    cy.get('[data-cy="answer-option"]').first().click();
}

/**
 * Checks that the dictionary is open and showing the expected number of animals.
 *
 * Author: Sahir Amaan A00489657
 */
function expectDictionaryOpenWithAnimals(animalCount) {
    cy.contains('h2', TEXT.dictionaryTitle).should('be.visible');
    cy.get(EXIT_BUTTON).should('be.visible');
    if (animalCount === 0) {
        cy.get(ANIMAL_PICTURES).should('not.exist');
    } else {
        cy.get(ANIMAL_PICTURES).should('have.length', animalCount);
    }
}

/**
 * Closes the dictionary with the exit door and checks that it is gone.
 *
 * Author: Sahir Amaan A00489657
 */
function exitDictionary() {
    cy.get(EXIT_BUTTON).click();
    cy.contains('h2', TEXT.dictionaryTitle).should('not.exist');
}

/* ---------------------------------- TESTS ---------------------------------- */

describe('Goat Island: Island Dictionary', () => {
    beforeEach(() => {
        openGoatIslandStartScreen();
    });

    it('opens every animal from "Learn Words" and the exit door returns to the start screen', () => {
        cy.contains('button', TEXT.learnWords).click();
        expectDictionaryOpenWithAnimals(TOTAL_ANIMALS);

        exitDictionary();
        cy.contains('button', TEXT.learnWords).should('be.visible');
    });

    it('is empty at the start of a new game', () => {
        startNewGame();
        cy.get('[data-cy="dictionary-button"]').click();
        expectDictionaryOpenWithAnimals(0);

        exitDictionary();
        cy.get('[data-cy="dictionary-button"]').should('be.visible');
    });

    it('shows the newly unlocked word from the "Correct!" screen', () => {
        startNewGame();
        answerCurrentQuestionCorrectly();

        cy.contains(TEXT.checkDictionary).parent().find('svg').click();
        expectDictionaryOpenWithAnimals(1);

        cy.get(ANIMAL_PICTURES).click();
        cy.get('@unlockedWord').then((word) => {
            cy.contains(word).should('be.visible');
        });

        exitDictionary();
        cy.get('[data-cy="correct-continue-btn"]').should('be.visible');
    });

    it('keeps the unlocked word in the in-game dictionary', () => {
        startNewGame();
        answerCurrentQuestionCorrectly();
        cy.get('[data-cy="correct-continue-btn"]').click();

        cy.get('[data-cy="dictionary-button"]').click();
        expectDictionaryOpenWithAnimals(1);

        exitDictionary();
        cy.get('[data-cy="dictionary-button"]').should('be.visible');
    });

    it('shows the corrected game over message and opens every animal from the game over screen', () => {
        startNewGame();
        openCurrentQuestion();
        answerCurrentQuestionWrong();
        cy.contains('button', TEXT.tryAgain).click();
        answerCurrentQuestionWrong();

        cy.get('[data-cy="gameOver-message"]').should('contain', TEXT.gameOver);
        cy.contains(TEXT.ranOutOfAttempts).should('be.visible');

        cy.contains(TEXT.ranOutOfAttempts).find('svg').click();
        expectDictionaryOpenWithAnimals(TOTAL_ANIMALS);

        exitDictionary();
        cy.get('[data-cy="gameOver-modal"]').should('be.visible');
    });

    it('keeps every animal on the screen at different screen sizes and zoom levels', () => {
        cy.contains('button', TEXT.learnWords).click();
        expectDictionaryOpenWithAnimals(TOTAL_ANIMALS);

        SCREEN_SIZES.forEach(({ name, width, height }) => {
            cy.viewport(width, height);
            cy.get(ANIMAL_PICTURES).each(([picture]) => {
                const rect = picture.getBoundingClientRect();
                expect(rect.top, `${name}: animal top`).to.be.at.least(0);
                expect(rect.bottom, `${name}: animal bottom`).to.be.at.most(height);
                expect(rect.left, `${name}: animal left`).to.be.at.least(0);
                expect(rect.right, `${name}: animal right`).to.be.at.most(width);
            });
            cy.get(EXIT_BUTTON).should('be.visible');
        });
    });
});