import type { Social } from './types';

/*
 * Contact links. `primary` entries get the large treatment in the finale.
 * TODO: add a public email if you want one on the site, e.g.
 *   { id: 'email', label: 'Email', handle: 'you@example.com', href: 'mailto:you@example.com', primary: true },
 */
export const socials: Social[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'Amudhan Nagarajan',
    href: 'https://www.linkedin.com/in/amudhan-nagarajan-538898355/',
    primary: true,
  },
  { id: 'github', label: 'GitHub', handle: '@Blazerkai', href: 'https://github.com/Blazerkai', primary: true },
  { id: 'instagram', label: 'Instagram', handle: '@amu.dxb_22', href: 'https://www.instagram.com/amu.dxb_22/', primary: true },
  // Discord profile URLs need a numeric user ID, so the handle is copied to the clipboard instead.
  { id: 'discord', label: 'Discord', handle: 'blazerkai2.0' },
  // From the previous portfolio. TODO: confirm this is your Spotify profile.
  { id: 'spotify', label: 'Spotify', handle: 'Amudhan', href: 'https://open.spotify.com/user/amudhan' },
];
