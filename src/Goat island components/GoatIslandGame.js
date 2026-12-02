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
import femaleSpriteSheet from "../components/images/Femalespritesheettransparent.jpeg";
import maleSpriteSheet from "../components/images/MaleSpritesheettransparent.jpeg";
import femaleStationary from "../components/images/femalestationary.jpeg";
import femaleJump from "../components/images/femalejump.jpeg";
import maleStationary from "../components/images/male.jpeg";
import maleJump from "../components/images/malejump.jpeg";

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
            "x": "37.5%",
            "y": "46.2%"
        },
        {
            "x": "40.9%",
            "y": "44.9%"
        },
        {
            "x": "46.3%",
            "y": "49.8%"
        },
        {
            "x": "53.6%",
            "y": "52.5%"
        }
    ],
    "3": [
        {
            "x": "61.8%",
            "y": "52.9%"
        },
        {
            "x": "69.2%",
            "y": "50.2%"
        },
        {
            "x": "74.3%",
            "y": "44.9%"
        },
        {
            "x": "80.0%",
            "y": "38.3%"
        },
        {
            "x": "82.9%",
            "y": "34.2%"
        },
        {
            "x": "83.4%",
            "y": "38.0%"
        },
        {
            "x": "83.9%",
            "y": "39.9%"
        },
        {
            "x": "81.3%",
            "y": "42.7%"
        }
    ],
    "4": [
        {
            "x": "75.8%",
            "y": "53.7%"
        },
        {
            "x": "71.8%",
            "y": "60.2%"
        }
    ],
    "5": [
        {
            "x": "64.1%",
            "y": "73.0%"
        },
        {
            "x": "61.5%",
            "y": "76.4%"
        },
        {
            "x": "57.1%",
            "y": "78.8%"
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
            "x": "31.2%",
            "y": "88.2%"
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
            "x": "14.6%",
            "y": "82.2%"
        }
    ],
    "8": [
        {
            "x": "6.3%",
            "y": "74.9%"
        },
        {
            "x": "6.4%",
            "y": "70.6%"
        },
        {
            "x": "7.7%",
            "y": "64.0%"
        }
    ]
};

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

    const activeSpriteSheet = selectedCharacter === "female" ? femaleSpriteSheet : maleSpriteSheet;
    const hideToken = Boolean(currentQuestion || answeredCorrectly || openFactModal);

    const activeSegmentIndex = isEditingWaypoints
        ? editorSegment
        : (nextIndex !== -1 ? nextIndex : 1);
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

    // Normal gameplay walk effect: starts from current flag position, walks waypoints, ends at target flag
    useEffect(() => {
        if (isEditingWaypoints || !gameStarted || isGameOver || nextIndex === -1 || !Landmarks[nextIndex]) {
            setIsMoving(false);
            return;
        }

        const originFlag = Landmarks[Math.max(0, nextIndex - 1)] || initialLandmark;
        const targetLandmark = Landmarks[nextIndex];
        const originPt = {
            x: parseCoord(originFlag.x, 0),
            y: parseCoord(originFlag.y, 0),
            unitX: getUnit(originFlag.x),
            unitY: getUnit(originFlag.y),
        };

        const rawPoints = [...(customWaypointsRef.current[nextIndex] || []), targetLandmark];
        const queue = rawPoints.map((pt) => ({
            x: parseCoord(pt.x, 0),
            y: parseCoord(pt.y, 0),
            unitX: getUnit(pt.x),
            unitY: getUnit(pt.y),
        }));

        setPos(originPt);

        let queueIdx = 0;
        const speed = queue[0]?.unitX === "%" ? 24 : 240;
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

                if (dist <= 0.8) {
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
                    x: prev.x + (dx / dist) * moveDist,
                    y: prev.y + (dy / dist) * moveDist,
                    unitX: currentGoal.unitX,
                    unitY: currentGoal.unitY,
                };
            });

            rafId = requestAnimationFrame(step);
        };

        rafId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(rafId);
    }, [gameStarted, isGameOver, nextIndex, isEditingWaypoints, initialLandmark]);

    // Manual preview walk inside Waypoint Editor: starts on the previous flag, walks waypoints, ends on target flag
    useEffect(() => {
        if (!isEditingWaypoints || previewRunId === 0 || !Landmarks[activeSegmentIndex]) {
            return;
        }

        const startFlag = Landmarks[Math.max(0, activeSegmentIndex - 1)] || initialLandmark;
        const targetLandmark = Landmarks[activeSegmentIndex];
        const originPt = {
            x: parseCoord(startFlag.x, 0),
            y: parseCoord(startFlag.y, 0),
            unitX: getUnit(startFlag.x),
            unitY: getUnit(startFlag.y),
        };

        const rawPoints = [...(customWaypointsRef.current[activeSegmentIndex] || []), targetLandmark];
        const queue = rawPoints.map((pt) => ({
            x: parseCoord(pt.x, 0),
            y: parseCoord(pt.y, 0),
            unitX: getUnit(pt.x),
            unitY: getUnit(pt.y),
        }));

        setPos(originPt);

        let queueIdx = 0;
        const speed = queue[0]?.unitX === "%" ? 28 : 280;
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

                if (dist <= 0.8) {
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
                    x: prev.x + (dx / dist) * moveDist,
                    y: prev.y + (dy / dist) * moveDist,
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
        setPos({
            x: parseCoord(startSpot.x, 0),
            y: parseCoord(startSpot.y, 0),
            unitX: getUnit(startSpot.x),
            unitY: getUnit(startSpot.y),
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
        setCompletedLandmarks(new Array(Landmarks.length).fill(false));
        setPendingAdvanceIndex(null);
        setShuffledArray(() => shuffleQuestions(Questions));
        setAnsweredCorrectly(false);
        setCurrentQuestion(null);
        setScore(0);
        setAttempts(0);
        setAvailableHints(0);
        setShowRemainingAttempts(false);
        setGameStarted(false);
        setHoveredCharacter(null);
        setDraggingPointIdx(null);
        setShowImage([]);
        setCorrectStreak(0);
        setIsMoving(false);
        setHasArrivedAtCurrentFlag(true);
        setFlipX(false);
        setPos({
            x: parseCoord(startSpot.x, 0),
            y: parseCoord(startSpot.y, 0),
            unitX: getUnit(startSpot.x),
            unitY: getUnit(startSpot.y),
        });
    }, []);

    const getHint = useCallback(() => {
        setShowRemainingAttempts(false);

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
                            className={`absolute pointer-events-none z-10 -translate-y-full ${
                                hideToken ? "hidden" : ""
                            }`}
                            style={{
                                top: `${pos.y}${pos.unitY}`,
                                left: `calc(${pos.x}${pos.unitX} - 64px)`,
                            }}
                        >
                            <div className={isMoving && !hideToken ? "animate-bounce" : ""}>
                                <SpriteWalker
                                    src={activeSpriteSheet}
                                    cols={6}
                                    rows={4}
                                    totalFrames={24}
                                    fps={24}
                                    scale={0.45}
                                    isWalking={isMoving && !hideToken}
                                    flipX={flipX}
                                />
                            </div>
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