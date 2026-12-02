import type { MusicConfig } from './types';

/*
 * The floating music player. Change the soundtrack here and nowhere else.
 *
 * Paste any Spotify track, album or playlist: copy its share link, e.g.
 *   https://open.spotify.com/playlist/4h0mF3IM4OumEUfp3ypW7B
 * then set `url` to that link and `uri` to spotify:<type>:<id>.
 *
 * Uses Spotify's official embed + iFrame API. No login or API keys needed.
 * Visitors who aren't logged in to Spotify hear 30-second previews; that is
 * Spotify's rule for embeds and the player says so.
 *
 * Default: a Spotify playlist of "what it feels like to be a memory", the same
 * mix the previous portfolio played from YouTube.
 */
export const music: MusicConfig = {
  provider: 'spotify',
  uri: 'spotify:playlist:4h0mF3IM4OumEUfp3ypW7B',
  url: 'https://open.spotify.com/playlist/4h0mF3IM4OumEUfp3ypW7B',
  fallbackTitle: 'what it feels like to be a memory',
  fallbackSubtitle: 'Spotify playlist',
};
