import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Topbar from '../components/Topbar';
import { DAY, budgetOf, daysOf, inr } from '../lib/format';
import { copyText } from '../lib/clipboard';
import { recordQuery, tabRequest } from '../lib/queries';
import { read, remove, write } from '../lib/storage';
import { usePage } from '../lib/usePage';

const subtitleStyle =
  'whitespace-normal text-balance my-0 text-jet font-display text-[24px] font-semibold leading-[1.05] tracking-normal';
const tagStyle =
  'py-1 px-2.25 rounded-full bg-pale text-jet text-[11px] font-semibold data-offer:bg-[#fbe9ec] data-offer:text-cherry-deep';
const inputStyle =
  'p-3 w-full border border-mist rounded-[14px] bg-white text-jet font-label text-[14px] font-normal leading-[normal] xl:py-3.75 xl:px-4 xl:text-[16px] hover:border-smoke';
const pictureStyle =
  'grid items-center justify-items-center object-cover size-16 shrink-0 rounded-[16px] bg-jet text-white font-display text-[26px] font-bold leading-[normal]';
const PRODUCTS = {
  'Samsung Galaxy A56 5G': 'Phone',
  'iPhone 16': 'Phone',
  'MacBook Air M4': 'Laptop',
  'Sony WH-1000XM5 headphones': 'Audio',
  'Cotton linen shirt': 'Clothing',
};
const NAMES = Object.keys(PRODUCTS);

const PRIORITIES = {
  Phone: [
    'Camera',
    'Battery',
    'Performance',
    'Gaming',
    'Display',
    'Charging',
    'Storage',
    'Software updates',
    'Build quality',
    'Value for money',
  ],
  Laptop: [
    'Performance',
    'Battery life',
    'Portability',
    'Display',
    'Gaming',
    'Coding',
    'Multitasking',
    'Build quality',
  ],
  Clothing: ['Fabric', 'Comfort', 'Fit', 'Durability', 'Design', 'Price', 'Material quality'],
  Audio: ['Sound quality', 'Noise cancelling', 'Comfort', 'Battery', 'Call quality', 'Value for money'],
  Other: ['Quality', 'Durability', 'Ease of use', 'Value for money'],
};

const STEPS = ['Product', 'Budget', 'Needs', 'Community', 'Preview'];

const EMPTY = {
  step: 1,
  name: '',
  cat: 'Phone',
  variant: '',
  unsure: false,
  mode: 'max',
  min: '',
  max: 30000,
  pri: [],
  extra: [],
  more: '',
  days: '3 days',
  custom: 5,
  vis: 'Public',
  found: '',
  created: 0,
  closed: false,
  posts: [],
  helpful: [],
};

function load() {
  const saved = { ...EMPTY, ...tabRequest() };
  /* requests saved by an older version kept their own priorities in "must" */
  if (saved.must) {
    saved.extra = [...new Set([...(saved.extra || []), ...saved.must])];
    saved.pri = [...new Set([...saved.pri, ...saved.must])];
    delete saved.must;
  }
  return recordQuery(saved);
}

/* Choosing a different product keeps only the priorities you typed yourself */
const withProduct = (s, name, found = '') => ({
  ...s,
  name,
  found,
  cat: PRODUCTS[name] || s.cat,
  variant: '',
  pri: s.pri.filter((p) => s.extra.includes(p)),
});

function problem(s) {
  if (s.step === 1 && !s.name.trim()) return 'Choose or type a product first.';
  if (
    s.step === 2 &&
    s.mode !== 'none' &&
    !(+s.max > 0 && (s.mode === 'max' || (s.min !== '' && +s.min >= 0 && +s.min <= +s.max)))
  )
    return 'Enter a valid budget, with minimum no higher than maximum.';
  if (s.step === 4 && s.days === 'Custom' && !(s.custom >= 1 && s.custom <= 14 && Number.isInteger(+s.custom)))
    return 'Choose 1 to 14 whole days.';
  return '';
}

export default function Discovery() {
  usePage('ask', 'Need a suggestion · Veyzo');
  /* s is the request as typed. shown is what the page is drawn from: it catches up when you leave a field,
     so nothing jumps around while you type. */
  const [{ s, shown }, setState] = useState(() => {
    const saved = load();
    return { s: saved, shown: saved };
  });
  const [img, setImg] = useState('');
  const [error, setError] = useState('');
  const { search } = useLocation();

  useEffect(() => {
    write('sessionStorage', 'veyzo', s);
  }, [s]);

  const change = useCallback((fn) => {
    setState((old) => {
      const next = fn(old.s);
      return { s: next, shown: next };
    });
  }, []);
  const set = (patch) => change((old) => ({ ...old, ...patch }));
  const type = (patch) => setState((old) => ({ ...old, s: { ...old.s, ...patch } }));
  /* pressing any button also clears the last error */
  const act = (patch) => {
    setError('');
    set(patch);
  };

  /* the browser's own "change" event: a field was edited and then left (React's onChange fires on every key) */
  const main = useCallback(
    (node) => {
      const catchUp = () => change((old) => old);
      node.addEventListener('change', catchUp);
      return () => node.removeEventListener('change', catchUp);
    },
    [change],
  );

  function next() {
    const message = problem(s);
    setError(message);
    if (message) return set({});
    if (s.step < 5) return set({ step: s.step + 1 });
    change(() => recordQuery({ ...s, created: Date.now() }));
    window.scrollTo(0, 0);
  }

  function restart() {
    remove('sessionStorage', 'veyzo');
    change(load);
    setImg('');
    setError('');
  }

  if (s.created)
    return (
      <>
        <Topbar />
        <Community s={s} img={img} search={search} onRestart={restart} />
      </>
    );

  const Step = [ProductStep, BudgetStep, NeedsStep, CommunityStep, PreviewStep][s.step - 1];

  return (
    <>
      <Topbar />
      <main
        className="mx-auto flex w-[calc(100%_-_2*var(--spacing-edge))] shrink-0 grow flex-col pt-3 pb-edge"
        ref={main}
      >
        <Link
          className="shrink-0 self-start text-[13px] font-semibold text-white no-underline hover:underline hover:underline-offset-[6px] focus-visible:outline-white"
          to={'/gateway' + search}
        >
          ← Gateway
        </Link>
        <ol className="my-4.5 flex shrink-0 list-none gap-1.5 pl-0">
          {STEPS.map((label, i) => (
            <li
              className="grow [flex-basis:0%] border-t-3 border-[#4a4b50] pt-1.5 text-[11px] text-mist data-on:border-cherry data-on:font-semibold data-on:text-white xl:text-[13px]"
              key={label}
              data-on={i < s.step ? '' : undefined}
            >
              {i + 1}
              <span className="max-xs:hidden"> {label}</span>
            </li>
          ))}
        </ol>
        <section className="flex shrink-0 grow flex-col content-start gap-4.5 rounded-[32px] bg-white p-[clamp(18px,4vw,30px)] shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] xl:grid xl:grid-cols-[minmax(0px,1fr)_minmax(0px,1.7fr)] xl:grid-rows-[repeat(14,auto)_minmax(0px,1fr)] xl:content-stretch xl:gap-x-[clamp(32px,5vw,96px)] xl:gap-y-0 xl:p-[clamp(28px,3vw,48px)] xl:[&>*+*]:col-start-2 xl:[&>*+*:not(:last-child)]:mt-4.5 xl:[&>:nth-child(2)]:mt-0">
          <Step s={s} shown={shown} type={type} set={set} act={act} img={img} setImg={setImg} />
          <p className="my-0 max-w-[75ch] text-[13px] text-cherry-deep" role="alert">
            {error}
          </p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 xl:row-start-15 xl:self-end">
            {s.step > 1 ? <Pill onClick={() => act({ step: s.step - 1 })}>Back</Pill> : <span />}
            <button
              type="button"
              className="cursor-pointer rounded-full border border-cherry bg-cherry px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-white transition-[background,border-color] hover:border-cherry-deep hover:bg-cherry-deep xl:px-5.5 xl:py-3.5 xl:text-[15px]"
              onClick={next}
            >
              {s.step < 5 ? 'Next' : 'Create Suggestion Community'}
            </button>
          </div>
        </section>
      </main>
    </>
  );
}

/* A round button. Pass "on" for one that can be selected. */
function Pill({ on, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-full border border-mist bg-white px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-jet aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white xl:px-5.5 xl:py-3.5 xl:text-[15px] ${className}`}
      aria-pressed={on}
      {...props}
    />
  );
}

function Heading({ title, children }) {
  return (
    <div className="xl:col-start-1 xl:row-span-full">
      <h2 className="my-0 font-display text-[clamp(32px,4.6vw,44px)] leading-[0.98] font-semibold tracking-normal text-balance whitespace-normal text-jet uppercase xl:text-[clamp(52px,5.4vw,96px)] xl:leading-[0.94]">
        {title}
      </h2>
      <p className="mt-2 mb-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal text-muted xl:mt-4.5 xl:max-w-[34ch] xl:text-[18px]">
        {children}
      </p>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="grid gap-2 text-[13px] font-semibold xl:text-[14px]">
      {label}
      <input className={inputStyle} {...props} />
    </label>
  );
}

function Picture({ img, name }) {
  return img ? (
    <img className={pictureStyle} src={img} alt="Your product image" />
  ) : (
    <span className={pictureStyle} aria-hidden="true">
      {name[0] || '?'}
    </span>
  );
}

function ProductStep({ s, shown, type, set, act, img, setImg }) {
  const url = useRef(null);

  function identifyLink() {
    const link = url.current.value.toLowerCase();
    const match =
      /^https?:\/\//.test(link) &&
      NAMES.find((p) => link.includes(p.split(' ').pop() === '5G' ? 'a56' : p.split(' ')[0].toLowerCase()));
    act(
      match
        ? withProduct(s, match, 'Simulated match from your link.')
        : { found: 'We could not identify that link. Type the product name above.' },
    );
  }

  function identifyPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImg(URL.createObjectURL(file));
    const match = NAMES.find((p) => file.name.toLowerCase().includes(p.split(' ')[0].toLowerCase()));
    set(
      match
        ? withProduct(s, match, 'Simulated match based on the file name. Please confirm.')
        : { found: 'We could not identify this image. Type the product name above.' },
    );
  }

  return (
    <>
      <Heading title="What are you thinking of buying?">
        Let's start with the product you're considering. We'll help you understand whether it's worth it.
      </Heading>
      <div className="grid grid-cols-[1fr_1fr] gap-3 max-xs:grid-cols-[1fr]">
        <div className="col-span-full grid content-start gap-2.5 rounded-[22px] bg-pale p-4">
          <Field
            label="🔍 Search by product name"
            type="search"
            value={s.name}
            onChange={(e) => type(withProduct(s, e.target.value))}
            list="pl"
            placeholder="Try Samsung Galaxy A56 5G"
          />
          <datalist id="pl">
            {NAMES.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          <div className="flex flex-wrap items-center gap-2">
            {NAMES.map((p) => (
              <Pill key={p} on={shown.name === p} onClick={() => act(withProduct(s, p))}>
                {p}
              </Pill>
            ))}
          </div>
        </div>
        <label className="grid cursor-pointer content-start gap-2.5 rounded-[22px] border-[1.5px] border-dashed border-smoke bg-pale p-4 text-center hover:border-cherry">
          {img ? (
            <img className="m-auto max-h-22.5" src={img} alt="Uploaded preview" />
          ) : (
            <>
              <b>Upload a product image</b>Choose a photo
            </>
          )}
          <input
            className="w-full rounded-[14px] border border-mist bg-white p-3 font-label text-[14px] leading-[normal] font-normal text-jet hover:border-smoke"
            type="file"
            accept="image/*"
            onChange={identifyPhoto}
          />
        </label>
        <div className="grid content-start gap-2.5 rounded-[22px] bg-pale p-4">
          <label className="grid gap-2 text-[13px] font-semibold xl:text-[14px]">
            Paste a product URL
            <input className={inputStyle} ref={url} type="url" placeholder="https://…" />
          </label>
          <Pill onClick={identifyLink}>Identify from link</Pill>
        </div>
      </div>
      {shown.found && (
        <p className="my-0 max-w-[75ch] text-[12px] text-muted" role="status">
          {shown.found}
        </p>
      )}
      {shown.name && (
        <div className="grid content-start gap-2.5 rounded-[22px] bg-pale p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Picture img={img} name={shown.name} />
            <div>
              <b>{shown.name}</b>
              <p className="my-0 max-w-[75ch] text-[12px] text-muted">
                Confirm this is your product, or edit the name above.
              </p>
            </div>
          </div>
          <label className="grid gap-2 text-[13px] font-semibold xl:text-[14px]">
            Category
            <select
              className="w-full rounded-[14px] border-mist bg-white p-3 font-label text-[14px] leading-[normal] font-normal text-jet hover:border-smoke xl:px-4 xl:py-3.75 xl:text-[16px]"
              value={shown.cat}
              onChange={(e) => set({ cat: e.target.value })}
            >
              {Object.keys(PRIORITIES).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {!s.unsure && (
            <Field
              label="Exact variant"
              type="text"
              value={s.variant}
              onChange={(e) => type({ variant: e.target.value })}
              placeholder="e.g. 8 GB RAM, 256 GB storage"
            />
          )}
          <div className="flex flex-wrap items-center gap-2">
            {shown.name === 'Samsung Galaxy A56 5G' && (
              <Pill onClick={() => act({ variant: '8 GB RAM, 256 GB storage', unsure: false })}>8 GB RAM, 256 GB</Pill>
            )}
            <Pill on={s.unsure} onClick={() => act({ unsure: !s.unsure })}>
              I'm not sure about the variant
            </Pill>
          </div>
        </div>
      )}
    </>
  );
}

const MODES = [
  ['max', 'Maximum'],
  ['range', 'Price range'],
  ['none', 'No fixed budget'],
];

function BudgetStep({ s, shown, type, act }) {
  return (
    <>
      <Heading title="What's your budget?">Let's keep your options realistic.</Heading>
      <div className="flex flex-wrap items-center gap-2">
        {MODES.map(([mode, label]) => (
          <Pill key={mode} on={s.mode === mode} onClick={() => act({ mode })}>
            {label}
          </Pill>
        ))}
      </div>
      {s.mode === 'none' ? (
        <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal xl:text-[clamp(20px,2vw,30px)]">
          We will not limit suggestions by price.
        </p>
      ) : (
        <>
          {s.mode === 'range' && (
            <Field
              label="Minimum (₹)"
              type="number"
              min="0"
              value={s.min}
              onChange={(e) => type({ min: e.target.value })}
            />
          )}
          <Field
            label="Maximum (₹)"
            type="number"
            min="1"
            value={s.max}
            onChange={(e) => type({ max: e.target.value })}
          />
          <input
            className="w-full rounded-[14px] border-0 bg-transparent px-0 py-3 font-label text-[14px] leading-[normal] font-normal text-jet accent-cherry"
            type="range"
            min="500"
            max="200000"
            step="500"
            value={s.max}
            onChange={(e) => type({ max: e.target.value })}
            aria-label="Maximum budget slider"
          />
          <div className="flex flex-wrap items-center gap-2 xl:grid xl:grid-cols-[repeat(5,1fr)]">
            {[2000, 15000, 30000, 60000, 120000].map((n) => (
              <Pill key={n} className="xl:min-h-16 xl:px-1!" on={+shown.max === n} onClick={() => act({ max: n })}>
                {inr(n)}
              </Pill>
            ))}
          </div>
          <h3 className="my-0 font-display text-[24px] leading-[1.05] font-semibold tracking-normal text-balance whitespace-normal text-jet xl:text-[clamp(48px,6vw,104px)] xl:leading-[1]">
            {budgetOf(s)}
          </h3>
        </>
      )}
    </>
  );
}

function NeedsStep({ s, type, act }) {
  const must = useRef(null);
  const toggle = (p) => act({ pri: s.pri.includes(p) ? s.pri.filter((x) => x !== p) : [...s.pri, p] });
  const remove = (p) => act({ extra: s.extra.filter((x) => x !== p), pri: s.pri.filter((x) => x !== p) });

  function add() {
    const text = must.current.value.trim();
    must.current.value = '';
    if (!text) return act({});
    const hit = [...PRIORITIES[s.cat], ...s.extra].find((x) => x.toLowerCase() === text.toLowerCase());
    const name = hit || text;
    act({ extra: hit ? s.extra : [...s.extra, text], pri: s.pri.includes(name) ? s.pri : [...s.pri, name] });
  }

  return (
    <>
      <Heading title="What matters most to you?">Tell us what you expect from this product.</Heading>
      <h3 className={subtitleStyle}>What matters to me</h3>
      <div className="flex flex-wrap items-center gap-2">
        {PRIORITIES[s.cat].map((p) => (
          <Pill key={p} on={s.pri.includes(p)} onClick={() => toggle(p)}>
            {p}
          </Pill>
        ))}
        {s.extra.map((p) => (
          <span key={p} className="inline-flex">
            <button
              className="cursor-pointer rounded-tl-full rounded-bl-full border border-mist bg-white px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-jet aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white xl:px-5.5 xl:py-3.5 xl:text-[15px]"
              type="button"
              aria-pressed={s.pri.includes(p)}
              onClick={() => toggle(p)}
            >
              {p}
            </button>
            <button
              className="cursor-pointer rounded-tr-full rounded-br-full border-t border-r border-b border-l-0 border-t-mist border-r-mist border-b-mist bg-white p-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-t-jet hover:border-r-jet hover:border-b-jet aria-pressed:border-t-jet aria-pressed:border-r-jet aria-pressed:border-b-jet aria-pressed:bg-jet aria-pressed:text-white xl:p-3.5 xl:text-[15px]"
              type="button"
              aria-label={'Remove ' + p}
              onClick={() => remove(p)}
            >
              ✕
            </button>
          </span>
        ))}
      </div>
      <h3 className={subtitleStyle}>Others</h3>
      <div className="flex flex-wrap items-center gap-2">
        <input
          className={inputStyle}
          ref={must}

          style={{ flex: 1, width: 'auto' }}
          aria-label="Add your own priority"
          placeholder="e.g. 5G support"
          maxLength={40}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
        />
        <Pill onClick={add}>Add</Pill>
      </div>
      <label className="grid gap-2 text-[13px] font-semibold xl:text-[14px]">
        Anything else we should know?
        <textarea
          className="w-full resize-y rounded-[14px] border-mist bg-white p-3 font-label text-[14px] leading-[normal] font-normal text-jet hover:border-smoke xl:min-h-[20vh] xl:px-4 xl:py-3.75 xl:text-[16px]"
          rows="3"
          placeholder="I want a good camera for travel photos and all-day battery."
          value={s.more}
          onChange={(e) => type({ more: e.target.value })}
        />
      </label>
    </>
  );
}

const VISIBILITY = [
  ['Public', 'Other Veyzo users can discover the request through Write a Review.'],
  ['Link-only', 'Anyone with the community link can participate.'],
  ['Invite-only', 'Only invited participants can access the community.'],
];

function CommunityStep({ s, type, act }) {
  return (
    <>
      <Heading title="Let's bring real experiences together.">
        Choose how long your suggestion community should stay open and who can participate.
      </Heading>
      <h3 className={subtitleStyle}>Duration</h3>
      <div className="flex flex-wrap items-center gap-2">
        {['24 hours', '3 days', '7 days', 'Custom'].map((days) => (
          <Pill key={days} on={s.days === days} onClick={() => act({ days })}>
            {days}
          </Pill>
        ))}
      </div>
      {s.days === 'Custom' && (
        <Field
          label="Days (1 to 14)"
          type="number"
          min="1"
          max="14"
          value={s.custom}
          onChange={(e) => type({ custom: e.target.value })}
        />
      )}
      <h3 className={subtitleStyle}>Visibility</h3>
      {VISIBILITY.map(([vis, about]) => (
        <Pill key={vis} className="xl:min-h-[11vh]" on={s.vis === vis} onClick={() => act({ vis })}>
          <b>{vis}</b>
          <br />
          {about}
        </Pill>
      ))}
      <p className="my-0 max-w-[75ch] text-[12px] text-muted">Prototype settings: access is not enforced.</p>
    </>
  );
}

function PreviewStep({ s, act, img }) {
  const rows = [
    [
      'product',
      <div className="flex flex-wrap items-center gap-2">
        <Picture img={img} name={s.name} />
        <div>
          <b>{s.name}</b>
          <p className="my-0 max-w-[75ch]">{s.unsure ? 'Variant not sure' : s.variant || 'No variant given'}</p>
        </div>
      </div>,
    ],
    ['budget', <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal">{budgetOf(s)}</p>],
    [
      'needs',
      <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal">
        Priorities: {s.pri.join(', ') || 'None'}
        <br />
        {s.more}
      </p>,
    ],
    [
      'community settings',
      <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal">
        {s.days === 'Custom' ? s.custom + ' days' : s.days} · {s.vis}
      </p>,
    ],
  ];
  return (
    <>
      <Heading title="Check your request">Edit anything before creating the community.</Heading>
      {rows.map(([label, content], i) => (
        <div key={label} className="grid content-start gap-2.5 rounded-[22px] bg-pale p-4">
          {content}
          <div>
            <Pill onClick={() => act({ step: i + 1 })}>Edit {label}</Pill>
          </div>
        </div>
      ))}
    </>
  );
}

function Community({ s, img, search, onRestart }) {
  const [share, setShare] = useState('');
  const end = s.created + daysOf(s) * DAY;
  /* closing the community from inside its chat ends it early */
  const ends = read('localStorage', 'veyzoReviews', {}).ends || {};
  const stop = Math.min(end, ends['own' + s.created] || end);
  const closed = s.closed || Date.now() >= stop;
  const left = Math.max(0, stop - Date.now());
  const sample = s.name === 'Samsung Galaxy A56 5G';
  const owners = (sample ? 1 : 0) + s.posts.filter((p) => p.type === 'First-hand review').length;

  async function copy() {
    const link = window.location.href;
    setShare(
      (await copyText(link))
        ? 'Link copied. This prototype link works only in this browser.'
        : 'Copy this link: ' + link,
    );
  }

  return (
    <main className="mx-auto flex w-[calc(100%_-_2*var(--spacing-edge))] shrink-0 grow flex-col pt-3 pb-edge xl:grid xl:grid-cols-[1fr_1fr] xl:grid-rows-[auto_1fr] xl:gap-x-4 xl:gap-y-0">
      <Link
        className="group/to-gateway mb-3.5 inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white bg-transparent px-4.5 py-2.5 text-[13px] font-semibold text-white no-underline transition-[background,color] hover:bg-white hover:text-jet focus-visible:bg-white focus-visible:text-jet focus-visible:outline-white xl:col-span-full xl:justify-self-start"
        to={'/gateway' + search}
      >
        <span
          className="transition-[transform] group-hover/to-gateway:transform-[translateX(-4px)] motion-reduce:transition-none"
          aria-hidden="true"
        >
          ←
        </span>{' '}
        Back to Gateway
      </Link>
      <section className="grid shrink-0 content-start gap-4.5 rounded-[32px] bg-white p-[clamp(18px,4vw,30px)] shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] xl:grid-rows-[auto_auto_auto_1fr] xl:gap-6 xl:p-[clamp(28px,3vw,48px)] xl:text-[18px] xl:leading-[1.6]">
        <div className="flex flex-wrap items-center gap-2 xl:text-[clamp(18px,1.6vw,26px)]">
          <Picture img={img} name={s.name} />
          <h2 className="my-0 font-display text-[clamp(32px,4.6vw,44px)] leading-[0.98] font-semibold tracking-normal text-balance whitespace-normal text-jet uppercase xl:text-[clamp(44px,5vw,88px)] xl:leading-[0.94]">
            {s.name}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 xl:text-[clamp(18px,1.6vw,26px)]">
          <span className={tagStyle}>{closed ? 'Closed' : 'Open'}</span>
          <span>
            {closed
              ? 'This community has closed.'
              : `Closes in ${Math.floor(left / DAY)}d ${Math.floor(left / 36e5) % 24}h`}
          </span>
          <span className={tagStyle}>{s.vis}</span>
        </div>
        <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal xl:text-[clamp(18px,1.6vw,26px)]">
          Budget: {budgetOf(s)}
          <br />
          Priorities: {s.pri.join(', ') || 'None'}
        </p>
        <div className="grid grid-cols-[1fr_1fr] gap-2.5 xl:self-end">
          <button
            className="cursor-pointer rounded-full border border-mist bg-white px-4 py-2.75 text-center font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-jet aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white xl:px-5.5 xl:py-3.5 xl:text-[15px]"
            type="button"
            onClick={copy}
          >
            Share: Copy Link
          </button>
          <Link
            className="cursor-pointer rounded-full border border-cherry bg-cherry px-4 py-2.75 text-center font-label text-[13px] leading-[normal] font-semibold text-white no-underline transition-[background,border-color] hover:border-cherry-deep hover:bg-cherry-deep xl:px-5.5 xl:py-3.5 xl:text-[15px]"
            to={`/review/g/mine${search}`}
          >
            Open Community
          </Link>
        </div>
        {closed && <Pill onClick={onRestart}>Start new request</Pill>}
        <p role="status" className="my-0 max-w-[75ch] text-[12px] text-muted">
          {share}
        </p>
      </section>
      <section className="mt-3 grid shrink-0 grow content-start gap-4.5 rounded-[32px] bg-jet p-[clamp(18px,4vw,30px)] text-white shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] xl:mt-0 xl:gap-6 xl:p-[clamp(28px,3vw,48px)] xl:text-[18px] xl:leading-[1.6]">
        <p className="my-0 max-w-[75ch] text-[12px] text-mist">Sample assessment, not real AI analysis</p>
        <h2 className="my-0 font-display text-[clamp(42px,7vw,68px)] leading-[0.96] font-semibold tracking-normal text-balance whitespace-normal text-white uppercase xl:text-[clamp(44px,5vw,88px)] xl:leading-[0.94]">
          {owners > 1 && sample ? 'CONSIDER' : 'INSUFFICIENT EVIDENCE'}
        </h2>
        {closed && <b>Final summary</b>}
        {sample ? (
          <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal xl:text-[clamp(18px,1.6vw,26px)]">
            <b>For:</b> one owner reports full-day battery and good daylight photos.
            <br />
            <b>Against:</b> the same owner reports some blurry low-light photos.
            <br />
            <b>Your priorities:</b> only camera and battery are covered by the sample review.
          </p>
        ) : (
          <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal xl:text-[clamp(18px,1.6vw,26px)]">
            No sample evidence exists for this product.
          </p>
        )}
      </section>
    </main>
  );
}
