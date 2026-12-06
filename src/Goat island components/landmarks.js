/**
 * Landmarks.js
 *
 * Purpose:
 *   This module defines the list of landmark locations used in the Goat Island
 *   Mi'kmaq Language Learning Game. Each landmark represents an activity or cultural
 *   location on Goat Island (e.g., Drum Making, Basket Weaving, Kayaking) directly from
 *   the Tour Map, and acts as a clickable point where a new vocabulary question is triggered.
 *
 *
 * Notes:
 *   - Landmarks determine the progression order of questions.
 *   - Coordinates (x, y) position each landmark on the map background image.
 *   - These values are used by components such as:
 *        - GoatIslandGame (main gameplay)
 *        - ActiveQuestionComponent (activates when a landmark is clicked)
 *        - Cypress E2E tests (selecting visible landmarks)
 *
 * Gameplay Role:
 *   Players click landmarks to answer vocabulary questions. Completed landmarks
 *   are visually replaced with a checkmark to track progress. This structure
 *   ensures an intuitive, map-based learning experience suitable for early learners.
 *
 * Authors: Kimone Barrett A00454699
 *          Camille Williams A00474876
 */

import Basket from './Islandgame-images/basketmaking.png';
import Bread from './Islandgame-images/breadmaking.png';
import Dance from './Islandgame-images/dance.png';
import Drum from './Islandgame-images/drum.png';
import ChildrenArea from './Islandgame-images/childrensarea.png';
import Garden from './Islandgame-images/garden.png';
import Kayak from './Islandgame-images/kayak.png';
import HuntingAndFishing from './Islandgame-images/huntingandfishing.png';
import Photos from './Islandgame-images/photos.png';

export const Landmarks = [
    {
        questIndex: 0,
        name: "Bread",
        Img: Bread,
        x: "18%",
        y: "36%"
    },
    {
        questIndex: 1,
        name: "ChildrenArea",
        Img: ChildrenArea,
        x: "67%",
        y: "42%"
    },
    {
        questIndex: 2,
        name: "Dance",
        Img: Dance,
        x: "78%",
        y: "38%"
    },
    {
        questIndex: 3,
        name: "Basket",
        Img: Basket,
        x: "63%",
        y: "62%"
    },
    {
        questIndex: 4,
        name: "Drum",
        Img: Drum,
        x: "36%",
        y: "78%"
    },
    {
        questIndex: 5,
        name: "Garden",
        Img: Garden,
        x: "29%",
        y: "68%"
    },
    {
        questIndex: 6,
        name: "Photo",
        Img: Photos,
        x: "19%",
        y: "78%"
    },
    {
        questIndex: 7,
        name: "HuntingAndFishing",
        Img: HuntingAndFishing,
        x: "4%",
        y: "80%"
    },
        {
        questIndex:8,
        name: "Kayak",
        Img: Kayak,
        x: "10%",
        y: "45%"
    }
]