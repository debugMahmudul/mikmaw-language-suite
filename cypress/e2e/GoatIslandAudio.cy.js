/**
 * GoatIslandAudio.cy.js
 *
 * Purpose:
 *   Validation (E2E) tests for the Goat Island audio and hint requirements
 *   in the STPP: [GI-AUD-01], [GI-AUD-02], [GI-AUD-03] and [GI-HNT-01].
 *
 *   A test computer cannot hear sound, so these tests replace the browser's
 *   audio play() function with a stub (set up in onBeforeLoad, before the app
 *   starts). The stub records which sound file the game asked for, when, and
 *   from what position, without making any sound. This also stops the
 *   browser's autoplay blocking from failing the tests (STPP risk).
 *
 *   Run with the app started (npm start) at http://localhost:3421.
 *   [GI-AUD-02] runs AUDIO_TRIALS separate trials (default 20, so 95% = 19 of 20).
 *   For the full 100 trials in the requirement:
 *       npx cypress run --spec cypress/e2e/GoatIslandAudio.cy.js --env AUDIO_TRIALS=100
 *
 *   AI use: these tests were generated with an AI tool (Claude) from my
 *   STPP test descriptions, then run and checked by me.
 *
 *   My comment on the quality of these AI-generated tests:
 *     Good points: each test is named with its requirement ID, uses data-cy
 *     selectors, and checks the exact sound file, the timing and the start
 *     position, not just "some sound played". Stubbing play() in
 *     onBeforeLoad was a good idea: it also avoids the autoplay risk from
 *     our STPP.
 *     Problems I had to fix before they passed:
 *       1. The steps to reach the game were out of date. Our start menu
 *          had changed, so I updated them to match the current app.
 *       2. In [GI-AUD-02] the list of play() calls was cleared when Cypress
 *          queued each trial, not when it ran, so all trials shared one
 *          list. It is now cleared inside cy.then().
 *       3. Not the AI's fault: Cypress 12 showed a blank page in Chrome 158,
 *          so I ran the tests in Electron.
 *     Overall: a strong start that saved time, but the AI did not know how
 *     our app looks today or how Cypress queues commands. The tests only
 *     became correct after I ran them and fixed what failed.
 *
 * Author: Mahmudul Hasan Hamim (A00466507)
 */

// Can be changed with --env APP_URL=... (e.g. to test another port).
const APP_URL = Cypress.expose("APP_URL") || "http://localhost:3421/mikmaw-language-suite";

// Each Mi'kmaw word's sound file name (wordAudio.js) and its hint (questions.js).
// The E2E bundle cannot import the game's MP3/PNG files, so the names are listed here.
const WORDS = {
    "lentuk":     { file: "deer",      hint: "sune'wit", english: "Fast" },
    "wowkwis":    { file: "fox",       hint: "megwe'g",  english: "red" },
    "ali'kmuj":   { file: "bunny",     hint: "wenaqja't", english: "hop" },
    "muin":       { file: "bear",      hint: "mesgilg",  english: "big" },
    "kopit":      { file: "beaver",    hint: "gmu'j",    english: "wood" },
    "tia'm":      { file: "moose",     hint: "ugsmu'l",  english: "antler" },
    "matues":     { file: "porcupine", hint: "gi'g",     english: "sharp" },
    "amaljikwej": { file: "raccoon",   hint: "gimiet",   english: "sneak around" },
    "kitpu":      { file: "eagle",     hint: "alaqsing", english: "flies around" },
};

// True if this audio URL is the recording for that sound file name,
// e.g. ".../static/media/deer.1a2b3c.mp3" matches "deer".
const isFile = (src, name) => new RegExp(`/${name}(\\.[0-9a-f]+)?\\.mp3$`).test(src);

// True if this audio URL is one of the animal word recordings.
const isWordSound = (src) => Object.values(WORDS).some((w) => isFile(src, w.file));

// Every play() call the app makes: { src, currentTime, at (ms timestamp) }.
let plays;

// Opens the app with audio stubbed, goes to Goat Island and starts the game.
function openGoatIslandGame() {
    // Reset when this step RUNS (not when Cypress queues it), so each trial starts empty.
    cy.then(() => { plays = []; });
    cy.viewport(1280, 720);
    cy.visit(APP_URL, {
        onBeforeLoad(win) {
            win.localStorage.clear(); // start without old save files
            cy.stub(win.HTMLMediaElement.prototype, "play").callsFake(function () {
                plays.push({ src: this.src, currentTime: this.currentTime, at: Date.now() });
                return win.Promise.resolve();
            });
        },
    });
    cy.get('[data-cy="Play"]').click();
    cy.get('[data-cy="select-goat-island"]').click();
    cy.get('[data-cy="Start-Game"]').click(); // "Play" on the How to Play screen
    cy.get('[data-cy="start-flag"]').should("be.visible").click();
}

// Clicks the next landmark the child is allowed to click (this shows a Question).
function clickNextLandmark() {
    return cy.get('[data-cy^="landmark-"]')
        .not(".cursor-not-allowed")
        .filter(":visible")
        .first()
        .click();
}

// The animal-word play() calls made so far.
const wordPlays = () => plays.filter((p) => isWordSound(p.src));

describe("Goat Island audio and hints (E2E validation)", () => {
    it("[GI-AUD-01] plays the Question's Mi'kmaw word recording one time when the Question is shown", () => {
        openGoatIslandGame();
        clickNextLandmark();

        cy.get('[data-cy="mikmaw-word"]').invoke("text").then((word) => {
            expect(WORDS, "known word").to.have.property(word);

            cy.wrap(null).should(() => {
                expect(wordPlays(), "word sounds played").to.have.length(1);
            });
            cy.wait(1000); // make sure it does not play a second time
            cy.then(() => {
                expect(wordPlays(), "still only one").to.have.length(1);
                expect(isFile(wordPlays()[0].src, WORDS[word].file), `sound is ${WORDS[word].file}.mp3`).to.equal(true);
            });
        });
    });

    it("[GI-AUD-02] starts playing within 1.0 second of the Question being shown in at least 95% of trials", () => {
        const trials = Number(Cypress.expose("AUDIO_TRIALS") || 20);
        const delays = [];

        for (let i = 0; i < trials; i++) {
            openGoatIslandGame();
            let clickedAt;
            cy.then(() => { clickedAt = Date.now(); });
            clickNextLandmark();
            cy.get('[data-cy="mikmaw-word"]').should("be.visible");
            cy.wrap(null).should(() => {
                expect(wordPlays(), "word sound played").to.have.length.at.least(1);
            });
            cy.then(() => { delays.push(wordPlays()[0].at - clickedAt); });
        }

        cy.then(() => {
            const fast = delays.filter((ms) => ms < 1000).length;
            cy.log(`Delays (ms): ${delays.join(", ")}`);
            cy.log(`${fast} of ${trials} under 1.0 s`);
            expect(fast / trials, "share of trials under 1.0 s").to.be.at.least(0.95);
        });
    });

    it("[GI-AUD-03] replays the same word from the beginning, one time, when the Replay Button is tapped", () => {
        openGoatIslandGame();
        clickNextLandmark();

        cy.get('[data-cy="mikmaw-word"]').invoke("text").then((word) => {
            cy.wrap(null).should(() => {
                expect(wordPlays()).to.have.length(1);
            });

            cy.get('[data-cy="replay-word"]').click();

            cy.wrap(null).should(() => {
                expect(wordPlays(), "one more play").to.have.length(2);
            });
            cy.then(() => {
                const replay = wordPlays()[1];
                expect(isFile(replay.src, WORDS[word].file), `same word: ${WORDS[word].file}.mp3`).to.equal(true);
                expect(replay.currentTime, "starts from the beginning").to.equal(0);
            });
        });
    });

    it("[GI-HNT-01] shows the English Translation when the Child taps the Hint Word", () => {
        openGoatIslandGame();
        clickNextLandmark();

        cy.get('[data-cy="mikmaw-word"]').invoke("text").then((word) => {
            // Wrong answer -> Incorrect screen -> Get Hint -> Hint Screen
            cy.get('[data-cy="answer-option"]').first().click();
            cy.contains("button", "Get Hint").click();

            cy.get('[data-cy="hint-word"]').should("be.visible").and("contain", WORDS[word].hint);
            cy.get('[data-cy="hint-translation"]').should("not.exist");

            cy.get('[data-cy="hint-word"]').click();

            cy.get('[data-cy="hint-translation"]')
                .should("be.visible")
                .and("have.text", WORDS[word].english);
        });
    });
});
