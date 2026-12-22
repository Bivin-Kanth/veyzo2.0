/* Community chat, laid out like a group chat.
   Every option opens as a dropdown next to what was pressed; nothing opens in a separate window.
   Everything is stored in this browser only. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { displayName } from '../lib/account';
import { findReview, isClosed, membersOf, textOf, timeLeft, wantsReplyAlerts } from '../lib/chat';
import { copyText } from '../lib/clipboard';
import { eligibility, openCommunity } from '../lib/communities';
import { shrinkPhoto } from '../lib/image';
import ChatIcon from './ChatIcon';
import Composer from './Composer';
import Dropdown from './Dropdown';
import Message, { SystemNote } from './Message';
import {
  Ask,
  AttachMenu,
  EmojiGrid,
  GroupInfo,
  GroupMenu,
  MessageMenu,
  QuickReactions,
  RequestText,
  ReviewDetails,
  ShareCard,
  Starred,
  Summary,
} from './menus';
import { useGestures } from './useGestures';

/* The first visit creates the chat, then the room opens */
export default function Chat({ store, update, group, ...rest }) {
  const ready = !!store.chat?.[group.id] && !!store.ends?.[group.id];
  useLayoutEffect(() => {
    if (!ready) update((s) => openCommunity(s, group));
  }, [ready, update, group]);
  return ready && <Room store={store} update={update} group={group} {...rest} />;
}

const EMPTY = { text: '', reply: null, editing: null, photo: '', mode: '' };
const PANELS = ['full', 'ai', 'groupInfo', 'starred', 'review', 'share', 'askEnd', 'askDelete', 'emoji'];
const TITLES = {
  message: 'Message options',
  react: 'React',
  more: 'Group options',
  attach: 'Attach',
  emoji: 'Emoji',
  ai: 'AI Summary',
  full: 'Seeker’s request',
  groupInfo: 'Group info',
  starred: 'Starred messages',
  review: 'Review details',
  share: 'Share group',
  askEnd: 'Close this group now? Its history becomes read-only.',
  askDelete: 'Delete this message?',
};

function IconButton({ icon, label, ...props }) {
  return (
    <button
      type="button"
      className="grid size-10.5 shrink-0 cursor-pointer items-center justify-items-center rounded-full border-0 bg-transparent p-0 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:bg-pale aria-expanded:bg-pale"
      aria-label={label}
      title={label}
      {...props}
    >
      <ChatIcon name={icon} />
    </button>
  );
}

/* The same, a little narrower on phones, for the row at the top */
function BarButton({ icon, label, ...props }) {
  return (
    <button
      type="button"
      className="grid size-10.5 shrink-0 cursor-pointer items-center justify-items-center rounded-full border-0 bg-transparent p-0 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:bg-pale aria-expanded:bg-pale max-xs:w-9.5 max-xs:text-[11px]"
      aria-label={label}
      title={label}
      {...props}
    >
      <ChatIcon name={icon} />
    </button>
  );
}

function Room({ group, store, update, latest, onBack }) {
  const [draft, setDraft] = useState(EMPTY);
  const [menu, setMenu] = useState(null); // { name, at, from, point, id, ... }
  const [toast, setToast] = useState({ text: '', show: false });
  const [searching, setSearching] = useState(false);
  const [find, setFind] = useState({ term: '', hits: [], at: 0 });
  const [flash, setFlash] = useState('');
  const [fresh, setFresh] = useState('');
  const [nearEnd, setNearEnd] = useState(true);
  const [, tick] = useState(0);

  const room = useRef(null);
  const log = useRef(null);
  const box = useRef(null);
  const form = useRef(null);
  const file = useRef(null);
  const query = useRef(null);
  const timers = useRef({});
  const toEnd = useRef(true);
  const here = useRef(true);

  const messages = store.chat[group.id];
  const members = membersOf(store, group);
  const closed = isClosed(store, group);
  const muted = !!store.muted?.[group.id];
  const message = (id) => latest().chat[group.id].find((m) => m.id === id);

  /* ---- small helpers ---- */
  const say = useCallback((text) => {
    clearTimeout(timers.current.toast);
    setToast({ text, show: true });
    timers.current.toast = setTimeout(() => setToast((t) => ({ ...t, show: false })), 3500);
  }, []);

  /* change(messages, store) edits a copy of what is saved. end: jump to the newest message afterwards. */
  function save(change, end = false) {
    if (end) toEnd.current = true;
    const saved = update((s) => change(s.chat[group.id], s));
    if (!saved) say('This browser’s storage is full, so new messages may be lost on reload.');
  }
  const stamp = () => ({ id: 'm' + Date.now(), at: Date.now() });
  const patch = (change) => setDraft((d) => ({ ...d, ...change }));
  const focusText = () => box.current.focus();

  /* ---- dropdowns ---- */
  const opener = useRef(null);
  opener.current = menu?.from;
  const closeMenu = useCallback((refocus) => {
    if (refocus === true && opener.current?.isConnected) opener.current.focus({ preventScroll: true });
    setMenu(null);
  }, []);
  const openMenu = (name, more) => setMenu((open) => ({ ...open, point: undefined, ...more, name }));
  /* what a button needs to open a dropdown, and to close it when pressed again */
  const opens = (name, at = name, id) => ({
    'aria-expanded': menu?.at === at,
    onClick: (e) => (menu?.at === at ? closeMenu(true) : openMenu(name, { at, id, from: e.currentTarget })),
  });
  /* for choices inside a dropdown: close it, then do the work (unless the group closed meanwhile) */
  const choice =
    (work, { refocus = true, open = false } = {}) =>
    (...args) => {
      closeMenu(refocus);
      if (open && isClosed(latest(), group)) return tick((n) => n + 1);
      return work(...args);
    };

  /* ---- finding messages ---- */
  function jump(id) {
    const node = document.getElementById(id);
    if (!node) return;
    node.scrollIntoView({ block: 'center' });
    setFlash(id);
    clearTimeout(timers.current.flash);
    timers.current.flash = setTimeout(() => setFlash(''), 1200);
  }
  function lookUp(value) {
    const term = value.trim();
    const wanted = term.toLowerCase();
    const hits = term
      ? messages
          .filter((m) => !m.deleted && m.kind !== 'System' && textOf(store, m).toLowerCase().includes(wanted))
          .map((m) => m.id)
      : [];
    setFind({ term, hits, at: hits.length - 1 });
    if (hits.length) jump(hits.at(-1));
  }
  function stepTo(by) {
    if (!find.hits.length) return;
    const at = (find.at + by + find.hits.length) % find.hits.length;
    setFind({ ...find, at });
    jump(find.hits[at]);
  }
  function stopSearch() {
    setSearching(false);
    setFlash('');
    setFind({ term: '', hits: [], at: 0 });
    query.current.value = '';
  }

  /* ---- writing ---- */
  const clearTarget = (d) => ({ ...d, text: d.editing ? '' : d.text, reply: null, editing: null });
  function setMode(mode) {
    patch({ mode });
    if (!mode) form.current.querySelectorAll('fieldset input:not([readonly])').forEach((i) => (i.value = ''));
  }
  function startReply(id) {
    const m = message(id);
    if (!m || m.deleted || isClosed(latest(), group)) return;
    setDraft((d) => ({ ...clearTarget(d), reply: id }));
    focusText();
  }
  async function takePhoto(chosen) {
    if (!chosen) return;
    if (!chosen.type.startsWith('image/')) return say('Choose an image file.');
    try {
      const photo = await shrinkPhoto(chosen);
      if (!here.current) return;
      setDraft((d) => ({ ...(d.editing ? clearTarget(d) : d), photo }));
      focusText();
    } catch {
      if (here.current) say('That image could not be opened.');
    }
  }
  function putEmoji(emoji) {
    const t = box.current;
    t.setRangeText(emoji, t.selectionStart, t.selectionEnd, 'end');
    patch({ text: t.value });
  }
  function cancel(what) {
    if (what === 'target') setDraft(clearTarget);
    if (what === 'photo') patch({ photo: '' });
    if (what === 'mode') setMode('');
  }

  function submit(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const text = draft.text.trim();
    const { editing, reply, photo, mode } = draft;
    const s = latest();
    if (isClosed(s, group)) return tick((n) => n + 1);

    if (editing) {
      const m = message(editing);
      if (!text && !m.img) return;
      if (text !== textOf(s, m))
        save((list, st) => {
          const mine = list.find((x) => x.id === editing);
          const review = mine.rid && findReview(st, mine.rid);
          if (review) {
            review.text = text;
            review.why = eligibility(review);
          } else mine.text = text;
          mine.edited = true;
        });
    } else {
      if (!text && (mode || !photo)) {
        if (mode) say('Write your message first.');
        return;
      }
      const m = { ...stamp(), reply, img: photo };
      let review = null;
      if (mode === 'Review') {
        if (s.reviews.some((r) => r.product === group.product && r.text.toLowerCase() === text.toLowerCase()))
          return say('You already wrote this review. Reuse it from the paperclip.');
        const owned = d.owned === 'Yes';
        review = {
          id: 'u' + Date.now(),
          product: group.product,
          type: owned ? 'First-hand review' : 'Product suggestion',
          variant: d.variant.trim() || 'Variant not known',
          usage: owned ? d.usage : '',
          rating: owned ? d.rating : '',
          features: d.features,
          text,
          link: d.link,
          status: 'Published',
          xp: 0,
          ctx: ['t:' + group.id],
        };
        review.why = eligibility(review);
        Object.assign(m, { rid: review.id, price: d.price, when: d.when });
        say('Passed the simulated check. AI evidence: ' + review.why + '.');
      } else
        Object.assign(m, {
          kind: mode ? 'Product suggestion' : reply ? 'Reply' : 'Question',
          text,
          link: d.link,
          price: d.price,
          when: d.when,
        });
      save((list, st) => {
        if (review) st.reviews.push(review);
        list.push(m);
      }, true);
    }
    e.target.reset();
    setMode('');
    setDraft(EMPTY);
    focusText();
  }

  /* ---- everything the dropdowns can do ---- */
  const quiet = { refocus: false };
  const whileOpen = { open: true };
  const run = {
    groupInfo: () => openMenu('groupInfo'),
    starred: () => openMenu('starred'),
    askEnd: () => openMenu('askEnd'),
    askDelete: () => openMenu('askDelete'),
    reviewDetails: () => openMenu('review'),
    async share() {
      const link =
        window.location.href.split('#')[0] + '#/review/g/' + group.id + (group.vis === 'Link-only' ? '/LINEN' : '');
      const text = `Help me decide on the ${group.product}: ${link}`;
      const copied = await copyText(text);
      if (here.current) setMenu((open) => open && { ...open, name: 'share', text, copied });
    },
    search: choice(() => setSearching(true), quiet),
    photo: choice(() => file.current.click(), quiet),
    mode: choice((mode) => {
      setDraft((d) => ({ ...clearTarget(d), mode }));
      focusText();
    }, quiet),
    reply: choice(startReply, { refocus: false, open: true }),
    edit: choice(
      (id) => {
        setMode('');
        setDraft({ ...EMPTY, editing: id, text: textOf(latest(), message(id)) });
        focusText();
      },
      { refocus: false, open: true },
    ),
    jump: choice(jump, quiet),
    copy: choice(async (m) => say((await copyText(textOf(store, m))) ? 'Message copied.' : 'Copy is blocked here.')),
    mute: choice(() => {
      save((_, s) => {
        (s.muted ||= {})[group.id] = !muted;
      });
      say(muted ? 'Notifications on.' : 'Notifications muted.');
    }),
    report: choice((id) => {
      if (id)
        save((list) => {
          list.find((m) => m.id === id).reported = true;
        });
      say('Report recorded in this prototype only.');
    }),
    star: choice((id) => {
      const star = !message(id).star;
      save((list) => {
        list.find((m) => m.id === id).star = star;
      });
      say(star ? 'Message starred.' : 'Star removed.');
    }),
    helpful: choice((rid) =>
      save((_, s) => {
        s.helpful = s.helpful.includes(rid) ? s.helpful.filter((x) => x !== rid) : [...s.helpful, rid];
      }),
    ),
    forget: choice((id) =>
      save((_, s) => {
        s.chat[group.id] = s.chat[group.id].filter((m) => m.id !== id);
      }),
    ),
    react: choice(
      (id, emoji) =>
        save((list) => {
          const m = list.find((x) => x.id === id);
          m.reacts = { [emoji]: !m.reacts?.[emoji] };
        }),
      whileOpen,
    ),
    vote: choice(
      (rid) =>
        save((_, s) => {
          const r = findReview(s, rid);
          r.xp = Math.min(30, r.xp + 5);
        }),
      whileOpen,
    ),
    simulateReply: choice(() => {
      const last = messages.filter((m) => !m.who && !m.deleted && m.kind !== 'System').at(-1);
      save(
        (list) =>
          list.push({
            ...stamp(),
            who: 'Meera S.',
            kind: 'Reply',
            text: 'Following this too. (Simulated reply)',
            reply: last?.id,
          }),
        true,
      );
      if (wantsReplyAlerts(store, group)) say('New reply (simulated notification).');
    }, whileOpen),
    reuse: choice(
      (rid) =>
        save((list, s) => {
          const r = findReview(s, rid);
          if (r.ctx.includes('t:' + group.id)) return;
          r.ctx.push('t:' + group.id);
          list.push({ ...stamp(), rid });
        }, true),
      whileOpen,
    ),
    end: choice(() => {
      save((list, s) => {
        s.ends[group.id] = Date.now();
        list.push({ ...stamp(), kind: 'System', text: 'Community closed (simulated).' });
      }, true);
    }, whileOpen),
    remove: choice((id) => {
      save((list, s) => {
        const m = list.find((x) => x.id === id);
        const r = m.rid && findReview(s, m.rid);
        if (r?.ctx) r.ctx = r.ctx.filter((c) => c !== 't:' + group.id);
        for (const part of ['rid', 'text', 'img', 'link', 'price', 'when', 'reacts', 'star', 'reply', 'edited'])
          delete m[part];
        m.deleted = true;
      });
      setDraft((d) => (d.reply === id || d.editing === id ? clearTarget(d) : d));
    }, whileOpen),
  };

  const gestures = useGestures({
    closed,
    onReply: startReply,
    onWheel: closeMenu,
    onScroll: measure,
    onOptions(id, from, point, onlyIfNone) {
      if (!message(id) || (onlyIfNone && menu)) return;
      openMenu('message', { at: 'message-' + id, id, from, point });
    },
  });

  /* ---- the whole window: page style, on-screen keyboard, keys and presses outside a dropdown ---- */
  useLayoutEffect(() => {
    document.body.classList.add('chatting');
    const v = window.visualViewport;
    const fit = () => {
      const l = log.current;
      const atEnd = l.scrollHeight - l.scrollTop - l.clientHeight < 60;
      room.current.style.setProperty('--vh', v.height + 'px');
      room.current.style.setProperty('--vt', v.offsetTop + 'px');
      if (atEnd) l.scrollTop = l.scrollHeight;
    };
    if (v) {
      fit();
      v.addEventListener('resize', fit);
      v.addEventListener('scroll', fit);
    }
    window.addEventListener('resize', closeMenu);
    return () => {
      document.body.classList.remove('chatting');
      v?.removeEventListener('resize', fit);
      v?.removeEventListener('scroll', fit);
      window.removeEventListener('resize', closeMenu);
    };
  }, [closeMenu]);

  /* ---- scrolling ---- */
  function measure() {
    const l = log.current;
    setNearEnd(l.scrollHeight - l.scrollTop - l.clientHeight < 160);
  }
  useLayoutEffect(() => {
    if (toEnd.current) {
      toEnd.current = false;
      log.current.scrollTop = log.current.scrollHeight;
      setFresh(messages.findLast((m) => m.kind !== 'System')?.id);
    }
    measure();
  }, [store, closed]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (searching) query.current.focus();
  }, [searching]);

  /* ---- the clock: time left, and closing on time ---- */
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), 15000);
    return () => clearInterval(timer);
  }, []);
  const wasClosed = useRef(closed);
  useLayoutEffect(() => {
    if (wasClosed.current === closed) return;
    wasClosed.current = closed;
    closeMenu();
    log.current.scrollTop = log.current.scrollHeight;
  }, [closed, closeMenu]);

  useEffect(() => {
    here.current = true;
    const all = timers.current;
    return () => {
      here.current = false;
      Object.values(all).forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    const press = (e) => {
      if (menu && !e.target.closest('[data-menu]') && !menu.from?.contains(e.target)) closeMenu();
    };
    const key = (e) => {
      if (e.key === 'Escape') {
        if (menu) closeMenu(true);
        else if (searching) stopSearch();
        else if (draft.reply || draft.editing) setDraft(clearTarget);
        return;
      }
      if (!menu || PANELS.includes(menu.name) || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const buttons = [...document.querySelectorAll('[data-menu] button')];
      const i = buttons.indexOf(document.activeElement);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      const next =
        e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (i + step + buttons.length) % buttons.length;
      buttons[next].focus();
    };
    document.addEventListener('pointerdown', press);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', press);
      document.removeEventListener('keydown', key);
    };
  });

  const picked = menu?.id && messages.find((m) => m.id === menu.id);
  const show = {
    message: () => picked && <MessageMenu store={store} m={picked} closed={closed} run={run} />,
    react: () => picked && <QuickReactions mini m={picked} onReact={run.react} />,
    more: () => <GroupMenu store={store} group={group} closed={closed} run={run} />,
    attach: () => <AttachMenu store={store} group={group} run={run} />,
    emoji: () => <EmojiGrid onPick={putEmoji} />,
    ai: () => <Summary store={store} group={group} />,
    full: () => (
      <>
        <h2 className="mt-0 mb-2 font-display text-[28px] leading-[1] font-semibold tracking-normal text-balance whitespace-normal text-jet uppercase">
          Seeker’s request
        </h2>
        <RequestText store={store} group={group} />
      </>
    ),
    groupInfo: () => <GroupInfo store={store} group={group} />,
    starred: () => <Starred store={store} group={group} onJump={run.jump} />,
    review: () => picked && <ReviewDetails store={store} group={group} m={picked} />,
    share: () => <ShareCard group={group} text={menu.text} copied={menu.copied} />,
    askEnd: () => <Ask text={TITLES.askEnd} yes="Close group" onYes={run.end} onCancel={() => closeMenu(true)} />,
    askDelete: () => (
      <Ask text={TITLES.askDelete} yes="Delete" onYes={() => run.remove(menu.id)} onCancel={() => closeMenu(true)} />
    ),
  };

  return (
    <div
      className="mx-auto my-2.5 flex h-[calc(100dvh_-_100px)] min-h-115 w-[min(900px,100%_-_20px)] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0px_24px_44px_-18px_rgb(11_11_12/0.5)] max-xs:fixed max-xs:inset-x-0 max-xs:top-[var(--vt,0px)] max-xs:m-0 max-xs:h-[var(--vh,100dvh)] max-xs:min-h-0 max-xs:w-full max-xs:rounded-none max-xs:pt-[env(safe-area-inset-top)] max-xs:pr-[env(safe-area-inset-right)] max-xs:pb-[0] max-xs:pl-[env(safe-area-inset-left)] xs:m-0 xs:h-auto xs:min-h-0 xs:w-full xs:grow xs:[flex-basis:0%] xs:rounded-none xs:shadow-none"
      ref={room}
    >
      <header className="flex items-center gap-1.5 px-2.5 py-2 max-xs:gap-0.5 max-xs:px-1 max-xs:py-1.5 xs:h-14.5 xs:shrink-0 xs:py-0 xs:pr-17 xs:pl-2.5">
        <BarButton icon="back" label="Back" onClick={onBack} />
        <span className="grid size-10.5 shrink-0 items-center justify-items-center rounded-full bg-jet object-cover font-display text-[20px] leading-[normal] font-bold text-white max-xs:size-9 max-xs:text-[17px]">
          {group.product[0]}
        </span>
        <button
          type="button"
          className="min-w-0 grow [flex-basis:0%] cursor-pointer overflow-hidden rounded-[10px] border-0 bg-white py-1 text-left font-label text-[15px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:bg-pale! aria-pressed:bg-jet aria-pressed:text-white max-xs:text-[13px] max-xs:wrap-anywhere"
          aria-haspopup="dialog"
          {...opens('groupInfo')}
        >
          <span className="flex items-center gap-1.5 text-[16px] max-xs:text-[14px]">
            {group.product}
            <span className="flex text-muted" hidden={!muted}>
              <ChatIcon className="size-3.75" name="mute" />
            </span>
          </span>
          <small className="block overflow-hidden text-[12px] font-normal text-ellipsis whitespace-nowrap text-muted max-xs:text-[11px]">
            {timeLeft(store, group)} · {members.map((name) => (name === 'You' ? displayName() : name)).join(', ')}
          </small>
        </button>
        <button
          type="button"
          className="flex cursor-pointer items-center gap-1.5 rounded-full border border-mist bg-white px-3.5 py-2.25 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-jet aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white max-xs:h-10.5 max-xs:w-9.5 max-xs:shrink-0 max-xs:justify-center max-xs:border-0 max-xs:border-current! max-xs:bg-transparent! max-xs:p-0 max-xs:text-[11px]"
          aria-label="AI Summary"
          aria-haspopup="dialog"
          {...opens('ai')}
        >
          <ChatIcon className="size-4.25 text-cherry max-xs:size-5.25" name="spark" />
          <span className="max-xs:hidden">AI Summary</span>
        </button>
        <BarButton
          icon="search"
          label="Search"
          onClick={() => (searching ? query.current.focus() : setSearching(true))}
        />
        <BarButton icon="more" label="Group options" aria-haspopup="menu" {...opens('more')} />
      </header>

      <div className="flex items-center gap-1 px-2.5 pb-2" hidden={!searching}>
        <input
          className="w-full min-w-0 grow [flex-basis:0%] rounded-full border-0 bg-pale px-4 py-2.5 font-label text-[14px] leading-[normal] font-normal text-jet max-xs:text-[16px]"
          ref={query}
          type="search"
          placeholder="Search messages"
          aria-label="Search messages"
          onChange={(e) => lookUp(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            stepTo(-1);
          }}
        />
        <span className="px-1.5 text-[12px] whitespace-nowrap text-muted" role="status">
          {find.term && (find.hits.length ? `${find.at + 1} of ${find.hits.length}` : 'No matches')}
        </span>
        <IconButton icon="up" label="Previous match" onClick={() => stepTo(-1)} />
        <IconButton icon="down" label="Next match" onClick={() => stepTo(1)} />
        <IconButton icon="x" label="Close search" onClick={stopSearch} />
      </div>

      <button
        type="button"
        className="z-1 flex w-full cursor-pointer items-center gap-3 border-t border-r-0 border-b-0 border-l-0 border-t-line bg-white px-4 py-2 text-left font-label text-[12px] leading-[normal] font-normal text-jet shadow-[0px_2px_5px_rgb(11_11_12/0.07)] transition-[background,border-color] hover:bg-pale! aria-pressed:bg-jet aria-pressed:text-white max-xs:px-3 max-xs:py-1.75"
        aria-haspopup="dialog"
        aria-label="View full request"
        {...opens('full')}
      >
        <ChatIcon className="size-5 text-cherry" name="pin" />
        <span className="min-w-0 grow [flex-basis:0%]">
          <b className="block overflow-hidden text-[13px] font-semibold text-ellipsis whitespace-nowrap">
            "{group.msg}"
          </b>
          <small className="block overflow-hidden text-[12px] text-ellipsis whitespace-nowrap text-muted">
            {group.variant} · {group.budget} · {group.needs} · by {group.own ? 'you' : 'sample seeker'} · closes{' '}
            {new Date(store.ends[group.id]).toLocaleDateString('en-IN')}
          </small>
        </span>
        <ChatIcon name="down" />
      </button>

      <div className="relative flex min-h-0 grow [flex-basis:0%]">
        <div
          className="flex min-h-0 grow [flex-basis:0%] flex-col gap-0.75 overflow-y-auto overscroll-contain bg-pale bg-doodles pt-3.5 pr-12 pb-4.5 pl-14 max-xs:pt-2.5 max-xs:pr-3.5 max-xs:pb-4 max-xs:pl-11"
          ref={log}
          aria-live="polite"
          {...gestures}
        >
          {messages.map((m, i) => (
            <Message
              key={m.id}
              m={m}
              previous={messages[i - 1]}
              store={store}
              group={group}
              members={members}
              term={find.term}
              closed={closed}
              fresh={fresh === m.id}
              flash={flash === m.id}
              menuProps={opens('message', 'message-' + m.id, m.id)}
              smileProps={opens('react', 'react-' + m.id, m.id)}
              onJump={jump}
              onReact={run.react}
            />
          ))}
          {!messages.length && (
            <SystemNote>No messages yet. Type a question below, or use the paperclip to write a review.</SystemNote>
          )}
          {closed && (
            <>
              <SystemNote>This community has closed. History is read-only.</SystemNote>
              <div className="relative mt-1.75 max-w-[min(92%,560px)] min-w-0 shrink-0 animate-none touch-pan-y self-start rounded-tr-[10px] rounded-br-[10px] rounded-bl-[10px] bg-white px-2.25 pt-1.5 pb-1.75 text-[14px] wrap-anywhere shadow-[0px_1px_1px_rgb(11_11_12/0.13)] transition-[transform] duration-120 before:absolute before:top-0 before:-left-2 before:h-3 before:w-2.25 before:bg-white before:[clip-path:polygon(0px_0px,100%_0px,100%_100%)] data-flash:outline-cherry data-flash:outline-solid data-me:self-end data-me:rounded-tl-[10px] data-me:rounded-tr-none data-me:bg-jet data-me:text-white data-me:before:-right-2 data-me:before:left-auto data-me:before:bg-jet data-me:before:[clip-path:polygon(0px_0px,100%_0px,0px_100%)] data-new:animate-[0.2s_ease_1_none_in] data-owner:shadow-[3px_0px_0px_inset_var(--color-cherry),0px_1px_1px_rgb(11_11_12/0.13)] data-owner:not-data-me:before:bg-cherry data-reacted:mb-5 motion-reduce:data-new:animate-none max-xs:max-w-[88%] no-hover:pr-7.5 no-hover:select-none">
                <Summary bubble store={store} group={group} />
              </div>
            </>
          )}
        </div>
        <p
          className="pointer-events-none absolute bottom-3.5 left-[50%] z-2 my-0 max-w-[88%] transform-[translate(-50%,8px)] rounded-[12px] bg-jet px-4 py-2.25 text-center text-[13px] text-white opacity-0 shadow-[0px_6px_20px_rgb(11_11_12/0.3)] transition-[opacity,transform] data-show:transform-[translate(-50%,0px)] data-show:opacity-100"
          role="status"
          data-show={toast.show ? '' : undefined}
        >
          {toast.text}
        </p>
        <button
          type="button"

          className="absolute right-3.5 bottom-3.5 grid size-10.5 shrink-0 cursor-pointer items-center justify-items-center rounded-full border-0 bg-white p-0 font-label text-[13px] leading-[normal] font-semibold text-jet shadow-[0px_2px_8px_rgb(11_11_12/0.25)] transition-[background,border-color]"
          aria-label="Go to latest message"
          hidden={nearEnd}
          onClick={() => log.current.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })}
        >
          <ChatIcon name="down" />
        </button>
      </div>

      {closed && (
        <p className="my-0 p-4 text-center text-[13px] text-muted">
          This group is closed. You can read it but not send messages.
        </p>
      )}
      <Composer
        ref={box}
        formRef={form}
        fileRef={file}
        store={store}
        group={group}
        draft={draft}
        hidden={closed}
        setText={(text) => patch({ text })}
        onSubmit={submit}
        onPhoto={takePhoto}
        onCancel={cancel}
        attachProps={opens('attach')}
        emojiProps={opens('emoji')}
      />

      {menu && (
        <Dropdown
          key={menu.name + menu.at}
          from={menu.from}
          point={menu.point}
          panel={PANELS.includes(menu.name)}
          kind={menu.name === 'emoji' ? 'emoji' : menu.name === 'react' ? 'mini' : ''}
          title={TITLES[menu.name]}
        >
          {show[menu.name]()}
        </Dropdown>
      )}
    </div>
  );
}
