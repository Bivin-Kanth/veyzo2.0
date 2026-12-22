/* Line icons for the chat. They take the color of the text around them. */
const PATHS = {
  back: 'M19 12H5m6-6-6 6 6 6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 4.5 4.5',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
  down: 'm6 9 6 6 6-6',
  up: 'm6 15 6-6 6 6',
  x: 'M6 6l12 12M18 6 6 18',
  clip: 'M20 11.5 12 19.5a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L9.7 17.2a1.7 1.7 0 0 1-2.4-2.4l7.5-7.5',
  smile: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01',
  send: 'M4 4.5 20.5 12 4 19.5 6.5 12zM6.5 12H13',
  reply: 'm9 6-5 5 5 5M4 11h9a7 7 0 0 1 7 7',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  star: 'm12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 8v5m0-8h.01',
  edit: 'M4 20h4L19 9l-4-4L4 16z',
  del: 'M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13',
  flag: 'M5 21V4h13l-3 4.5L18 13H5',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4',
  mute: 'M6 16V11a6 6 0 0 1 9-5.2M18 11v5l1.5 2h-15M10 20.5h4M4 4l16 16',
  share: 'M12 15V4m-4 4 4-4 4 4M5 13v7h14v-7',
  spark: 'M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z',
  photo: 'M4 5h16v14H4zm0 11 5-5 4 4 2-2 5 5M15.5 9h.01',
  bag: 'M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 4v5l3 2',
  pin: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7',
  group: 'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M3 19a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5.5M18 14a6 6 0 0 1 3 5',
  ban: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M5.7 5.7l12.6 12.6',
};

export default function ChatIcon({ name, className = 'size-5', ...props }) {
  return (
    <svg
      className={`shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] ${name === 'more' ? 'stroke-[3.2]' : 'stroke-[1.8]'} ${className}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
