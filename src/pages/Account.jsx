import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Topbar from '../components/Topbar';
import { askLogout } from '../components/AccountMenu';
import { Avatar } from '../components/Avatar';
import { SAMPLE_AVATARS } from '../lib/sampleAvatars';
import { getPrefs, getProfile } from '../lib/account';
import { cropSquare } from '../lib/image';
import { read, remove, write } from '../lib/storage';
import { usePage } from '../lib/usePage';

const titleStyle =
  'uppercase whitespace-normal text-balance my-0 text-jet font-display text-[clamp(32px,4.6vw,44px)] font-semibold leading-[0.98] tracking-normal';
const inputStyle =
  'p-3 w-full border border-mist rounded-[14px] bg-white text-jet font-label text-[14px] font-normal leading-[normal] xl:py-3.75 xl:px-4 xl:text-[16px] hover:border-smoke';
const linkButtonStyle =
  'justify-self-start cursor-pointer py-2.75 px-4 border border-mist rounded-full bg-white text-jet font-label text-[13px] font-semibold leading-[normal] no-underline transition-[background,border-color] hover:border-jet';
const cardStyle =
  'grid content-start mt-3 p-[clamp(18px,4vw,30px)] gap-4.5 grow shrink-0 rounded-[32px] bg-white shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] xl:p-[clamp(24px,2.2vw,40px)] xl:text-[16px] md:mt-0';
const buttonStyle =
  'cursor-pointer py-2.75 px-4 border border-mist rounded-full bg-white text-jet font-label text-[13px] font-semibold leading-[normal] transition-[background,border-color] aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white hover:border-jet';
const CODES = ['+91', '+1', '+44', '+61', '+65', '+971'];

const VIEWS = {
  settings: ['Account Settings', Settings],
  notifications: ['Notifications & Preferences', Notifications],
  profile: ['My Profile', Profile],
};

/* tells the account button in the top corner to show the new picture */
const profileChanged = () => window.dispatchEvent(new Event('veyzo:profile'));

export default function Account() {
  usePage('account', 'Your account · Veyzo');
  const view = useParams()['*'];
  const [title, View] = VIEWS[view] || VIEWS.profile;
  const [toast, setToast] = useState({ text: '', bad: false, show: false });
  const timer = useRef();
  const navigate = useNavigate();
  const { search } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function notify(text, bad = false) {
    clearTimeout(timer.current);
    setToast({ text, bad, show: true });
    timer.current = setTimeout(() => setToast({ text, bad: false, show: false }), 2800);
  }

  return (
    <>
      <Topbar />
      <main
        className={`mx-auto flex w-[calc(100%_-_2*var(--spacing-edge))] shrink-0 grow flex-col pt-3 pb-edge ${view === 'settings' ? 'md:grid md:grid-cols-[1fr_1fr] md:grid-rows-[auto_auto_1fr_1fr_auto] md:gap-x-4 md:gap-y-3' : ''}`}
      >
        <button
          type="button"
          className="shrink-0 cursor-pointer self-start rounded-full border-0 bg-transparent p-0 font-label text-[13px] leading-[normal] font-semibold text-white transition-[background,border-color] hover:underline hover:underline-offset-[6px] focus-visible:outline-white md:col-span-full md:justify-self-start"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/gateway' + search))}
        >
          ← Back
        </button>
        <h1 className="mt-5 mb-2 shrink-0 font-display text-[clamp(44px,7vw,76px)] leading-[0.96] font-semibold tracking-normal text-balance whitespace-normal text-white uppercase md:col-span-full md:justify-self-start">
          {title}
        </h1>
        <View key={view} notify={notify} />
      </main>
      <div
        className="pointer-events-none fixed bottom-6 left-[50%] transform-[translateX(-50%)] rounded-full bg-jet px-4.5 py-3 text-[13px] text-white opacity-0 transition-[opacity] duration-250 data-bad:bg-cherry-deep data-show:opacity-100"
        role="status"
        data-show={toast.show ? '' : undefined}
        data-bad={toast.bad ? '' : undefined}
      >
        {toast.text}
      </div>
    </>
  );
}

/* big: the profile page, where these lines are all there is */
function Rows({ big, list }) {
  return (
    <dl
      className={`my-0 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2.5 text-[14px] ${big ? 'max-xl:content-start max-xl:gap-5 max-xl:text-[17px] xl:gap-x-12 xl:gap-y-[clamp(18px,3.4vh,40px)] xl:self-center xl:text-[clamp(20px,2vw,30px)]' : 'xl:text-[17px]'}`}
    >
      {list.map(([label, value]) => (
        <Row key={label} label={label} value={value} />
      ))}
    </dl>
  );
}

function Row({ label, value }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className="ml-0 wrap-anywhere">{value || 'Not added'}</dd>
    </>
  );
}

function Info({ big, p }) {
  return (
    <Rows
      big={big}
      list={[
        ['Full name', p.name],
        ['Phone', p.phone ? (p.code || '+91') + ' ' + p.phone : ''],
        ['Email', p.email],
        ['City', p.city],
      ]}
    />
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

function Profile({ notify }) {
  const [profile, setProfile] = useState(getProfile);
  const [editing, setEditing] = useState(!profile.name);

  if (!editing)
    return (
      <section className="grid shrink-0 grow content-start gap-4.5 rounded-[32px] bg-white p-[clamp(18px,4vw,30px)] shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] max-xl:grid-rows-[auto_1fr_auto] xl:grid-cols-[auto_1fr] xl:grid-rows-[auto_1fr] xl:gap-x-[clamp(32px,5vw,80px)] xl:gap-y-7 xl:p-[clamp(28px,3vw,48px)] xl:text-[16px]">
        <span className="grid size-21 shrink-0 cursor-default items-center justify-items-center overflow-hidden rounded-full border border-jet/25 bg-pale text-jet transition-[border-color,box-shadow] max-xl:size-33 max-xl:justify-self-center xl:size-[clamp(180px,20vw,320px)] xl:self-center">
          <Avatar src={profile.pic} icon="size-[40%]" />
        </span>
        <Info big p={profile} />
        <button
          type="button"
          className="cursor-pointer justify-self-start rounded-full border border-cherry bg-cherry px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-white transition-[background,border-color] hover:border-cherry-deep hover:bg-cherry-deep max-xl:justify-self-stretch max-xl:py-3.75 xl:col-span-full xl:self-end"
          onClick={() => setEditing(true)}
        >
          Edit Profile
        </button>
      </section>
    );

  return (
    <ProfileForm
      profile={profile}
      notify={notify}
      onCancel={() => setEditing(false)}
      onSaved={(next) => {
        setProfile(next);
        setEditing(false);
        profileChanged();
        notify('Profile saved.');
      }}
    />
  );
}

function ProfileForm({ profile, notify, onCancel, onSaved }) {
  const [pic, setPic] = useState(profile.pic || '');
  const [error, setError] = useState('');
  const file = useRef(null);

  async function choosePhoto(e) {
    const chosen = e.target.files[0];
    if (!chosen) return;
    try {
      setPic(await cropSquare(chosen));
    } catch {
      notify('That file is not a readable image.', true);
    }
  }

  function pick(src) {
    setPic(src);
    file.current.value = '';
  }

  function submit(e) {
    e.preventDefault();
    const d = {};
    for (const k of ['name', 'code', 'phone', 'email', 'city']) d[k] = e.target.elements[k].value.trim();
    d.phone = d.phone.replace(/[\s-]/g, '');
    let problem = '';
    if (d.name.length < 2) problem = 'Enter your full name.';
    else if (!(d.code === '+91' ? /^[6-9]\d{9}$/ : /^\d{6,14}$/).test(d.phone))
      problem = 'Enter a valid phone number (10 digits for +91).';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) problem = 'Enter a valid email address.';
    const next = { ...d, pic };
    if (!problem && write('localStorage', 'veyzoProfile', next)) onSaved(next);
    else setError(problem || 'This browser could not save your profile.');
  }

  return (
    <form
      className="mb-0 grid shrink-0 grow content-start gap-4.5 rounded-[32px] bg-white p-[clamp(18px,4vw,30px)] shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] md:grid-cols-[1fr_1fr] md:gap-x-[clamp(20px,3vw,48px)] md:gap-y-[clamp(18px,3.2vh,32px)] xl:content-between xl:p-[clamp(28px,3vw,48px)] xl:text-[16px]"
      noValidate
      onSubmit={submit}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="grid size-21 shrink-0 cursor-default items-center justify-items-center overflow-hidden rounded-full border border-jet/25 bg-pale text-jet transition-[border-color,box-shadow]">
          <Avatar src={pic} />
        </span>
        <label className="grid gap-2 text-[13px] font-semibold xl:text-[14px]">
          Profile picture (optional)
          <input className={inputStyle} ref={file} type="file" accept="image/*" onChange={choosePhoto} />
        </label>
        {pic && (
          <button className={buttonStyle} type="button" onClick={() => pick('')}>
            Remove
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Sample avatars">
        <span className="w-full text-[13px] text-muted">Or pick a sample</span>
        {SAMPLE_AVATARS.map((src, i) => (
          <button
            className="size-13 cursor-pointer rounded-full border-solid border-transparent bg-transparent p-0.5 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[transform,border-color] hover:transform-[translateY(-3px)] aria-pressed:border-jet aria-pressed:text-white"
            key={i}
            type="button"
            aria-label={'Sample avatar ' + (i + 1)}
            aria-pressed={pic === src}
            onClick={() => pick(src)}
          >
            <img className="block size-[100%] rounded-full" src={src} alt="" />
          </button>
        ))}
      </div>
      <Field label="Full name" name="name" defaultValue={profile.name} autoComplete="name" maxLength={60} />
      <div className="grid grid-cols-[100px_1fr] gap-2.5">
        <label className="grid gap-2 text-[13px] font-semibold xl:text-[14px]">
          Code
          <select
            className="w-full rounded-[14px] border-mist bg-white p-3 font-label text-[14px] leading-[normal] font-normal text-jet hover:border-smoke xl:px-4 xl:py-3.75 xl:text-[16px]"
            name="code"
            defaultValue={profile.code || '+91'}
          >
            {CODES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <Field label="Phone number" name="phone" defaultValue={profile.phone} type="tel" inputMode="numeric" />
      </div>
      <Field label="Email address" name="email" defaultValue={profile.email} type="email" autoComplete="email" />
      <Field label="City / location (optional)" name="city" defaultValue={profile.city} />
      <p className="my-0 max-w-[75ch] text-[13px] text-cherry-deep md:col-span-full" role="alert">
        {error}
      </p>
      <div className="flex flex-wrap items-center gap-2 md:col-span-full">
        <button className="cursor-pointer rounded-full border border-cherry bg-cherry px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-white transition-[background,border-color] hover:border-cherry-deep hover:bg-cherry-deep">
          Save Changes
        </button>
        {profile.name && (
          <button className={buttonStyle} type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function Preference({ big, name, label, notify }) {
  return (
    <label
      className={`flex items-center justify-between gap-4 ${big ? 'rounded-[22px] bg-pale p-[clamp(18px,2.4vw,36px)] text-[clamp(18px,2vw,30px)] leading-[1.3]' : 'text-[14px] xl:text-[17px]'}`}
    >
      {label}
      <input
        className={`shrink-0 rounded-[14px] border border-mist bg-white p-3 font-label text-[14px] leading-[normal] font-normal text-jet accent-cherry hover:border-smoke ${big ? 'size-7' : 'size-5'}`}
        type="checkbox"
        defaultChecked={getPrefs()[name]}
        onChange={(e) => {
          const ok = write('localStorage', 'veyzoPrefs', { ...getPrefs(), [name]: e.target.checked });
          notify(ok ? 'Preference saved.' : 'Could not save in this browser.', !ok);
        }}
      />
    </label>
  );
}

function firstOpened() {
  const saved = read('localStorage', 'veyzoSince');
  if (saved) return saved;
  const today = new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' });
  write('localStorage', 'veyzoSince', today);
  return today;
}

function Settings({ notify }) {
  const { search } = useLocation();
  const [profile, setProfile] = useState(getProfile);
  const [since] = useState(firstOpened);
  const [sure, setSure] = useState(false);
  const reviews = read('localStorage', 'veyzoReviews', {}).reviews || [];

  function erase() {
    if (!sure) return setSure(true);
    remove('localStorage', 'veyzoProfile');
    setProfile({});
    setSure(false);
    profileChanged();
    notify('Profile deleted.');
  }

  return (
    <>
      <section className="grid shrink-0 grow content-start gap-4.5 rounded-[32px] bg-white p-[clamp(18px,4vw,30px)] shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] xl:p-[clamp(24px,2.2vw,40px)] xl:text-[16px]">
        <h2 className={titleStyle}>Personal information</h2>
        <Info p={profile} />
        <Link className={linkButtonStyle} to={'/account/profile' + search}>
          Edit in My Profile
        </Link>
      </section>
      <section className={cardStyle}>
        <h2 className={titleStyle}>Account details</h2>
        <Rows
          list={[
            ['Account type', 'Prototype, this browser only'],
            ['First opened settings', since],
            ['Contributions', String(reviews.length)],
            ['XP', String(reviews.reduce((sum, r) => sum + r.xp, 0))],
          ]}
        />
      </section>
      <section className={cardStyle}>
        <h2 className={titleStyle}>Privacy settings</h2>
        <Preference name="showName" label="Show my first name on my contributions" notify={notify} />
        <button
          className="cursor-pointer justify-self-start rounded-full border border-mist bg-white px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-jet aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white"
          type="button"
          onClick={erase}
        >
          {sure ? 'Click again to delete' : 'Delete my saved profile'}
        </button>
      </section>
      <section className={cardStyle}>
        <h2 className={titleStyle}>Notification preferences</h2>
        <Link className={linkButtonStyle} to={'/account/notifications' + search}>
          Manage notifications
        </Link>
      </section>
      <button
        className="mt-3 shrink-0 cursor-pointer self-start justify-self-start rounded-full border border-mist bg-white px-4 py-2.75 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-jet aria-pressed:border-jet aria-pressed:text-white md:col-span-full md:mt-0"
        type="button"
        onClick={askLogout}
      >
        Logout
      </button>
    </>
  );
}

function Notifications({ notify }) {
  return (
    <section className="grid shrink-0 grow grid-rows-[1fr_1fr_auto] content-stretch gap-3 rounded-[32px] bg-white p-[clamp(18px,4vw,30px)] shadow-[0px_24px_44px_-30px_rgb(11_11_12/0.35)] md:grid-cols-[1fr_1fr] md:grid-rows-[1fr_auto] md:gap-4 xl:p-[clamp(28px,3vw,48px)] xl:text-[16px]">
      <Preference big name="replies" label="Alert me to new replies in a community" notify={notify} />
      <Preference big name="invites" label="Show pending count on Invitations" notify={notify} />
      <p className="my-0 max-w-[75ch] text-[12px] text-muted md:col-span-full">
        In-app only. No emails, texts or push messages are sent.
      </p>
    </section>
  );
}
