/* What is inside each dropdown of the chat */
import { displayName } from '../lib/account';
import {
  EMOJI,
  QUICK_REACTIONS,
  authorOf,
  briefOf,
  findReview,
  isMine,
  isOwnerReview,
  membersOf,
  rankOf,
  summarize,
  textOf,
  toneOf,
} from '../lib/chat';
import ChatIcon from './ChatIcon';

const titleStyle =
  'uppercase whitespace-normal text-balance mt-0 mb-2 text-jet font-display text-[28px] font-semibold leading-[1] tracking-normal';
function Item({ icon, emoji, red, onClick, children }) {
  return (
    <button
      className="group/item flex cursor-pointer items-center gap-3 rounded-[8px] border-0 bg-transparent px-3 py-2.5 text-left font-label text-[14px] leading-[normal] font-medium text-[inherit] transition-[background,border-color] hover:bg-pale hover:-outline-offset-3 focus-visible:bg-pale focus-visible:-outline-offset-3 data-red:text-cherry max-xs:py-3"
      type="button"
      role="menuitem"
      data-red={red ? '' : undefined}
      onClick={onClick}
    >
      {emoji ? (
        <span
          className="size-4.5 shrink-0 fill-none stroke-current stroke-[1.8] text-[14px] leading-[18px] text-muted [stroke-linecap:round] [stroke-linejoin:round] group-data-red/item:text-cherry"
          aria-hidden="true"
        >
          {emoji}
        </span>
      ) : (
        <ChatIcon
          className="size-4.5 text-[14px] leading-[18px] text-muted group-data-red/item:text-cherry"
          name={icon}
        />
      )}
      <span>{children}</span>
    </button>
  );
}

const Separator = ({ children }) => (
  <div
    className="mx-1 mt-1.5 mb-0.5 border-t border-t-line px-2 pt-2.25 pb-0.75 text-[12px] text-muted"
    role="presentation"
  >
    {children}
  </div>
);

const Quote = (props) => (
  <button
    type="button"
    className="relative mb-2 block w-full max-w-full cursor-pointer items-center gap-3 overflow-hidden rounded-[6px] border-t-0 border-r-0 border-b-0 border-l-4 border-l-cherry bg-pale px-2.5 py-1.75 text-left font-label text-[12.5px] leading-[1.4] font-normal wrap-anywhere whitespace-normal text-jet transition-[background,border-color] hover:-outline-offset-3 focus-visible:-outline-offset-3"
    {...props}
  />
);

/* bubble: shown as a message in the chat instead of in a dropdown */
export function RequestText({ bubble, store, group }) {
  return (
    <p
      className={` ${bubble ? 'mt-0.5 mb-0 min-w-0 leading-[1.42] whitespace-pre-wrap after:[clear:both] after:block' : 'mt-0 mb-3 last:mb-0'}`}
    >
      <b>{group.product}</b> · {group.variant}
      <br />
      Budget: {group.budget}
      <br />
      Priorities: {group.needs}
      <br />"{group.msg}"
      <br />
      Creator: {group.own ? 'you' : 'sample seeker'} · {group.vis}
      <br />
      Closes: {new Date(store.ends[group.id]).toLocaleString('en-IN')}
    </p>
  );
}

function Sources({ bubble, list }) {
  return (
    <ul className={bubble ? undefined : 'mt-1 mb-3 pl-5'}>
      {list.length ? (
        list.map((r) => (
          <li key={r.id}>
            {r.who || 'You'}: {r.text}
          </li>
        ))
      ) : (
        <li>None</li>
      )}
    </ul>
  );
}

export function Summary({ bubble, store, group }) {
  const { verdict, count, supporting, conflicting } = summarize(store, group);
  return (
    <>
      <p
        className={`text-[12px] text-muted ${bubble ? 'mt-0.5 mb-0 min-w-0 leading-[1.42] whitespace-pre-wrap after:[clear:both] after:block' : 'mt-0 mb-3'}`}
      >
        Sample summary from a simple rule. No AI has run.
      </p>
      <h2
        className={`font-display font-semibold tracking-normal text-balance whitespace-normal text-jet uppercase ${bubble ? 'my-0' : 'mt-0 mb-2 text-[28px] leading-[1]'}`}
      >
        {verdict}
      </h2>
      <RequestText bubble={bubble} store={store} group={group} />
      <b>Supporting (rated 4–5)</b>
      <Sources bubble={bubble} list={supporting} />
      <b>Conflicting or mixed (rated 1–3)</b>
      <Sources bubble={bubble} list={conflicting} />
      <p
        className={` ${bubble ? 'mt-0.5 mb-0 min-w-0 leading-[1.42] whitespace-pre-wrap after:[clear:both] after:block' : 'mt-0 mb-3 last:mb-0'}`}
      >
        {count} eligible owner source(s). Unverified; suggestions, links and questions are excluded.
      </p>
    </>
  );
}

/* mini: on its own beside a message, instead of on top of the options */
export function QuickReactions({ mini, m, onReact }) {
  return (
    <div
      className={`flex justify-around gap-0 ${mini ? '' : 'mb-1 border-b border-b-line pb-1.5'}`}
      role="group"
      aria-label="React"
    >
      {QUICK_REACTIONS.map((emoji) => (
        <button
          className="cursor-pointer rounded-[10px] border-0 bg-transparent px-1.75 py-1.25 font-label text-[21px] leading-[1.2] font-semibold text-jet transition-[background,border-color] hover:bg-pale aria-pressed:bg-pale aria-pressed:text-white"
          key={emoji}
          type="button"
          aria-label={'React ' + emoji}
          aria-pressed={!!m.reacts?.[emoji]}
          onClick={() => onReact(m.id, emoji)}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

export const EmojiGrid = ({ onPick }) =>
  EMOJI.map((emoji) => (
    <button
      className="flex cursor-pointer items-center justify-center gap-3 rounded-[8px] border-0 bg-transparent px-0 py-1.5 text-left font-label text-[22px] leading-[1.3] font-medium text-[inherit] transition-[background,border-color] hover:bg-pale hover:-outline-offset-3 focus-visible:bg-pale focus-visible:-outline-offset-3 data-red:text-cherry"
      key={emoji}
      type="button"
      onClick={() => onPick(emoji)}
    >
      {emoji}
    </button>
  ));

export function GroupMenu({ store, group, closed, run }) {
  const muted = store.muted?.[group.id];
  return (
    <>
      <Item icon="group" onClick={run.groupInfo}>
        Group info
      </Item>
      <Item icon="search" onClick={run.search}>
        Search
      </Item>
      <Item icon="star" onClick={run.starred}>
        Starred messages
      </Item>
      <Item icon={muted ? 'bell' : 'mute'} onClick={run.mute}>
        {muted ? 'Unmute notifications' : 'Mute notifications'}
      </Item>
      {group.vis !== 'Invite-only' && (
        <Item icon="share" onClick={run.share}>
          Share group
        </Item>
      )}
      <Item icon="flag" onClick={() => run.report()}>
        Report group
      </Item>
      {!closed && (
        <>
          <Separator>For testing</Separator>
          <Item icon="reply" onClick={run.simulateReply}>
            Simulate a reply
          </Item>
          <Item icon="clock" onClick={run.askEnd}>
            Preview closure
          </Item>
        </>
      )}
    </>
  );
}

export function MessageMenu({ store, m, closed, run }) {
  if (m.deleted)
    return (
      <Item icon="del" onClick={() => run.forget(m.id)}>
        Remove from chat
      </Item>
    );
  const review = m.rid && findReview(store, m.rid);
  const mine = isMine(store, m);
  const owner = isOwnerReview(review);
  return (
    <>
      {!closed && <QuickReactions m={m} onReact={run.react} />}
      {!closed && (
        <Item icon="reply" onClick={() => run.reply(m.id)}>
          Reply
        </Item>
      )}
      {textOf(store, m) && (
        <Item icon="copy" onClick={() => run.copy(m)}>
          Copy
        </Item>
      )}
      <Item icon="star" onClick={() => run.star(m.id)}>
        {m.star ? 'Unstar' : 'Star'}
      </Item>
      {review && (
        <Item icon="info" onClick={() => run.reviewDetails(m.id)}>
          Review details
        </Item>
      )}
      {owner && !mine && (
        <Item emoji="👍" onClick={() => run.helpful(review.id)}>
          {store.helpful.includes(review.id) ? '✓ Marked helpful' : 'Mark helpful'}
        </Item>
      )}
      {mine && !closed && (
        <>
          <Item icon="edit" onClick={() => run.edit(m.id)}>
            Edit
          </Item>
          {owner && (
            <Item icon="spark" onClick={() => run.vote(review.id)}>
              Simulate helpful vote
            </Item>
          )}
          <Item icon="del" red onClick={() => run.askDelete(m.id)}>
            Delete
          </Item>
        </>
      )}
      {!mine && (
        <Item icon="flag" red onClick={() => run.report(m.id)}>
          Report
        </Item>
      )}
    </>
  );
}

export function AttachMenu({ store, group, run }) {
  const reusable = store.reviews.filter(
    (r) => r.product === group.product && r.status === 'Published' && !r.ctx.includes('t:' + group.id),
  );
  return (
    <>
      <Item icon="photo" onClick={run.photo}>
        Photo
      </Item>
      <Item icon="star" onClick={() => run.mode('Review')}>
        Write a review
      </Item>
      <Item icon="bag" onClick={() => run.mode('Suggestion')}>
        Suggest a product
      </Item>
      {reusable.length > 0 && <Separator>Reuse a review you wrote</Separator>}
      {reusable.map((r) => (
        <Item key={r.id} icon="copy" onClick={() => run.reuse(r.id)}>
          {r.text.slice(0, 60)}
        </Item>
      ))}
    </>
  );
}

export function GroupInfo({ store, group }) {
  const members = membersOf(store, group);
  return (
    <>
      <h2 className={titleStyle}>Group info</h2>
      <RequestText store={store} group={group} />
      <b>
        {members.length} {members.length === 1 ? 'member' : 'members'}
      </b>
      <ul className="mt-1 mb-0 list-none pl-0">
        {members.map((name) => (
          <li className="flex items-center gap-3 py-1.5" key={name}>
            <span
              className="top-0 -left-11.5 grid size-8 items-center justify-items-center rounded-full bg-(--c) font-label text-[14px] leading-[normal] font-semibold text-white max-xs:-left-9.5 max-xs:size-6.75 max-xs:text-[12px]"
              style={{ '--c': toneOf(members, name) }}
              aria-hidden="true"
            >
              {name[0]}
            </span>
            <span className="grow [flex-basis:0%]">{name === 'You' ? displayName() : name}</span>
            <small className="text-muted">{rankOf(store, name)}</small>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Starred({ store, group, onJump }) {
  const list = store.chat[group.id].filter((m) => m.star && !m.deleted);
  return (
    <>
      <h2 className={titleStyle}>Starred messages</h2>
      {list.map((m) => (
        <Quote key={m.id} onClick={() => onJump(m.id)}>
          <b>{authorOf(store, m)}</b>
          <br />
          {briefOf(store, m).slice(0, 90)}
        </Quote>
      ))}
      {!list.length && (
        <p className="my-0 text-[12px] text-muted">Nothing starred yet. Open the arrow on a message and choose Star.</p>
      )}
    </>
  );
}

export function ReviewDetails({ store, group, m }) {
  const r = findReview(store, m.rid);
  return (
    <>
      <h2 className={titleStyle}>Review details</h2>
      <p className="my-0">
        {r.type} · {r.variant || group.variant}
        <br />
        Used: {r.usage || 'not applicable'}
        <br />
        Features: {r.features || 'none'}
        <br />
        Sample check: {r.who ? 'sample data' : r.status}
        <br />
        AI evidence: {r.who ? (r.xp ? 'Eligible (sample)' : 'Not eligible') : r.why}
      </p>
    </>
  );
}

export function ShareCard({ group, text, copied }) {
  return (
    <>
      <h2 className={titleStyle}>Share</h2>
      <p className="mt-0 mb-3">{copied ? 'Copied. Paste it anywhere.' : 'Copy this message:'}</p>
      <p className="relative mt-0 mb-2 w-full max-w-full overflow-hidden rounded-[6px] border-l-4 border-l-cherry bg-pale px-2.5 py-1.75 text-left text-[12.5px] leading-[1.4] font-normal wrap-anywhere whitespace-normal text-jet">
        {text}
      </p>
      <p className="my-0 text-[12px] text-muted">{group.vis}. Simulated link: it only works in this browser.</p>
    </>
  );
}

export function Ask({ text, yes, onYes, onCancel }) {
  return (
    <>
      <p className="mt-0 mb-3">{text}</p>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          className="cursor-pointer rounded-full border border-mist bg-white px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-jet aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white"
          type="button"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="cursor-pointer rounded-full border border-cherry bg-cherry px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-white transition-[background,border-color] hover:border-cherry-deep hover:bg-cherry-deep"
          onClick={onYes}
        >
          {yes}
        </button>
      </div>
    </>
  );
}
