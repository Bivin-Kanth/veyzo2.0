/* Everything Veyzo remembers lives in this browser. The keys are the same as in the HTML prototype:
   localStorage:   veyzoUser, veyzoProfile, veyzoPrefs, veyzoSince, veyzoReviews, veyzoQueries, veyzoDeleted
   sessionStorage: veyzo (the suggestion request being written)
   This is the file to change when Veyzo gets a server, or a phone app. */
export function read(area, key, fallback = null) {
  try {
    return JSON.parse(window[area][key] || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

export function write(area, key, value) {
  try {
    window[area][key] = JSON.stringify(value);
    return true;
  } catch {
    return false;
  }
}

export function remove(area, key) {
  try {
    window[area].removeItem(key);
  } catch {
    /* storage is blocked: nothing to remove */
  }
}

export function currentUser() {
  try {
    return localStorage.veyzoUser || 'guest';
  } catch {
    return 'guest';
  }
}

/* Remember which email is in use (not verified) so My Queries stay separate per user */
export function signIn(email) {
  try {
    const user = email.toLowerCase();
    localStorage.veyzoUser = user;
    const open = read('sessionStorage', 'veyzo');
    if (open && open.created && open.owner !== user) remove('sessionStorage', 'veyzo');
  } catch {
    /* storage is blocked: carry on as a guest */
  }
}

export const signOut = () => remove('localStorage', 'veyzoUser');
