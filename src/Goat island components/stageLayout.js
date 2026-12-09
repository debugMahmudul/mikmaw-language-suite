/**
 *   stageLayout.js
 *
 *   Purpose:
 *   Sizing rules for the Goat Island map "stage". The stage is a box with the same
 *   shape as Island.png (3137 x 1959). The map, landmarks, character and answer
 *   choices all sit inside it, so their percentage positions always line up with the
 *   trails on the map, on any screen.
 *
 *   - The stage is as wide as the screen, so on laptops and desktops the map fills
 *     the screen like it always has. If the screen is shorter than the map, the extra
 *     height is cropped, mostly from the top (open water), never from the island.
 *   - If the screen is taller than the map (tablets in portrait), the map is centred
 *     and the space above and below is filled with sea colour.
 *   - On narrow screens (phones) the stage is never narrower than STAGE_MIN_WIDTH_PX,
 *     and the player scrolls sideways to see the rest of the island.
 *
 *   Everything inside the stage is sized from --stage-w (the stage's width), so icons
 *   shrink and grow together with the map.
 * 
 *   Author: Camille Williams (A00474876)
 */

export const STAGE_ASPECT = 3137 / 1959; // width / height of Island.png
export const STAGE_MIN_WIDTH_PX = 768;
export const SEA_COLOR = "#a0e3ea"; // colour of the water in Island.png, fills any space around the stage

// Put this on the stage element. It defines --stage-w and --stage-h for everything inside it.
export const STAGE_STYLE = {
    "--stage-w": `max(${STAGE_MIN_WIDTH_PX}px, 100vw)`,
    "--stage-h": `calc(var(--stage-w) / ${STAGE_ASPECT})`,
    width: "var(--stage-w)",
    height: "var(--stage-h)",
    // Map taller than the screen: move it up so 70% of the crop comes off the top and 30% off the bottom.
    // Map shorter than the screen: centre it. (min() picks the right one for each case.)
    marginTop: "min(calc((100dvh - var(--stage-h)) * 0.5), calc((100dvh - var(--stage-h)) * 0.7))",
};

// Sizes as a share of the stage width
export const LANDMARK_SIZE = "calc(var(--stage-w) * 0.06)";
export const TOKEN_WIDTH = "calc(var(--stage-w) * 0.05)";
