/* Drawings on the two choice cards */
export const DiscoverArt = () => (
  <svg
    className="relative z-1 h-36.25 w-57.5 [filter:drop-shadow(rgb(11_11_12/0.14)_0px_14px_13px)] transition-[transform] duration-450 ease-[cubic-bezier(0.2,0.75,0.25,1)] group-hover/choice:transform-[translateY(-5px)_scale(1.025)] md:h-[80%]"
    viewBox="0 0 260 160"
    fill="none"
    aria-hidden="true"
  >
    <ellipse cx="130" cy="139" rx="105" ry="9" fill="#0B0B0C" opacity=".10" />
    <g transform="translate(15 21) rotate(-8 52 65)">
      <rect x="13" y="1" width="74" height="132" rx="13" fill="#0B0B0C" />
      <rect x="17" y="5" width="66" height="124" rx="10" fill="#FFFFFF" />
      <rect x="23" y="14" width="54" height="93" rx="6" fill="#DCDDE0" />
      <circle cx="50" cy="119" r="3" fill="#8A8D93" />
      <path d="M27 87c11-25 22-31 46-38v58H27V87Z" fill="#C8102E" opacity=".85" />
      <circle cx="48" cy="38" r="12" fill="#0B0B0C" opacity=".8" />
    </g>
    <g transform="translate(102 30) rotate(5 65 48)">
      <rect x="0" y="0" width="132" height="88" rx="8" fill="#0B0B0C" />
      <rect x="5" y="5" width="122" height="77" rx="4" fill="#F0F0F2" />
      <rect x="15" y="15" width="102" height="55" rx="3" fill="#DCDDE0" />
      <path d="M-10 91h152l-12 9H2l-12-9Z" fill="#8A8D93" />
      <path d="M50 91h32l5 5H45l5-5Z" fill="#FFFFFF" />
      <circle cx="66" cy="43" r="16" fill="#C8102E" opacity=".8" />
      <path d="M57 44h18M66 35v18" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </g>
    <circle cx="222" cy="20" r="5" fill="#C8102E" />
    <path d="M218 20h8M222 16v8" stroke="#fff" strokeWidth="1.2" />
  </svg>
);

export const ReviewArt = () => (
  <svg
    className="relative z-1 h-37.5 w-52.5 [filter:drop-shadow(rgb(11_11_12/0.12)_0px_13px_14px)] transition-[transform] duration-450 ease-[cubic-bezier(0.2,0.75,0.25,1)] group-hover/choice:transform-[translateY(-5px)_rotate(-1deg)] md:h-[80%]"
    viewBox="0 0 240 165"
    fill="none"
    aria-hidden="true"
  >
    <ellipse cx="120" cy="146" rx="91" ry="8" fill="#0B0B0C" opacity=".10" />
    <g transform="translate(43 9) rotate(-7 72 68)">
      <rect x="4" y="2" width="142" height="132" rx="8" fill="#8A8D93" />
      <rect x="0" y="0" width="142" height="132" rx="8" fill="#FFFFFF" stroke="#C9CBCF" />
      <path d="M20 25h91M20 36h102M20 47h85" stroke="#C9CBCF" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 70c18-12 28 12 44 0s25 12 42 0" stroke="#0B0B0C" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 86h94M20 98h79M20 110h88" stroke="#C9CBCF" strokeWidth="2" strokeLinecap="round" />
      <path d="m108 95 31-55c2-4 8-1 6 3l-31 55-13 8 7-11Z" fill="#C8102E" />
      <path d="m101 106 7-11 6 4-13 7Z" fill="#0B0B0C" />
    </g>
    <circle cx="190" cy="32" r="18" fill="#FFFFFF" />
    <path d="m182 32 6 6 11-13" stroke="#0B0B0C" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="35" cy="111" r="5" fill="#C8102E" />
    <path d="M28 111h14M35 104v14" stroke="#fff" strokeWidth="1.3" />
  </svg>
);
