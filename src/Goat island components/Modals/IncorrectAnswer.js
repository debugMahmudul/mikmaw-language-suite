/**
 * IncorrectAnswer.js
 *
 * Purpose:
 *   This component displays a modal informing the player that their answer was incorrect.
 *   It also tells the player how many attempts remain and provides two actions:
 *      • "Get Hint" – requests a hint from the parent component.
 *      • "Try Again" – closes the modal and returns to the question.
 *   When the screen opens it plays "ktnu'kwalsi ap" (try again) once.
 *   Animation: the message gives a short, gentle shake (a friendly "not quite"),
 *   and the number of attempts left pops in so the child notices it.
 *
 * Authors: Kimone Barrett A00454699
 *          Mark Louis Tabudlong A00468931,
 *          Mahmudul Hasan Hamim A00466507 (wrong-answer sound)
 *          Jory Habab A00479529 (wrong-answer animation)
 */

import { motion, useReducedMotion } from "framer-motion";
import { useWordAudio } from "../../hooks/useWordAudio";
import { TRY_AGAIN_SOUND } from "../wordAudio";
import Scroll from "../Islandgame-images/DictionaryBackground.png";
import IslandBackground from "../Islandgame-images/StartScreenBackground.png";
import Girl from "../Islandgame-images/girl.png";
import Boy from "../Islandgame-images/boy.png";

const IncorrectAnswer = ({getHintFunction, attempts, close, content, selectedCharacter = "female" }) => {

    const isMale = selectedCharacter === "male";
    const characterSrc = isMale ? Boy : Girl;
    const characterAlt = isMale ? "Boy" : "Girl";
    // Plays "ktnu'kwalsi ap" once when this screen opens (and stops if the child moves on quickly).
    useWordAudio(TRY_AGAIN_SOUND);
    const reduceMotion = useReducedMotion();

    return (
        <div className={'absolute inset-0 flex w-full h-screen justify-center items-center'}>
            <div className={'inset-0 absolute w-full h-screen  z-0 bg-no-repeat bg-cover bg-center'}
                 style={{backgroundImage: `url(${IslandBackground})`}}></div>
            <div className={'absolute left-10 translate-y-14 pointer-events-none'}>
                <img src={characterSrc} alt={characterAlt} className={'size-96 animate-bounce object-contain'}/>
            </div>
            {/* One short side-to-side shake when the screen opens: no flashing, no loop */}
            <motion.div className={'relative w-full h-full gap-3 flex flex-col content-center items-center justify-center rounded-lg  z-10 bg-center bg-cover bg-no-repeat'}
                        data-cy={"incorrect-shake"}
                        initial={reduceMotion ? false : {x: 0}}
                        animate={reduceMotion ? undefined : {x: [0, -14, 14, -10, 10, -5, 5, 0]}}
                        transition={{duration: 0.55, ease: "easeInOut"}}>
                <img src={Scroll} alt={'Scroll'} className={'absolute object-center h-3/5'}
                     style={{transform:'rotate(90deg)', transformOrigin:'center center'}}/>
                <p className={'text-lg font-bold z-20 text-yellow-900 text-center ml-12 mr-14'}>
                    {content.incorrect}<br/>
                    {content.youHave}{' '}
                    <motion.span className={'inline-block'}
                                 data-cy={"attempts-left"}
                                 initial={reduceMotion ? false : {scale: 1.8}}
                                 animate={{scale: 1}}
                                 transition={{type: "spring", stiffness: 300, damping: 12, delay: 0.5}}>
                        {attempts}
                    </motion.span>{' '}
                    {content.attemptsRemaining}
                </p>
                <div className={'flex flex-row gap-4'}>
                    <button className={'text-sm font-bold z-20 cursor-pointer bg-amber-600 border-2 border-solid border-amber-700 rounded-full px-4 py-2 shadow-lg shadow-amber-800 hover:scale-105'}
                            onClick={getHintFunction}>{content.getHint}</button>
                    <button className={'cursor-pointer bg-amber-800 border-2 border-solid border-amber-900  font-bold text-sm rounded-full px-2 py-1 z-10 shadow-lg shadow-amber-950 hover:scale-105'}
                            onClick={close}>{content.tryAgain}</button>
                </div>
            </motion.div>
        </div>
    )
}

export default IncorrectAnswer;