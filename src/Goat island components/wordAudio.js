/**
 * wordAudio.js
 *
 * Purpose:
 *   Links each Mi'kmaw animal word and hint word in the Goat Island game to
 *   its Audio Recording, and holds the right / wrong answer sound effects.
 *   The game looks up a question's Word here to find the sound to play
 *   (requirement [GI-AUD-01]).
 *
 *   The audio is kept in this separate file instead of inside questions.js so
 *   that the word data and the sound files can be changed independently.
 *
 *   ANIMAL WORDS: the files in ./audio (deer.mp3, fox.mp3, ...) are REAL
 *   recordings of a Mi'kmaw speaker, sent by the team on Dec 3. Each word was
 *   cut out of one longer recording (goatisland.m4a) and saved as an MP3.
 *
 *   HINT WORDS HAVE NO SOUND FOR NOW: we have no real recordings of the hint
 *   words yet, and the old computer-voice placeholders said them wrong, so
 *   HINT_AUDIO below is empty and the hint screen plays no sound. When real
 *   recordings arrive, save them as MP3s in ./audio (for example
 *   ./audio/hint-fast.mp3), import them, and add them to HINT_AUDIO.
 *
 * Author(s): Mahmudul Hasan Hamim (A00466507)
 */

import Deer from "./audio/deer.mp3";
import Fox from "./audio/fox.mp3";
import Bunny from "./audio/bunny.mp3";
import Bear from "./audio/bear.mp3";
import Beaver from "./audio/beaver.mp3";
import Moose from "./audio/moose.mp3";
import Porcupine from "./audio/porcupine.mp3";
import Raccoon from "./audio/raccoon.mp3";
import Eagle from "./audio/eagle.mp3";

import CorrectAnswerSound from "../components/audio/congratulatory.mp3";
import TryAgainSound from "../components/audio/tryagain.mp3";

// Global constant: the Audio Recording for each Mi'kmaw animal word.
// The key must match the question's "Word" in questions.js exactly
// (including apostrophes), or no sound will play for that question.
// "kitpu" (eagle) was added as the Eskasoni teachers asked on Oct 27.
export const WORD_AUDIO = {
    "lentuk": Deer,
    "wowkwis": Fox,
    "ali'kmuj": Bunny,
    "muin": Bear,
    "kopit": Beaver,
    "tia'm": Moose,
    "matues": Porcupine,
    "amaljikwej": Raccoon,
    "kitpu": Eagle,
};

/**
 * Finds the Audio Recording for a Mi'kmaw word.
 *
 * @param {string} word - the Mi'kmaw word shown in the question, e.g. "lentuk"
 * @returns {string|null} the audio file's URL, or null if the word has no recording
 */
export function getWordAudio(word) {
    return WORD_AUDIO[word] ?? null;
}

// Global constant: the Audio Recording for each Mi'kmaw hint word
// (MVP: "each question word and hint word plays a recording").
// The key must match the question's "Hint" in questions.js exactly.
// EMPTY FOR NOW (Dec 3): no real hint recordings yet - see the note at the
// top of this file. getHintAudio() returns null, so no sound plays.
// When recordings arrive, add one line per hint word, for example:
//     "sune'wit": HintFast,    (fast - deer)
// The other hint words are: megwe'g (red), wenaqja't (hop), mesgilg (big),
// gmu'j (wood), ugsmu'l (antler), gi'g (sharp), gimiet (sneak around),
// alaqsing (flies around - spelling to be checked by a Mi'kmaw speaker).
export const HINT_AUDIO = {};

/**
 * Finds the Audio Recording for a Mi'kmaw hint word.
 *
 * @param {string} hint - the hint word shown on the hint screen, e.g. "sune'wit"
 * @returns {string|null} the audio file's URL, or null if the hint has no recording
 */
export function getHintAudio(hint) {
    return HINT_AUDIO[hint] ?? null;
}

// Global constants: the sound effects for the answer screens.
// These are REAL recordings of a Mi'kmaw speaker, shared with the Pictionary
// game (not placeholders). Checked Nov 18: they say the client's phrases.
//   CORRECT_ANSWER_SOUND = "kelu'k tela'tekn" (well done)  - Correct! screen
//   TRY_AGAIN_SOUND      = "ktnu'kwalsi ap"   (try again)  - Incorrect screen
export const CORRECT_ANSWER_SOUND = CorrectAnswerSound;
export const TRY_AGAIN_SOUND = TryAgainSound;

