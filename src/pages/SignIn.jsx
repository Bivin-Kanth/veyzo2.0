import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import productVideo from '../assets/veyzo-product-universe.mp4';
import { signIn } from '../lib/storage';
import { usePage } from '../lib/usePage';

export default function SignIn() {
  usePage('signin', 'Veyzo — Sign in');
  return (
    <>
      <SignInBar />
      <main className="mx-auto grid min-h-[100dvh] w-[calc(100%_-_2*var(--spacing-edge))] shrink-0 grow grid-cols-[minmax(0px,1.15fr)_minmax(380px,0.85fr)] items-stretch gap-7 pt-19 pb-edge max-2xl:grid-cols-[1fr] max-2xl:gap-5 max-sm:gap-4 2xl:grid-cols-[minmax(0px,1.25fr)_minmax(400px,1fr)]">
        <Experience />
        <AuthPanel />
      </main>
    </>
  );
}

function SignInBar() {
  return (
    <header className="pointer-events-none fixed top-2 left-0 z-50 flex h-16 w-full shrink-0 items-center justify-between bg-transparent px-[clamp(14px,2vw,28px)]">
      <Link
        className="pointer-events-auto inline-flex items-center gap-2.5 rounded-[14px] bg-jet/82 py-1.25 pr-2.5 pl-1.5 text-white no-underline backdrop-blur-[10px] focus-visible:outline-white"
        to="/"
        aria-label="Back to Veyzo overview"
      >
        <span className="grid size-8.5 animate-[0.7s_cubic-bezier(0.22,1,0.36,1)_1_both_markEnter] items-center justify-items-center rounded-[10px] bg-white">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4.5 6.5L12 18.5L19.5 6.5"
              stroke="#0B0B0C"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="7.5" r="2.1" fill="#C8102E" />
          </svg>
        </span>
        <span className="font-label text-[21px] leading-[normal] font-bold tracking-normal text-white">Veyzo</span>
      </Link>
      <div className="pointer-events-auto flex items-center gap-4 rounded-[14px] bg-jet/82 py-1.25 pr-2.5 pl-1.5 text-white backdrop-blur-[10px]">
        <span className="inline-flex items-center gap-2 border-r border-[#4a4b50] pr-4 font-label text-[13px] font-medium tracking-normal text-mist normal-case max-sm:hidden">
          <span className="size-1.75 animate-[2.8s_ease-in-out_infinite_none_pulseDot] rounded-full bg-cherry shadow-[0px_0px_0px_4px_rgb(200_16_46/0.18)]" />
          Real-world signals
        </span>
        <Link
          className="group/back-pill inline-flex items-center gap-1.5 rounded-full border border-white bg-white px-3.5 py-1.75 text-[13px] font-medium text-jet no-underline [transition:transform_0.2s_cubic-bezier(0.22,1,0.36,1),border-color_0.2s,background_0.2s] hover:transform-[translateY(-1px)] hover:border-mist hover:bg-mist focus-visible:rounded-[9px] focus-visible:outline-white"
          to="/"
        >
          <svg
            className="transition-[transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/back-pill:transform-[translateX(-3px)]"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M19 12H5M11 6l-6 6 6 6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Overview
        </Link>
      </div>
    </header>
  );
}

/* Left side: what Veyzo is about */
function Experience() {
  return (
    <section
      className="relative flex min-h-170 animate-[0.72s_cubic-bezier(0.22,1,0.36,1)_1_both_panelEnter] flex-col justify-between overflow-hidden rounded-[24px] bg-transparent px-10.5 pt-10 pb-8.5 text-white max-2xl:min-h-auto max-2xl:px-7 max-2xl:pt-8 max-2xl:pb-6.5 max-sm:order-2 max-sm:rounded-[20px] max-sm:px-5 max-sm:pt-6.5 max-sm:pb-5.5 2xl:min-h-0"
      aria-label="Veyzo product experience preview"
    >
      <div className="relative z-2 max-w-125 max-md:mb-6">
        <div className="mb-4.5 inline-flex animate-[0.65s_cubic-bezier(0.22,1,0.36,1)_0.1s_1_forwards_fadeUp] items-center gap-2 font-label text-[13px] font-medium tracking-normal text-white normal-case opacity-0 before:h-px before:w-4.5 before:bg-cherry">
          Community Intelligence
        </div>
        <h1 className="mt-0 mb-4 animate-[0.85s_cubic-bezier(0.22,1,0.36,1)_0.18s_1_both_blurReveal] font-display text-[clamp(46px,4.9vw,70px)] leading-[0.94] font-semibold tracking-normal text-balance whitespace-normal text-white uppercase">
          Better decisions begin with <em className="font-semibold text-smoke not-italic">real experiences.</em>
        </h1>
        <p className="my-0 max-w-110 animate-[0.7s_cubic-bezier(0.22,1,0.36,1)_0.3s_1_forwards_fadeUp] font-label text-[17px] leading-[1.5] font-normal text-white opacity-0">
          Veyzo brings real-world product experiences into clear, useful signals—so you can compare what matters beyond
          the first impression.
        </p>
      </div>
      <div
        className="relative z-2 -mx-2.5 mt-5.5 mb-2 h-82.5 max-2xl:mx-0 max-2xl:mt-4.5 max-2xl:h-65 max-sm:hidden sm:mx-auto sm:max-h-130 sm:min-h-75 sm:w-full sm:max-w-205 sm:grow sm:[flex-basis:0%]"
        aria-hidden="true"
      >
        <svg
          className="pointer-events-none absolute inset-0 z-1 size-[100%]"
          viewBox="0 0 600 330"
          preserveAspectRatio="none"
        >
          <path
            className="animate-[18s_linear_infinite_none_trailFlow] fill-none stroke-smoke stroke-[1.25] [stroke-dasharray:5,6]"
            d="M 145 78 C 215 78, 225 145, 290 150"
          />
          <path
            className="animate-[18s_linear_infinite_none_trailFlow] fill-none stroke-smoke stroke-[1.25] [stroke-dasharray:5,6]"
            d="M 455 245 C 390 245, 375 182, 315 175"
          />
          <path
            className="animate-[24s_linear_infinite_reverse_none_trailFlow] fill-none stroke-white/22 stroke-1 [stroke-dasharray:3,5]"
            d="M 110 278 C 195 270, 210 210, 250 185"
          />
          <path
            className="animate-[24s_linear_infinite_reverse_none_trailFlow] fill-none stroke-white/22 stroke-1 [stroke-dasharray:3,5]"
            d="M 495 56 C 430 70, 410 120, 360 135"
          />
          <circle cx="290" cy="150" r="3.5" fill="#C8102E" />
          <circle cx="315" cy="175" r="3.5" fill="#C8102E" />
        </svg>
        <span className="absolute top-7 right-6 z-4 inline-flex animate-[9s_ease-in-out_infinite_none_floatAltB] items-center gap-1.5 rounded-full border border-[#4a4b50] bg-[#26272a] px-2.5 py-1.25 font-label text-[11px] tracking-normal text-white backdrop-blur-[8px] max-2xl:hidden">
          ● Long-term use
        </span>
        <span className="absolute bottom-6.5 left-6.5 z-4 inline-flex animate-[9.6s_ease-in-out_infinite_none_floatAltA] items-center gap-1.5 rounded-full border border-[#4a4b50] bg-[#26272a] px-2.5 py-1.25 font-label text-[11px] tracking-normal text-white backdrop-blur-[8px] max-2xl:hidden">
          Comfort · Durability
        </span>
        <article className="absolute top-1.5 left-1 z-2 w-51 animate-[7.2s_ease-in-out_infinite_none_floatAltA] rounded-[20px] bg-white px-3.5 py-3 text-jet shadow-[0px_18px_36px_-18px_rgb(11_11_12/0.42)]">
          <div className="mb-1.75 flex items-center gap-2.25">
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-jet font-label text-[10px] font-medium text-white">
              ML
            </span>
            <div>
              <div className="text-[12px] leading-[1.2] font-semibold text-jet">Owner insight</div>
              <div className="font-label text-[10px] text-muted">Long-term use · Daily</div>
            </div>
          </div>
          <p className="my-0 font-label text-[12px] leading-[1.48] font-normal text-muted">
            “The details that matter most become clear through everyday use.”
          </p>
        </article>
        <div className="absolute top-[50%] left-[50%] z-3 w-59 transform-[translate(-50%,-50%)] animate-[8s_ease-in-out_infinite_none_floatMain] rounded-[20px] bg-white p-2.5 text-jet shadow-[0px_24px_50px_-20px_rgb(11_11_12/0.48)]">
          <video
            className="block h-35 w-full rounded-[14px] object-cover [filter:grayscale(1)_contrast(1.08)]"
            src={productVideo}
            autoPlay
            muted
            loop
            playsInline
          />
          <div className="flex items-end justify-between gap-2 px-1 pt-2.5 pb-0.5">
            <div>
              <div className="mb-0.75 font-label text-[13px] font-medium tracking-normal text-muted normal-case">
                Explore real experiences
              </div>
              <div className="font-display text-[19px] leading-[1.05] font-semibold text-jet">
                Beyond the first impression
              </div>
            </div>
            <span className="rounded-full bg-cherry px-2 py-1 font-label text-[11px] font-medium whitespace-nowrap text-white">
              Veyzo signals
            </span>
          </div>
        </div>
        <article className="absolute right-1 bottom-1.5 z-2 w-51 animate-[8.4s_ease-in-out_infinite_none_floatAltB] rounded-[20px] bg-white px-3.5 py-3 text-jet shadow-[0px_18px_36px_-18px_rgb(11_11_12/0.42)]">
          <div className="mb-1.75 flex items-center gap-2.25">
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-cherry font-label text-[10px] font-medium text-white">
              DO
            </span>
            <div>
              <div className="text-[12px] leading-[1.2] font-semibold text-jet">Experience note</div>
              <div className="font-label text-[10px] text-muted">Real-world context</div>
            </div>
          </div>
          <p className="my-0 font-label text-[12px] leading-[1.48] font-normal text-muted">
            “A product should be judged by how it performs beyond the first impression.”
          </p>
        </article>
      </div>
      <div className="relative z-2 flex items-center justify-between gap-4 border-t border-white/30 pt-4.5 font-label text-[11px] tracking-normal text-white max-sm:flex-col max-sm:items-start max-sm:gap-2">
        <div className="flex gap-5">
          <span>
            <strong className="font-medium text-pale">Real</strong> owner context
          </span>
          <span>
            <strong className="font-medium text-pale">Clear</strong> product signals
          </span>
        </div>
        <span>REAL EXPERIENCES · BETTER DECISIONS</span>
      </div>
    </section>
  );
}

/* Right side: sign in, create an account, or reset a password. All three stay on the page,
   so what you typed in one is still there when you come back to it. */
function AuthPanel() {
  const [view, setView] = useState('login');
  const [banner, setBanner] = useState(null);
  const panel = useRef(null);
  const timers = useRef([]);
  const navigate = useNavigate();

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (fn, wait) => timers.current.push(setTimeout(fn, wait));
  const say = (text) => setBanner({ text, bad: false });
  const refuse = (text) => setBanner({ text, bad: true });

  function show(next) {
    setBanner(null);
    setView(next);
    later(() => panel.current.querySelector('[data-view]:not([hidden]) input')?.focus({ preventScroll: true }), 120);
  }

  function enter(email, text) {
    signIn(email);
    say(text);
    later(() => navigate('/gateway?preview=1'), 650);
  }

  function login(e) {
    e.preventDefault();
    const { email, password } = e.target.elements;
    if (!email.value.trim() || !email.checkValidity()) return refuse('Please enter a valid email address.');
    if (!password.value) return refuse('Please enter your password to continue.');
    enter(email.value.trim(), 'Preview mode: credentials are not being verified. Opening the next screen…');
  }

  function register(e) {
    e.preventDefault();
    const { fullName, email, password, confirm } = e.target.elements;
    if (!fullName.value.trim()) return refuse('Please enter your full name.');
    if (!email.value.trim() || !email.checkValidity()) return refuse('Please enter a valid email address.');
    if (password.value.length < 8) return refuse('Password must be at least 8 characters long.');
    if (password.value !== confirm.value) return refuse('Passwords do not match. Please check and try again.');
    enter(email.value.trim(), 'Preview mode: no account has been created yet. Opening the next screen…');
  }

  function recover(e) {
    e.preventDefault();
    const { email } = e.target.elements;
    if (!email.value.trim() || !email.checkValidity())
      return refuse('Please enter a valid email address tied to your account.');
    say('Recovery request prepared for ' + email.value.trim() + '. Email delivery requires backend integration.');
  }

  const google = (action) => () =>
    say(`Google ${action} is a frontend placeholder. Connect your OAuth provider in the backend to activate it.`);

  return (
    <section
      className="relative flex animate-[0.72s_cubic-bezier(0.22,1,0.36,1)_1_both_panelEnter] flex-col justify-center rounded-[32px] bg-white px-10.5 py-10 [animation-delay:0.09s] max-2xl:px-7 max-2xl:py-8.5 max-sm:order-1 max-sm:px-5 max-sm:py-7"
      aria-label="Authentication"
    >
      <div ref={panel} className="mx-auto w-full max-w-97.5 sm:max-w-120">
        <div
          className="mb-4 animate-[0.25s_cubic-bezier(0.22,1,0.36,1)_1_both_formSwap] rounded-[8px] border border-transparent px-3.5 py-2.75 text-[13px] leading-[1.45] not-data-bad:border-mist not-data-bad:bg-pale not-data-bad:text-jet data-bad:border-cherry/28 data-bad:bg-transparent data-bad:text-cherry-deep"
          data-bad={banner?.bad ? '' : undefined}
          hidden={!banner}
          role="status"
          aria-live="polite"
        >
          {banner?.text}
        </div>

        <View
          open={view === 'login'}
          eyebrow="Member Access"
          title="Welcome back."
          about="Sign in to explore community signals, saved comparisons, and personal product trails."
        >
          <GoogleButton onClick={google('sign-in')}>Continue with Google</GoogleButton>
          <Divider />
          <form noValidate onSubmit={login}>
            <Field
              id="login-email"
              name="email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
            <PasswordField
              id="login-password"
              name="password"
              label="Password"
              autoComplete="current-password"
              placeholder="Enter your password"
            >
              <TextLink onClick={() => show('recovery')}>Forgot password?</TextLink>
            </PasswordField>
            <SubmitButton>Sign in</SubmitButton>
          </form>
          <Footer>
            New to Veyzo? <FooterLink onClick={() => show('register')}>Create an account</FooterLink>
          </Footer>
        </View>

        <View
          open={view === 'register'}
          eyebrow="Join the Community"
          title="Create your account."
          about="Start curating trustworthy product notes and comparing real owner outcomes."
        >
          <GoogleButton onClick={google('registration')}>Sign up with Google</GoogleButton>
          <Divider />
          <form noValidate onSubmit={register}>
            <Field
              id="reg-name"
              name="fullName"
              label="Full name"
              type="text"
              autoComplete="name"
              placeholder="Maya Lindholm"
            />
            <Field
              id="reg-email"
              name="email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
            <PasswordField
              id="reg-password"
              name="password"
              label="Password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
            <PasswordField
              id="reg-confirm"
              name="confirm"
              label="Confirm password"
              autoComplete="new-password"
              placeholder="Re-enter password"
            />
            <SubmitButton>Create account</SubmitButton>
          </form>
          <Footer>
            Already have an account? <FooterLink onClick={() => show('login')}>Sign in</FooterLink>
          </Footer>
        </View>

        <View
          open={view === 'recovery'}
          eyebrow="Account Recovery"
          title="Reset your password."
          about="Enter the email associated with your account and we will send recovery instructions once backend auth is connected."
        >
          <form noValidate onSubmit={recover}>
            <Field
              id="rec-email"
              name="email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
            <SubmitButton>Send recovery link</SubmitButton>
          </form>
          <Footer>
            Remembered your password? <FooterLink onClick={() => show('login')}>Return to sign in</FooterLink>
          </Footer>
        </View>

        <p className="mt-4.5 text-center font-label text-[12px] tracking-normal text-muted">
          Frontend preview · Authentication backend not connected
        </p>
      </div>
    </section>
  );
}

function View({ open, eyebrow, title, about, children }) {
  return (
    <div className="animate-[0.34s_cubic-bezier(0.22,1,0.36,1)_1_both_formSwap]" data-view="" hidden={!open}>
      <div className="mb-2.5 flex items-center gap-2 font-label text-[13px] font-medium tracking-normal text-cherry normal-case">
        {eyebrow}
      </div>
      <h2 className="mt-0 mb-2 font-display text-[clamp(42px,4vw,54px)] leading-[0.96] font-semibold tracking-normal text-balance whitespace-normal text-jet uppercase">
        {title}
      </h2>
      <p className="mt-0 mb-6.5 font-label text-[15px] leading-[1.5] font-normal text-muted">{about}</p>
      {children}
    </div>
  );
}

const Divider = () => (
  <div className="my-5.5 flex items-center gap-3.5 font-label text-[13px] font-medium tracking-normal text-muted normal-case before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
    OR
  </div>
);

const Footer = ({ children }) => (
  <div className="mt-5.5 border-t border-t-line pt-4.5 text-center text-[13.5px] text-muted">{children}</div>
);

const TextLink = (props) => (
  <button
    type="button"
    className="cursor-pointer border-0 border-transparent bg-transparent p-0 [font-family:inherit] text-[12.5px] font-medium text-cherry transition-[color] hover:border-transparent! hover:text-cherry-deep! hover:underline hover:underline-offset-[3px] focus-visible:rounded-[9px] aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white"
    {...props}
  />
);

const FooterLink = (props) => (
  <button
    type="button"
    className="cursor-pointer border-0 border-transparent bg-transparent p-0 [font-family:inherit] text-[13.5px] font-semibold text-cherry transition-[color] hover:border-transparent! hover:text-cherry-deep! hover:underline hover:underline-offset-[3px] focus-visible:rounded-[9px] aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white"
    {...props}
  />
);

function GoogleButton({ children, onClick }) {
  return (
    <button
      type="button"
      className="inline-flex min-h-12.5 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-mist bg-white px-4 py-3 font-label text-[14px] font-semibold text-jet [transition:background_0.2s,border-color_0.2s,transform_0.2s_cubic-bezier(0.22,1,0.36,1),box-shadow_0.2s] hover:transform-[translateY(-1px)] hover:border-jet hover:bg-pale! hover:shadow-[0px_8px_20px_-14px_rgb(11_11_12/0.3)] focus-visible:rounded-[9px] active:transform-[translateY(0px)] aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white"
      onClick={onClick}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
        />
      </svg>
      {children}
    </button>
  );
}

function SubmitButton({ children }) {
  return (
    <button
      type="submit"
      className="group/btn-primary relative mt-1.5 inline-flex min-h-12.5 w-full cursor-pointer items-center justify-center gap-2.25 overflow-hidden rounded-full border border-cherry bg-cherry px-4.5 py-3.25 font-label text-[14.5px] font-semibold text-white [transition:transform_0.22s_cubic-bezier(0.22,1,0.36,1),background_0.22s,box-shadow_0.22s] after:pointer-events-none after:absolute after:top-0 after:left-[-120%] after:h-full after:w-[65%] after:transform-[skewX(-18deg)] after:bg-transparent after:bg-[linear-gradient(105deg,transparent,rgb(255_255_255/0.18),transparent)] after:transition-[left] after:duration-650 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:transform-[translateY(-1px)] hover:border-cherry-deep! hover:bg-cherry-deep! hover:after:left-[140%] focus-visible:rounded-[9px] active:transform-[translateY(0px)] aria-pressed:border-jet aria-pressed:bg-jet"
    >
      <span>{children}</span>
      <svg
        className="transition-[transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn-primary:transform-[translateX(4px)]"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5 12h14M13 6l6 6-6 6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function Field({ id, label, ...props }) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between">
        <label className="block text-[13px] font-medium text-jet" htmlFor={id}>
          {label}
        </label>
      </div>
      <input
        className="outline-NaN w-full rounded-[12px] border border-line bg-white px-3.5 py-3 font-label text-[14px] text-jet transition-[border-color,box-shadow,background] outline-none placeholder:text-muted hover:border-smoke focus:border-jet focus:shadow-[0px_0px_0px_3px_rgb(11_11_12/0.12)]"
        id={id}
        required
        {...props}
      />
    </div>
  );
}

function PasswordField({ id, label, children, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between">
        <label className="block text-[13px] font-medium text-jet" htmlFor={id}>
          {label}
        </label>
        {children}
      </div>
      <div className="relative flex items-center">
        <input
          id={id}
          className="outline-NaN w-full rounded-[12px] border border-line bg-white py-3 pr-11 pl-3.5 font-label text-[14px] text-jet transition-[border-color,box-shadow,background] outline-none placeholder:text-muted hover:border-smoke focus:border-jet focus:shadow-[0px_0px_0px_3px_rgb(11_11_12/0.12)]"
          type={visible ? 'text' : 'password'}
          required
          {...props}
        />
        <button
          type="button"
          className="absolute right-2.5 grid size-7.5 cursor-pointer items-center justify-items-center rounded-[8px] border-0 bg-transparent text-muted transition-[color,background] hover:border-jet hover:bg-pale! hover:text-jet! focus-visible:rounded-[9px] aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible(!visible)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {visible ? (
              <path
                d="M17.94 17.94A10.94 10.94 0 0112 19c-6.5 0-10-7-10-7a18.5 18.5 0 015.06-5.94M9.9 4.24A10.4 10.4 0 0112 4c6.5 0 10 8 10 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            ) : (
              <>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
