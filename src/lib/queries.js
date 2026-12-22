/* My Queries: every request you submit is kept here so the choice page can track it. */
import { currentUser, read, remove, write } from './storage';
import { DAY, budgetOf, daysOf } from './format';

const all = () => read('localStorage', 'veyzoQueries', []);

/* Ids of deleted requests, so a page still open in another tab cannot bring one back */
export const deletedIds = () => read('localStorage', 'veyzoDeleted', []);
export const isDeleted = (id) => deletedIds().includes(id);

/* Saves a submitted request once. Returns the request with its owner filled in. */
export function recordQuery(request) {
  if (!request || !request.created || isDeleted(request.created)) return request;
  const saved = { ...request, owner: request.owner || currentUser() };
  const list = all();
  const old = list.find((q) => q.id === saved.created && q.owner === saved.owner);
  if (old) {
    if (!old.data) {
      old.data = saved;
      write('localStorage', 'veyzoQueries', list);
    }
    return saved;
  }
  list.push({
    data: saved,
    id: saved.created,
    owner: saved.owner,
    name: saved.name,
    desc: saved.more || [saved.pri.join(', '), budgetOf(saved)].filter(Boolean).join(' · '),
    created: saved.created,
    expires: saved.created + daysOf(saved) * DAY,
  });
  write('localStorage', 'veyzoQueries', list);
  return saved;
}

/* This tab's request, unless it was deleted from My Queries */
export function tabRequest() {
  const request = read('sessionStorage', 'veyzo');
  if (request && isDeleted(request.created)) {
    remove('sessionStorage', 'veyzo');
    return null;
  }
  return request;
}

export const myQueries = () =>
  all()
    .filter((q) => q.owner === currentUser())
    .sort((a, b) => b.created - a.created);

export const findQuery = (id) => myQueries().find((q) => q.id === id);

/* A community closed from inside its chat ends before its scheduled expiry */
export const queryEnd = (q) => {
  const ends = read('localStorage', 'veyzoReviews', {}).ends || {};
  return Math.min(q.expires, ends['own' + q.id] || q.expires);
};

/* Deletes a closed request and its chat. Reviews written in that chat stay saved, with their XP. */
export function deleteQuery(id) {
  const key = 'own' + id;
  write(
    'localStorage',
    'veyzoQueries',
    all().filter((q) => q.id !== id || q.owner !== currentUser()),
  );
  const store = read('localStorage', 'veyzoReviews');
  if (store) {
    for (const part of ['chat', 'ends', 'muted']) if (store[part]) delete store[part][key];
    for (const r of store.reviews || []) if (r.ctx) r.ctx = r.ctx.filter((c) => c !== 't:' + key);
    write('localStorage', 'veyzoReviews', store);
  }
  write('localStorage', 'veyzoDeleted', [...deletedIds(), id]);
  tabRequest();
}

const MONEY = /(?: · )?(Up to ₹[\d,]+|₹[\d,]+ to ₹[\d,]+|No fixed budget)$/;

/* Older saved queries carry their budget at the end of the description */
export function splitBudget(q) {
  const match = q.desc.match(MONEY);
  if (match) return { budget: match[1], text: q.desc.replace(MONEY, '') };
  const request = q.data || read('sessionStorage', 'veyzo');
  const budget = request && request.created === q.id ? budgetOf(request) : 'Not saved';
  return { budget, text: q.desc };
}
