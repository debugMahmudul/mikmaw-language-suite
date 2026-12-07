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
import SpriteWalker from "../components/spritewalker.jsx";
import femaleStationary from "./Islandgame-images/girl.png";
import femaleJump from "../components/images/femalejump.png";
import maleStationary from "./Islandgame-images/boy.png";
import maleJump from "../components/images/malejump.png";
 
// Where the character stands (feet position, % of the map) for each landmark in landmarks.js.
// Index matches Landmarks[index]. Each point is the spot on the trail closest to that landmark's icon.
const STAND_POINTS = [
    { x: "21.4%", y: "41.6%" }, // 0 Bread
    { x: "70.7%", y: "49.4%" }, // 1 ChildrenArea
    { x: "81.0%", y: "39.3%" }, // 2 Dance
    { x: "65.9%", y: "66.0%" }, // 3 Basket
    { x: "38.9%", y: "79.9%" }, // 4 Drum
    { x: "32.4%", y: "73.5%" }, // 5 Garden
    { x: "23.0%", y: "84.4%" }, // 6 Photo
    { x: "7.4%", y: "88.2%" }, // 7 HuntingAndFishing
    { x: "14.4%", y: "51.5%" } // 8 Kayak
];
 
// Walking route for each segment, keyed by DESTINATION index: key "3" is the trail walked from
// Landmarks[2] to Landmarks[3]. Points are intermediate bends only; the walker starts at
// STAND_POINTS[key - 1] and ends at STAND_POINTS[key]. Traced along the trails in Island.png.
const TRAIL_WAYPOINTS = {
    "1": [
        {
            "x": "24.1%",
            "y": "39.8%"
        },
        {
            "x": "26.5%",
            "y": "39.4%"
        },
        {
            "x": "29.0%",
            "y": "39.7%"
        },
        {
            "x": "40.1%",
            "y": "44.9%"
        },
        {
            "x": "45.6%",
            "y": "49.5%"
        },
        {
            "x": "53.4%",
            "y": "51.6%"
        },
        {
            "x": "60.2%",
            "y": "52.2%"
        },
        {
            "x": "67.8%",
            "y": "50.5%"
        }
    ],
    "2": [
        {
            "x": "78.4%",
            "y": "42.6%"
        }
    ],
    "3": [
        {
            "x": "82.8%",
            "y": "37.9%"
        },
        {
            "x": "83.8%",
            "y": "41.9%"
        },
        {
            "x": "83.7%",
            "y": "42.4%"
        },
        {
            "x": "80.5%",
            "y": "44.9%"
        },
        {
            "x": "77.6%",
            "y": "50.9%"
        },
        {
            "x": "72.6%",
            "y": "55.2%"
        },
        {
            "x": "71.1%",
            "y": "59.2%"
        }
    ],
    "4": [
        {
            "x": "61.2%",
            "y": "70.2%"
        },
        {
            "x": "57.0%",
            "y": "71.4%"
        },
        {
            "x": "53.8%",
            "y": "74.5%"
        },
        {
            "x": "48.8%",
            "y": "75.8%"
        },
        {
            "x": "45.3%",
            "y": "73.3%"
        },
        {
            "x": "44.0%",
            "y": "73.9%"
        },
        {
            "x": "41.6%",
            "y": "75.3%"
        },
        {
            "x": "40.7%",
            "y": "77.8%"
        }
    ],
    "5": [
        {
            "x": "31.3%",
            "y": "80.6%"
        },
        {
            "x": "31.7%",
            "y": "75.1%"
        }
    ],
    "6": [
        {
            "x": "31.7%",
            "y": "75.1%"
        },
        {
            "x": "31.1%",
            "y": "80.9%"
        },
        {
            "x": "25.1%",
            "y": "82.5%"
        }
    ],
    "7": [
        {
            "x": "20.5%",
            "y": "87.0%"
        },
        {
            "x": "18.1%",
            "y": "87.0%"
        },
        {
            "x": "15.3%",
            "y": "85.4%"
        },
        {
            "x": "13.3%",
            "y": "85.1%"
        }
    ],
    "8": [
        {
            "x": "5.0%",
            "y": "87.0%"
        },
        {
            "x": "3.4%",
            "y": "85.2%"
        },
        {
            "x": "3.0%",
            "y": "83.6%"
        },
        {
            "x": "3.3%",
            "y": "79.9%"
        },
        {
            "x": "5.8%",
            "y": "72.4%"
        },
        {
            "x": "6.0%",
            "y": "68.2%"
        },
        {
            "x": "7.2%",
            "y": "61.5%"
        },
        {
            "x": "9.4%",
            "y": "58.5%"
        },
        {
            "x": "12.4%",
            "y": "56.3%"
        }
    ]
};
 
const PERCENT_WALK_SPEED = 10; // ~10% of map per second
const PIXEL_WALK_SPEED = 240;
const SAVE_STORAGE_KEY = "goat_island_save_v1";
 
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
 
function readLocalSave() {
    try {
        const raw = localStorage.getItem(SAVE_STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
}
 
function writeLocalSave(data) {
    try {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
    } catch {
        // Ignore storage quota errors
    }
}
 
const GoatIslandGame = () => {
    const content = GOAT_ISLAND_LANGUAGE.english;
    const savedData = useMemo(() => readLocalSave(), []);
 
    const hasSavedProgress = useMemo(
        () => Array.isArray(savedData?.completedLandmarks) && savedData.completedLandmarks.some(Boolean),
        [savedData]
    );
 
    const [shuffledArray, setShuffledArray] = useState(() => shuffleQuestions(Questions));
    const [completedLandmarks, setCompletedLandmarks] = useState(() => {
        if (
            Array.isArray(savedData?.completedLandmarks) &&
            savedData.completedLandmarks.length === Landmarks.length
        ) {
            return savedData.completedLandmarks.map(Boolean);
        }
        return new Array(Landmarks.length).fill(false);
    });
    const nextIndex = completedLandmarks.findIndex(isCompleted => isCompleted === false);
    const [pendingAdvanceIndex, setPendingAdvanceIndex] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
    const [showRemainingAttempts, setShowRemainingAttempts] = useState(null);
    const isCompleted = nextIndex === -1 && shuffledArray.length > 0;
    const isGameOver = isCompleted || currentQuestion?.isGameOverDueToFailure;
 
    const [isLoadingSaveFile, setIsLoadingSaveFile] = useState(() => hasSavedProgress);
    const [gameStarted, setGameStarted] = useState(false);
    const [selectedCharacter, setSelectedCharacter] = useState(() =>
        savedData?.selectedCharacter === "male" ? "male" : "female"
    );
    const [hoveredCharacter, setHoveredCharacter] = useState(null);
    const [attempts, setAttempts] = useState(0);
    const [score, setScore] = useState(() =>
        typeof savedData?.score === "number" ? savedData.score : 0
    );
    const [numHints, setAvailableHints] = useState(() =>
        typeof savedData?.numHints === "number" ? savedData.numHints : 0
    );
    const [showHints, setShowHint] = useState(null);
    const [noHints, setNoHints] = useState(null);
    const MAX_HINTS = 3;
    const MAX_ATTEMPTS = 2;
    const [showImage, setShowImage] = useState(() =>
        Array.isArray(savedData?.unlockedWords) ? savedData.unlockedWords : []
    );
    const [openDictionaryModal, setOpenDictionaryModal] = useState(false);
    const activeQuestion = currentQuestion !== null ? currentQuestion.question : null;
    const activeIndex = currentQuestion?.activeIndex;
    const responseY = currentQuestion?.y || 0;
    const responseX = currentQuestion?.x || 0;
    const [openFactModal, setOpenFactModal] = useState(false);
    const [correctStreak, setCorrectStreak] = useState(() =>
        typeof savedData?.correctStreak === "number" ? savedData.correctStreak : 0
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
 
    const startLoadingSaveTransition = useCallback(() => {
        setIsLoadingSaveFile(true);
        setGameStarted(false);
        if (loadSaveTimerRef.current) {
            clearTimeout(loadSaveTimerRef.current);
        }
        loadSaveTimerRef.current = setTimeout(() => {
            setIsLoadingSaveFile(false);
            setGameStarted(true);
        }, 1400);
    }, []);
 
    useEffect(() => {
        if (hasSavedProgress) {
            startLoadingSaveTransition();
        }
        return () => {
            if (saveTimerRef.current) {
                clearTimeout(saveTimerRef.current);
            }
            if (loadSaveTimerRef.current) {
                clearTimeout(loadSaveTimerRef.current);
            }
        };
    }, [hasSavedProgress, startLoadingSaveTransition]);
 
    const showBookSaveAnimation = useCallback(() => {
        setIsSavingProgress(true);
        if (saveTimerRef.current) {
            clearTimeout(saveTimerRef.current);
        }
        saveTimerRef.current = setTimeout(() => {
            setIsSavingProgress(false);
        }, 1400);
    }, []);
 
    const saveGameSnapshot = useCallback(
        (override = {}, { animate = true } = {}) => {
            const payload = {
                version: 1,
                savedAt: new Date().toISOString(),
                selectedCharacter: override.selectedCharacter ?? selectedCharacter,
                completedLandmarks: override.completedLandmarks ?? completedLandmarks,
                score: override.score ?? score,
                attempts: override.attempts ?? attempts,
                numHints: override.numHints ?? numHints,
                correctStreak: override.correctStreak ?? correctStreak,
                unlockedWords: override.unlockedWords ?? showImage,
            };
 
            writeLocalSave(payload);
            if (animate) {
                showBookSaveAnimation();
            }
            return payload;
        },
        [
            selectedCharacter,
            completedLandmarks,
            score,
            attempts,
            numHints,
            correctStreak,
            showImage,
            showBookSaveAnimation,
        ]
    );
 
    // Token movement & arrival blip state
    const [pos, setPos] = useState(() => getStandPoint(Math.max(nextIndex, 0)));
    const [isMoving, setIsMoving] = useState(false);
    const [hasArrivedAtCurrentFlag, setHasArrivedAtCurrentFlag] = useState(true);
    const [flipX, setFlipX] = useState(false);
 
    const activeWalkGif = selectedCharacter === "female" ? FemaleWalkGif : MaleWalkGif;
    const activeIdleImage = selectedCharacter === "female" ? femaleStationary : maleStationary;
    const hideToken = Boolean(currentQuestion || answeredCorrectly || openFactModal);
 
    // Minimum vertical clearance below top HUD (paw + scrolls + streak pill)
    const minTokenTopPercent = 28;
    const clampedTokenTop = pos.unitY === "%" ? Math.max(minTokenTopPercent, pos.y) : pos.y;
    const clampedTokenTopPx = pos.unitY === "px" ? Math.max(150, pos.y) : null;
 
    // Normal gameplay walk effect: follow only custom waypoints for the segment (fallback to targetLandmark only if none exist)
    useEffect(() => {
        if (!gameStarted || isGameOver || nextIndex === -1 || !Landmarks[nextIndex]) {
            setIsMoving(false);
            return;
        }
 
        if (nextIndex === 0) {
            setPos(getStandPoint(0));
            setIsMoving(false);
            setHasArrivedAtCurrentFlag(true);
            return;
        }
 
        // Walk from the previous landmark's stand point, along the traced trail, to this landmark's.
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
            if (isCorrect) {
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
                    { animate: true }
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
        [attempts, completedLandmarks, correctStreak, currentQuestion, saveGameSnapshot, score, showImage]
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
        try {
            localStorage.removeItem(SAVE_STORAGE_KEY);
        } catch {
            // Ignore storage errors
        }
        setCompletedLandmarks(new Array(Landmarks.length).fill(false));
        setPendingAdvanceIndex(null);
        setShuffledArray(() => shuffleQuestions(Questions));
        setAnsweredCorrectly(false);
        setCurrentQuestion(null);
        setScore(0);
        setAttempts(0);
        setAvailableHints(0);
        setShowHint(null);
        setNoHints(null);
        setShowRemainingAttempts(null);
        setIsLoadingSaveFile(false);
        setGameStarted(false);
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
            style={{ backgroundImage: `url(${Background})` }}
        >
            {/* FLIPPING PAGES SAVE INDICATOR (BOTTOM-RIGHT) */}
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
 
            {/*DICTIONARY AND HINTS*/}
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
 
            {/*OPEN DICTIONARY MODAL*/}
            {openDictionaryModal && (
                <Dictionary
                    response={showImage}
                    CloseModal={() => setOpenDictionaryModal(false)}
                    content={content}
                />
            )}
 
            {/*DISPLAY LANDMARKS OR GAME OVER PAGE*/}
            {isGameOver || attempts >= MAX_ATTEMPTS ? (
                <div className={"animate-fadeIn z-30"}>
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
 
                    {/* CHARACTER SELECTOR CENTERED IN MIDDLE */}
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
 
                    <img
                        src={PlayFlag}
                        alt={"Play Flag"}
                        onClick={startGame}
                        className={"size-28 hover:scale-105 hover:animate-none cursor-pointer animate-pulse"}
                        data-cy="start-flag"
                    />
                </div>
            ) : (
                <div className="w-full h-full relative">
                    {/*CONTAINER FOR QUESTIONS*/}
                    <div className="w-full flex justify-center items-center mt-4 absolute top-0 left-0 z-20">
                        <QuestionHeader currentQuestion={activeQuestion} content={content} />
                    </div>
 
                    {/* LANDMARKS */}
                    {Landmarks.map((landmark, index) => {
                        const isTargetFlag = index === nextIndex;
                        const shouldBlip = isTargetFlag && hasArrivedAtCurrentFlag && !isMoving && !hideToken;
                        const isVisible = currentQuestion
                            ? false
                            : (isTargetFlag || completedLandmarks[index]);
 
                        return (
                            <div key={index}>
                                <div
                                    className={`size-24 absolute bg-center bg-cover bg-no-repeat transition-transform flex items-start justify-center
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
                                        visibility: isVisible ? "visible" : "hidden"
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
 
                    {/* CHARACTER TOKEN: pos = feet position on the trail next to the landmark */}
                    {nextIndex !== -1 && (
                        <div
                            data-cy="player-token"
                            className={`absolute pointer-events-none z-10 ${
                                hideToken ? "hidden" : ""
                            }`}
                            style={{
                                top: pos.unitY === "%" ? `${clampedTokenTop}%` : `${clampedTokenTopPx}px`,
                                left: `${pos.x}${pos.unitX}`,
                                transform: "translate(-50%, -100%)", // pos is the character's feet
                            }}
                        >
                            <SpriteWalker
                                src={activeWalkGif}
                                idleSrc={activeIdleImage}
                                isGif
                                width="72px"
                                isWalking={isMoving && !hideToken}
                                flipX={flipX}
                            />
                        </div>
                    )}
 
                    {/*CONTAINER FOR RESPONSES*/}
                    {activeQuestion && (
                        <ActiveQuestionComponent
                            activeQuestion={activeQuestion}
                            checkAnswers={checkAnswers}
                            responseX={responseX}
                            responseY={responseY}
                        />
                    )}
                    {/*CORRECT ANSWER MODAL*/}
                    {answeredCorrectly && (
                        <AnsweredCorrectly
                            response={showImage}
                            nextQuestion={handleCorrectAnswerContinue}
                            content={content}
                        />
                    )}
                    {/*INCORRECT ANSWER MODAL*/}
                    {showRemainingAttempts && (
                        <IncorrectAnswer
                            getHintFunction={getHint}
                            attempts={showRemainingAttempts}
                            close={() => setShowRemainingAttempts(null)}
                            content={content}
                        />
                    )}
                    {/*HINTS MODAL*/}
                    {showHints && (
                        <HintsComponent
                            close={() => setShowHint(null)}
                            question={activeQuestion}
                            numHints={numHints}
                            content={content}
                        />
                    )}
                    {/*NO HINTS REMAINING MODAL*/}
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