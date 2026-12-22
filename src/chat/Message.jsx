import { Fragment } from 'react';
import { displayName } from '../lib/account';
import { authorOf, briefOf, clockOf, dayOf, findReview, isOwnerReview, rankOf, textOf, toneOf } from '../lib/chat';
import ChatIcon from './ChatIcon';

const noteStyle =
  'whitespace-pre-wrap mt-0.5 mb-0 min-w-0 text-muted text-[12px] leading-[1.42] group-data-gone/msg:group-data-me/msg:text-mist group-data-me/msg:text-mist group-data-gone/msg:italic group-data-gone/msg:text-muted after:block after:[clear:both]';
const textStyle =
  'whitespace-pre-wrap mt-0.5 mb-0 min-w-0 leading-[1.42] group-data-gone/msg:italic group-data-gone/msg:text-muted group-data-gone/msg:group-data-me/msg:text-mist after:block after:[clear:both]';
/* Every match of the search is highlighted */
function Marked({ text, term }) {
  if (!term) return text;
  const parts = text.split(new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'));
  return parts.map((part, i) =>
    i % 2 ? (
      <mark className="rounded-[3px] bg-[#ffd9df] text-jet" key={i}>
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/* Web addresses in a message become links */
function RichText({ text, term }) {
  return text.split(/(https?:\/\/[^\s]+)/i).map((part, i) =>
    i % 2 ? (
      <a
        className="text-cherry group-data-me/msg:text-white data-on:bg-cherry"
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Marked text={part} term={term} />
      </a>
    ) : (
      <Fragment key={i}>
        <Marked text={part} term={term} />
      </Fragment>
    ),
  );
}

function Face({ name, tone }) {
  return (
    <span
      className="absolute top-0 -left-11.5 grid size-8 items-center justify-items-center rounded-full bg-(--c) font-label text-[14px] leading-[normal] font-semibold text-white max-xs:-left-9.5 max-xs:size-6.75 max-xs:text-[12px]"
      style={{ '--c': tone }}
      aria-hidden="true"
    >
      {name[0]}
    </span>
  );
}

const DaySeparator = ({ children }) => (
  <div className="mt-2.5 mb-1.5 self-center rounded-[9px] bg-white px-3 py-1.25 text-[12px] font-medium text-muted shadow-[0px_1px_1px_rgb(11_11_12/0.1)]">
    {children}
  </div>
);

export const SystemNote = ({ id, children }) => (
  <div
    className="relative my-1.5 max-w-[min(78%,520px)] min-w-0 shrink-0 animate-none touch-pan-y self-center rounded-[9px] bg-white px-3.5 py-1.5 text-center text-[12px] wrap-anywhere text-muted shadow-[0px_1px_1px_rgb(11_11_12/0.13)] transition-[transform] duration-120 data-flash:outline-cherry data-flash:outline-solid data-me:data-first:rounded-tr-none data-me:data-first:before:-right-2 data-me:data-first:before:left-auto data-me:data-first:before:bg-jet data-me:data-first:before:[clip-path:polygon(0px_0px,100%_0px,0px_100%)] data-new:animate-[0.2s_ease_1_none_in] data-owner:shadow-[3px_0px_0px_inset_var(--color-cherry),0px_1px_1px_rgb(11_11_12/0.13)] data-owner:data-first:not-data-me:before:bg-cherry data-reacted:mb-5 motion-reduce:data-new:animate-none max-xs:max-w-[88%] no-hover:select-none"
    id={id}
  >
    {children}
  </div>
);

const flag = (on) => (on ? '' : undefined);

export default function Message({
  m,
  previous,
  store,
  group,
  members,
  term,
  closed,
  fresh,
  flash,
  menuProps,
  smileProps,
  onJump,
  onReact,
}) {
  const separator = (!previous || dayOf(previous) !== dayOf(m)) && <DaySeparator>{dayOf(m)}</DaySeparator>;

  if (m.kind === 'System')
    return (
      <>
        {separator}
        <SystemNote id={m.id}>{m.text}</SystemNote>
      </>
    );

  const review = m.rid && findReview(store, m.rid);
  const name = authorOf(store, m);
  const mine = name === 'You';
  const owner = isOwnerReview(review) && !m.deleted;
  const first = !!separator || previous.kind === 'System' || authorOf(store, previous) !== name;
  const shown = mine ? displayName() : name;
  const tone = toneOf(members, name);
  const meta = `${m.star ? '★ ' : ''}${m.edited ? 'Edited ' : ''}${clockOf(m)}`.trim();
  const reactions = Object.entries(m.reacts || {}).filter(([, on]) => on);
  const kind = owner ? 'Owner experience' : review ? review.type : m.kind;
  const plain = kind === 'Question' || kind === 'Reply';
  const original = m.reply && store.chat[group.id].find((x) => x.id === m.reply);
  const link = m.link || review?.link;

  return (
    <>
      {separator}
      <article
        className="group/msg relative max-w-[min(78%,520px)] min-w-0 shrink-0 animate-none touch-pan-y self-start rounded-[10px] bg-white px-2.25 pt-1.5 pb-1.75 text-[14px] wrap-anywhere shadow-[0px_1px_1px_rgb(11_11_12/0.13)] transition-[transform] duration-120 data-first:mt-1.75 data-first:rounded-tl-none data-first:before:absolute data-first:before:top-0 data-first:before:-left-2 data-first:before:h-3 data-first:before:w-2.25 data-first:before:bg-white data-first:before:[clip-path:polygon(0px_0px,100%_0px,100%_100%)] data-flash:outline-cherry data-flash:outline-solid data-me:self-end data-me:rounded-t-[10px] data-me:bg-jet data-me:text-white data-me:data-first:rounded-tr-none data-me:data-first:before:-right-2 data-me:data-first:before:left-auto data-me:data-first:before:bg-jet data-me:data-first:before:[clip-path:polygon(0px_0px,100%_0px,0px_100%)] data-new:animate-[0.2s_ease_1_none_in] data-owner:shadow-[3px_0px_0px_inset_var(--color-cherry),0px_1px_1px_rgb(11_11_12/0.13)] data-owner:data-first:not-data-me:before:bg-cherry data-reacted:mb-5 motion-reduce:data-new:animate-none max-xs:max-w-[88%] no-hover:pr-7.5 no-hover:select-none"
        id={m.id}
        data-me={flag(mine)}
        data-first={flag(first)}
        data-owner={flag(owner)}
        data-reacted={flag(reactions.length)}
        data-gone={flag(m.deleted)}
        data-new={flag(fresh)}
        data-flash={flag(flash)}
      >
        {first && !mine && <Face name={name} tone={tone} />}
        {first && !(mine && shown === 'You') && (
          <div className="flex items-baseline justify-between gap-4 pr-5.5 text-[13px]">
            <b className="text-(--c) group-data-me/msg:text-white" style={{ '--c': tone }}>
              {shown}
            </b>
            <small className="text-[11px] text-muted group-data-me/msg:text-mist">{rankOf(store, name)}</small>
          </div>
        )}
        {m.deleted ? (
          <p className={textStyle}>
            <ChatIcon
              className="size-5 group-data-gone/msg:size-3.75 group-data-gone/msg:[vertical-align:-3px]"
              name="ban"
            />{' '}
            {mine ? 'You deleted this message' : 'This message was deleted'}
            {meta && <Meta>{meta}</Meta>}
          </p>
        ) : (
          <>
            {!plain && (
              <span
                className="my-0.75 mr-6 inline-block rounded-full bg-pale px-2 py-0.5 text-[11px] font-semibold text-jet group-data-me/msg:bg-[#2b2c30]! group-data-me/msg:text-white! data-offer:bg-[#fbe9ec] data-offer:text-cherry-deep"
                data-offer={flag(!owner)}
              >
                {kind}
              </span>
            )}
            {owner && (
              <small className="block text-[12px] text-muted group-data-me/msg:text-mist">
                Used {review.usage} · {review.rating ? review.rating + '/5' : 'no rating'} · {review.xp} of 30 XP
              </small>
            )}
            {m.reply &&
              (original && !original.deleted ? (
                <button
                  type="button"
                  className="relative my-1 block w-full max-w-full cursor-pointer overflow-hidden rounded-[6px] border-t-0 border-r-0 border-b-0 border-l-4 border-l-cherry bg-pale px-2.5 py-1.75 text-left font-label text-[12.5px] leading-[1.4] font-normal wrap-anywhere whitespace-normal text-jet transition-[background,border-color] group-data-me/msg:bg-[#2b2c30] group-data-me/msg:text-white aria-pressed:text-white"
                  onClick={() => onJump(m.reply)}
                >
                  <b>{authorOf(store, original)}</b>
                  <br />
                  {briefOf(store, original).slice(0, 90)}
                </button>
              ) : (
                <span className="relative my-1 block w-full max-w-full overflow-hidden rounded-[6px] border-l-4 border-l-cherry bg-pale px-2.5 py-1.75 text-left text-[12.5px] leading-[1.4] font-normal wrap-anywhere whitespace-normal text-jet group-data-me/msg:bg-[#2b2c30] group-data-me/msg:text-white">
                  Original message unavailable
                </span>
              ))}
            {m.img &&
              (m.img.startsWith('blob:') ? (
                <p className={noteStyle}>This photo was not saved.</p>
              ) : (
                <img className="my-0.75 block max-h-70 max-w-full rounded-[7px]" src={m.img} alt="Attached photo" />
              ))}
            {/^https?:\/\//i.test(link || '') && (
              <a
                className="mt-1.25 block w-full max-w-full rounded-[8px] bg-pale px-2.5 py-1.75 text-left text-[12px] wrap-anywhere whitespace-normal text-jet group-data-me/msg:border-[#2b2c30] group-data-me/msg:bg-[#2b2c30]! group-data-me/msg:text-white data-on:bg-cherry data-on:text-white"
                href={link}
                target="_blank"
                rel="noopener noreferrer"
              >
                🔗 {link}
                <br />
                Participant-reported: {m.price || 'no price'} · {m.when || 'no date'}. Not verified or current.
              </a>
            )}
            <p className={textStyle}>
              <RichText text={textOf(store, m)} term={term} />
              {meta && <Meta>{meta}</Meta>}
            </p>
            {m.reported && <p className={noteStyle}>Reported: under simulated moderation.</p>}
            {reactions.length > 0 && (
              <div className="absolute -bottom-4.75 left-2 flex group-data-me/msg:right-2 group-data-me/msg:left-auto">
                {reactions.map(([emoji]) => (
                  <button
                    className="cursor-pointer rounded-full border border-line bg-white px-1.75 py-0.5 font-label text-[14px] leading-[1.3] font-semibold text-jet transition-[background,border-color] aria-pressed:text-white"
                    key={emoji}
                    type="button"
                    aria-label={`Remove ${emoji} reaction`}
                    onClick={() => onReact(m.id, emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <button
          type="button"
          className="absolute top-px right-px flex h-7 w-8.5 cursor-pointer items-center justify-end rounded-tr-[10px] rounded-bl-[14px] border-0 bg-transparent bg-[radial-gradient(at_top_right,rgb(var(--bg))_60%,rgba(var(--bg),0)_100%)] pt-0 pr-1.25 pb-0.5 pl-0 font-label text-[13px] leading-[normal] font-semibold text-muted transition-[background,border-color] [--bg:255,255,255] group-data-me/msg:text-mist! group-data-me/msg:[--bg:11,11,12] hover:border-jet aria-expanded:opacity-100 aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:bg-none aria-pressed:text-white can-hover:opacity-0 can-hover:transition-[opacity] can-hover:duration-150 can-hover:group-hover/msg:opacity-100 can-hover:focus-visible:opacity-100 no-hover:bg-transparent no-hover:bg-none"
          data-options=""
          aria-label="Message options"
          aria-haspopup="menu"
          {...menuProps}
        >
          <ChatIcon className="size-4.5" name="down" />
        </button>
        {!m.deleted && !closed && (
          <button
            type="button"
            className="absolute top-[50%] -right-10 -mt-4 grid size-8 cursor-pointer items-center justify-items-center rounded-full border-0 bg-white/80 p-0 font-label text-[13px] leading-[normal] font-semibold text-muted opacity-0 transition-[background,border-color] group-hover/msg:opacity-100 group-data-me/msg:right-auto group-data-me/msg:-left-10 focus-visible:opacity-100 aria-expanded:opacity-100 no-hover:hidden"
            aria-label="React"
            aria-haspopup="menu"
            {...smileProps}
          >
            <ChatIcon name="smile" />
          </button>
        )}
      </article>
    </>
  );
}

const Meta = ({ children }) => (
  <span className="float-right mt-1.75 -mb-0.75 ml-3.5 text-[11px] leading-[1.3] whitespace-nowrap text-muted group-data-me/msg:text-mist">
    {children}
  </span>
);
