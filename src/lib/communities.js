/* Sample communities, invitations and reviews, and the rules that go with them. */
import { read, write } from './storage';
import { DAY, budgetOf, daysOf } from './format';
import { deletedIds, findQuery, isDeleted } from './queries';

export const GROUPS = [
  {
    id: 'a56',
    product: 'Samsung Galaxy A56 5G',
    cat: 'Phone',
    variant: '8 GB, 256 GB',
    budget: 'Up to ₹30,000',
    needs: 'Camera and all-day battery',
    msg: 'Is the camera good for travel?',
    vis: 'Public',
  },
  {
    id: 'mac',
    product: 'MacBook Air M4',
    cat: 'Laptop',
    variant: '16 GB, 256 GB',
    budget: 'Up to ₹95,000',
    needs: 'Coding and portability',
    msg: 'Enough for student projects?',
    vis: 'Public',
  },
  {
    id: 'shirt',
    product: 'Cotton linen shirt',
    cat: 'Clothing',
    variant: 'Medium',
    budget: 'Up to ₹2,000',
    needs: 'Comfort in humid weather',
    msg: 'Does it shrink after washing?',
    vis: 'Link-only',
  },
  {
    id: 'sony',
    product: 'Sony WH-1000XM5',
    cat: 'Audio',
    variant: 'Black',
    budget: 'Up to ₹28,000',
    needs: 'Noise cancelling',
    msg: 'Priya invited you. Comfortable on long flights?',
    vis: 'Invite-only',
  },
];

/* Appears after you press Refresh */
export const LATER = {
  id: 'ip',
  product: 'iPhone 16',
  cat: 'Phone',
  variant: '128 GB',
  budget: 'Up to ₹70,000',
  needs: 'Video and battery',
  msg: 'How is battery after a few months?',
  vis: 'Public',
};

export const INVITES = [
  { id: 'sony', state: 'Pending' },
  { id: 'shirt', state: 'Pending' },
  { id: 'mac', state: 'Expired' },
];

export const PEOPLE = { 'Asha R.': [140, 'Trusted'], 'Karthik M.': [45, 'Contributor'], 'Meera S.': [20, 'Newcomer'] };

export const SAMPLE_REVIEWS = [
  {
    id: 's1',
    who: 'Asha R.',
    p: 'Samsung Galaxy A56 5G',
    type: 'First-hand review',
    usage: '1 to 6 months',
    rating: 4,
    text: 'Daylight photos are good, some low-light shots blur. Battery lasts a full day.',
    xp: 18,
  },
  {
    id: 's2',
    who: 'Karthik M.',
    p: 'Samsung Galaxy A56 5G',
    type: 'Shared offer',
    text: 'Saw it listed for ₹28,499. I do not own it.',
    xp: 0,
  },
];

/* How many hours each sample group stays open after you first visit it */
const HOURS = { a56: 72, mac: 168, shirt: 24, sony: 72 };

const SEED_CHAT = {
  a56: [
    { id: 'm1', who: 'Seeker (sample)', kind: 'Question', text: 'Is the camera good for travel?', t: 'Sample' },
    { id: 'm2', rid: 's1', t: 'Sample' },
    { id: 'm3', rid: 's2', t: 'Sample', link: 'https://example.com/listing', price: '₹28,499', when: 'date not given' },
  ],
};

/* ---- what is saved: { reviews, inv, helpful, chat, ends, muted, code } ---- */
export const loadStore = () => ({ reviews: [], inv: {}, helpful: [], ...read('localStorage', 'veyzoReviews') });

/* A deleted community is never saved back by a tab that still had it open */
export function saveStore(store) {
  for (const id of deletedIds())
    for (const part of ['chat', 'ends', 'muted']) if (store[part]) delete store[part]['own' + id];
  return write('localStorage', 'veyzoReviews', store);
}

export const inviteState = (store, invite) => store.inv[invite.id] || invite.state;

export const totalXp = (store) => store.reviews.reduce((sum, r) => sum + r.xp, 0);
export const rankFor = (xp) => (xp >= 100 ? 'Trusted' : xp >= 30 ? 'Contributor' : 'Newcomer');

export function eligibility(review) {
  if (review.status !== 'Published') return 'Not assessed (private draft)';
  if (review.type !== 'First-hand review') return 'Not eligible: not first-hand use';
  if (review.usage === 'Less than a week' || review.text.length < 40)
    return 'Not eligible: needs a week of use and 40+ characters';
  return 'Eligible under sample rules (no AI has run)';
}

/* Your own open request, if other people could see it in the public list */
export function ownPublicRequest() {
  const d = read('sessionStorage', 'veyzo');
  if (!d || !d.created || isDeleted(d.created) || d.closed || d.vis !== 'Public') return null;
  return Date.now() < d.created + daysOf(d) * DAY ? d : null;
}

/* "mine" is this tab's request, "own123" a request from My Queries */
export const isOwnId = (id) => id === 'mine' || /^own\d+$/.test(id || '');

/* The community that belongs to one of your own requests, or null if it is gone */
export function ownGroup(id) {
  const tab = read('sessionStorage', 'veyzo');
  const want = id === 'mine' ? tab && tab.created : +id.slice(3);
  if (isDeleted(want)) return null;
  const query = findQuery(want);
  const d = tab && tab.created && tab.created === want ? tab : query && query.data;
  if (!d)
    return query
      ? {
          id: 'own' + query.id,
          own: true,
          home: true,
          product: query.name,
          cat: 'Other',
          variant: 'Variant not saved',
          budget: 'See request',
          needs: query.desc,
          msg: 'Help me decide on this product.',
          vis: 'Public',
          end: query.expires,
          seed: [],
        }
      : null;
  const samples =
    d.name === 'Samsung Galaxy A56 5G'
      ? [
          { id: 'm2', rid: 's1', t: 'Sample' },
          { id: 'm3', rid: 's2', t: 'Sample' },
        ]
      : [];
  const posts = (d.posts || []).map((p, i) => ({
    id: 'p' + i,
    kind: p.type,
    text: p.text,
    link: p.link,
    t: 'Earlier',
  }));
  return {
    id: 'own' + d.created,
    own: true,
    home: d !== tab,
    product: d.name,
    cat: d.cat,
    variant: d.unsure ? 'Variant not sure' : d.variant || 'No variant given',
    budget: budgetOf(d),
    needs: d.pri.join(', ') || 'None',
    msg: d.more || 'Help me decide on this product.',
    vis: d.vis,
    end: d.closed ? Date.now() : d.created + daysOf(d) * DAY,
    seed: [...samples, ...posts],
  };
}

/* First visit to a community: set when it closes and put its first messages in */
export function openCommunity(store, group) {
  store.chat ||= {};
  store.ends ||= {};
  store.ends[group.id] ||= group.end || Date.now() + (HOURS[group.id] || 72) * 36e5;
  store.chat[group.id] ||= (group.seed || SEED_CHAT[group.id] || []).map((m) => ({ ...m }));
}
