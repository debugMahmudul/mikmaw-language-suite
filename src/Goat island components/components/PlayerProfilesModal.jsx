import { useEffect, useState } from "react";
import femaleStationary from "../Islandgame-images/girl.png";
import maleStationary from "../Islandgame-images/boy.png";

const ANIMAL_CHOICES = [
  { id: "fox", label: "Fox", emoji: "🦊" },
  { id: "bear", label: "Bear", emoji: "🐻" },
  { id: "turtle", label: "Turtle", emoji: "🐢" },
  { id: "eagle", label: "Eagle", emoji: "🦅" },
];

const CHARACTER_CHOICES = [
  { id: "female", label: "Girl", img: femaleStationary },
  { id: "male", label: "Boy", img: maleStationary },
];

const MAX_PROFILES = 4;

export default function PlayerProfilesModal({
  profiles = [],
  activeProfileId = null,
  initialStep = "ask-save",
  defaultCharacter = "female",
  totalLandmarks = 9,
  onPlayWithoutSaving,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onClose,
}) {
  const [step, setStep] = useState(initialStep);
  const [isAddingKid, setIsAddingKid] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState(ANIMAL_CHOICES[0]);
  const [kidName, setKidName] = useState("");
  const [selectedCharacter, setSelectedCharacter] = useState(
    defaultCharacter === "male" ? "male" : "female"
  );
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  useEffect(() => {
    setStep(initialStep);
    setIsAddingKid(false);
    setPendingDeleteId(null);
  }, [initialStep]);

  useEffect(() => {
    setSelectedCharacter(defaultCharacter === "male" ? "male" : "female");
  }, [defaultCharacter]);

  const handleCreate = (e) => {
    e.preventDefault();
    const cleanName = kidName.trim() || selectedAnimal.label;
    onCreateProfile({
      name: cleanName,
      avatarId: selectedAnimal.id,
      emoji: selectedAnimal.emoji,
      selectedCharacter,
    });
    setKidName("");
    setSelectedAnimal(ANIMAL_CHOICES[0]);
    setSelectedCharacter("female");
    setIsAddingKid(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
      <div className="w-full max-w-xl rounded-3xl bg-amber-50 border-4 border-amber-700 p-6 shadow-2xl font-comic text-amber-950">
        {step === "ask-save" && (
          <div className="text-center">
            <div className="text-5xl mb-2">🏝️</div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
              Do you want to save your game?
            </h2>
            <p className="text-base text-amber-900 mb-6">
              Pick an animal so you can find your game next time!
            </p>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setStep("pick-profile")}
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xl font-bold shadow cursor-pointer"
              >
                ⭐ Yes, Save My Game!
              </button>

              <button
                type="button"
                onClick={onPlayWithoutSaving}
                className="w-full py-3 px-5 rounded-2xl bg-amber-200 hover:bg-amber-300 text-amber-950 border-2 border-amber-600 text-lg font-bold cursor-pointer"
              >
                🎮 No, Just Play
              </button>
            </div>
          </div>
        )}

        {step === "pick-profile" && !isAddingKid && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">Who is playing?</h2>
                <p className="text-sm text-amber-800">
                  Tap your animal to play or add a new player
                </p>
              </div>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1.5 rounded-xl bg-amber-800 text-amber-50 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
              {profiles.map((profile) => {
                const doneCount = Array.isArray(profile.completedLandmarks)
                  ? profile.completedLandmarks.filter(Boolean).length
                  : 0;
                const isCurrent = profile.id === activeProfileId;

                return (
                  <div
                    key={profile.id}
                    className={`rounded-2xl border-3 p-3 flex flex-col items-center text-center transition-transform ${
                      isCurrent
                        ? "bg-amber-200 border-amber-700"
                        : "bg-white border-amber-400"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProfile(profile)}
                      className="w-full flex flex-col items-center cursor-pointer"
                    >
                      <span className="text-4xl mb-1">{profile.emoji || "🦊"}</span>
                      <span className="font-bold text-base truncate max-w-full">
                        {profile.name}
                      </span>
                      <span className="text-[11px] text-amber-800 mt-0.5">
                        {profile.selectedCharacter === "male" ? "Boy" : "Girl"}
                      </span>
                      <span
                        className="text-xs mt-1"
                        aria-label={`${doneCount} of ${totalLandmarks} stars`}
                      >
                        {"⭐".repeat(Math.min(doneCount, totalLandmarks))}
                        {"⚪".repeat(Math.max(0, totalLandmarks - doneCount))}
                      </span>
                    </button>

                    {pendingDeleteId === profile.id ? (
                      <div className="mt-2 text-xs">
                        <div className="text-rose-700 font-bold mb-1">
                          Erase {profile.name}?
                        </div>
                        <div className="flex justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProfile(profile.id);
                              setPendingDeleteId(null);
                            }}
                            className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="px-2 py-0.5 rounded bg-gray-200 text-gray-800 font-bold cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(profile.id)}
                        className="mt-2 text-[11px] text-amber-800/70 hover:text-rose-700 underline cursor-pointer"
                      >
                        Erase (Teacher)
                      </button>
                    )}
                  </div>
                );
              })}

              {profiles.length < MAX_PROFILES && (
                <button
                  type="button"
                  onClick={() => setIsAddingKid(true)}
                  className="rounded-2xl border-3 border-dashed border-amber-600 bg-amber-100/80 hover:bg-amber-200/80 p-3 flex flex-col items-center justify-center min-h-[124px] cursor-pointer"
                >
                  <span className="text-3xl">➕</span>
                  <span className="font-bold text-sm mt-1">New Player</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-amber-300">
              <button
                type="button"
                onClick={() => setStep("ask-save")}
                className="px-3 py-1.5 rounded-xl bg-white border border-amber-400 text-xs font-bold cursor-pointer"
              >
                ← Back
              </button>

              <button
                type="button"
                onClick={onPlayWithoutSaving}
                className="px-3.5 py-1.5 rounded-xl bg-amber-200 hover:bg-amber-300 text-xs font-bold cursor-pointer"
              >
                No, Just Play
              </button>
            </div>
          </div>
        )}

        {step === "pick-profile" && isAddingKid && (
          <form onSubmit={handleCreate}>
            <h2 className="text-2xl font-bold mb-1">Make Your Player</h2>
            <p className="text-sm text-amber-800 mb-3">
              1. Pick your animal &amp; name
            </p>

            <div className="grid grid-cols-4 gap-2 mb-3">
              {ANIMAL_CHOICES.map((animal) => {
                const picked = selectedAnimal.id === animal.id;
                return (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => setSelectedAnimal(animal)}
                    className={`rounded-2xl p-2.5 flex flex-col items-center border-3 cursor-pointer ${
                      picked
                        ? "bg-emerald-100 border-emerald-600 scale-105"
                        : "bg-white border-amber-300"
                    }`}
                  >
                    <span className="text-3xl">{animal.emoji}</span>
                    <span className="text-xs font-bold mt-1">{animal.label}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={kidName}
              onChange={(e) => setKidName(e.target.value)}
              placeholder={`Your name (optional, e.g. ${selectedAnimal.label})`}
              maxLength={16}
              className="w-full rounded-xl border-2 border-amber-500 bg-white px-4 py-2 text-center text-base font-bold mb-4"
            />

            <p className="text-sm text-amber-800 mb-2">
              2. Choose your character
            </p>

            <div className="grid grid-cols-2 gap-3 mb-5">
              {CHARACTER_CHOICES.map((charChoice) => {
                const isPicked = selectedCharacter === charChoice.id;
                return (
                  <button
                    key={charChoice.id}
                    type="button"
                    onClick={() => setSelectedCharacter(charChoice.id)}
                    className={`rounded-2xl p-2.5 flex items-center justify-center gap-3 border-3 cursor-pointer ${
                      isPicked
                        ? "bg-yellow-100 border-amber-600 scale-[1.02]"
                        : "bg-white border-amber-300"
                    }`}
                  >
                    <img
                      src={charChoice.img}
                      alt={`${charChoice.label} character`}
                      className="h-14 w-12 object-contain"
                    />
                    <span className="font-bold text-base">{charChoice.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsAddingKid(false)}
                className="px-4 py-2 rounded-xl bg-gray-200 text-gray-800 text-sm font-bold cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer"
              >
                Start Playing!
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}