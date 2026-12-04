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
 *
 * Author: Kimone Barrett A00454699, Mark Louis Tabudlong A00468931, Thais Serpa
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GiPawPrint, GiTiedScroll } from "react-icons/gi";
import PlayFlag from "./Islandgame-images/playflag.png";
import MaleWalkGif from "./Islandgame-images/boy_walk.gif";
import FemaleWalkGif from "./Islandgame-images/girl_walk.gif";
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
import { Landmarks } from "./landmarks";
import { Questions } from "./questions";
import SpriteWalker from "../components/spritewalker.jsx";
import femaleStationary from "./Islandgame-images/girl.png";
import femaleJump from "../components/images/femalejump.png";
import maleStationary from "./Islandgame-images/boy.png";
import maleJump from "../components/images/malejump.png";

const TRAIL_WAYPOINTS = {
    "1": [
        {
            "x": "27.7%",
            "y": "44.3%"
        },
        {
            "x": "30.9%",
            "y": "45.8%"
        },
        {
            "x": "35.7%",
            "y": "49.8%"
        }
    ],
    "2": [
        {
            "x": "35.1%",
            "y": "48.1%"
        },
        {
            "x": "39.2%",
            "y": "46.1%"
        },
        {
            "x": "40.6%",
            "y": "44.3%"
        },
        {
            "x": "48.1%",
            "y": "50.3%"
        },
        {
            "x": "49.0%",
            "y": "50.6%"
        },
        {
            "x": "53.9%",
            "y": "52.5%"
        }
    ],
    "3": [
        {
            "x": "63.2%",
            "y": "52.5%"
        },
        {
            "x": "67.5%",
            "y": "51.0%"
        },
        {
            "x": "74.3%",
            "y": "45.4%"
        },
        {
            "x": "81.3%",
            "y": "36.0%"
        },
        {
            "x": "82.8%",
            "y": "34.5%"
        },
        {
            "x": "84.3%",
            "y": "39.5%"
        },
        {
            "x": "81.5%",
            "y": "42.8%"
        }
    ],
    "4": [
        {
            "x": "76.4%",
            "y": "53.3%"
        },
        {
            "x": "74.1%",
            "y": "55.1%"
        },
        {
            "x": "72.2%",
            "y": "60.2%"
        }
    ],
    "5": [
        {
            "x": "64.9%",
            "y": "72.3%"
        },
        {
            "x": "62.2%",
            "y": "75.5%"
        },
        {
            "x": "58.4%",
            "y": "77.7%"
        }
    ],
    "6": [
        {
            "x": "49.0%",
            "y": "83.3%"
        },
        {
            "x": "43.1%",
            "y": "81.5%"
        },
        {
            "x": "39.5%",
            "y": "88.3%"
        },
        {
            "x": "31.3%",
            "y": "89.7%"
        },
        {
            "x": "49.8%",
            "y": "83.6%"
        },
        {
            "x": "46.3%",
            "y": "80.8%"
        },
        {
            "x": "42.0%",
            "y": "82.7%"
        },
        {
            "x": "36.3%",
            "y": "89.0%"
        },
        {
            "x": "31.1%",
            "y": "89.7%"
        }
    ],
    "7": [
        {
            "x": "24.8%",
            "y": "84.4%"
        },
        {
            "x": "18.3%",
            "y": "83.6%"
        },
        {
            "x": "26.2%",
            "y": "86.4%"
        },
        {
            "x": "21.6%",
            "y": "82.2%"
        },
        {
            "x": "17.5%",
            "y": "83.4%"
        },
        {
            "x": "14.9%",
            "y": "82.5%"
        }
    ],
    "8": [
        {
            "x": "7.2%",
            "y": "75.5%"
        },
        {
            "x": "6.5%",
            "y": "70.4%"
        },
        {
            "x": "7.8%",
            "y": "64.7%"
        }
    ]
};

const PERCENT_WALK_SPEED = 10; // ~10% of map per second
const PIXEL_WALK_SPEED = 240;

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

const GoatIslandGame = () => {
    const content = GOAT_ISLAND_LANGUAGE.english;

    const [shuffledArray, setShuffledArray] = useState(() => shuffleQuestions(Questions));
    const [completedLandmarks, setCompletedLandmarks] = useState(new Array(Landmarks.length).fill(false));
    const nextIndex = completedLandmarks.findIndex(isCompleted => isCompleted === false);
    const [pendingAdvanceIndex, setPendingAdvanceIndex] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
    const [showRemainingAttempts, setShowRemainingAttempts] = useState(null);
    const isCompleted = nextIndex === -1 && shuffledArray.length > 0;
    const isGameOver = isCompleted || currentQuestion?.isGameOverDueToFailure;
    const [gameStarted, setGameStarted] = useState(false);
    const [selectedCharacter, setSelectedCharacter] = useState("female");
    const [hoveredCharacter, setHoveredCharacter] = useState(null);
    const [attempts, setAttempts] = useState(0);
    const [score, setScore] = useState(0);
    const [numHints, setAvailableHints] = useState(0);
    const [showHints, setShowHint] = useState(null);
    const [noHints, setNoHints] = useState(null);
    const MAX_HINTS = 3;
    const MAX_ATTEMPTS = 2;
    const [showImage, setShowImage] = useState([]);
    const [openDictionaryModal, setOpenDictionaryModal] = useState(false);
    const activeQuestion = currentQuestion !== null ? currentQuestion.question : null;
    const activeIndex = currentQuestion?.activeIndex;
    const responseY = currentQuestion?.y || 0;
    const responseX = currentQuestion?.x || 0;
    const [openFactModal, setOpenFactModal] = useState(false);
    const [correctStreak, setCorrectStreak] = useState(0);

    // Mouse waypoint editor state
    const [isEditingWaypoints, setIsEditingWaypoints] = useState(false);
    const [editorSegment, setEditorSegment] = useState(1);
    const [draggingPointIdx, setDraggingPointIdx] = useState(null);
    const [customWaypoints, setCustomWaypoints] = useState(TRAIL_WAYPOINTS);
    const [copiedWaypoints, setCopiedWaypoints] = useState(false);
    const [previewRunId, setPreviewRunId] = useState(0);

    const customWaypointsRef = useRef(customWaypoints);
    useEffect(() => {
        customWaypointsRef.current = customWaypoints;
    }, [customWaypoints]);

    // Token movement & arrival blip state
    const initialLandmark = useMemo(() => Landmarks[0] || { x: 0, y: 0 }, []);
    const [pos, setPos] = useState({
        x: parseCoord(initialLandmark.x, 0),
        y: parseCoord(initialLandmark.y, 0),
        unitX: getUnit(initialLandmark.x),
        unitY: getUnit(initialLandmark.y),
    });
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

    const activeSegmentIndex = isEditingWaypoints
        ? editorSegment
        : (nextIndex > 0 ? nextIndex : 1);
    const currentSegmentPoints = customWaypoints[activeSegmentIndex] || [];

    useEffect(() => {
        if (nextIndex > 0) {
            setEditorSegment(nextIndex);
        }
    }, [nextIndex]);

    const getRelativePercentCoords = useCallback((clientX, clientY, containerEl) => {
        if (!containerEl) return { x: "0.0%", y: "0.0%" };
        const rect = containerEl.getBoundingClientRect();
        const pctX = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
        const pctY = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
        return {
            x: `${pctX.toFixed(1)}%`,
            y: `${pctY.toFixed(1)}%`,
        };
    }, []);

    const handleMapClickForWaypoint = (e) => {
        if (!isEditingWaypoints || draggingPointIdx !== null) return;
        const coords = getRelativePercentCoords(e.clientX, e.clientY, e.currentTarget);

        setCustomWaypoints((prev) => {
            const existing = prev[activeSegmentIndex] || [];
            return {
                ...prev,
                [activeSegmentIndex]: [...existing, coords],
            };
        });
    };

    const handleMapMouseMoveForWaypoint = (e) => {
        if (!isEditingWaypoints || draggingPointIdx === null) return;
        const coords = getRelativePercentCoords(e.clientX, e.clientY, e.currentTarget);

        setCustomWaypoints((prev) => {
            const existing = [...(prev[activeSegmentIndex] || [])];
            if (!existing[draggingPointIdx]) return prev;
            existing[draggingPointIdx] = coords;
            return {
                ...prev,
                [activeSegmentIndex]: existing,
            };
        });
    };

    const handleRemoveWaypoint = (e, pointIdx) => {
        e.preventDefault();
        e.stopPropagation();
        setCustomWaypoints((prev) => {
            const existing = [...(prev[activeSegmentIndex] || [])];
            existing.splice(pointIdx, 1);
            return {
                ...prev,
                [activeSegmentIndex]: existing,
            };
        });
    };

    const handleClearSegmentWaypoints = (e) => {
        e.stopPropagation();
        setCustomWaypoints((prev) => ({
            ...prev,
            [activeSegmentIndex]: [],
        }));
    };

    const handlePreviewSegmentWalk = (e) => {
        e.stopPropagation();
        const startFlag = Landmarks[Math.max(0, activeSegmentIndex - 1)] || initialLandmark;
        setPos({
            x: parseCoord(startFlag.x, 0),
            y: parseCoord(startFlag.y, 0),
            unitX: getUnit(startFlag.x),
            unitY: getUnit(startFlag.y),
        });
        setPreviewRunId((n) => n + 1);
    };

    const handleCopyWaypointsCode = async () => {
        const formatted = `const TRAIL_WAYPOINTS = ${JSON.stringify(customWaypoints, null, 4)};`;
        try {
            await navigator.clipboard.writeText(formatted);
            setCopiedWaypoints(true);
            setTimeout(() => setCopiedWaypoints(false), 1800);
        } catch {
            console.log(formatted);
        }
    };

    // Normal gameplay walk effect: follow only custom waypoints for the segment (fallback to targetLandmark only if none exist)
    useEffect(() => {
        if (isEditingWaypoints || !gameStarted || isGameOver || nextIndex === -1 || !Landmarks[nextIndex]) {
            setIsMoving(false);
            return;
        }

        const targetLandmark = Landmarks[nextIndex];
        if (nextIndex === 0) {
            const unitX = getUnit(targetLandmark.x);
            const unitY = getUnit(targetLandmark.y);
            setPos({
                x: clampCoord(parseCoord(targetLandmark.x, 0), unitX),
                y: clampCoord(parseCoord(targetLandmark.y, 0), unitY),
                unitX,
                unitY,
            });
            setIsMoving(false);
            setHasArrivedAtCurrentFlag(true);
            return;
        }

        const originFlag = Landmarks[nextIndex - 1] || initialLandmark;
        const originUnitX = getUnit(originFlag.x);
        const originUnitY = getUnit(originFlag.y);
        const originPt = {
            x: clampCoord(parseCoord(originFlag.x, 0), originUnitX),
            y: clampCoord(parseCoord(originFlag.y, 0), originUnitY),
            unitX: originUnitX,
            unitY: originUnitY,
        };

        const segPoints = customWaypointsRef.current[nextIndex] || [];
        const rawPoints = segPoints.length > 0 ? segPoints : [targetLandmark];
        const queue = rawPoints.map((pt) => {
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
    }, [gameStarted, isGameOver, nextIndex, isEditingWaypoints, initialLandmark]);

    // Manual preview walk inside Waypoint Editor
    useEffect(() => {
        if (!isEditingWaypoints || previewRunId === 0 || !Landmarks[activeSegmentIndex]) {
            return;
        }

        const startFlag = Landmarks[Math.max(0, activeSegmentIndex - 1)] || initialLandmark;
        const targetLandmark = Landmarks[activeSegmentIndex];
        const originUnitX = getUnit(startFlag.x);
        const originUnitY = getUnit(startFlag.y);
        const originPt = {
            x: clampCoord(parseCoord(startFlag.x, 0), originUnitX),
            y: clampCoord(parseCoord(startFlag.y, 0), originUnitY),
            unitX: originUnitX,
            unitY: originUnitY,
        };

        const segPoints = customWaypointsRef.current[activeSegmentIndex] || [];
        const rawPoints = segPoints.length > 0 ? segPoints : [targetLandmark];
        const queue = rawPoints.map((pt) => {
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
                    }
                    return reachedPoint;
                }

                setFlipX(dx < 0);
                setIsMoving(true);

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
    }, [previewRunId, isEditingWaypoints, activeSegmentIndex, initialLandmark]);

    const startGame = useCallback(() => {
        const startSpot = Landmarks[0] || { x: 0, y: 0 };
        const unitX = getUnit(startSpot.x);
        const unitY = getUnit(startSpot.y);
        setPos({
            x: clampCoord(parseCoord(startSpot.x, 0), unitX),
            y: clampCoord(parseCoord(startSpot.y, 0), unitY),
            unitX,
            unitY,
        });
        setIsMoving(false);
        setHasArrivedAtCurrentFlag(true);
        setPendingAdvanceIndex(null);
        setFlipX(false);
        setGameStarted(true);
        setAvailableHints(MAX_HINTS);
    }, []);

    function handleImageClick(index) {
        if (isEditingWaypoints || isMoving || !hasArrivedAtCurrentFlag || index !== nextIndex) return;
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

                setPendingAdvanceIndex(index);
                setAnsweredCorrectly(true);
                setCurrentQuestion(null);
                setAttempts(0);
                setScore(prevScore => prevScore + 1);
                setShowImage(prev => [...prev, response]);

                if (nextStreak >= 3) {
                    setOpenFactModal(true);
                    setCorrectStreak(0);
                } else {
                    setCorrectStreak(nextStreak);
                }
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
        [attempts, correctStreak, currentQuestion]
    );

    function handleCorrectAnswerContinue() {
        setAnsweredCorrectly(false);

        if (pendingAdvanceIndex !== null) {
            const indexToComplete = pendingAdvanceIndex;
            setPendingAdvanceIndex(null);
            setHasArrivedAtCurrentFlag(false);
            setCompletedLandmarks(prevState => {
                const completed = [...prevState];
                completed[indexToComplete] = true;
                return completed;
            });
        }
    }

    const resetGame = useCallback(() => {
        const startSpot = Landmarks[0] || { x: 0, y: 0 };
        const unitX = getUnit(startSpot.x);
        const unitY = getUnit(startSpot.y);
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
        setGameStarted(false);
        setHoveredCharacter(null);
        setDraggingPointIdx(null);
        setShowImage([]);
        setCorrectStreak(0);
        setIsMoving(false);
        setHasArrivedAtCurrentFlag(true);
        setFlipX(false);
        setPos({
            x: clampCoord(parseCoord(startSpot.x, 0), unitX),
            y: clampCoord(parseCoord(startSpot.y, 0), unitY),
            unitX,
            unitY,
        });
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
                        <span className="px-3 py-1 rounded-full bg-white/85 font-bold font-comic text-sm shadow">
                            Streak: {correctStreak}/3
                        </span>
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
                <div
                    className={`w-full h-full relative ${isEditingWaypoints ? "cursor-crosshair" : ""}`}
                    onClick={handleMapClickForWaypoint}
                    onMouseMove={handleMapMouseMoveForWaypoint}
                    onMouseUp={() => setDraggingPointIdx(null)}
                >
                    {/*MOUSE WAYPOINT EDITOR CONTROLS*/}
                    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsEditingWaypoints((prev) => {
                                    const nextState = !prev;
                                    if (nextState) setIsMoving(false);
                                    return nextState;
                                });
                                setDraggingPointIdx(null);
                            }}
                            className="px-3 py-2 rounded-lg bg-slate-900/90 text-white text-xs font-bold shadow cursor-pointer"
                        >
                            {isEditingWaypoints ? "Exit Trail Editor" : "Edit Trail Points"}
                        </button>

                        {isEditingWaypoints && (
                            <>
                                <select
                                    value={editorSegment}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(e) => setEditorSegment(Number(e.target.value))}
                                    className="px-2 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold shadow cursor-pointer"
                                >
                                    {Landmarks.map((_, idx) =>
                                        idx === 0 ? null : (
                                            <option key={idx} value={idx}>
                                                Flag {idx - 1} → Flag {idx}
                                            </option>
                                        )
                                    )}
                                </select>

                                <button
                                    type="button"
                                    onClick={handlePreviewSegmentWalk}
                                    className="px-3 py-2 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold shadow cursor-pointer"
                                >
                                    Preview Walk
                                </button>

                                <button
                                    type="button"
                                    onClick={handleClearSegmentWaypoints}
                                    className="px-3 py-2 rounded-lg bg-rose-500 text-white text-xs font-bold shadow cursor-pointer"
                                >
                                    Clear Seg
                                </button>

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleCopyWaypointsCode();
                                    }}
                                    className="px-3 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold shadow cursor-pointer"
                                >
                                    {copiedWaypoints ? "Copied!" : "Copy Waypoints"}
                                </button>
                            </>
                        )}
                    </div>

                    {/*DRAGGABLE WAYPOINT PINS FOR ACTIVE SEGMENT*/}
                    {isEditingWaypoints &&
                        currentSegmentPoints.map((pt, idx) => (
                            <div
                                key={`${activeSegmentIndex}-${idx}`}
                                onMouseDown={(e) => {
                                    e.stopPropagation();
                                    setDraggingPointIdx(idx);
                                }}
                                onContextMenu={(e) => handleRemoveWaypoint(e, idx)}
                                title={`Point ${idx + 1} (${pt.x}, ${pt.y}) — Drag to move, Right-click to remove`}
                                style={{ left: pt.x, top: pt.y }}
                                className="w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600 border-2 border-white text-white text-xs font-bold flex items-center justify-center shadow cursor-grab active:cursor-grabbing z-30 select-none"
                            >
                                {idx + 1}
                            </div>
                        ))}

                    {/*CONTAINER FOR QUESTIONS*/}
                    <div className="w-full flex justify-center items-center mt-4 absolute top-0 left-0 z-20">
                        <QuestionHeader currentQuestion={activeQuestion} content={content} />
                    </div>

                    {/* ALL FLAGS VISIBLE IN TRAIL EDITOR MODE; NORMAL VISIBILITY DURING GAMEPLAY */}
                    {Landmarks.map((landmark, index) => {
                        const isTargetFlag = index === nextIndex;
                        const shouldBlip = !isEditingWaypoints && isTargetFlag && hasArrivedAtCurrentFlag && !isMoving && !hideToken;
                        const isVisible = isEditingWaypoints
                            ? true
                            : currentQuestion
                                ? false
                                : (isTargetFlag || completedLandmarks[index]);

                        return (
                            <div key={index}>
                                <div
                                    className={`size-24 absolute bg-center bg-cover bg-no-repeat transition-transform flex items-start justify-center
                                     ${shouldBlip ? "animate-pulse scale-105" : ""}
                                     ${activeIndex === index
                                            ? ""
                                            : (hideToken || isEditingWaypoints || !isTargetFlag || isMoving || !hasArrivedAtCurrentFlag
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
                                        if (hideToken || isEditingWaypoints || !isTargetFlag || isMoving || !hasArrivedAtCurrentFlag) return;
                                        e.stopPropagation();
                                        handleImageClick(index);
                                    }}
                                    data-cy={`landmark-${index}`}
                                >
                                    {isEditingWaypoints && (
                                        <span className="px-1.5 py-0.5 -mt-2 rounded bg-slate-900/90 text-white text-[10px] font-bold shadow">
                                            Flag {index}
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {/* CHARACTER TOKEN SITTING ON THE SIDE OF THE LANDMARK */}
                    {nextIndex !== -1 && (
                        <div
                            data-cy="player-token"
                            className={`absolute pointer-events-none z-10 ${
                                hideToken ? "hidden" : ""
                            }`}
                            style={{
                                top: pos.unitY === "%" ? `${clampedTokenTop}%` : `${clampedTokenTopPx}px`,
                                left: `${pos.x}${pos.unitX}`,
                                transform: "translate(-50%, -65%)",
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