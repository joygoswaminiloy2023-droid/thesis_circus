// Fun facts for every department. Keep them true; the jokes are the only exaggeration.
export const DEPT_FACTS = {
  CSE: {
    emoji: '💻',
    facts: [
      { fact: 'The first computer "bug" was a real moth, taped into the Harvard Mark II logbook in 1947.', quip: 'Your bug is probably less cute.' },
      { fact: 'The first computer mouse (1964) had a wooden shell.', quip: 'Still more reliable than the lab mouse.' },
    ],
  },
  EEE: {
    emoji: '⚡',
    facts: [
      { fact: 'A lightning bolt heats the air around it to roughly 30,000 °C, several times hotter than the surface of the Sun.', quip: 'Your phone charger gets warm. This is not that.' },
      { fact: 'Electric eels can discharge more than 600 volts.', quip: 'Nature did the final-year project first.' },
    ],
  },
  'Civil Engineering': {
    emoji: '🏗️',
    facts: [
      { fact: 'The Great Pyramid of Giza was the tallest man-made structure on Earth for nearly 4,000 years.', quip: 'Zero deadline extensions, still finished.' },
      { fact: 'Some ancient Roman concrete has survived about 2,000 years, even in seawater.', quip: 'Your group assignment did not survive two days.' },
    ],
  },
  'Textile Engineering': {
    emoji: '🧵',
    facts: [
      { fact: 'Bangladesh is one of the largest garment exporters in the world.', quip: 'Textile students literally dress the planet.' },
      { fact: 'Making a single cotton T-shirt is often estimated to take around 2,700 litres of water.', quip: 'Hydrate your thesis too.' },
    ],
  },
  BBA: {
    emoji: '📈',
    facts: [
      { fact: 'Monopoly grew out of The Landlord\'s Game (1904), made to show how land monopolies hurt people.', quip: 'An economics lesson that became a family-fight simulator.' },
      { fact: 'Nokia started in 1865 as a paper mill.', quip: 'Pivot harder, startups.' },
    ],
  },
  English: {
    emoji: '📚',
    facts: [
      { fact: '"Queue" is a word where four silent letters trail behind a single Q.', quip: 'English spelling is its own thesis topic.' },
      { fact: 'Shakespeare\'s works hold the earliest recorded use of words like "eyeball" and "bedroom".', quip: 'He coined words and never got a plagiarism warning.' },
    ],
  },
  Law: {
    emoji: '⚖️',
    facts: [
      { fact: 'The Code of Hammurabi, about 3,800 years old, is one of the earliest written legal codes.', quip: 'Fine print has been growing ever since.' },
      { fact: 'Magna Carta was sealed in 1215 and is still referred to in legal debates today.', quip: 'Precedent: the original copy-paste.' },
    ],
  },
  Pharmacy: {
    emoji: '💊',
    facts: [
      { fact: 'Penicillin was discovered in 1928 when Alexander Fleming noticed mould killing bacteria on a forgotten culture plate.', quip: 'A messy lab changed the world.' },
      { fact: 'Willow bark, a source of salicin, was used for pain relief for centuries before aspirin existed.', quip: 'The original eco-friendly painkiller.' },
    ],
  },
  'Public Health': {
    emoji: '🩺',
    facts: [
      { fact: 'Smallpox is the only human disease ever completely wiped out. It was declared eradicated in 1980.', quip: 'Best group project of all time.' },
      { fact: 'In 1854, John Snow traced a London cholera outbreak to a single water pump by mapping the cases.', quip: 'Google Maps for disease, 1854 edition.' },
    ],
  },
  Other: {
    emoji: '🎪',
    facts: [
      { fact: 'Honey barely ever spoils. Jars found in ancient tombs have reportedly still been edible.', quip: 'Unlike your sleep schedule.' },
      { fact: 'Octopuses have three hearts.', quip: 'All three skip a beat at the viva.' },
    ],
  },
};

export const THESIS_FACTS = [
  'The word "thesis" comes from a Greek word meaning "a placing" or "a proposition".',
  'Ctrl+S is the most important research method ever invented.',
  'Page 1 is always written last.',
];

export const LOADING_LINES = [
  'Asking the supervisor for one more week…',
  'Compiling excuses…',
  'Formatting references. Again…',
  'Hiding the bugs under the rug…',
  'Reading page 1 of 200…',
  'Teaching the hamster to run the server…',
  'Warming up the human cannon…',
];

// One funny line per rank in the Top 10 banner
export const TOP_QUIPS = [
  'Rank #1. The professors are now officially jealous.',
  'Silver medal, gold-level suffering.',
  'Bronze, with extra caffeine.',
  'Fourth place still beats most vivas.',
  'Halfway up the podium of pain.',
  'Built on three all-nighters and one noodle packet.',
  'Lucky number 7. Zero bugs claimed (legally).',
  'Eighth, powered purely by survival.',
  'The supervisor smiled once. Archive this.',
  'Top 10! Mum is telling the whole family.',
];

export const FOOTER_LINES = [
  'Bugs found: 0. Bugs hidden: classified.',
  'Works on my machine. Also on Maria\'s. Mostly.',
  'No professors were harmed in the making of this site.',
];

export const pick = (arr, seed = Math.random()) => arr[Math.floor(seed * arr.length) % arr.length];
