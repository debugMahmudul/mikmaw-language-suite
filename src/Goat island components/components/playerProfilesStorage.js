const PROFILES_STORAGE_KEY = "goat_island_kid_profiles_v1";
const LEGACY_SAVE_KEY = "goat_island_save_v1";

export function readKidProfiles() {
  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeKidProfiles(profiles) {
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLegacySave() {
  try {
    window.localStorage.removeItem(LEGACY_SAVE_KEY);
    for (let i = 1; i <= 3; i += 1) {
      window.localStorage.removeItem(`goat_island_save_slot_${i}`);
    }
  } catch {
    // Ignore storage errors
  }
}

export function buildKidProfile({
  name,
  avatarId,
  emoji,
  totalLandmarks,
  selectedCharacter = "female",
  maxHints = 3,
}) {
  return {
    id: `kid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    avatarId,
    emoji,
    selectedCharacter,
    completedLandmarks: new Array(totalLandmarks).fill(false),
    score: 0,
    numHints: maxHints,
    correctStreak: 0,
    unlockedWords: [],
    updatedAt: new Date().toISOString(),
  };
}