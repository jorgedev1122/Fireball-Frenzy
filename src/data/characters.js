/** Character registry. New cards can be registered from JSON without touching gameplay. */
export const CHARACTERS = [
  {
    id: "jorge",
    name: "JORGE",
    overall: 94,
    className: "ESQUIVADOR",
    rarity: "Lendário",
    cardImage: "./assets/JorgeCard.png",
    cardImageAlt: "Jorge Card",
    cardImagePortrait: "./assets/JorgeCardPortrait.png",
    bio: "Um competidor implacável que transforma reflexos quase impossíveis em vantagem.",
    attributes: { vel: 96, arm: 86, peg: 85, esq: 98, vis: 96, res: 97 },
    palette: ["#ffb12e", "#ef4323"],
  },
];

export const AI_PROFILES = {
  burra: {
    reaction: 0.72,
    error: 0.35,
    dodge: 0.25,
    catch: 0.18,
    chase: 0.48,
    aim: 0.48,
  },
  media: {
    reaction: 0.48,
    error: 0.2,
    dodge: 0.46,
    catch: 0.36,
    chase: 0.68,
    aim: 0.66,
  },
  boa: {
    reaction: 0.3,
    error: 0.1,
    dodge: 0.68,
    catch: 0.58,
    chase: 0.8,
    aim: 0.82,
  },
  insana: {
    reaction: 0.16,
    error: 0.04,
    dodge: 0.88,
    catch: 0.8,
    chase: 0.92,
    aim: 0.94,
  },
};
