import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon, { LandingMark } from '../components/LandingIcon';
import { QUESTIONS, REVIEW_ROWS, RULES, SECTIONS, VERDICTS, XP } from '../lib/landing';
import { usePage } from '../lib/usePage';

const headlineStyle =
  'uppercase whitespace-normal text-balance my-0 font-display text-[clamp(46px,7.3vw,100px)] font-semibold leading-[0.96]';
const mainLinkStyle =
  'inline-flex items-center justify-center px-7 min-h-13.5 rounded-full bg-cherry text-white font-semibold no-underline transition-[background] focus-visible:outline-white hover:bg-cherry-deep max-sm:w-[min(280px,100%)]';
/* Landing page */
export default function Welcome() {
  usePage('welcome', 'Veyzo | Ask someone who owns it', 'width=device-width, initial-scale=1, viewport-fit=cover');
  return (
    <>
      <Dock />
      <Hero />
      <main>
        <HowItWorks />
        <Verdicts />
        <TwoWays />
        <Rules />
        <Reviews />
        <Questions />
      </main>
      <Closing />
      <PageFooter />
    </>
  );
}

/* Links inside this page scroll; the address stays as it is */
function Jump({ to, children, ...props }) {
  return (
    <a
      href={'#' + to}
      onClick={(e) => {
        e.preventDefault();
        if (to === 'welcome') window.scrollTo({ top: 0 });
        else document.getElementById(to).scrollIntoView();
      }}
      {...props}
    >
      {children}
    </a>
  );
}

/* Top bar. One white underline slides to the section you are in. */
function Dock() {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState(-1);
  const [scrolled, setScrolled] = useState(false);
  const [line, setLine] = useState({ left: 0, width: 0 });
  const burger = useRef(null);
  const nav = useRef(null);

  useEffect(() => {
    function follow() {
      const passed =
        SECTIONS.filter(([id]) => document.getElementById(id).getBoundingClientRect().top <= window.innerHeight * 0.4)
          .length - 1;
      const word = nav.current.children[Math.max(passed, 0)].getBoundingClientRect();
      const left = word.left - nav.current.getBoundingClientRect().left;
      setHere(passed);
      setScrolled(window.scrollY > 30);
      setLine((old) => (old.left === left && old.width === word.width ? old : { left, width: word.width }));
    }
    const resized = new ResizeObserver(follow); // keeps it lined up when fonts load or the page is zoomed
    resized.observe(nav.current);
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    document.fonts.addEventListener('loadingdone', follow);
    follow();
    return () => {
      resized.disconnect();
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
      document.fonts.removeEventListener('loadingdone', follow);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      burger.current.focus();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [open]);

  return (
    <div
      className="group/dock fixed inset-x-0 top-0 z-20 bg-transparent text-white transition-[background] duration-250 data-on:bg-jet data-on:shadow-[0px_1px_0px_#2c2d30]"
      data-on={scrolled ? '' : undefined}
    >
      <div className="relative mx-auto flex w-[min(1240px,100%_-_40px)] items-center gap-8 py-6 transition-[padding] duration-250 group-data-on/dock:py-3 max-lg:group-data-on/dock:py-2.5">
        <Jump
          className="mr-auto flex items-center gap-2.5 text-[21px] font-bold text-[inherit] no-underline focus-visible:outline-white"
          to="welcome"
        >
          <LandingMark className="size-9.5" />
          Veyzo
        </Jump>
        <span className="hidden text-[15px] font-semibold max-lg:block" aria-hidden="true">
          {here < 0 ? '' : SECTIONS[here][1]}
        </span>
        <button
          ref={burger}
          type="button"
          className="hidden size-13 cursor-pointer items-center justify-items-center rounded-full border-0 bg-white [font-family:inherit] font-[inherit] text-[24px] leading-[inherit] text-jet focus-visible:outline-white max-lg:grid"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          <Icon
            className="size-[1em] fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]"
            name="lines"
          />
        </button>
        <nav
          className="group/nav relative flex items-center gap-7.5 max-lg:absolute max-lg:inset-x-0 max-lg:top-[calc(100%_-_4px)] max-lg:hidden max-lg:flex-col max-lg:items-stretch max-lg:gap-1 max-lg:rounded-[26px] max-lg:bg-white max-lg:p-4.5 max-lg:text-left max-lg:text-jet max-lg:shadow-[0px_24px_50px_rgb(0_0_0/0.4)] max-lg:data-open:flex"
          ref={nav}
          id="menu"
          aria-label="Main"
          data-open={open ? '' : undefined}
          onClick={(e) => e.target.closest('a') && setOpen(false)}
        >
          {SECTIONS.map(([id, label], i) => (
            <Jump
              className="py-3 text-[15px] font-medium text-[inherit] no-underline hover:not-aria-[current]:underline hover:not-aria-[current]:underline-offset-4 focus-visible:outline-white max-lg:px-2.5 max-lg:text-[18px] max-lg:aria-[current]:text-cherry lg:group-has-[[aria-current]]/nav:not-aria-[current]:text-mist"
              key={id}
              to={id}
              aria-current={i === here ? 'true' : undefined}
            >
              {label}
            </Jump>
          ))}
          <Link
            className="inline-flex min-h-11.5 items-center justify-center rounded-full bg-white px-6 text-[15px] font-semibold text-jet no-underline transition-[background] hover:bg-mist focus-visible:outline-white max-lg:mt-2 max-lg:min-h-13 max-lg:bg-jet max-lg:text-white max-lg:aria-[current]:text-cherry"
            to="/signin"
          >
            Sign in
          </Link>
          <span
            className="pointer-events-none absolute bottom-1 left-0 h-0.5 w-0 bg-white opacity-0 [transition:left_0.45s_cubic-bezier(0.4,0,0.2,1),width_0.45s_cubic-bezier(0.4,0,0.2,1),opacity_0.25s] max-lg:hidden"
            style={{ left: line.left, width: line.width, opacity: here < 0 ? 0 : 1 }}
            aria-hidden="true"
          />
        </nav>
      </div>
    </div>
  );
}

const O = () => <i className="not-italic before:content-['O']" />;

function Hero() {
  return (
    <header className="relative overflow-hidden bg-transparent bg-[linear-gradient(var(--color-jet)_0px,var(--color-jet)_46%,#3a3b3f_62%,var(--color-smoke)_74%,#d9dadd_86%,#ffffff_96%)] text-center text-white">
      <div className="pointer-events-none absolute inset-x-[-12%] top-[-4%] h-[min(900px,62%)] animate-[38s_ease-in-out_infinite_alternate_none_drift] bg-transparent bg-cloud bg-[length:100%_100%] bg-center bg-no-repeat opacity-42 max-sm:inset-x-[-90%] max-sm:top-0 max-sm:h-160" />
      <div className="pointer-events-none absolute inset-x-[-20%] bottom-[6%] h-[52%] transform-[scaleX(-1)] bg-transparent bg-cloud bg-[length:100%_100%] bg-center bg-no-repeat opacity-80 max-sm:inset-x-[-90%]" />
      <div className="relative z-2 mx-auto w-[min(1240px,100%_-_40px)] pt-23.5 max-lg:pt-25">
        <h1
          className="mt-[clamp(20px,3.4vw,52px)] mb-[max(-3.9vw,-58px)] grid h-[min(27.6vw,364px)] content-center pb-[0.12em] font-headline text-[min(6.65vw,96px)] leading-[1.36] font-normal uppercase max-sm:mb-[-7vw] max-sm:h-[82.3vw] max-sm:text-[12.3vw] max-sm:leading-[1.32]"
          aria-label="Ask someone who owns it"
        >
          <span aria-hidden="true">
            <span className="block">
              <span className="whitespace-nowrap max-sm:block">Ask</span>{' '}
              <span className="whitespace-nowrap max-sm:block">
                S<O />
                me
                <O />
                ne
              </span>
            </span>{' '}
            <span className="block">
              <span className="whitespace-nowrap max-sm:block">
                Wh
                <O />
              </span>{' '}
              <span className="whitespace-nowrap max-sm:block">
                <O />
                wns it
              </span>
            </span>
          </span>
        </h1>
        <p className="mx-auto mt-[clamp(20px,2vw,30px)] mb-0 max-w-[23em] font-hand text-[clamp(20px,1.9vw,25px)] leading-[1.28] font-normal text-white">
          Tell us what you want to buy. People who use it every day answer, and you get a clear verdict with the
          reasons.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3.5 max-sm:flex-col max-sm:items-center">
          <Link className={mainLinkStyle} to="/signin">
            Ask about a product
          </Link>
          <Link
            className="inline-flex min-h-13.5 items-center justify-center rounded-full bg-transparent px-7 font-semibold text-white no-underline shadow-[0px_0px_0px_1.5px_inset_currentcolor] transition-[background] hover:bg-white hover:text-jet focus-visible:outline-white max-sm:w-[min(280px,100%)]"
            to="/signin"
          >
            Write a review
          </Link>
        </div>
        <SampleChat />
        <p className="mt-4.5 mb-0 pb-7 text-[14px] text-muted">Sample conversation</p>
      </div>
      <span
        className="absolute top-37.5 left-[2%] z-1 grid aspect-[1/1.1] w-[clamp(92px,11vw,164px)] animate-[9s_ease-in-out_infinite_alternate_none_bob] items-center justify-items-center text-[clamp(38px,4.4vw,66px)] before:absolute before:inset-0 before:bg-[#c8cad0]/20 before:[clip-path:polygon(50%_0px,100%_25%,100%_75%,50%_100%,0px_75%,0px_25%)] max-lg:hidden max-sm:top-24.5 max-sm:left-2.5 max-sm:grid max-sm:w-22 max-sm:text-[38px]"
        aria-hidden="true"
      >
        <Icon
          className="relative size-[1em] fill-white stroke-jet stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round]"
          name="cam"
        />
      </span>
      <span
        className="absolute top-87.5 right-[2%] z-1 grid aspect-[1/1.1] w-[clamp(92px,11vw,164px)] animate-[9s_ease-in-out_infinite_alternate_none_bob] items-center justify-items-center text-[clamp(38px,4.4vw,66px)] [animation-delay:-4s] before:absolute before:inset-0 before:bg-[#c8cad0]/20 before:[clip-path:polygon(50%_0px,100%_25%,100%_75%,50%_100%,0px_75%,0px_25%)] max-lg:hidden max-sm:top-[calc(100px_+_41vw)] max-sm:right-1 max-sm:grid max-sm:w-22 max-sm:text-[38px]"
        aria-hidden="true"
      >
        <Icon
          className="relative size-[1em] fill-white stroke-jet stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round]"
          name="chat"
        />
      </span>
      <span
        className="absolute top-175 left-[12%] z-1 grid aspect-[1/1.1] w-[clamp(92px,11vw,164px)] animate-[9s_ease-in-out_infinite_alternate_none_bob] items-center justify-items-center text-[clamp(38px,4.4vw,66px)] [animation-delay:-6s] before:absolute before:inset-0 before:bg-[#c8cad0]/20 before:[clip-path:polygon(50%_0px,100%_25%,100%_75%,50%_100%,0px_75%,0px_25%)] max-sm:hidden max-sm:w-22 max-sm:text-[38px]"
        aria-hidden="true"
      >
        <Icon
          className="relative size-[1em] fill-white stroke-jet stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round]"
          name="bat"
        />
      </span>
      <span
        className="absolute top-215 right-[13%] z-1 grid aspect-[1/1.1] w-[clamp(92px,11vw,164px)] animate-[9s_ease-in-out_infinite_alternate_none_bob] items-center justify-items-center text-[clamp(38px,4.4vw,66px)] [animation-delay:-2s] before:absolute before:inset-0 before:bg-[#c8cad0]/20 before:[clip-path:polygon(50%_0px,100%_25%,100%_75%,50%_100%,0px_75%,0px_25%)] max-sm:hidden max-sm:w-22 max-sm:text-[38px]"
        aria-hidden="true"
      >
        <Icon
          className="relative size-[1em] fill-white stroke-jet stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round]"
          name="star"
        />
      </span>
    </header>
  );
}

function SampleChat() {
  return (
    <div
      className="mx-auto mt-[clamp(44px,5vw,72px)] w-[min(372px,100%)] rounded-[52px] bg-transparent bg-[linear-gradient(135deg,#4a4b50,#17171a_30%,#17171a_70%,#5a5b60)] p-2.75 text-left shadow-[0px_24px_44px_-18px_rgb(11_11_12/0.5)]"
      role="group"
      aria-label="Sample group chat"
    >
      <div className="overflow-hidden rounded-[42px] bg-pale text-[14px] leading-[1.42] text-jet">
        <div className="flex items-center gap-2.75 bg-white px-4.5 pt-5 pb-3.25">
          <Icon
            className="size-[1em] shrink-0 rounded-[12px] bg-jet fill-none stroke-current stroke-[1.8] p-2.25 text-[42px] text-white [stroke-linecap:round] [stroke-linejoin:round]"
            name="phone"
          />
          <div>
            <b className="block text-[15px]">Samsung Galaxy A56 5G</b>
            <small className="text-[13px] text-muted">Public group, closes in 3 days</small>
          </div>
        </div>
        <p className="mx-3 mt-2.5 mb-1 rounded-[14px] bg-white px-3.5 py-2.75 shadow-[0px_0px_0px_1px_inset_var(--color-line)]">
          <b className="text-cherry">Request</b>
          <br />
          Under ₹30,000. Camera and battery matter most.
        </p>
        <ul className="my-0 grid list-none gap-2.25 px-3 pt-2 pb-3.5">
          <li className="max-w-[86%] rounded-tl-[5px] rounded-tr-[17px] rounded-br-[17px] rounded-bl-[17px] bg-white px-3.25 py-2.5">
            <b>Asha R.</b>
            <br />
            I've used this phone for four months. Daylight photos are great, low light is sometimes blurry.
            <small className="block text-[13px] text-muted">First-hand review</small>
          </li>
          <li className="max-w-[86%] justify-self-end rounded-tl-[17px] rounded-tr-[5px] rounded-br-[17px] rounded-bl-[17px] bg-jet px-3.25 py-2.5 text-white">
            Does the battery last a full day?
          </li>
          <li className="max-w-[86%] rounded-tl-[5px] rounded-tr-[17px] rounded-br-[17px] rounded-bl-[17px] bg-white px-3.25 py-2.5">
            <b>Asha R.</b>
            <br />
            Easily, yes.
          </li>
          <li className="max-w-[86%] rounded-tl-[5px] rounded-tr-[17px] rounded-br-[17px] rounded-bl-[17px] bg-white px-3.25 py-2.5">
            <b>Karthik M.</b>
            <br />I found it listed for ₹28,499.
            <small className="block text-[13px] text-muted">Shared offer, price not verified</small>
          </li>
        </ul>
        <div className="mx-3 mb-4 flex items-center justify-between rounded-full bg-white py-1.75 pr-1.75 pl-4.25 text-muted">
          Message the group
          <Icon
            className="size-[1em] rounded-full bg-cherry fill-none stroke-current stroke-[1.8] p-2.25 text-[36px] text-white [stroke-linecap:round] [stroke-linejoin:round]"
            name="send"
          />
        </div>
      </div>
    </div>
  );
}

function ArtField({ label, children }) {
  return (
    <div className="flex justify-between gap-3 rounded-[14px] bg-white px-4 py-3 font-semibold">
      <span className="font-normal text-muted">{label}</span>
      {children}
    </div>
  );
}

function Step({ title, about, children }) {
  return (
    <li className="flex flex-col rounded-[32px] bg-pale p-7">
      <div className="mb-7 flex h-57.5 flex-col justify-center gap-2.5 text-[15px] max-sm:h-50" aria-hidden="true">
        {children}
      </div>
      <h3 className="my-0 font-display text-[27px] leading-[1.05] font-semibold">{title}</h3>
      <p className="mt-2.5 mb-0 font-hand text-[20px] leading-[1.32] font-normal text-muted">{about}</p>
    </li>
  );
}

function HowItWorks() {
  return (
    <section className="py-[clamp(72px,9vw,136px)]" id="how">
      <div className="mx-auto w-[min(1240px,100%_-_40px)]">
        <h2 className={headlineStyle}>From question to answer</h2>
        <p className="mt-5 mb-0 max-w-[27em] font-hand text-[clamp(20px,1.75vw,24px)] leading-[1.32] font-normal text-muted">
          Star ratings can't tell you if a phone's camera is good enough for you. A few people who own it can.
        </p>
        <ol className="mt-[clamp(36px,5vw,64px)] mb-0 grid list-none grid-cols-3 gap-5 pl-0 max-lg:grid-cols-1">
          <Step
            title="Say what you need"
            about="Add a product by name, link or photo. Set your budget and pick what matters most to you."
          >
            <ArtField label="Product">Galaxy A56 5G</ArtField>
            <ArtField label="Budget">Up to ₹30,000</ArtField>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-jet px-3.75 py-2 font-medium text-white">Camera</span>
              <span className="rounded-full bg-jet px-3.75 py-2 font-medium text-white">Battery</span>
              <span className="rounded-full bg-white px-3.75 py-2 font-medium">Performance</span>
            </div>
          </Step>
          <Step
            title="Owners join your group"
            about="Your request opens a temporary group chat. Keep it public, share the link, or invite someone you trust."
          >
            <div className="flex justify-center text-[82px]">
              <span className="-mx-2.75 grid size-26 items-center justify-items-center rounded-full border-5 border-pale bg-smoke font-display text-[44px] leading-[1] font-semibold text-white">
                A
              </span>
              <span className="-mx-2.75 grid size-26 items-center justify-items-center rounded-full border-5 border-pale bg-jet font-display text-[44px] leading-[1] font-semibold text-white">
                K
              </span>
              <span className="-mx-2.75 grid size-26 items-center justify-items-center rounded-full border-5 border-pale bg-cherry font-display text-[44px] leading-[1] font-semibold text-white">
                M
              </span>
            </div>
            <p className="mt-2.5 mb-0 text-center font-semibold text-muted">Open for 7 days</p>
          </Step>
          <Step
            title="Get a verdict you can check"
            about="Veyzo weighs the experiences against your needs and shows what it used, what it left out and why."
          >
            <div className="mb-3 transform-[rotate(-5deg)] self-center rounded-[14px] border-4 border-cherry px-6 py-3 font-display text-[43px] leading-[1.02] font-semibold text-cherry uppercase">
              Consider
            </div>
            <ArtField label="For">Battery, daylight photos</ArtField>
            <ArtField label="Against">Low-light photos</ArtField>
          </Step>
        </ol>
      </div>
    </section>
  );
}

function Verdicts() {
  const [picked, setPicked] = useState(0);
  const tabs = useRef(null);
  const verdict = VERDICTS[picked];

  function move(e) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (picked + step + VERDICTS.length) % VERDICTS.length;
    setPicked(next);
    tabs.current.children[next].focus();
  }

  return (
    <section className="bg-jet py-[clamp(72px,9vw,136px)] text-white" id="verdicts">
      <div className="mx-auto w-[min(1240px,100%_-_40px)]">
        <h2 className={headlineStyle}>Four honest answers</h2>
        <p className="mt-5 mb-0 max-w-[27em] font-hand text-[clamp(20px,1.75vw,24px)] leading-[1.32] font-normal text-mist">
          Including the one most sites never give you: we don't know enough yet.
        </p>
        <div className="mt-[clamp(36px,5vw,64px)] grid grid-cols-[minmax(0px,1.15fr)_minmax(0px,1fr)] items-stretch gap-[clamp(28px,5vw,80px)] max-lg:grid-cols-1">
          <div
            ref={tabs}
            className="flex flex-col justify-between"
            role="tablist"
            aria-label="Verdicts"
            aria-orientation="vertical"
            onKeyDown={move}
          >
            {VERDICTS.map(({ name }, i) => (
              <button
                className="cursor-pointer border-t border-r-0 border-b-0 border-l-0 border-t-[#35363a] bg-transparent px-0 py-4.5 text-left font-display text-[clamp(32px,4.5vw,63px)] leading-[1.05] font-semibold text-smoke uppercase transition-[color] hover:text-mist focus-visible:outline-white aria-selected:text-white"
                key={name}
                type="button"
                role="tab"
                id={'t' + i}
                aria-controls="panel"
                aria-selected={i === picked}
                tabIndex={i === picked ? 0 : -1}
                onClick={() => setPicked(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <div
            className="min-h-107.5 rounded-[32px] bg-white p-[clamp(24px,3vw,40px)] text-jet focus-visible:outline-white max-lg:min-h-0"
            role="tabpanel"
            id="panel"
            aria-labelledby={'t' + picked}
            tabIndex={0}
          >
            <p className="my-0 text-[15px] text-muted">A phone under ₹30,000, camera and battery first</p>
            <h3 className="mt-2 mb-5.5 font-display text-[32px] leading-[1.05] font-semibold">{verdict.title}</h3>
            <dl className="my-0">
              <Reason title="For">{verdict.pro}</Reason>
              <Reason title="Against">{verdict.con}</Reason>
              <Reason title="Still missing">{verdict.missing}</Reason>
            </dl>
            <p className="my-0 pt-5.5 text-[14px] text-muted">Example of how a verdict reads, not a real result</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Reason({ title, children }) {
  return (
    <>
      <dt className="mt-4 font-display text-[21px] leading-[1.25] font-semibold">{title}</dt>
      <dd className="ml-0 font-hand text-[20px] leading-[1.32] font-normal text-muted">{children}</dd>
    </>
  );
}

function Way({ dark, icon, title, about, go }) {
  return (
    <Link
      className="group/way relative flex min-h-[clamp(440px,46vw,640px)] flex-col justify-end overflow-hidden bg-cherry px-[max(20px,5vw)] py-[clamp(28px,5vw,76px)] text-white no-underline focus-visible:outline-4 focus-visible:-outline-offset-10 focus-visible:outline-white focus-visible:outline-solid data-dark:bg-[#26272a]"
      data-dark={dark ? '' : undefined}
      to="/signin"
    >
      <Icon
        className="absolute top-[-6%] right-[-8%] size-[1em] fill-none stroke-current stroke-1 text-[clamp(270px,33vw,480px)] text-white opacity-20 transition-[transform] duration-500 [stroke-linecap:round] [stroke-linejoin:round] group-hover/way:transform-[translateY(-10px)_rotate(-3deg)]"
        name={icon}
      />
      <h2 className="relative my-0 font-display text-[clamp(44px,4.9vw,81px)] leading-[0.96] font-semibold text-balance whitespace-normal uppercase">
        {title}
      </h2>
      <p className="relative mt-3.5 mb-0 max-w-[21em] font-hand text-[20px] leading-[1.32] font-normal">{about}</p>
      <span className="relative mt-6 inline-flex items-center gap-2.5 font-bold underline underline-offset-[6px]">
        {go}
      </span>
    </Link>
  );
}

function TwoWays() {
  return (
    <section className="grid grid-cols-2 max-sm:grid-cols-1" aria-label="Two ways to use Veyzo">
      <Way
        icon="chat"
        title="Need a suggestion"
        about="You're about to buy. Ask the people who already did."
        go="Ask about a product"
      />
      <Way
        dark
        icon="pen"
        title="Write a review"
        about="You own it. Find open questions about it and help someone choose well."
        go="Share your experience"
      />
    </section>
  );
}

function Rules() {
  return (
    <section className="py-[clamp(72px,9vw,136px)]" id="trust">
      <div className="mx-auto w-[min(1240px,100%_-_40px)]">
        <h2 className={headlineStyle}>What can't sway a verdict</h2>
        <ul className="mt-[clamp(32px,4vw,56px)] mb-0 grid list-none grid-cols-2 gap-x-[clamp(28px,5vw,80px)] gap-y-0 pl-0 max-sm:grid-cols-1">
          {RULES.map(([icon, title, about]) => (
            <li className="flex gap-5 border-t border-t-line py-7" key={title}>
              <Icon
                className="size-[1em] shrink-0 fill-none stroke-current stroke-[1.8] text-[34px] text-cherry [stroke-linecap:round] [stroke-linejoin:round]"
                name={icon}
              />
              <div>
                <h3 className="my-0 font-display text-[27px] leading-[1.05] font-semibold">{title}</h3>
                <p className="mt-1.5 mb-0 font-hand text-[20px] leading-[1.32] font-normal text-muted">{about}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ReviewCard({ review: [stars, text, name, use], copy }) {
  return (
    <li
      className="mr-5 flex w-[min(380px,80vw)] flex-col rounded-[28px] bg-pale p-6.5 motion-reduce:aria-hidden:hidden"
      aria-hidden={copy || undefined}
    >
      <div className="mb-3 flex gap-0.75 text-[20px] text-smoke" role="img" aria-label={stars + ' out of 5'}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Icon
            key={n}
            className="size-[1em] fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round] data-full:fill-current data-full:text-cherry"
            name="star"
            data-full={n <= stars ? '' : undefined}
          />
        ))}
      </div>
      <p className="my-0 font-hand text-[21px] leading-[1.3] font-normal">{text}</p>
      <div className="mt-auto flex items-center gap-3 pt-5 text-[14px] leading-[1.4] text-muted">
        <span
          className="grid size-11.5 shrink-0 items-center justify-items-center rounded-full bg-jet pt-0.75 font-display text-[23px] leading-[1] font-semibold text-white group-data-back/row:bg-cherry"
          aria-hidden="true"
        >
          {name[0]}
        </span>
        <div>
          <b className="block text-[15px] text-jet">{name}</b>
          {use}
          <br />
          Sample review
        </div>
      </div>
    </li>
  );
}

/* Two rows that slide in opposite directions. Each holds its cards four times, so the loop has no seam. */
function Reviews() {
  return (
    <section className="scroll-mt-16 py-[clamp(72px,9vw,136px)] pt-0" id="reviews">
      <div className="mx-auto w-[min(1240px,100%_-_40px)]">
        <h2 className={headlineStyle}>Straight from owners</h2>
        <p className="mt-5 mb-0 max-w-[27em] font-hand text-[clamp(20px,1.75vw,24px)] leading-[1.32] font-normal text-muted">
          What it's like after the first week, from people who live with it. These are samples until real reviews come
          in.
        </p>
      </div>
      <div className="group/rows mt-[clamp(36px,5vw,60px)] grid gap-5 overflow-hidden motion-reduce:overflow-x-auto">
        {REVIEW_ROWS.map((row, r) => (
          <ul
            key={r}
            className="group/row my-0 flex w-[max-content] animate-[95s_linear_infinite_none_slide] list-none pl-0 group-hover/rows:[animation-play-state:paused] data-back:[animation-direction:reverse] data-back:[animation-duration:110s]"
            data-back={r === 1 ? '' : undefined}
          >
            {[0, 1, 2, 3].map((copy) =>
              row.map((review) => <ReviewCard key={copy + review[2]} review={review} copy={copy > 0} />),
            )}
          </ul>
        ))}
      </div>
      <div className="mx-auto w-[min(1240px,100%_-_40px)]">
        <div className="mt-[clamp(44px,6vw,80px)] grid grid-cols-[auto_minmax(0px,1fr)] items-center gap-[clamp(28px,5vw,80px)] border-t border-t-line pt-[clamp(32px,4vw,56px)] max-lg:grid-cols-1">
          <strong className="font-display text-[clamp(92px,13.6vw,188px)] leading-[0.96] font-semibold">30 XP</strong>
          <div>
            <p className="mt-0 mb-4.5 font-hand text-[20px] leading-[1.32] font-normal text-muted">
              The most one review can ever earn. You get there by being useful, and disagreeing with the verdict costs
              you nothing. XP moves you up 15 ranks, from Rookie to Veyzo Icon.
            </p>
            <ul className="my-0 grid list-none grid-cols-3 gap-2.5 pl-0 max-sm:grid-cols-2">
              {XP.map((reason) => (
                <li className="rounded-[18px] bg-pale px-4.5 py-4 leading-[1.35] font-medium" key={reason}>
                  <b className="block text-[22px] text-cherry">5</b>
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section className="bg-pale py-[clamp(72px,9vw,136px)]" id="questions">
      <div className="mx-auto grid w-[min(1240px,100%_-_40px)] grid-cols-[minmax(0px,1fr)_minmax(0px,1.4fr)] gap-[clamp(28px,5vw,80px)] max-lg:grid-cols-1">
        <h2 className={headlineStyle}>Questions</h2>
        <div>
          {QUESTIONS.map(([question, answer], i) => (
            <details
              className="group/details border-t border-t-[#c9cace] last:border-b last:border-b-[#c9cace]"
              key={question}
              open={i === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5.5 font-display text-[24px] leading-[1.12] font-semibold after:flex-none after:font-label after:text-[30px] after:leading-[1] after:font-normal after:text-cherry after:content-['+'] group-open/details:after:content-['−'] [&::-webkit-details-marker]:hidden">
                {question}
              </summary>
              <p className="my-0 pr-10 pb-6 font-hand text-[20px] leading-[1.32] font-normal text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="relative overflow-hidden bg-jet py-[clamp(72px,9vw,136px)] text-center text-white">
      <div className="pointer-events-none absolute inset-x-[-10%] inset-y-0 bg-transparent bg-cloud bg-[length:100%_100%] bg-center bg-no-repeat opacity-40" />
      <div className="relative mx-auto w-[min(1240px,100%_-_40px)]">
        <h2 className="my-0 font-display text-[clamp(58px,11.5vw,175px)] leading-[0.96] font-semibold text-balance whitespace-normal uppercase">
          Know before you buy
        </h2>
        <p className="mx-auto mt-5 mb-0 max-w-[27em] font-hand text-[clamp(20px,1.75vw,24px)] leading-[1.32] font-normal text-mist">
          Start with the product you keep going back to look at.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3.5 max-sm:flex-col max-sm:items-center">
          <Link className={mainLinkStyle} to="/signin">
            Ask about a product
          </Link>
        </div>
      </div>
    </section>
  );
}

function PageFooter() {
  return (
    <footer className="border-t border-t-[#2c2d30] bg-jet text-[15px] text-white">
      <div className="mx-auto flex w-[min(1240px,100%_-_40px)] flex-wrap items-center gap-x-7 gap-y-2 py-7">
        <Jump
          className="mr-auto flex items-center gap-2.5 text-[21px] font-bold text-white no-underline hover:underline focus-visible:outline-white"
          to="welcome"
        >
          <LandingMark className="size-9.5" />
          Veyzo
        </Jump>
        {SECTIONS.map(([id, label]) => (
          <Jump
            className="py-2.5 text-[inherit] no-underline hover:underline focus-visible:outline-white"
            key={id}
            to={id}
          >
            {label}
          </Jump>
        ))}
        <Link className="py-2.5 text-[inherit] no-underline hover:underline focus-visible:outline-white" to="/signin">
          Sign in
        </Link>
      </div>
    </footer>
  );
}
