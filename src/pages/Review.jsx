import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Chat from '../chat/Chat';
import { getPrefs } from '../lib/account';
import { GROUPS, INVITES, LATER, inviteState, isOwnId, ownGroup, ownPublicRequest } from '../lib/communities';
import { usePage } from '../lib/usePage';
import { useStore } from '../lib/useStore';

const nameStyle =
  'whitespace-normal text-balance my-0 text-jet font-display text-[27px] font-semibold leading-[1.05] tracking-normal xl:text-[clamp(40px,4.2vw,72px)] xl:leading-[0.95]';
const cardStyle =
  'grid content-start p-[clamp(18px,4vw,30px)] min-w-0 gap-4.5 grow grid-rows-[auto_auto_auto_1fr] rounded-[32px] bg-white shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] animate-[0.25s_ease_1_both_in] [flex-basis:290px] xl:p-[clamp(28px,3vw,48px)] motion-reduce:animate-none';
/* Addresses: /review, /review/inv, /review/g/<community>, /review/g/<community>/LINEN for a shared link */
export default function Review() {
  usePage(
    'review',
    'Write a review · Veyzo',
    'width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content',
  );
  const [view, id, key] = useParams()['*'].split('/');
  const { search } = useLocation();
  const navigate = useNavigate();
  const [store, update, latest] = useStore();
  const [refreshed, setRefreshed] = useState(false);
  const [version, recheck] = useReducer((n) => n + 1, 0);
  const groups = refreshed ? [...GROUPS, LATER] : GROUPS;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, id]);

  /* a community may have been deleted in another tab, or just before the browser's Back button was used */
  useEffect(() => {
    window.addEventListener('storage', recheck);
    window.addEventListener('pageshow', recheck);
    return () => {
      window.removeEventListener('storage', recheck);
      window.removeEventListener('pageshow', recheck);
    };
  }, []);

  /* opening the shared link of a link-only community */
  useEffect(() => {
    if (key === 'LINEN')
      update((s) => {
        s.code = true;
      });
  }, [key, update]);

  const own = isOwnId(id);
  const group = useMemo(() => {
    if (view !== 'g') return null;
    if (!own) return groups.find((g) => g.id === id);
    const mine = ownGroup(id);
    return mine && { ...mine, home: mine.home || key === 'q' };
  }, [view, id, key, own, refreshed, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const allowed =
    group &&
    (own ||
      group.vis === 'Public' ||
      store.inv[id] === 'Accepted' ||
      (group.vis === 'Link-only' && (store.code || key === 'LINEN')));

  const leave = useCallback(() => {
    if (own) navigate((group.home ? '/gateway' : '/discovery') + search);
    else navigate((group.vis === 'Public' ? '/review/temp' : '/review/inv') + search);
  }, [own, group, navigate, search]);

  if (allowed)
    return (
      <>
        <Topbar inChat />
        <Chat key={group.id} group={group} store={store} update={update} latest={latest} onBack={leave} />
      </>
    );

  const tab = view === 'g' || view === 'inv' ? view : 'temp';
  const pending = getPrefs().invites ? INVITES.filter((i) => inviteState(store, i) === 'Pending').length : 0;

  return (
    <>
      <Topbar />
      <main className="mx-auto flex w-[calc(100%_-_2*var(--spacing-edge))] shrink-0 grow flex-col pt-3 pb-edge">
        <Link
          className="shrink-0 self-start text-[13px] font-semibold text-white no-underline hover:underline hover:underline-offset-[6px] focus-visible:outline-white data-on:bg-cherry"
          to={'/gateway' + search}
        >
          ← Choose another experience
        </Link>
        <h1 className="mt-5 mb-2 shrink-0 font-display text-[clamp(44px,7vw,76px)] leading-[0.96] font-semibold tracking-normal text-balance whitespace-normal text-white uppercase">
          Share your experience
        </h1>
        <p className="shrink-0 text-[12px] text-mist">
          Prototype: all communities, people and reviews shown are samples or your own local entries.
        </p>
        <nav className="my-4.5 flex shrink-0 flex-wrap items-center gap-2">
          <Tab to={'/review/temp' + search} on={tab !== 'inv'}>
            Temporary groups
          </Tab>
          <Tab to={'/review/inv' + search} on={tab === 'inv'}>
            Invitations{pending ? ' (' + pending + ')' : ''}
          </Tab>
        </nav>
        {tab === 'temp' && <PublicGroups groups={groups} refreshed={refreshed} onRefresh={() => setRefreshed(true)} />}
        {tab === 'inv' && <Invitations store={store} update={update} />}
        {tab === 'g' &&
          (own ? (
            <Unavailable
              text="This community was deleted or is not saved in this browser."
              to={'/gateway' + search}
              label="Back to My Queries"
            />
          ) : (
            <Unavailable
              text="This community needs an accepted invitation or its shared link."
              to={'/review/inv' + search}
              label="View invitations"
            />
          ))}
      </main>
    </>
  );
}

function Tab({ on, ...props }) {
  return (
    <Link
      className="grow [flex-basis:0%] cursor-pointer rounded-full border border-[#6b6d73] bg-transparent px-4 py-2.75 text-center font-label text-[13px] leading-[normal] font-semibold text-white no-underline transition-[background,border-color] hover:border-white focus-visible:outline-white data-on:border-white data-on:bg-white data-on:text-jet"
      data-on={on ? '' : undefined}
      {...props}
    />
  );
}

/* Cherry when offer is set */
function Tag({ offer, children }) {
  return (
    <span
      className="justify-self-start rounded-full bg-pale px-2.25 py-1 text-[11px] font-semibold text-jet data-offer:bg-[#fbe9ec] data-offer:text-cherry-deep"
      data-offer={offer ? '' : undefined}
    >
      {children}
    </span>
  );
}

function Unavailable({ text, to, label }) {
  return (
    <section className="grid shrink-0 grow animate-[0.25s_ease_1_both_in] content-center justify-center justify-items-center gap-4.5 rounded-[32px] bg-white p-[clamp(18px,4vw,30px)] text-center text-[clamp(18px,1.8vw,26px)] shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] motion-reduce:animate-none xl:p-[clamp(28px,3vw,48px)]">
      <p className="my-0 max-w-[75ch] [font-family:inherit] font-[inherit] leading-[1.5] text-[inherit]">{text}</p>
      <Link
        className="cursor-pointer justify-self-center rounded-full border border-mist bg-white px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet no-underline transition-[background,border-color] hover:border-jet data-on:bg-cherry data-on:text-white"
        to={to}
      >
        {label}
      </Link>
    </section>
  );
}

const CATEGORIES = ['All', 'Phone', 'Laptop', 'Audio', 'Clothing'];

function PublicGroups({ groups, refreshed, onRefresh }) {
  const [text, setText] = useState('');
  const [cat, setCat] = useState('All');
  const [busy, setBusy] = useState(false);
  const { search } = useLocation();
  const mine = ownPublicRequest();
  const match = (name, c) => name.toLowerCase().includes(text.toLowerCase()) && (cat === 'All' || c === cat);
  const list = groups.filter((g) => g.vis === 'Public' && match(g.product, g.cat));
  const showMine = mine && match(mine.name, mine.cat);

  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => {
      setBusy(false);
      onRefresh();
    }, 700);
    return () => clearTimeout(timer);
  }, [busy]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <input
          className="w-full rounded-[14px] border border-mist bg-white p-3 font-label text-[14px] leading-[normal] font-normal text-jet hover:border-smoke xl:px-4.5 xl:py-3.75 xl:text-[16px]"
          type="search"
          aria-label="Search products"
          placeholder="Search products"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ flex: 1, width: 'auto' }}
        />
        <select
          className="w-full rounded-[14px] border-mist bg-white p-3 font-label text-[14px] leading-[normal] font-normal text-jet hover:border-smoke xl:px-4.5 xl:py-3.75 xl:text-[16px]"
          aria-label="Category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          style={{ width: 'auto' }}
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2" style={{ margin: '12px 0' }}>
        <button
          type="button"
          className="group/refresh inline-flex cursor-pointer items-center gap-1.75 rounded-full border border-white bg-transparent px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-white transition-[background,border-color] hover:border-white! hover:bg-white! hover:text-jet! disabled:cursor-default disabled:opacity-50 aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white"
          data-spin={busy ? '' : undefined}
          disabled={busy}
          title="Refresh requests"
          aria-label="Refresh requests"
          onClick={() => setBusy(true)}
        >
          <svg
            className="size-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] group-data-spin/refresh:animate-[0.7s_linear_infinite_none_spin] motion-reduce:group-data-spin/refresh:animate-none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" />
          </svg>
          Refresh
        </button>
        <span className="text-[12px] text-white" role="status">
          {refreshed ? 'Sample list refreshed.' : ''}
        </span>
      </div>
      <div className="flex shrink-0 grow grid-cols-[repeat(auto-fill,minmax(260px,1fr))] flex-wrap gap-3">
        {showMine && (
          <section className={cardStyle}>
            <Tag>Your request</Tag>
            <h3 className={nameStyle}>{mine.name}</h3>
            <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal xl:text-[18px]">
              {mine.more || mine.pri.join(', ')}
            </p>
            <Link
              className="mt-auto cursor-pointer self-end justify-self-start rounded-full border border-mist bg-white px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet no-underline transition-[background,border-color] hover:border-jet data-on:bg-cherry data-on:text-white"
              to={'/discovery' + search}
            >
              Open your community
            </Link>
          </section>
        )}
        {list.map((g) => (
          <section key={g.id} className={cardStyle}>
            <div className="flex flex-wrap items-center gap-2">
              <Tag>Temporary · Public</Tag>
            </div>
            <h3 className={nameStyle}>{g.product}</h3>
            <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal xl:text-[18px]">
              {g.budget}
              <br />
              {g.needs}
            </p>
            <Link
              className="mt-auto cursor-pointer self-end justify-self-start rounded-full border border-cherry bg-cherry px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-white no-underline transition-[background,border-color] hover:border-cherry-deep hover:bg-cherry-deep"
              to={`/review/g/${g.id}${search}`}
            >
              Join community
            </Link>
          </section>
        ))}
        {!list.length && (
          <p className="my-0 grid min-w-0 grow [flex-basis:290px] content-center justify-center rounded-[22px] bg-white p-5.5 text-center text-[clamp(18px,1.8vw,26px)]">
            No public requests match your search.
          </p>
        )}
      </div>
    </>
  );
}

function Invitations({ store, update }) {
  const { search } = useLocation();
  const answer = (id, state) =>
    update((s) => {
      if (state) s.inv[id] = state;
      else delete s.inv[id];
    });

  return (
    <div className="flex shrink-0 grow grid-cols-[repeat(auto-fill,minmax(260px,1fr))] flex-wrap gap-3">
      {INVITES.map((invite) => {
        const g = GROUPS.find((x) => x.id === invite.id);
        const state = inviteState(store, invite);
        return (
          <section key={invite.id} className={cardStyle}>
            <Tag offer={state !== 'Accepted'}>{state}</Tag>
            <h3 className="my-0 font-display text-[27px] leading-[1.05] font-semibold tracking-normal text-balance whitespace-normal text-jet xl:text-[clamp(32px,3vw,48px)]">
              {g.product}
            </h3>
            <p className="my-0 max-w-[75ch] font-label text-[16px] leading-[1.5] font-normal xl:text-[18px]">
              {g.variant}
              <br />
              {g.budget}
              <br />
              {g.needs}
            </p>
            <details>
              <summary>Inspect message</summary>
              <p className="my-0 max-w-[75ch]">{g.msg}</p>
            </details>
            <div className="flex flex-wrap items-center gap-2 self-end">
              {state === 'Pending' && (
                <>
                  <button
                    type="button"
                    className="cursor-pointer rounded-full border border-cherry bg-cherry px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-white transition-[background,border-color] hover:border-cherry-deep hover:bg-cherry-deep"
                    onClick={() => answer(g.id, 'Accepted')}
                  >
                    Accept
                  </button>
                  <PlainButton onClick={() => answer(g.id, 'Declined')}>Decline</PlainButton>
                </>
              )}
              {state === 'Accepted' && (
                <Link
                  className="mt-auto cursor-pointer justify-self-start rounded-full border border-mist bg-white px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet no-underline transition-[background,border-color] hover:border-jet data-on:bg-cherry data-on:text-white"
                  to={`/review/g/${g.id}${search}`}
                >
                  Contribute
                </Link>
              )}
              {(state === 'Expired' || state === 'Declined') && (
                <span className="text-[12px] text-muted">
                  {state === 'Expired' ? 'This invitation has closed.' : 'You declined.'}
                </span>
              )}
              {state === 'Declined' && <PlainButton onClick={() => answer(g.id, null)}>Undo</PlainButton>}
            </div>
          </section>
        );
      })}
    </div>
  );
}

const PlainButton = (props) => (
  <button
    className="cursor-pointer rounded-full border border-mist bg-white px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-jet aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white"
    type="button"
    {...props}
  />
);
