/**
 * GoatIslandGame.js
 * Purpose:
 *   This component implements the full gameplay logic for the "Eskasoni Goat Island"
 *   Mi'kmaq Language Learning Game. It combines vocabulary questions, cultural landmarks,
 *   hint mechanics, scoring, modals, and child-friendly animal fact rewards.
 *
 * Major Responsibilities:
 *   - Display the interactive Goat Island map with clickable landmarks.
 *   - Manage question selection, progression, attempt tracking, and scoring.
 *   - Control modal visibility (Correct, Incorrect, Hints, No Hints, Game Over, Dictionary).
 *   - Handle streak-based reward modals (Animal Fact Library).
 *   - Shuffle question order each game session.
 *   - Reset all game state when the player chooses to restart.
 *   - Reward animations: a ripple when a landmark turns into a checkmark, and a bump
 *     on the streak counter each time it goes up.
 *
 * Authors: Kimone Barrett A00454699
 *          Mark Louis Tabudlong A00468931
 *          Thais Serpa
 *          Camille Williams A00474876
 *          Jory Habab A00479529 (landmark and streak animations)
 *          Daksh Sharma A00470974 (trail animation,character selection setup,save state slots,character redesign)
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GiPawPrint, GiTiedScroll } from "react-icons/gi";
import PlayFlag from "./Islandgame-images/playflag.png";
import MaleWalkGif from "./Islandgame-images/boy_walk.gif";
import FemaleWalkGif from "./Islandgame-images/girl_walk.gif";
import BookFlippingGif from "./Islandgame-images/book_flipping.gif";
import { GOAT_ISLAND_LANGUAGE } from "./GoatIslandLanguageContent";
import Background from "./Islandgame-images/Island.png";
import CheckMark from "./Islandgame-images/checkmark.png";
import AnsweredCorrectly from "./Modals/AnsweredCorrectly";
import GameOver from "./Modals/GameOver";
import HintsComponent from "./Modals/HintsComponent";
import IncorrectAnswer from "./Modals/IncorrectAnswer";
import { NoMoreHintsComponents } from "./Modals/NoHintsModalComponent";
import { RandomAnimalFact } from "./Modals/RandomAnimalFact";
import Dictionary from "./Modals/dictionary";
import { ActiveQuestionComponent } from "./components/ActiveQuestionComponent";
import { QuestionHeader } from "./components/QuestionHeader";
import { LandmarkRipple } from "./components/Celebration";
import { Landmarks } from "./landmarks";
import { Questions } from "./questions";
import { LANDMARK_SIZE, SEA_COLOR, STAGE_STYLE, TOKEN_WIDTH } from "./stageLayout";
import SpriteWalker from "../components/spritewalker.jsx";
import femaleStationary from "./Islandgame-images/girl.png";
import femaleJump from "../components/images/femalejump.png";
import maleStationary from "./Islandgame-images/boy.png";
import maleJump from "../components/images/malejump.png";

// Where the character stands (feet position, % of the map) for each landmark in landmarks.js.
// Index matches Landmarks[index]. Each point is on a trail right beside the landmark's icon,
// chosen so the character never covers the icon when it stops there.
const STAND_POINTS = [
    { x: "26.0%", y: "39.5%" }, // 0 Bread
    { x: "75.1%", y: "45.4%" }, // 1 ChildrenArea
    { x: "82.2%", y: "38.2%" }, // 2 Dance
    { x: "68.8%", y: "62.2%" }, // 3 Basket
    { x: "40.4%", y: "78.2%" }, // 4 Drum
    { x: "33.8%", y: "68.2%" }, // 5 Garden
    { x: "27.2%", y: "82.1%" }, // 6 Photo
    { x: "3.2%", y: "80.9%" }, // 7 HuntingAndFishing
    { x: "17.3%", y: "46.5%" } // 8 Kayak
];

// Walking route for each segment, keyed by DESTINATION index: key "3" is the trail walked from
// Landmarks[2] to Landmarks[3]. Points are intermediate bends only; the walker starts at
// STAND_POINTS[key - 1] and ends at STAND_POINTS[key]. Traced along the trails in Island.png.
const TRAIL_WAYPOINTS = {
    "1": [
        { "x": "30.6%", "y": "40.3%" },
        { "x": "39.2%", "y": "44.5%" },
        { "x": "41.4%", "y": "45.7%" },
        { "x": "45.6%", "y": "49.5%" },
        { "x": "56.8%", "y": "52.1%" },
        { "x": "61.0%", "y": "52.1%" },
        { "x": "69.9%", "y": "49.8%" },
        { "x": "72.4%", "y": "48.2%" }
    ],
    "2": [
        { "x": "78.4%", "y": "42.6%" }
    ],
    "3": [
        { "x": "82.9%", "y": "38.0%" },
        { "x": "83.8%", "y": "41.9%" },
        { "x": "83.7%", "y": "42.4%" },
        { "x": "80.5%", "y": "44.9%" },
        { "x": "77.6%", "y": "50.9%" },
        { "x": "72.6%", "y": "55.2%" },
        { "x": "71.1%", "y": "59.2%" }
    ],
    "4": [
        { "x": "66.4%", "y": "65.5%" },
        { "x": "62.1%", "y": "69.5%" },
        { "x": "57.0%", "y": "71.4%" },
        { "x": "54.2%", "y": "74.3%" },
        { "x": "48.8%", "y": "75.8%" },
        { "x": "45.3%", "y": "73.3%" },
        { "x": "41.6%", "y": "75.3%" }
    ],
    "5": [
        { "x": "41.6%", "y": "75.2%" },
        { "x": "39.7%", "y": "70.3%" },
        { "x": "37.2%", "y": "68.6%" },
        { "x": "35.5%", "y": "64.2%" },
        { "x": "35.0%", "y": "64.6%" }
    ],
    "6": [
        { "x": "33.3%", "y": "71.9%" },
        { "x": "31.7%", "y": "75.1%" },
        { "x": "31.2%", "y": "80.6%" }
    ],
    "7": [
        { "x": "24.4%", "y": "82.9%" },
        { "x": "21.7%", "y": "86.1%" },
        { "x": "20.5%", "y": "87.0%" },
        { "x": "18.1%", "y": "87.0%" },
        { "x": "15.3%", "y": "85.4%" },
        { "x": "13.3%", "y": "85.1%" },
        { "x": "10.7%", "y": "86.2%" },
        { "x": "7.8%", "y": "88.2%" },
        { "x": "6.9%", "y": "88.2%" },
        { "x": "4.3%", "y": "86.4%" },
        { "x": "3.4%", "y": "85.2%" },
        { "x": "3.0%", "y": "83.6%" }
    ],
    "8": [
        { "x": "5.8%", "y": "72.4%" },
        { "x": "6.0%", "y": "68.2%" },
        { "x": "7.2%", "y": "61.5%" },
        { "x": "9.4%", "y": "58.5%" },
        { "x": "12.4%", "y": "56.3%" },
        { "x": "15.1%", "y": "50.1%" }
    ]
};

const PERCENT_WALK_SPEED = 10; // ~10% of map per second
const PIXEL_WALK_SPEED = 240;
const SAVE_STORAGE_KEY = "goat_island_save_v1";
const SAVE_SLOTS = [1, 2, 3];
const LOAD_TRANSITION_MS = 350;

function getSlotStorageKey(slotId) {
    return `goat_island_save_slot_${slotId}`;
}

function isValidSaveObject(saveObj) {
    return Boolean(saveObj && typeof saveObj === "object");
}

function parseCoord(value, fallback = 0) {
    if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
    if (typeof value === "string") {
        const num = parseFloat(value);
        return Number.isNaN(num) ? fallback : num;
    }
    return fallback;
}

function getUnit(value) {
    return typeof value === "string" && value.trim().endsWith("%") ? "%" : "px";
}

function clampCoord(val, unit) {
    if (unit === "%") return Math.max(0, Math.min(100, val));
    return Math.max(0, val);
}

// Token position (feet) for a landmark index, falling back to the landmark's own coords.
function getStandPoint(index) {
    const p = STAND_POINTS[index] || Landmarks[index] || Landmarks[0] || { x: 0, y: 0 };
    const unitX = getUnit(p.x);
    const unitY = getUnit(p.y);
    return {
        x: clampCoord(parseCoord(p.x, 0), unitX),
        y: clampCoord(parseCoord(p.y, 0), unitY),
        unitX,
        unitY,
    };
}

function shuffleQuestions(array) {
    const shuffled = [...array];
    let currentIndex = shuffled.length;
    let randomIndex;

    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [shuffled[currentIndex], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[currentIndex]];
    }
    return shuffled;
}

function readSaveByKey(key) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function writeSaveByKey(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch {
        // Ignore storage quota errors
    }
}

function deleteSaveByKey(key) {
    try {
        localStorage.removeItem(key);
    } catch {
        // Ignore storage errors
    }
}

function readAllSlots() {
    const map = {};
    for (const slotId of SAVE_SLOTS) {
        map[slotId] = readSaveByKey(getSlotStorageKey(slotId));
    }
    return map;
}

const GoatIslandGame = () => {
    const content = GOAT_ISLAND_LANGUAGE.english;

    const startupInfo = useMemo(() => {
        const allSlots = readAllSlots();
        const filledSlots = SAVE_SLOTS
            .map((slotId) => ({ slotId, data: allSlots[slotId] }))
            .filter(({ data }) => isValidSaveObject(data));

        if (filledSlots.length === 1) {
            return {
                allSlots,
                autoLoadSlot: filledSlots[0],
                shouldOpenSlotModal: false,
            };
        }

        if (filledSlots.length >= 2) {
            return {
                allSlots,
                autoLoadSlot: null,
                shouldOpenSlotModal: true,
            };
        }

        const fallbackSave = readSaveByKey(SAVE_STORAGE_KEY);
        if (isValidSaveObject(fallbackSave)) {
            allSlots[1] = fallbackSave;
            return {
                allSlots,
                autoLoadSlot: { slotId: 1, data: fallbackSave },
                shouldOpenSlotModal: false,
            };
        }

        return {
            allSlots,
            autoLoadSlot: null,
            shouldOpenSlotModal: false,
        };
    }, []);

    const initialSave = startupInfo.autoLoadSlot?.data || null;

    const [shuffledArray, setShuffledArray] = useState(() => shuffleQuestions(Questions));
    const [completedLandmarks, setCompletedLandmarks] = useState(() => {
        if (
            Array.isArray(initialSave?.completedLandmarks) &&
            initialSave.completedLandmarks.length === Landmarks.length
        ) {
            return initialSave.completedLandmarks.map(Boolean);
        }
        return new Array(Landmarks.length).fill(false);
    });
    const nextIndex = completedLandmarks.findIndex(isCompleted => isCompleted === false);
    const [pendingAdvanceIndex, setPendingAdvanceIndex] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
    const [showRemainingAttempts, setShowRemainingAttempts] = useState(null);
    const isCompleted = nextIndex === -1 && shuffledArray.length > 0;
    const isGameOver = isCompleted || Boolean(currentQuestion?.isGameOverDueToFailure);

    const [isLoadingSaveFile, setIsLoadingSaveFile] = useState(() => Boolean(startupInfo.autoLoadSlot));
    const [gameStarted, setGameStarted] = useState(false);
    const [selectedCharacter, setSelectedCharacter] = useState(() =>
        initialSave?.selectedCharacter === "male" ? "male" : "female"
    );
    const [hoveredCharacter, setHoveredCharacter] = useState(null);
    const [attempts, setAttempts] = useState(0);
    const [score, setScore] = useState(() =>
        typeof initialSave?.score === "number" ? initialSave.score : 0
    );
    const [numHints, setAvailableHints] = useState(() =>
        typeof initialSave?.numHints === "number" ? initialSave.numHints : 0
    );
    const [showHints, setShowHint] = useState(null);
    const [noHints, setNoHints] = useState(null);
    const MAX_HINTS = 3;
    const MAX_ATTEMPTS = 2;
    const [showImage, setShowImage] = useState(() =>
        Array.isArray(initialSave?.unlockedWords) ? initialSave.unlockedWords : []
    );
    const [openDictionaryModal, setOpenDictionaryModal] = useState(false);
    const [openSaveSlotsModal, setOpenSaveSlotsModal] = useState(() => startupInfo.shouldOpenSlotModal);
    const [slotsData, setSlotsData] = useState(() => startupInfo.allSlots);
    const [activeSlotId, setActiveSlotId] = useState(() => startupInfo.autoLoadSlot?.slotId ?? 1);

    const activeQuestion = currentQuestion && !currentQuestion.isGameOverDueToFailure
        ? currentQuestion.question
        : null;
    const activeIndex = currentQuestion?.activeIndex;
    const responseX = currentQuestion?.x || 0;
    const responseY = currentQuestion?.y || 0;
    const [openFactModal, setOpenFactModal] = useState(false);
    const [correctStreak, setCorrectStreak] = useState(() =>
        typeof initialSave?.correctStreak === "number" ? initialSave.correctStreak : 0
    );
 
    // Landmark that was just completed (shows a short ripple on the map), and motion preference
    const [justCompletedIndex, setJustCompletedIndex] = useState(null);
    const rippleTimerRef = useRef(null);
    const reduceMotion = useReducedMotion();

    useEffect(() => () => {
        if (rippleTimerRef.current) {
            clearTimeout(rippleTimerRef.current);
        }
    }, []);

    // Save animation refs
    const [isSavingProgress, setIsSavingProgress] = useState(false);
    const saveTimerRef = useRef(null);
    const loadSaveTimerRef = useRef(null);
    const snapToLoadedPointRef = useRef(Boolean(startupInfo.autoLoadSlot));

    const runLoadSaveScreen = useCallback(() => {
        if (loadSaveTimerRef.current) {
            clearTimeout(loadSaveTimerRef.current);
        }
        setGameStarted(false);
        setIsLoadingSaveFile(true);
        loadSaveTimerRef.current = setTimeout(() => {
            setIsLoadingSaveFile(false);
            setGameStarted(true);
        }, LOAD_TRANSITION_MS);
    }, []);

    useEffect(() => {
        if (startupInfo.autoLoadSlot) {
            writeSaveByKey(SAVE_STORAGE_KEY, startupInfo.autoLoadSlot.data);
            runLoadSaveScreen();
        }
        return () => {
            if (saveTimerRef.current) {
                clearTimeout(saveTimerRef.current);
            }
            if (loadSaveTimerRef.current) {
                clearTimeout(loadSaveTimerRef.current);
            }
        };
    }, [startupInfo, runLoadSaveScreen]);

    const showBookSaveAnimation = useCallback(() => {
        setIsSavingProgress(true);
        if (saveTimerRef.current) {
            clearTimeout(saveTimerRef.current);
        }
        saveTimerRef.current = setTimeout(() => {
            setIsSavingProgress(false);
        }, 1400);
    }, []);

    const buildSnapshot = useCallback(
        (override = {}) => ({
            version: 1,
            savedAt: new Date().toISOString(),
            selectedCharacter: override.selectedCharacter ?? selectedCharacter,
            completedLandmarks: override.completedLandmarks ?? completedLandmarks,
            score: override.score ?? score,
            attempts: 0,
            numHints: override.numHints ?? numHints,
            correctStreak: override.correctStreak ?? correctStreak,
            unlockedWords: override.unlockedWords ?? showImage,
        }),
        [
            selectedCharacter,
            completedLandmarks,
            score,
            numHints,
            correctStreak,
            showImage,
        ]
    );

    const saveGameSnapshot = useCallback(
        (override = {}, { animate = true, slotId = activeSlotId } = {}) => {
            const payload = buildSnapshot(override);
            writeSaveByKey(SAVE_STORAGE_KEY, payload);
            if (slotId) {
                writeSaveByKey(getSlotStorageKey(slotId), payload);
                setSlotsData(readAllSlots());
            }
            if (animate) {
                showBookSaveAnimation();
            }
            return payload;
        },
        [activeSlotId, buildSnapshot, showBookSaveAnimation]
    );

    const [pos, setPos] = useState(() => getStandPoint(Math.max(nextIndex, 0)));
    const [isMoving, setIsMoving] = useState(false);
    const [hasArrivedAtCurrentFlag, setHasArrivedAtCurrentFlag] = useState(true);
    const [flipX, setFlipX] = useState(false);

    const handleLoadSlot = useCallback(
        (slotId) => {
            const slotSave = readSaveByKey(getSlotStorageKey(slotId));
            if (!isValidSaveObject(slotSave)) return;

            const normalizedCompleted =
                Array.isArray(slotSave.completedLandmarks) &&
                slotSave.completedLandmarks.length === Landmarks.length
                    ? slotSave.completedLandmarks.map(Boolean)
                    : new Array(Landmarks.length).fill(false);

            const targetIdx = normalizedCompleted.findIndex(done => !done);
            const resolvedIdx = targetIdx >= 0 ? targetIdx : 0;

            snapToLoadedPointRef.current = true;
            setActiveSlotId(slotId);
            setCompletedLandmarks(normalizedCompleted);
            setScore(typeof slotSave.score === "number" ? slotSave.score : 0);
            setCorrectStreak(typeof slotSave.correctStreak === "number" ? slotSave.correctStreak : 0);
            setAvailableHints(typeof slotSave.numHints === "number" ? slotSave.numHints : MAX_HINTS);
            setShowImage(Array.isArray(slotSave.unlockedWords) ? slotSave.unlockedWords : []);
            if (slotSave.selectedCharacter === "male" || slotSave.selectedCharacter === "female") {
                setSelectedCharacter(slotSave.selectedCharacter);
            }
            setAttempts(0);
            setCurrentQuestion(null);
            setAnsweredCorrectly(false);
            setPendingAdvanceIndex(null);
            setShowRemainingAttempts(null);
            setShowHint(null);
            setNoHints(null);
            setOpenFactModal(false);
            setOpenSaveSlotsModal(false);
            setIsMoving(false);
            setHasArrivedAtCurrentFlag(true);
            setPos(getStandPoint(resolvedIdx));

            writeSaveByKey(SAVE_STORAGE_KEY, slotSave);
            runLoadSaveScreen();
        },
        [runLoadSaveScreen]
    );

    const handleEraseSlot = useCallback((slotId) => {
        deleteSaveByKey(getSlotStorageKey(slotId));
        setSlotsData(readAllSlots());
    }, []);

    const activeWalkGif = selectedCharacter === "female" ? FemaleWalkGif : MaleWalkGif;
    const activeIdleImage = selectedCharacter === "female" ? femaleStationary : maleStationary;
    const hideToken = Boolean(
        currentQuestion || answeredCorrectly || openFactModal || isGameOver || openSaveSlotsModal
    );

    const minTokenTopPercent = 28;
    const clampedTokenTop = pos.unitY === "%" ? Math.max(minTokenTopPercent, pos.y) : pos.y;
    const clampedTokenTopPx = pos.unitY === "px" ? Math.max(150, pos.y) : null;

    useEffect(() => {
        if (!gameStarted || isGameOver || nextIndex === -1 || !Landmarks[nextIndex]) {
            setIsMoving(false);
            return;
        }

        if (snapToLoadedPointRef.current || nextIndex === 0) {
            snapToLoadedPointRef.current = false;
            setPos(getStandPoint(nextIndex));
            setIsMoving(false);
            setHasArrivedAtCurrentFlag(true);
            return;
        }

        const originPt = getStandPoint(nextIndex - 1);
        const segPoints = TRAIL_WAYPOINTS[nextIndex] || [];
        const queue = [...segPoints, STAND_POINTS[nextIndex] || Landmarks[nextIndex]].map((pt) => {
            const unitX = getUnit(pt.x);
            const unitY = getUnit(pt.y);
            return {
                x: clampCoord(parseCoord(pt.x, 0), unitX),
                y: clampCoord(parseCoord(pt.y, 0), unitY),
                unitX,
                unitY,
            };
        });

        setPos(originPt);

        let queueIdx = 0;
        const speed = queue[0]?.unitX === "%" ? PERCENT_WALK_SPEED : PIXEL_WALK_SPEED;
        let rafId;
        let lastTime = performance.now();

        const step = (now) => {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            setPos((prev) => {
                const currentGoal = queue[queueIdx];
                if (!currentGoal) {
                    setIsMoving(false);
                    setHasArrivedAtCurrentFlag(true);
                    return prev;
                }

                const dx = currentGoal.x - prev.x;
                const dy = currentGoal.y - prev.y;
                const dist = Math.hypot(dx, dy);

                if (dist <= 0.6) {
                    const reachedPoint = {
                        x: currentGoal.x,
                        y: currentGoal.y,
                        unitX: currentGoal.unitX,
                        unitY: currentGoal.unitY,
                    };
                    queueIdx += 1;

                    if (queueIdx >= queue.length) {
                        setIsMoving(false);
                        setHasArrivedAtCurrentFlag(true);
                    }
                    return reachedPoint;
                }

                setFlipX(dx < 0);
                setIsMoving(true);
                setHasArrivedAtCurrentFlag(false);

                const moveDist = Math.min(dist, speed * dt);
                return {
                    x: clampCoord(prev.x + (dx / dist) * moveDist, currentGoal.unitX),
                    y: clampCoord(prev.y + (dy / dist) * moveDist, currentGoal.unitY),
                    unitX: currentGoal.unitX,
                    unitY: currentGoal.unitY,
                };
            });

            rafId = requestAnimationFrame(step);
        };

        rafId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(rafId);
    }, [gameStarted, isGameOver, nextIndex]);

    const startGame = useCallback(() => {
        setPos(getStandPoint(nextIndex >= 0 ? nextIndex : 0));
        setIsMoving(false);
        setHasArrivedAtCurrentFlag(true);
        setPendingAdvanceIndex(null);
        setFlipX(false);
        setIsLoadingSaveFile(false);
        setOpenSaveSlotsModal(false);
        setGameStarted(true);
        setAvailableHints(prev => (prev > 0 ? prev : MAX_HINTS));
    }, [nextIndex]);

    function handleImageClick(index) {
        if (isMoving || !hasArrivedAtCurrentFlag || index !== nextIndex) return;
        const questionData = shuffledArray[nextIndex];
        const landmark = Landmarks[index];

        setCurrentQuestion({
            question: questionData,
            x: landmark.x,
            y: landmark.y,
            activeIndex: nextIndex
        });
        setAnsweredCorrectly(false);
    }

    const checkAnswers = useCallback(
        (response, isCorrect) => {
            if (isCorrect === true) {
                const index = currentQuestion.activeIndex;
                const nextStreak = correctStreak + 1;
                const nextScore = score + 1;
                const nextUnlocked = [...showImage, response];
                const updatedCompleted = [...completedLandmarks];
                updatedCompleted[index] = true;

                setPendingAdvanceIndex(index);
                setAnsweredCorrectly(true);
                setCurrentQuestion(null);
                setAttempts(0);
                setScore(nextScore);
                setShowImage(nextUnlocked);
                setCompletedLandmarks(updatedCompleted);

                const streakToSave = nextStreak >= 3 ? 0 : nextStreak;
                if (nextStreak >= 3) {
                    setOpenFactModal(true);
                    setCorrectStreak(0);
                } else {
                    setCorrectStreak(nextStreak);
                }

                saveGameSnapshot(
                    {
                        completedLandmarks: updatedCompleted,
                        score: nextScore,
                        correctStreak: streakToSave,
                        unlockedWords: nextUnlocked,
                    },
                    { animate: true, slotId: activeSlotId }
                );
            } else {
                const newAttempts = attempts + 1;
                setAttempts(newAttempts);
                setCorrectStreak(0);

                if (newAttempts >= MAX_ATTEMPTS) {
                    setCurrentQuestion({ isGameOverDueToFailure: true });
                    setShowRemainingAttempts(null);
                } else {
                    setShowRemainingAttempts(MAX_ATTEMPTS - newAttempts);
                }
            }
        },
        [
            activeSlotId,
            attempts,
            completedLandmarks,
            correctStreak,
            currentQuestion,
            saveGameSnapshot,
            score,
            showImage,
        ]
    );

    function handleCorrectAnswerContinue() {
        setAnsweredCorrectly(false);

        if (pendingAdvanceIndex !== null) {
            const indexToComplete = pendingAdvanceIndex;
            setPendingAdvanceIndex(null);

            // Play the ripple on the landmark that just turned into a checkmark
            setJustCompletedIndex(indexToComplete);
            if (rippleTimerRef.current) {
                clearTimeout(rippleTimerRef.current);
            }
            rippleTimerRef.current = setTimeout(() => setJustCompletedIndex(null), 1400);
            setHasArrivedAtCurrentFlag(false);
            setCompletedLandmarks(prevState => {
                const completed = [...prevState];
                completed[indexToComplete] = true;
                return completed;
            });
        }
    }

    const resetGame = useCallback(() => {
        deleteSaveByKey(SAVE_STORAGE_KEY);
        setCompletedLandmarks(new Array(Landmarks.length).fill(false));
        setPendingAdvanceIndex(null);
        setShuffledArray(() => shuffleQuestions(Questions));
        setAnsweredCorrectly(false);
        setCurrentQuestion(null);
        setScore(0);
        setAttempts(0);
        setAvailableHints(MAX_HINTS);
        setShowHint(null);
        setNoHints(null);
        setShowRemainingAttempts(null);
        setIsLoadingSaveFile(false);
        setOpenSaveSlotsModal(false);
        setGameStarted(true);
        setHoveredCharacter(null);
        setShowImage([]);
        setCorrectStreak(0);
        setJustCompletedIndex(null);
        setIsMoving(false);
        setHasArrivedAtCurrentFlag(true);
        setFlipX(false);
        setPos(getStandPoint(0));
    }, []);

    const getHint = useCallback(() => {
        setShowRemainingAttempts(null);

        if (numHints <= 0) {
            setShowHint(false);
            setNoHints(true);
        } else {
            setAvailableHints(prev => Math.max(0, prev - 1));
            setShowHint(true);
        }
    }, [numHints]);

    return (
        <div
            className={"h-screen w-full flex relative inset-0 justify-center items-center bg-cover bg-center bg-no-repeat overflow-hidden"}
            style={{ backgroundImage: `url(${Background})`, height: "100dvh" }}
        >
            {gameStarted && !isGameOver && (
                <button
                    type="button"
                    onClick={() => {
                        setSlotsData(readAllSlots());
                        setOpenSaveSlotsModal(true);
                    }}
                    data-cy="open-save-slots-btn"
                    className="fixed bottom-4 right-4 z-40 px-3.5 py-1.5 rounded-xl bg-amber-200/95 hover:bg-amber-300 text-amber-950 border-2 border-amber-700 font-bold font-comic text-sm shadow-md cursor-pointer"
                >
                    Save Files (Slot {activeSlotId})
                </button>
            )}

            {isSavingProgress && (
                <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg bg-amber-50/95 border border-amber-500 px-2.5 py-1.5 shadow-lg pointer-events-none">
                    <img
                        src={BookFlippingGif}
                        alt="Saving progress..."
                        className="w-8 h-7 object-contain"
                    />
                    <span className="font-comic font-bold text-amber-900 text-xs">
                        Saving...
                    </span>
                </div>
            )}

            <div className={"inset-0 absolute pointer-events-none z-20 p-3"}>
                <GiPawPrint
                    data-cy={"dictionary-button"}
                    className={"pointer-events-auto cursor-pointer size-20 text-yellow-600 hover:scale-110"}
                    onClick={() => setOpenDictionaryModal(true)}
                />

                <div className={"flex flex-row gap-3 items-center mt-1"}>
                    {Array.from({ length: Math.min(numHints, MAX_HINTS) }, (_, index) => (
                        <GiTiedScroll className={"size-10"} key={index} />
                    ))}
                    {gameStarted && (
                        // Re-keyed on every change, so the pill gives a little bump when the streak goes up
                        <motion.span
                            key={`streak-${correctStreak}`}
                            data-cy="streak-pill"
                            className="px-3 py-1 rounded-full bg-white/85 font-bold font-comic text-sm shadow"
                            initial={correctStreak > 0 && !reduceMotion ? { scale: 1.35, backgroundColor: "#FDE68A" } : false}
                            animate={{ scale: 1, backgroundColor: "rgba(255, 255, 255, 0.85)" }}
                            transition={{ type: "spring", stiffness: 320, damping: 14 }}
                        >
                            Streak: {correctStreak}/3
                        </motion.span>
                    )}
                </div>
            </div>

            {openFactModal && (
                <RandomAnimalFact
                    Close={() => setOpenFactModal(false)}
                    unlockedAnimals={showImage}
                    content={content}
                />
            )}

            {openDictionaryModal && (
                <Dictionary
                    response={showImage}
                    CloseModal={() => setOpenDictionaryModal(false)}
                    content={content}
                />
            )}

            {openSaveSlotsModal && (
                <div
                    data-cy="save-slots-modal"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                >
                    <div className="w-full max-w-md rounded-2xl bg-amber-100 border-4 border-amber-800 p-5 shadow-2xl font-comic text-amber-950">
                        <div className="flex items-center justify-between border-b-2 border-amber-700/40 pb-2.5 mb-4">
                            <h2 className="text-xl font-bold tracking-wide">
                                Select Save File
                            </h2>
                            <button
                                type="button"
                                onClick={() => setOpenSaveSlotsModal(false)}
                                className="px-2.5 py-1 rounded-lg bg-amber-800 text-amber-50 text-xs font-bold cursor-pointer"
                            >
                                Close
                            </button>
                        </div>

                        <div className="flex flex-col gap-3">
                            {SAVE_SLOTS.map((slotId) => {
                                const slot = slotsData[slotId];
                                const hasContent = isValidSaveObject(slot);
                                const completedCount = Array.isArray(slot?.completedLandmarks)
                                    ? slot.completedLandmarks.filter(Boolean).length
                                    : 0;
                                const isCurrentSlot = activeSlotId === slotId;

                                return (
                                    <div
                                        key={slotId}
                                        className={`rounded-xl border-2 p-3 flex items-center justify-between gap-3 ${
                                            isCurrentSlot
                                                ? "bg-amber-200/90 border-amber-700"
                                                : "bg-white/90 border-amber-500/60"
                                        }`}
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-base">
                                                    File {slotId}
                                                </span>
                                                {isCurrentSlot && (
                                                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-800 text-amber-50 font-bold">
                                                        Active
                                                    </span>
                                                )}
                                            </div>

                                            {hasContent ? (
                                                <p className="text-xs text-amber-900 mt-0.5">
                                                    {slot.selectedCharacter === "male" ? "Male" : "Female"} •{" "}
                                                    {completedCount}/{Landmarks.length} Landmarks • Score:{" "}
                                                    {slot.score ?? 0}
                                                </p>
                                            ) : (
                                                <p className="text-xs italic text-amber-800/75 mt-0.5">
                                                    — Empty File —
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            {hasContent && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleLoadSlot(slotId)}
                                                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                                                >
                                                    Load
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setActiveSlotId(slotId);
                                                    saveGameSnapshot({}, { animate: true, slotId });
                                                }}
                                                className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                                            >
                                                Save
                                            </button>

                                            {hasContent && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleEraseSlot(slotId)}
                                                    className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                                                >
                                                    Erase
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {isGameOver ? (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 animate-fadeIn p-4">
                    <GameOver
                        isCompleted={isCompleted}
                        resetGame={resetGame}
                        score={score}
                        length={Landmarks.length}
                        content={content}
                    />
                </div>
            ) : isLoadingSaveFile ? (
                <div className="z-20 flex items-center gap-3 rounded-2xl bg-amber-50/95 border-2 border-amber-500 px-6 py-4 shadow-xl">
                    <span className="text-xl font-bold font-comic text-amber-950">
                        Loading save file
                    </span>
                    <img
                        src={BookFlippingGif}
                        alt="Loading save file"
                        className="w-10 h-9 object-contain"
                    />
                </div>
            ) : !gameStarted ? (
                <div className="flex flex-col items-center justify-center gap-4 z-10 px-4">
                    <div className="text-center text-3xl font-bold font-comic bg-white/85 px-6 py-2 rounded-xl shadow">
                        <p>{content.gameTitle}</p>
                    </div>

                    <div className="flex flex-col items-center gap-4 bg-white/85 p-6 rounded-2xl shadow-lg">
                        <p className="text-xl font-bold font-comic">Choose Your Character</p>
                        <div className="flex gap-8">
                            <button
                                type="button"
                                onClick={() => setSelectedCharacter("female")}
                                onMouseEnter={() => setHoveredCharacter("female")}
                                onMouseLeave={() => setHoveredCharacter(null)}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-4 transition-transform hover:scale-105 ${
                                    selectedCharacter === "female"
                                        ? "border-yellow-500 bg-yellow-100 scale-105"
                                        : "border-transparent bg-white/70"
                                }`}
                            >
                                <img
                                    src={hoveredCharacter === "female" ? femaleJump : femaleStationary}
                                    alt="Female character"
                                    className="h-36 w-28 object-contain rounded-lg transition-transform duration-150"
                                />
                                <span className="block mt-2 font-bold font-comic">Female</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setSelectedCharacter("male")}
                                onMouseEnter={() => setHoveredCharacter("male")}
                                onMouseLeave={() => setHoveredCharacter(null)}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-4 transition-transform hover:scale-105 ${
                                    selectedCharacter === "male"
                                        ? "border-yellow-500 bg-yellow-100 scale-105"
                                        : "border-transparent bg-white/70"
                                }`}
                            >
                                <img
                                    src={hoveredCharacter === "male" ? maleJump : maleStationary}
                                    alt="Male character"
                                    className="h-36 w-28 object-contain rounded-lg transition-transform duration-150"
                                />
                                <span className="block mt-2 font-bold font-comic">Male</span>
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <img
                            src={PlayFlag}
                            alt={"Play Flag"}
                            onClick={startGame}
                            className={"size-28 hover:scale-105 hover:animate-none cursor-pointer animate-pulse"}
                            data-cy="start-flag"
                        />

                        <button
                            type="button"
                            onClick={() => {
                                setSlotsData(readAllSlots());
                                setOpenSaveSlotsModal(true);
                            }}
                            data-cy="start-save-slots-btn"
                            className="px-4 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-400 text-amber-950 border-2 border-amber-700 font-bold font-comic text-sm shadow-lg cursor-pointer"
                        >
                            Save Files
                        </button>
                    </div>
                </div>
            ) : (
                <div className="w-full h-full relative">
                    <div className="w-full flex justify-center items-center mt-4 absolute top-0 left-0 z-20">
                        <QuestionHeader currentQuestion={activeQuestion} content={content} />
                    </div>

                    {/* MAP: scrolls sideways on narrow screens; the question, HUD and modals stay put */}
                    <div
                        className="absolute inset-0 overflow-x-auto overflow-y-hidden"
                        style={{ backgroundColor: SEA_COLOR }}
                        data-cy="map-scroller"
                    >
                    {/* STAGE: same shape as Island.png, so every percentage position lines up with the map */}
                    <div
                        className="relative"
                        style={{
                            ...STAGE_STYLE,
                            backgroundImage: `url(${Background})`,
                            backgroundSize: "100% 100%",
                            backgroundRepeat: "no-repeat",
                        }}
                        data-cy="map-stage"
                    >
                    {Landmarks.map((landmark, index) => {
                        const isTargetFlag = index === nextIndex;
                        const shouldBlip = isTargetFlag && hasArrivedAtCurrentFlag && !isMoving && !hideToken;
                        const isVisible = currentQuestion
                            ? false
                            : (isTargetFlag || completedLandmarks[index]);

                        return (
                            <div key={index}>
                                <div
                                    className={`absolute bg-center bg-cover bg-no-repeat transition-transform flex items-start justify-center
                                     ${shouldBlip ? "animate-pulse scale-105" : ""}
                                     ${activeIndex === index
                                            ? ""
                                            : (hideToken || !isTargetFlag || isMoving || !hasArrivedAtCurrentFlag
                                                ? "cursor-not-allowed"
                                                : "hover:scale-105 hover:cursor-pointer"
                                            )
                                        }`}
                                    style={{
                                        backgroundImage: `url(${completedLandmarks[index]
                                            ? CheckMark
                                            : landmark.Img})`,
                                        top: landmark.y,
                                        left: landmark.x,
                                        visibility: isVisible ? "visible" : "hidden",
                                        width: LANDMARK_SIZE,
                                        height: LANDMARK_SIZE
                                    }}
                                    onClick={(e) => {
                                        if (hideToken || !isTargetFlag || isMoving || !hasArrivedAtCurrentFlag) return;
                                        e.stopPropagation();
                                        handleImageClick(index);
                                    }}
                                    data-cy={`landmark-${index}`}
                                />
                                {justCompletedIndex === index && isVisible && (
                                    <LandmarkRipple top={landmark.y} left={landmark.x} />
                                )}
                            </div>
                        );
                    })}

                    {nextIndex !== -1 && (
                        <div
                            data-cy="player-token"
                            className={`absolute pointer-events-none z-10 ${
                                hideToken ? "hidden" : ""
                            }`}
                            style={{
                                top: pos.unitY === "%" ? `${clampedTokenTop}%` : `${clampedTokenTopPx}px`,
                                left: `${pos.x}${pos.unitX}`,
                                transform: "translate(-50%, -100%)",
                            }}
                        >
                            <SpriteWalker
                                src={activeWalkGif}
                                idleSrc={activeIdleImage}
                                isGif
                                width={TOKEN_WIDTH}
                                isWalking={isMoving && !hideToken}
                                flipX={flipX}
                            />
                        </div>
                    )}

                    {activeQuestion && (
                        <ActiveQuestionComponent
                            activeQuestion={activeQuestion}
                            checkAnswers={checkAnswers}
                            responseX={responseX}
                            responseY={responseY}
                        />
                    )}
                    </div>
                    </div>
                    {answeredCorrectly && (
                        <AnsweredCorrectly
                            response={showImage}
                            nextQuestion={handleCorrectAnswerContinue}
                            content={content}
                        />
                    )}
                    {showRemainingAttempts && (
                        <IncorrectAnswer
                            getHintFunction={getHint}
                            attempts={showRemainingAttempts}
                            close={() => setShowRemainingAttempts(null)}
                            content={content}
                        />
                    )}
                    {showHints && (
                        <HintsComponent
                            close={() => setShowHint(null)}
                            question={activeQuestion}
                            numHints={numHints}
                            content={content}
                        />
                    )}
                    {noHints && (
                        <NoMoreHintsComponents
                            Close={() => setNoHints(false)}
                            content={content}
                        />
                    )}
                </div>
            )}
        </div>
    );
};

export default GoatIslandGame;