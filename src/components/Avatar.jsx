export const ACCOUNT_ICONS = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c1-4 4-6 8-6s7 2 8 6',
  set: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2ZM10 21h4',
  out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
};

export function AccountIcon({ path, className = 'size-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round] ${className}`}
    >
      <path d={path} />
    </svg>
  );
}

/* Your picture, or a plain figure until you add one. icon sets the size of that figure. */
export function Avatar({ src, icon }) {
  return src ? (
    <img className="size-[100%] object-cover" src={src} alt="" />
  ) : (
    <AccountIcon className={icon} path={ACCOUNT_ICONS.user} />
  );
}
