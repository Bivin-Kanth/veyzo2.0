import { Link } from 'react-router-dom';
import AccountMenu from './AccountMenu';

/* Logo and account button, floating in the top corners. Inside a chat only the account button stays. */
export default function Topbar({ inChat }) {
  return (
    <header
      className="group/topbar pointer-events-none sticky top-0 left-0 z-50 flex h-16 w-full shrink-0 items-center justify-between bg-transparent px-[clamp(14px,2vw,28px)] data-chat:justify-end max-xs:data-chat:hidden xs:data-chat:fixed xs:data-chat:right-0 xs:data-chat:h-14.5 xs:data-chat:px-3.5"
      data-chat={inChat ? '' : undefined}
    >
      <Link
        className="pointer-events-auto flex items-center gap-2.75 rounded-[14px] bg-jet/82 py-1.25 pr-2.5 pl-1.5 text-white no-underline backdrop-blur-[10px] group-data-chat/topbar:hidden focus-visible:outline-white xs:focus-visible:group-data-chat/topbar:outline-cherry"
        to="/"
        aria-label="Veyzo home"
      >
        <span className="grid size-8.5 items-center justify-items-center rounded-[10px] bg-white">
          <svg className="w-5.25" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4.5 6.5 12 18.5l7.5-12"
              stroke="#0B0B0C"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="7.5" r="2" fill="#C8102E" />
          </svg>
        </span>
        <span className="font-label text-[21px] leading-[normal] font-bold tracking-normal text-white">Veyzo</span>
      </Link>
      <AccountMenu />
    </header>
  );
}
