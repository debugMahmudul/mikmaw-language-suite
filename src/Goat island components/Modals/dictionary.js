/**
 * Dictionary.js
 *
 * Purpose:
 *   Displays the interactive Island Dictionary, which shows the Mi'kmaq animal words,
 *   their English translations, and corresponding images. This component can operate
 *   in two modes:
 *      1. Full Dictionary Mode  – Shows every word in Dictionary_Words.
 *      2. Progress-Based Mode   – Shows only the animal words the player has unlocked
 *                                 during gameplay (based on `response` data).
 *
 *   The dictionary supports animated opening using Framer-Motion and allows users
 *   to click an animal image to reveal its Mi'kmaq word and translation.
 *
 * Layout notes:
 *   The scroll image and the dictionary content sit in one square "paper box". The box is a
 *   CSS size container, so every size inside it uses cqw units (1cqw = 1% of the box width).
 *   Because the words and the scroll grow and shrink together, the three rows of animals
 *   always stay on the paper at any screen size or browser zoom level. Each word label keeps
 *   its space in the grid even while hidden, so showing a label never covers another row.
 *
 * Author: Kimone Barrett A00454699, Mark Louis Tabudlong A00468931
 * Revised: Sahir Amaan A00489657, Nov 2026 – reworked layout so all rows and labels stay on the scroll at any zoom.
 */

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Dictionary_Words } from "../Dictionary_Words";
import DictionaryBackground from "../Islandgame-images/DictionaryBackground.png";
import ExitDoorIcon from "../Islandgame-images/exitDoor.png";
import Background from '../Islandgame-images/StartScreenBackground.png';

/* ---------------------------- GLOBAL CONSTANTS ---------------------------- */

// Shared font for the dictionary title, subtitle and Mi'kmaq words.
const TITAN_ONE_STYLE = { fontFamily: '"Titan One", sans-serif' };

// Size of the square paper box, and the container setting that makes cqw units work inside it.
//   60rem – largest size on big screens (the old fixed 960px).
//   120vh – the visible scroll covers about 77% of the box height, so this keeps the whole
//           scroll on screen on short laptop screens and when zoomed in.
//   190vw – lets the box grow past the screen width on narrow phones so the words stay readable
//           (only the curled ends of the scroll are cropped).
const PAPER_BOX_STYLE = {
    width: 'min(60rem, 120vh, 190vw)',
    containerType: 'inline-size',
};

// Uses the exit-door picture as a mask, so the icon takes the element's background colour.
const EXIT_ICON_STYLE = {
    WebkitMask: `url(${ExitDoorIcon}) center / contain no-repeat`,
    mask: `url(${ExitDoorIcon}) center / contain no-repeat`,
};

/* -------------------------------- COMPONENTS -------------------------------- */

/**
 * WordCard
 * Shows one animal picture. Clicking the picture shows or hides the label with the
 * Mi'kmaq word and English translation underneath it.
 *
 * Author: Kimone Barrett A00454699, Mark Louis Tabudlong A00468931
 * Revised: Sahir Amaan A00489657, Nov 2026 – moved out of Dictionary; the label now keeps its space while hidden.
 */
const WordCard = ({ entry, isLabelShown, onToggleLabel }) => (
    <div className={'flex flex-col items-center'}>
        <img src={entry.img} alt={entry.name}
             className={'w-[6cqw] h-[6cqw] object-contain cursor-pointer transition-transform hover:-translate-y-[0.5cqw]'}
             onClick={() => onToggleLabel(entry.word)}/>

        {/* Hidden with `invisible` (not removed) so the row height never changes. */}
        <div className={`mt-[0.3cqw] max-w-full px-[0.8cqw] py-[0.3cqw] text-center leading-tight bg-[#fdf6e3] border-2 border-amber-800 rounded-[0.6cqw] shadow-lg ${isLabelShown ? 'visible' : 'invisible'}`}>
            <p className={'text-[1.6cqw] text-amber-900'} style={TITAN_ONE_STYLE}>{entry.word}</p>
            <p className={'text-[1.25cqw] text-amber-700 font-bold'}>{entry.english}</p>
        </div>
    </div>
);

/**
 * Dictionary
 * Full-screen modal that shows the scroll with the dictionary title and the animal grid.
 * `response === null` shows every word; otherwise only the words found in `response`.
 *
 * Author: Kimone Barrett A00454699, Mark Louis Tabudlong A00468931
 * Revised: Sahir Amaan A00489657, Nov 2026 – scroll and content share one scaling box; removed duplicated grid code.
 * Revised: Sahir Amaan A00489657, Dec 2026 – replaced the X with an exit-door icon (client request).
 */
const Dictionary = ({CloseModal, response, content, language = "english"}) => {
    // Mi'kmaq word whose label is open, or null when every label is hidden.
    const [selectedWord, setSelectedWord] = useState(null);

    // Words to show. Recalculated only when `response` changes, not on every label click.
    const visibleWords = useMemo(() => {
        if (response === null) {
            return Dictionary_Words;
        }
        return Dictionary_Words.filter((entry) => response.some((answer) => answer.Word === entry.word));
    }, [response]);

    function toggleWordLabel(word) {
        setSelectedWord((currentWord) => (currentWord === word ? null : word));
    }

    return (
        <div className={'fixed inset-0 flex items-center justify-center z-50 bg-black/80 bg-center bg-cover bg-no-repeat'}
             style={{backgroundImage: `url(${Background})`}}>

            <style>
                {`@import url('https://fonts.googleapis.com/css2?family=Titan+One&display=swap');`}
            </style>

            {/* PAPER BOX – square box that holds the scroll; all sizes inside are relative to it. */}
            <motion.div className={'relative shrink-0 aspect-square origin-bottom'}
                        style={PAPER_BOX_STYLE}
                        initial={{scaleX:0 }} animate={{scaleX:1}}
                        exit={{scaleX:0}}
                        transition={{duration:0.8,ease:"easeOut"}}>

                {/* BACKGROUND SCROLL IMAGE – turned sideways to fill the box. */}
                <img src={DictionaryBackground} alt={'Dictionary Background'}
                     className={'absolute inset-0 w-full h-full object-contain rotate-90 z-0'}/>

                {/* CONTENT – placed on the flat part of the paper (between its top and bottom
                    edges and away from the curled ends). Positions are % of the paper box. */}
                <div className={'absolute z-10 left-1/4 top-[28.5%] w-1/2 flex flex-col'}>
                    {/* Header Section */}
                    <div className={'w-full flex justify-between items-center border-b-2 border-amber-900/20 pb-[0.5cqw] mb-[0.5cqw]'}>
                        <div className={'w-[5cqw] shrink-0'}></div>
                        <h2 className={'text-[2.6cqw] leading-tight text-amber-900 drop-shadow-sm text-center'}
                            style={TITAN_ONE_STYLE}>
                            {content.islandDictionary}
                        </h2>
                        <span onClick={CloseModal} role={'button'} aria-label={'Exit dictionary'}
                              className={'w-[5cqw] h-[5cqw] -mt-[1.75cqw] shrink-0 self-end cursor-pointer bg-amber-900 hover:scale-110 transition-transform'}
                              style={EXIT_ICON_STYLE}/>
                    </div>

                    <p className={'text-center text-[1.7cqw] leading-tight text-amber-800 mb-[1cqw] shadow-2xl shadow-amber-950'}
                       style={TITAN_ONE_STYLE}>
                        {content.animalsOfIslandLabel}
                    </p>

                    {/* ANIMAL GRID – 3 columns; nothing is clipped, every row and label stays visible. */}
                    <div className={'grid grid-cols-3 gap-y-[0.6cqw] justify-items-center'}>
                        {visibleWords.map((entry) => (
                            <WordCard key={entry.word}
                                      entry={entry}
                                      isLabelShown={selectedWord === entry.word}
                                      onToggleLabel={toggleWordLabel}/>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    )
}

export default Dictionary;
