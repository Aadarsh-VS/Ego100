// Mirrors client/src/features/characters.js. Keep the two in sync if you add characters.

const characters = [
  {
    name: 'King',
    quote: "Don't disappoint me.",
    voice: 'king_voice'
  },
  {
    name: 'Strategist',
    quote: 'Win with logic, not emotion.',
    voice: 'strategist_voice'
  },
  {
    name: 'Monster',
    quote: 'Feed your ambition.',
    voice: 'monster_voice'
  }
];

const VALID_VOICES = characters.map((c) => c.voice);

module.exports = { characters, VALID_VOICES };
