/**
 * QuestionHeader.js
 *
 * Purpose:
 *   This component displays the header text at the top of the game screen.
 *   It shows either the Mi'kmaq word for the current question or a prompt
 *   instructing the player to click a landmark to begin.
 *   When a question is shown, it also plays the word's Audio Recording once
 *   and shows a replay button so the child can hear it again.
 *
 * Author: Kimone Barrett A00454699
 *         Camille Williams A00474876
 *
 * Audio and replay button added by: Mahmudul Hasan Hamim (A00466507)
 */

import { useWordAudio } from "../../hooks/useWordAudio";
import { getWordAudio } from "../wordAudio";
import { ReplayButton } from "./ReplayButton";

export const QuestionHeader = ({ currentQuestion, content }) => {
    // The sound for the word on screen; null when no question is showing,
    // which tells the hook to stay silent.
    const wordAudio = currentQuestion ? getWordAudio(currentQuestion.Word) : null;
    const replayWord = useWordAudio(wordAudio);

    return (
        <div className="absolute -top-2 font-bold items-center">
            {currentQuestion ? (
                <div className="flex flex-row items-center gap-2">
                    <h2 data-cy="question-word" className="flex items-baseline gap-2">
                        <span data-cy="question-label" className="text-xl font-semibold">
                            {content.question}:
                        </span>
                        <span data-cy="mikmaw-word" className="text-4xl font-extrabold">
                            {currentQuestion.Word}
                        </span>
                    </h2>
                    {wordAudio && (
                        <ReplayButton onReplay={replayWord} word={currentQuestion.Word} />
                    )}
                </div>
            ) : (
                <span className="text-2xl">{content.clickLandmark}</span>
            )}
        </div>
    );
};