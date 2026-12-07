/**
 * Celebration.jsx
 *
 * Purpose:
 *   Small, reusable reward animations for the Goat Island game.
 *     • ConfettiBurst  – ribbon-coloured confetti. In "burst" mode it flies out from the
 *                        centre of its container (right answers); in "rain" mode it falls
 *                        from the top of the screen (the whole island finished).
 *     • LandmarkRipple – a ring and a few sparkles that spread out from a landmark the
 *                        moment it turns into a checkmark.
 *
 *   Every animation plays once, lasts under ~4 seconds, never flashes, and is skipped
 *   entirely when the device asks for reduced motion.
 *
 * Author: Jory Habab A00479529
 */

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

// Bright ribbon colours, like the ribbons on the ribbon shirts and skirts in the game art.
export const RIBBON_COLOURS = ["#E53935", "#FDD835", "#1E88E5", "#43A047", "#FB8C00", "#8E24AA"];

const randomBetween = (min, max) => min + Math.random() * (max - min);

/** Builds the start/end values for each confetti piece once per mount. */
function makePieces(count, mode, spread) {
    return Array.from({ length: count }, (_, i) => {
        const colour = RIBBON_COLOURS[i % RIBBON_COLOURS.length];
        const isRibbon = i % 3 === 0; // every third piece is a long thin ribbon strip
        const size = isRibbon
            ? { width: 6, height: 18 }
            : { width: randomBetween(8, 12), height: randomBetween(8, 12) };

        if (mode === "rain") {
            return {
                id: i,
                colour,
                size,
                round: !isRibbon && i % 2 === 0,
                left: `${randomBetween(0, 100)}%`,
                drift: randomBetween(-60, 60),
                rotate: randomBetween(-540, 540),
                delay: randomBetween(0, 1.2),
                duration: randomBetween(2.4, 3.6),
            };
        }

        // Burst: spread the pieces evenly around a circle, with a little randomness,
        // then let them fall a bit as they fade (a simple "gravity" arc).
        const angle = (i / count) * Math.PI * 2 + randomBetween(-0.2, 0.2);
        const distance = randomBetween(spread * 0.55, spread);
        return {
            id: i,
            colour,
            size,
            round: !isRibbon && i % 2 === 0,
            dx: Math.cos(angle) * distance,
            dy: Math.sin(angle) * distance,
            fall: randomBetween(40, 90),
            rotate: randomBetween(-360, 360),
            delay: randomBetween(0, 0.12),
            duration: randomBetween(1.0, 1.4),
        };
    });
}

/**
 * Confetti that plays once when it mounts.
 * @param {number} count   how many pieces (keep it modest: 20–40)
 * @param {"burst"|"rain"} mode
 * @param {number} spread  burst radius in px
 */
export function ConfettiBurst({ count = 28, mode = "burst", spread = 260, className = "" }) {
    const reduceMotion = useReducedMotion();
    const pieces = useMemo(() => makePieces(count, mode, spread), [count, mode, spread]);

    if (reduceMotion) return null;

    return (
        <div
            data-cy={mode === "rain" ? "confetti-rain" : "confetti-burst"}
            aria-hidden="true"
            className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
        >
            {pieces.map((p) => {
                const shape = {
                    width: p.size.width,
                    height: p.size.height,
                    backgroundColor: p.colour,
                    borderRadius: p.round ? "50%" : 2,
                };

                if (mode === "rain") {
                    return (
                        <motion.span
                            key={p.id}
                            className="absolute"
                            style={{ ...shape, left: p.left, top: -24 }}
                            initial={{ y: "0vh", x: 0, rotate: 0, opacity: 1 }}
                            animate={{ y: "110vh", x: p.drift, rotate: p.rotate, opacity: [1, 1, 0] }}
                            transition={{
                                duration: p.duration,
                                delay: p.delay,
                                ease: "easeIn",
                                opacity: { duration: p.duration, delay: p.delay, times: [0, 0.8, 1] },
                            }}
                        />
                    );
                }

                return (
                    <motion.span
                        key={p.id}
                        className="absolute left-1/2 top-1/2"
                        style={shape}
                        initial={{ x: 0, y: 0, rotate: 0, scale: 0.4, opacity: 1 }}
                        animate={{
                            x: p.dx,
                            y: [0, p.dy, p.dy + p.fall],
                            rotate: p.rotate,
                            scale: 1,
                            opacity: [1, 1, 0],
                        }}
                        transition={{
                            duration: p.duration,
                            delay: p.delay,
                            ease: "easeOut",
                            y: { duration: p.duration, delay: p.delay, times: [0, 0.45, 1], ease: "easeOut" },
                            opacity: { duration: p.duration, delay: p.delay, times: [0, 0.7, 1] },
                        }}
                    />
                );
            })}
        </div>
    );
}

/**
 * A ring and sparkles that spread out from a landmark that was just completed.
 * Positioned with the same top/left as the landmark (a 96px / size-24 box).
 */
export function LandmarkRipple({ top, left }) {
    const reduceMotion = useReducedMotion();
    if (reduceMotion) return null;

    const sparkles = RIBBON_COLOURS.map((colour, i) => {
        const angle = (i / RIBBON_COLOURS.length) * Math.PI * 2;
        return { colour, dx: Math.cos(angle) * 70, dy: Math.sin(angle) * 70 };
    });

    return (
        <div
            data-cy="landmark-ripple"
            aria-hidden="true"
            className="absolute size-24 pointer-events-none z-10"
            style={{ top, left }}
        >
            <motion.div
                className="absolute inset-0 rounded-full border-4 border-yellow-400"
                initial={{ scale: 0.5, opacity: 0.9 }}
                animate={{ scale: 1.9, opacity: 0 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
            />
            <motion.div
                className="absolute inset-0 rounded-full border-4 border-white"
                initial={{ scale: 0.5, opacity: 0.8 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 1.1, delay: 0.15, ease: "easeOut" }}
            />
            {sparkles.map((s, i) => (
                <motion.span
                    key={i}
                    className="absolute left-1/2 top-1/2 size-3 rounded-full"
                    style={{ backgroundColor: s.colour, marginLeft: -6, marginTop: -6 }}
                    initial={{ x: 0, y: 0, scale: 0.6, opacity: 1 }}
                    animate={{ x: s.dx, y: s.dy, scale: 1, opacity: 0 }}
                    transition={{ duration: 0.9, delay: 0.1, ease: "easeOut" }}
                />
            ))}
        </div>
    );
}
