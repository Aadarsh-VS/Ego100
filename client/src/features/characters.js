export const characters = [
  {
    name: "King",
    quote: "Don't disappoint me.",
    voice: "king_voice"
  },
  {
    name: "Strategist",
    quote: "Win with logic, not emotion.",
    voice: "strategist_voice"
  },
  {
    name: "Monster",
    quote: "Feed your ambition.",
    voice: "monster_voice"
  }
];

export function characterForVoice(voice) {
  return characters.find((c) => c.voice === voice) || null;
}
