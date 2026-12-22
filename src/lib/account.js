import { read } from './storage';

export const getProfile = () => read('localStorage', 'veyzoProfile', {});

export const getPrefs = () => ({
  replies: true,
  invites: true,
  showName: false,
  ...read('localStorage', 'veyzoPrefs'),
});

/* The name shown on your own contributions */
export const displayName = () => {
  const { name } = getProfile();
  return getPrefs().showName && name ? name.split(' ')[0] : 'You';
};
