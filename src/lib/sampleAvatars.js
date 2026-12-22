/* Original sample figures: background, clothes, skin, hair colour, hair shape, extra (g = glasses, b = beard) */
export const SAMPLE_AVATARS = [
  ['#dfe9df', '#244B3A', '#e8b98f', '#2b211d', 'M28 44c0-30 44-30 44 0-8-12-34-10-44 0Z', ''],
  [
    '#f3e2d3',
    '#C58B55',
    '#c98e66',
    '#1f1a18',
    'M26 70c-8-66 56-66 48 0-4-6-4-22-4-26-14 2-30-2-36-10-4 8-4 24-8 36Z',
    '',
  ],
  ['#dde6ef', '#3d5a80', '#f0c8a4', '#8a5a2b', 'M28 42c2-28 46-30 44 2-6-10-14-12-20-14-6 8-14 10-24 12Z', 'g'],
  [
    '#ece4f0',
    '#6b4c7a',
    '#8d5a3b',
    '#171210',
    'M50 12a11 11 0 0 1 0 20 11 11 0 0 1 0-20ZM28 46c0-28 44-28 44 0-10-16-34-16-44 0Z',
    '',
  ],
  [
    '#f6ecc9',
    '#845323',
    '#e8b98f',
    '#3b2a20',
    'M27 48c-6-20 8-28 12-26 4-10 22-8 24 0 10 0 14 12 10 26-6-16-38-18-46 0Z',
    'g',
  ],
  ['#d8ebe8', '#2f6f6a', '#b97a50', '#d9d6d0', 'M28 44c0-30 44-30 44 0-6-18-38-18-44 0Z', 'b'],
  [
    '#f5dcdc',
    '#93493f',
    '#f0c8a4',
    '#a8442a',
    'M24 66c-10-62 62-62 52 0-8 2-8-18-8-24-16 0-24-4-30-10-4 8-6 16-6 34Z',
    '',
  ],
].map(
  ([bg, top, skin, hair, shape, x]) =>
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="${bg}" d="M0 0h100v100H0z"/><path fill="${top}" d="M14 100c2-36 70-36 72 0Z"/><circle cx="50" cy="48" r="21" fill="${skin}"/>${x === 'b' ? `<path fill="${hair}" d="M30 52c2 28 38 28 40 0-8 10-32 10-40 0Z"/>` : ''}<path fill="${hair}" d="${shape}"/><path fill="none" stroke="#2b211d" stroke-width="2.5" stroke-linecap="round" d="M42 49h.1M58 49h.1M43 59q7 5 14 0${x === 'g' ? 'M35 49a7 6 0 1 0 14 0 7 6 0 1 0-14 0M51 49a7 6 0 1 0 14 0 7 6 0 1 0-14 0M49 49h2' : ''}"/></svg>`,
    ),
);
