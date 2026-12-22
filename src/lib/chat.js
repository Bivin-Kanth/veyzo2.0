/* Rules of the community chat: who wrote what, when, and what it adds up to. No screens in here. */
import { getPrefs } from './account';
import { PEOPLE, SAMPLE_REVIEWS, rankFor, totalXp } from './communities';

export const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '🤔', '🙏'];
export const EMOJI =
  '😀 😂 😊 😍 😎 🤔 😮 😢 😡 😴 🙂 😅 👍 👎 👏 🙏 👌 💪 🤝 👀 ❤️ 💔 🔥 ⭐ ✅ ❌ ❓ ❗ 🎉 💯 📱 💻 🎧 📷 🔋 🎮 👕 👟 💰 🛒 📦 🚚'.split(
    ' ',
  );

/* A message is either plain text, or points to a review with rid */
export const findReview = (store, rid) =>
  store.reviews.find((r) => r.id === rid) || SAMPLE_REVIEWS.find((r) => r.id === rid);
export const isOwnerReview = (review) => !!review && review.type === 'First-hand review';

export const authorOf = (store, m) => m.who || (m.rid && findReview(store, m.rid)?.who) || 'You';
export const isMine = (store, m) => authorOf(store, m) === 'You';
export const textOf = (store, m) => (m.rid ? findReview(store, m.rid)?.text || '' : m.text || '');
export const briefOf = (store, m) =>
  m.deleted ? 'This message was deleted' : textOf(store, m) || (m.img ? 'Photo' : '');

export const rankOf = (store, name) => (name === 'You' ? rankFor(totalXp(store)) : PEOPLE[name]?.[1] || 'Newcomer');

export const isClosed = (store, group) => Date.now() >= store.ends[group.id];

export function timeLeft(store, group) {
  if (isClosed(store, group)) return 'Closed';
  const minutes = Math.floor(Math.max(0, store.ends[group.id] - Date.now()) / 6e4);
  return `${Math.floor(minutes / 1440)}d ${Math.floor(minutes / 60) % 24}h ${minutes % 60}m left`;
}

/* Messages sent here carry their time; older saved ones have it in their id */
const sentAt = (m) => m.at || (+String(m.id).slice(1) > 1e12 ? +m.id.slice(1) : 0);
export const clockOf = (m) =>
  sentAt(m) ? new Date(sentAt(m)).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '';

export function dayOf(m) {
  const at = sentAt(m);
  if (!at) return m.t === 'Earlier' ? 'Earlier' : 'Sample messages';
  const day = new Date(at);
  const today = new Date();
  day.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const ago = Math.round((today - day) / 864e5);
  if (ago <= 0) return 'Today';
  if (ago === 1) return 'Yesterday';
  return ago < 7 ? day.toLocaleDateString('en-IN', { weekday: 'long' }) : day.toLocaleDateString('en-IN');
}

export function membersOf(store, group) {
  const writers = store.chat[group.id]
    .filter((m) => m.kind !== 'System')
    .map((m) => authorOf(store, m))
    .filter((name) => name !== 'You');
  return [...new Set([...(group.own ? [] : ['Seeker (sample)']), ...writers, 'You'])];
}

/* Each person keeps one color for their name and picture */
const TONES = ['#C8102E', '#44474D', '#8E3B4A', '#686B72'];
export const toneOf = (members, name) => TONES[name === 'You' ? 3 : members.indexOf(name) % 3];

/* The sample verdict: a simple rule over the owner reviews in this chat. No AI runs. */
export function summarize(store, group) {
  const evidence = store.chat[group.id]
    .filter((m) => m.rid && !m.reported)
    .map((m) => findReview(store, m.rid))
    .filter((r) => r && (r.who ? r.xp > 0 : r.why.startsWith('Eligible')));
  const rated = evidence.filter((r) => r.rating);
  const average = rated.reduce((sum, r) => sum + +r.rating, 0) / rated.length;
  let verdict = 'CONSIDER';
  if (rated.length < 2) verdict = 'INSUFFICIENT EVIDENCE';
  else if (average >= 4) verdict = 'RECOMMEND';
  else if (average <= 2) verdict = 'NOT RECOMMENDED';
  return {
    verdict,
    count: evidence.length,
    supporting: evidence.filter((r) => r.rating >= 4),
    conflicting: evidence.filter((r) => r.rating && r.rating < 4),
  };
}

export const wantsReplyAlerts = (store, group) => !store.muted?.[group.id] && getPrefs().replies;
