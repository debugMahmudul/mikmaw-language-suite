/**
 * ActiveQuestionComponent.js
 *
 * Purpose:
 *   This component displays the answer choices for the currently active question
 *   in the Goat Island game. The answer images appear near the selected landmark
 *   and allow the user to choose which animal corresponds to the Mi'kmaq word.
 *
 *   The choices are sized from the map stage's width (--stage-w, see stageLayout.js)
 *   and the row is kept inside the stage, so no choice is cut off at the edge of the
 *   map on tablets or phones.
 *
 *   Author: Kimone Barrett A00454699
 *           Camille Williams A00474876
 */

// Each choice is 7% of the stage width, but never smaller than a tappable 56px or bigger than 110px
const CHOICE_SIZE = "clamp(56px, calc(var(--stage-w, 1200px) * 0.07), 110px)";
const CHOICE_GAP = "calc(var(--choice-size) * 0.12)";
// Matches LANDMARK_SIZE in stageLayout.js (6% of the stage width)
const LANDMARK_SIZE = "calc(var(--stage-w, 1200px) * 0.06)";

// Landmarks lower than this (% down the map) show their choices ABOVE the landmark, so the row
// never runs off the bottom of the screen
const SHOW_ABOVE_FROM_PERCENT = 60;

// Landmark coordinates are percentage strings like "63%"; accept a bare number as a percentage too
const toCss = (value) => (typeof value === "number" ? `${value}%` : value || "0%");

export const ActiveQuestionComponent = ({ activeQuestion, checkAnswers, responseY, responseX }) => {
    const responses = Array.isArray(activeQuestion.Responses) ? activeQuestion.Responses : [];
    const count = Math.max(responses.length, 1);
    const rowWidth = `calc(var(--choice-size) * ${count} + var(--choice-gap) * ${count - 1})`;
    const showAbove = parseFloat(responseY) > SHOW_ABOVE_FROM_PERCENT;

    return (
        <div
            className={"absolute flex flex-row items-center"}
            style={{
                "--choice-size": CHOICE_SIZE,
                "--choice-gap": CHOICE_GAP,
                width: rowWidth,
                gap: "var(--choice-gap)",
                // centred under the landmark, but never past the left or right edge of the stage
                left: `clamp(0px, calc(${toCss(responseX)} + ${LANDMARK_SIZE} / 2 - ${rowWidth} / 2), calc(100% - ${rowWidth}))`,
                // just above (low landmarks) or just below (high landmarks) the landmark, inside the stage
                top: showAbove
                    ? `max(0px, calc(${toCss(responseY)} - var(--choice-size) - ${LANDMARK_SIZE} * 0.1))`
                    : `min(calc(${toCss(responseY)} + ${LANDMARK_SIZE} * 1.1), calc(100% - var(--choice-size)))`,
            }}
        >
            {responses.map((resp, resIndex) => (
                <img
                    className={"cursor-pointer flex-none object-contain hover:-translate-y-2 hover:scale-105"}
                    style={{ width: "var(--choice-size)", height: "var(--choice-size)" }}
                    src={resp.Image}
                    key={resIndex}
                    alt={resp.name}
                    data-cy={resp.isCorrect ? "answer-correct-option" : "answer-option"}
                    onClick={() => checkAnswers(resp, resp.isCorrect)}
                />
            ))}
        </div>
    );
};