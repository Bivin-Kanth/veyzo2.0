/* Wording and samples for the landing page. The ten reviews are invented samples: replace them with real ones before launch. */
export const SECTIONS = [
  ['how', 'How it works'],
  ['verdicts', 'Verdicts'],
  ['reviews', 'Reviews'],
  ['questions', 'Questions'],
];

export const VERDICTS = [
  {
    name: 'Recommend',
    title: 'It fits what you asked for',
    pro: 'Several owners report full-day battery and good photos in daylight and at night.',
    con: "One owner finds it heavy. You didn't list weight as a need.",
    missing: 'Nobody has used it for more than a year.',
  },
  {
    name: 'Consider',
    title: 'Good, with one thing to weigh up',
    pro: 'Owners agree the battery lasts a full day and daylight photos are sharp.',
    con: 'Two owners say low-light photos are often blurry, and camera is one of your needs.',
    missing: 'Few details on video quality.',
  },
  {
    name: 'Not recommended',
    title: "It misses something you can't give up",
    pro: 'The battery lasts well for most owners.',
    con: 'Owners repeatedly report poor photos, and the version you want is over your budget.',
    missing: 'Nothing that would change this result.',
  },
  {
    name: 'Insufficient evidence',
    title: "We don't know enough yet",
    pro: 'One owner is happy with the battery.',
    con: 'Nothing reported so far.',
    missing: 'No first-hand camera experience for this exact version. Keep the group open or invite an owner.',
  },
];

export const RULES = [
  ['heart', 'Likes and popularity', "A popular message is still one person's experience."],
  ['star', "A reviewer's rank", "Rank thanks people for helping. It doesn't make their opinion count for more."],
  ['tag', 'Prices people share', 'Offers show who posted them and when, and stay marked as unverified.'],
  [
    'lock',
    'Reviews kept private',
    'A review stays inside its group unless the person who wrote it agrees to publish it.',
  ],
];

/* stars, words, name, product and how long it was used */
export const REVIEW_ROWS = [
  [
    [
      4,
      'Daylight photos are lovely. At night I have to hold it very still or they blur.',
      'Asha R.',
      'Phone, used for 4 months',
    ],
    [
      5,
      'I charge it once a day, even with maps and music running on my commute.',
      'Imran S.',
      'Phone, used for 8 months',
    ],
    [
      2,
      'Fast at first. After a year it gets warm in long video calls and slows down.',
      'Divya N.',
      'Phone, used for 14 months',
    ],
    [
      4,
      'Light enough for college, and the keyboard is comfortable for long notes.',
      'Rahul P.',
      'Laptop, used for 6 months',
    ],
    [3, 'Good screen, weak speakers. I use earphones for everything.', 'Meena K.', 'Phone, used for 3 months'],
  ],
  [
    [5, 'My parents picked it up in a day. Big text, loud ringer, no fuss.', 'Karthik M.', 'Phone, used for 5 months'],
    [
      3,
      'The camera is great, but the storage filled up fast. Get the bigger one.',
      'Fathima B.',
      'Phone, used for 10 months',
    ],
    [
      4,
      'Survived two drops with only a basic case. The back does scratch easily.',
      'Joel T.',
      'Phone, used for 1 year',
    ],
    [
      2,
      'The battery is fine for classes, but the fan is loud in a quiet library.',
      'Nisha V.',
      'Laptop, used for 7 months',
    ],
    [
      4,
      'Smooth for the games I play. It gets warm after an hour, never too hot.',
      'Arjun D.',
      'Phone, used for 2 months',
    ],
  ],
];

export const XP = [
  'Original review',
  'About the right product',
  'Useful detail',
  'First-hand use',
  'Helped the person asking',
  'Helped the community',
];

export const QUESTIONS = [
  ['Which products can I ask about?', 'Smartphones for buyers in India come first. Laptops are next.'],
  [
    'Do I need one account to ask and another to review?',
    'No. One account does both, so you can ask about a phone today and review your laptop tomorrow.',
  ],
  [
    'What happens when a group closes?',
    'The chat becomes read-only and you get a final assessment based on what people shared up to then.',
  ],
  [
    "Can I join in if I don't own the product?",
    'Yes. You can ask questions, suggest an alternative or share an offer. Only first-hand use counts as an ownership review.',
  ],
  [
    "What if there aren't enough reviews?",
    'The verdict says "Insufficient evidence" and shows what is missing. Veyzo doesn\'t guess a score.',
  ],
];
