/**
 * AnsweredCorrectly.js
 *
 * Purpose:
 *   Displays the success modal that appears when the player answers a question correctly.
 *   This screen congratulates the learner, visually reinforces progress, and allows the
 *   player to either:
 *     • open the Dictionary to view the newly unlocked word, or
 *     • continue to the next question.
 *   When the screen opens it plays "kelu'k tela'tekn" (well done) once.
 *   Animations: the message pops in, ribbon-coloured confetti bursts out, and the
 *   dictionary paw wiggles to show a new word is waiting.
 *
 * Authors: Kimone Barrett A00454699
 *          Mark Louis Tabudlong A00468931
 *          Mahmudul Hasan Hamim A00466507 (right-answer sound)
 *          Jory Habab A00479529 (right-answer animations)
 */

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useWordAudio } from "../../hooks/useWordAudio";
import { CORRECT_ANSWER_SOUND } from "../wordAudio";
import { GiPawPrint } from "react-icons/gi";
import Boy from "../Islandgame-images/boy.png";
import Girl from "../Islandgame-images/girl.png";
import Scroll from "../Islandgame-images/DictionaryBackground.png";
import IslandBackground from "../Islandgame-images/StartScreenBackground.png";
import Dictionary from "./dictionary";
import { ConfettiBurst } from "../components/Celebration";

const AnsweredCorrectly = ({response, nextQuestion, content, language}) =>{
    const [openDictModal, setOpenDictModal] = useState(false)
    const reduceMotion = useReducedMotion();

    // Plays "kelu'k tela'tekn" once when this screen opens (and stops if the child moves on quickly).
    useWordAudio(CORRECT_ANSWER_SOUND);

    // function handleCorrectAnswerContinue(){}
    if(openDictModal) {
       return (
           <div>
               <Dictionary response={response} CloseModal={() => setOpenDictModal(false)} content={content} language={language}/>
           </div>
       )
    }

    return(
        <div className={'h-screen w-screen justify-center items-center inset-0 absolute flex'}>
            <div className={'inset-0 absolute z-0 w-full h-screen bg-center bg-no-repeat bg-cover'}
                 style={{backgroundImage: `url(${IslandBackground})`}}></div>
            <div className={'left-10 absolute translate-y-14 pointer-events-none'}>
                <img src={Boy} alt={'Boy'} className={'size-96 animate-bounce object-contain'}/>
            </div>
            {/* Message pops in with a little spring when the answer is right */}
            <motion.div className={'absolute w-full h-full flex flex-col gap-3 text-center items-center justify-center content-center rounded-md z-10 p-8 bg-center bg-cover bg-no-repeat'}
                        data-cy={"correct-popin"}
                        initial={reduceMotion ? false : {scale: 0.6, opacity: 0}}
                        animate={{scale: 1, opacity: 1}}
                        transition={{type: "spring", stiffness: 260, damping: 16}}>
                <img src={Scroll} alt={'Scroll Background'}
                     className={'absolute object-center h-3/5'}
                     style={{transform:'rotate(90deg)', transformOrigin:'center center'}}/>
                <p className={'z-20 mt-1 text-yellow-900 font-bold'}>
                    {content.correct}<br/> {content.unlockedWord}
                    <br/><span className={'font-medium'}>{content.checkDictionary}</span><br/>
                    {/* Paw wiggles a few times to point the child to their new word */}
                    <motion.span className={'inline-block'}
                                 data-cy={"unlocked-word-paw"}
                                 animate={reduceMotion ? undefined : {rotate: [0, -14, 14, -10, 10, 0]}}
                                 transition={{duration: 0.8, delay: 0.6, repeat: 2, repeatDelay: 0.8}}>
                        <GiPawPrint className={'size-8 cursor-pointer items-center hover:scale-110'}
                                    onClick={() => setOpenDictModal(true)}/>
                    </motion.span>
                </p>
                <button
                    className={'cursor-pointer font-medium z-20 bg-amber-800 rounded-full px-4 py-2 border-2 border-solid border-amber-900 shadow-lg shadow-amber-950 hover:scale-105'}
                    data-cy={"correct-continue-btn"}
                    onClick={nextQuestion}>{content.nextQuestion}</button>
            </motion.div>
            {/* Confetti bursts out over the scroll, then fades away */}
            <ConfettiBurst count={32} spread={300} className={'z-30'}/>
        </div>
    )
}

export default AnsweredCorrectly;