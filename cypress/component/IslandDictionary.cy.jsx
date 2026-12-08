/**
 * IslandDictionary.cy.jsx
 *
 * Purpose:
 *   Component tests for the Goat Island "Island Dictionary" modal (Modals/dictionary.js) and
 *   the Goat Island text fixes. The tests are grouped by feature:
 *      1. Words      – which animals are shown in full mode and in unlocked-words mode.
 *      2. Labels     – clicking a picture shows its Mi'kmaw word and English translation.
 *      3. Exit door  – the exit-door icon replaced the X, is dark brown and closes the modal.
 *      4. Layout     – the rows, labels and exit door stay on the scroll at every screen size.
 *      5. Text       – the typo fixes in the animal facts and the game over message.
 *
 * Notes:
 *   - Screen sizes stand in for browser zoom. For example, zooming a 1280x720 screen to 200%
 *     gives the page the same space as a 640x360 screen.
 *   - Positions are measured as a percentage of the scroll (the "paper box"), so the same
 *     limits apply at every screen size.
 *   - Run with: npx.cmd cypress open --component
 *
 * Author: Sahir Amaan A00489657
 */

import Dictionary from '../../src/Goat island components/Modals/dictionary';
import { Dictionary_Words } from '../../src/Goat island components/Dictionary_Words';
import { GOAT_ISLAND_LANGUAGE } from '../../src/Goat island components/GoatIslandLanguageContent';
import { Questions } from '../../src/Goat island components/questions';

/* ---------------------------- GLOBAL CONSTANTS ---------------------------- */

const CONTENT = GOAT_ISLAND_LANGUAGE.english;

const DESKTOP_VIEWPORT = { width: 1280, height: 720 };

const SCREEN_SIZES = [
    { name: 'a 1920x1080 desktop', width: 1920, height: 1080 },
    { name: 'a 1280x720 laptop', width: 1280, height: 720 },
    { name: 'a 768x1024 tablet', width: 768, height: 1024 },
    { name: 'a 390x844 phone', width: 390, height: 844 },
    { name: '200% zoom on a 1280x720 laptop', width: 640, height: 360 },
    { name: '300% zoom on a 1280x720 laptop', width: 427, height: 240 },
];

// The area of the scroll (as % of the paper box) that the dictionary content must stay inside.
const SCROLL_TEXT_AREA = { left: 25, right: 75, top: 25, bottom: 75 };

const DARK_BROWN = 'rgb(120, 53, 15)'; // Tailwind amber-900

const PAPER_BOX_IMAGE = 'img[alt="Dictionary Background"]';
const ANIMAL_PICTURES = `${PAPER_BOX_IMAGE} ~ div img`;
const EXIT_BUTTON = '[aria-label="Exit dictionary"]';

const FIXED_GAME_OVER_MESSAGE = 'You ran out of attempts. Check out the dictionary';

const FIXED_FACTS = [
    'Deer on the island love to walk quietly through the woods so no one hears them.',
    'Bears can smell food from over 30 km away',
    'Baby bears stay with their mom for about two years.',
    'Their flat tails help them swim like a paddle',
    'They can stay underwater for a very long time. Almost 15 minutes!',
    "A moose's antlers can grow up to 6 feet wide.",
];

const OLD_TYPOS = ['not one hears', '30km', 'their mon', 'tails helps', 'fro a very', 'as long as 6 feet'];

const ALL_FACTS = Questions.flatMap((question) => question.Responses.flatMap((answer) => answer.Facts || []));

/* ---------------------------- HELPER FUNCTIONS ---------------------------- */

/**
 * Mounts the dictionary. `response === null` shows every word (start and game over screens);
 * a list of answers shows only those words (in-game and "Correct!" screens).
 *
 * Author: Sahir Amaan A00489657
 */
function mountDictionary({ response = null, onClose = () => {} } = {}) {
    cy.mount(<Dictionary CloseModal={onClose} response={response} content={CONTENT} />);
}

/**
 * Turns dictionary entries into the answer objects the game passes in as `response`.
 *
 * Author: Sahir Amaan A00489657
 */
function toUnlockedAnswers(entries) {
    return entries.map((entry) => ({ Word: entry.word }));
}

/**
 * Waits for the scroll's opening animation to finish, then yields the paper box element.
 *
 * Author: Sahir Amaan A00489657
 */
function getOpenPaperBox() {
    return cy.get(PAPER_BOX_IMAGE)
        .parent()
        .should(([paperBox]) => {
            expect(paperBox.getBoundingClientRect().width).to.be.closeTo(paperBox.offsetWidth, 1);
        });
}

/**
 * Returns where an element sits, as a percentage of the paper box's width and height.
 *
 * Author: Sahir Amaan A00489657
 */
function percentOfPaperBox(element, paperBox) {
    const box = paperBox.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    return {
        left: ((rect.left - box.left) / box.width) * 100,
        right: ((rect.right - box.left) / box.width) * 100,
        top: ((rect.top - box.top) / box.height) * 100,
        bottom: ((rect.bottom - box.top) / box.height) * 100,
    };
}

/**
 * Checks that an element stays inside the scroll's text area.
 *
 * Author: Sahir Amaan A00489657
 */
function expectInsideScrollTextArea(element, paperBox, description) {
    const position = percentOfPaperBox(element, paperBox);
    expect(position.left, `${description} left edge`).to.be.at.least(SCROLL_TEXT_AREA.left - 0.5);
    expect(position.right, `${description} right edge`).to.be.at.most(SCROLL_TEXT_AREA.right + 0.5);
    expect(position.top, `${description} top edge`).to.be.at.least(SCROLL_TEXT_AREA.top);
    expect(position.bottom, `${description} bottom edge`).to.be.at.most(SCROLL_TEXT_AREA.bottom);
}

/* ---------------------------------- TESTS ---------------------------------- */

describe('<Dictionary /> Island Dictionary', () => {
    beforeEach(() => {
        cy.viewport(DESKTOP_VIEWPORT.width, DESKTOP_VIEWPORT.height);
    });

    context('Title and words', () => {
        it('shows the dictionary title and subtitle', () => {
            mountDictionary();
            cy.contains('h2', CONTENT.islandDictionary).should('be.visible');
            cy.contains(CONTENT.animalsOfIslandLabel).should('be.visible');
        });

        it('shows every animal when opened from the start or game over screen', () => {
            mountDictionary({ response: null });
            cy.get(ANIMAL_PICTURES).should('have.length', Dictionary_Words.length);
            Dictionary_Words.forEach((entry) => {
                cy.get(`img[alt="${entry.name}"]`).should('be.visible');
            });
        });

        it('shows only the unlocked animals during the game', () => {
            const unlockedEntries = Dictionary_Words.slice(0, 2);
            mountDictionary({ response: toUnlockedAnswers(unlockedEntries) });

            cy.get(ANIMAL_PICTURES).should('have.length', unlockedEntries.length);
            unlockedEntries.forEach((entry) => {
                cy.get(`img[alt="${entry.name}"]`).should('be.visible');
            });
        });

        it('shows no animals before any word is unlocked', () => {
            mountDictionary({ response: [] });
            cy.get(ANIMAL_PICTURES).should('not.exist');
        });
    });

    context('Word labels', () => {
        const [firstEntry, secondEntry] = Dictionary_Words;

        it("shows the Mi'kmaw word and English translation when a picture is clicked", () => {
            mountDictionary();
            cy.contains(firstEntry.word).should('not.be.visible');

            cy.get(`img[alt="${firstEntry.name}"]`).click();
            cy.contains(firstEntry.word).should('be.visible');
            cy.contains(firstEntry.english).should('be.visible');
        });

        it('hides the label when the same picture is clicked again', () => {
            mountDictionary();
            cy.get(`img[alt="${firstEntry.name}"]`).click();
            cy.get(`img[alt="${firstEntry.name}"]`).click();
            cy.contains(firstEntry.word).should('not.be.visible');
        });

        it('shows only one label at a time', () => {
            mountDictionary();
            cy.get(`img[alt="${firstEntry.name}"]`).click();
            cy.get(`img[alt="${secondEntry.name}"]`).click();
            cy.contains(secondEntry.word).should('be.visible');
            cy.contains(firstEntry.word).should('not.be.visible');
        });

        it('keeps the rows in place when a label is shown', () => {
            mountDictionary();
            cy.get(ANIMAL_PICTURES).last().then(([lastPicture]) => {
                const topBeforeClick = lastPicture.getBoundingClientRect().top;

                cy.get(ANIMAL_PICTURES).first().click();
                cy.get(ANIMAL_PICTURES).last().should(([picture]) => {
                    expect(picture.getBoundingClientRect().top).to.be.closeTo(topBeforeClick, 0.5);
                });
            });
        });
    });

    context('Exit door button', () => {
        it('replaces the X with the exit-door icon', () => {
            mountDictionary();
            cy.get(EXIT_BUTTON)
                .should('be.visible')
                .and('have.attr', 'role', 'button')
                .and('have.css', '-webkit-mask-image')
                .and('include', 'exitDoor');
            cy.contains('h2', CONTENT.islandDictionary).parent().find('svg').should('not.exist');
        });

        it('colours the exit door dark brown', () => {
            mountDictionary();
            cy.get(EXIT_BUTTON).should('have.css', 'background-color', DARK_BROWN);
        });

        it('closes the dictionary when the exit door is clicked', () => {
            const onClose = cy.stub().as('onClose');
            mountDictionary({ onClose });
            cy.get(EXIT_BUTTON).click();
            cy.get('@onClose').should('have.been.calledOnce');
        });
    });

    context('Layout at different screen sizes and zoom levels', () => {
        SCREEN_SIZES.forEach(({ name, width, height }) => {
            it(`keeps every row, label and the exit door on the scroll at ${name}`, () => {
                cy.viewport(width, height);
                mountDictionary();

                // Show the label in the bottom row, the one most likely to spill off the scroll.
                cy.get(ANIMAL_PICTURES).last().click();

                getOpenPaperBox().then(([paperBox]) => {
                    cy.get(EXIT_BUTTON).then(([exitButton]) => {
                        expectInsideScrollTextArea(exitButton, paperBox, 'Exit door');
                    });
                    cy.get(ANIMAL_PICTURES).parent().parent().then(([grid]) => {
                        expectInsideScrollTextArea(grid, paperBox, 'Animal grid');
                        expect(grid.getBoundingClientRect().bottom, 'Animal grid on screen')
                            .to.be.at.most(height);
                    });
                });
            });
        });
    });
});

describe('Goat Island text fixes', () => {
    it('uses the corrected game over message', () => {
        expect(CONTENT.ranOutAttempts).to.equal(FIXED_GAME_OVER_MESSAGE);
    });

    it('uses the corrected animal facts', () => {
        FIXED_FACTS.forEach((fact) => {
            expect(ALL_FACTS, fact).to.include(fact);
        });
    });

    it('no longer contains the old typos', () => {
        const allFactsText = ALL_FACTS.join(' ');
        OLD_TYPOS.forEach((typo) => {
            expect(allFactsText, typo).not.to.include(typo);
        });
    });
});
