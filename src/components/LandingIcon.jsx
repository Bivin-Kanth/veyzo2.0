/* Line icons for the landing page. They take the size and color of the text around them. */
const SHAPES = {
  phone: (
    <>
      <rect x="6" y="2" width="12" height="20" rx="3" />
      <path d="M10.5 18.8h3" />
    </>
  ),
  cam: (
    <>
      <path d="M3 8.5a2 2 0 0 1 2-2h2.6L9 4h6l1.4 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <circle cx="12" cy="13" r="3.6" />
    </>
  ),
  bat: (
    <>
      <rect x="2" y="7" width="17" height="10" rx="3" />
      <path d="M22 10.5v3M11.5 9 8.8 12.2h3.6L9.8 15" />
    </>
  ),
  chat: (
    <>
      <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
      <path d="M7 9h10M7 12.5h6" />
    </>
  ),
  star: <path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />,
  pen: <path d="m4 20 1.2-4.8L16.4 4a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L8.8 18.8zM14.5 6l3.5 3.5" />,
  send: <path d="M12 19V5M6 11l6-6 6 6" />,
  heart: <path d="M12 20S3 14.6 3 8.8A4.8 4.8 0 0 1 12 6.500a4.8 4.8 0 0 1 9 2.300C21 14.6 12 20 12 20zM3 3l18 18" />,
  tag: (
    <>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
      <circle cx="7.5" cy="7.5" r="1.3" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="3" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  lines: <path d="M4 7h16M4 12h16M4 17h16" />,
};

export default function LandingIcon({ name, ...props }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      {SHAPES[name]}
    </svg>
  );
}

export function LandingMark(props) {
  return (
    <svg viewBox="0 0 38 38" aria-hidden="true" {...props}>
      <rect width="38" height="38" rx="11" fill="#fff" />
      <path
        d="m11 12 8 15 8-15"
        fill="none"
        stroke="#0B0B0C"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="11.5" r="2.7" fill="#C8102E" />
    </svg>
  );
}
