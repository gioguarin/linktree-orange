export type IconName =
  | 'globe'
  | 'terminal'
  | 'github'
  | 'linkedin'
  | 'x'
  | 'instagram'
  | 'radio'
  | 'shield'
  | 'cpu'
  | 'book'
  | 'mail';

export interface LinkItem {
  key: string;
  name: string;
  subtitle: string;
  url: string;
  icon: IconName;
  badge?: string;
  featured?: boolean;
}

export interface NetworkDomain {
  domain: string;
  label: string;
  status: 'live' | 'building';
  url?: string;
}

export interface SpotifyPlaylist {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  group: 'Featured' | 'Useless Trash';
  url: string;
}

export const SPOTIFY_PLAYLISTS: SpotifyPlaylist[] = [
  {
    id: '37i9dQZF1E4qimvSrmUL3y',
    title: 'MF DOOM Radio',
    shortTitle: 'MF DOOM Radio',
    description: 'With DANGERDOOM, CZARFACE, Viktor Vaughn and more',
    group: 'Featured',
    url: 'https://open.spotify.com/playlist/37i9dQZF1E4qimvSrmUL3y',
  },
  {
    id: '4S76srbj90xpg7ynItLI3F',
    title: 'SYNsational playlist for SOCC Survival',
    shortTitle: 'SYNsational SOCC',
    description:
      "Just because we're stopping attacks and saving the world one call at a time doesnt mean we have to stop the jam",
    group: 'Featured',
    url: 'https://open.spotify.com/playlist/4S76srbj90xpg7ynItLI3F',
  },
  {
    id: '7kwLDkhVHWgdLM4O4ev66z',
    title: 'HelloWorld-us-east-67',
    shortTitle: 'HelloWorld-us-east-67',
    description: 'Don’t forget to open a JIRA ticket before you update the playlist',
    group: 'Featured',
    url: 'https://open.spotify.com/playlist/7kwLDkhVHWgdLM4O4ev66z',
  },
  {
    id: '37i9dQZEVXgx8fiE8OXw9V',
    title: "riøt's Top Songs 2026",
    shortTitle: 'Top Songs 2026',
    description: 'The songs you played most this year.',
    group: 'Featured',
    url: 'https://open.spotify.com/playlist/37i9dQZEVXgx8fiE8OXw9V',
  },
  {
    id: '6vuZcCHImyyHQGt0sPiiWf',
    title: 'break glass In case of an emergency',
    shortTitle: 'Break Glass Emergency',
    description: 'ayo dj riot',
    group: 'Featured',
    url: 'https://open.spotify.com/playlist/6vuZcCHImyyHQGt0sPiiWf',
  },
  {
    id: '2pkqA4QM1LMZcvpTa72KXZ',
    title: 'ethiopian jazz',
    shortTitle: 'Ethiopian Jazz',
    description: 'Curated by rosie.carroll · 40 tracks of classic Ethiopian jazz grooves.',
    group: 'Featured',
    url: 'https://open.spotify.com/playlist/2pkqA4QM1LMZcvpTa72KXZ',
  },
  {
    id: '3eYLYVJRlRmSsvIN7czRcQ',
    title: 'Adult Swim Bumps (The Best)',
    shortTitle: 'Adult Swim Bumps',
    description: 'The only bump playlist you need. Thanks for listening! Still going strong in 2026!',
    group: 'Featured',
    url: 'https://open.spotify.com/playlist/3eYLYVJRlRmSsvIN7czRcQ',
  },
  {
    id: '6Q1VWof136WPHlYy8vTjhe',
    title: 'Useless trash Which you should check out _V.6_08.2025 birthday edition',
    shortTitle: 'Useless Trash V.6',
    description:
      'Ayyyy its my last year before i turn thirty... shit. oh well in the mean time heres the new playlist . Also 69 songs was unintentional. Nice',
    group: 'Useless Trash',
    url: 'https://open.spotify.com/playlist/6Q1VWof136WPHlYy8vTjhe',
  },
  {
    id: '2jDP3wWxP4AWa1wRNjCu1f',
    title: 'Useless trash Which you should check out_V.5_9.2024 The return of the playlist',
    shortTitle: 'Useless Trash V.5',
    description: 'OooOOoOoOoOO the long awaited return',
    group: 'Useless Trash',
    url: 'https://open.spotify.com/playlist/2jDP3wWxP4AWa1wRNjCu1f',
  },
  {
    id: '4oPL9LZslRIIZZdxcH24zW',
    title: 'Useless trash Which you should check out_V.4_2.2021 Quarantine Edition',
    shortTitle: 'Useless Trash V.4',
    description:
      'It is TIIIME to update this shit, holy cow 2020 was a mess for many reasons. Covid sucks, people suck, staying at home sucks. But you know what doesnt suck? Music to check out and pass the time in this hellscape. New reason to listen to my trash so uhhhh enjoy. I love you',
    group: 'Useless Trash',
    url: 'https://open.spotify.com/playlist/4oPL9LZslRIIZZdxcH24zW',
  },
  {
    id: '0dzA3n3fgmQ5nJBUKwcysV',
    title: 'Useless trash Which you should check out _V.3_4.2019',
    shortTitle: 'Useless Trash V.3',
    description:
      'Wowie its been over a year since V2, Lets keep this train going. Clearly this is a work in progress so check back whenever my dudes. Also sorry not sorry that none of these blend in too well.',
    group: 'Useless Trash',
    url: 'https://open.spotify.com/playlist/0dzA3n3fgmQ5nJBUKwcysV',
  },
  {
    id: '3sa6D5iveXB7oyePatTlML',
    title: 'Useless trash Which you should check out _V.2_10.2018',
    shortTitle: 'Useless Trash V.2',
    description:
      'Its been a minute since i updated my personal taste in music, well. at least in the eyes of the public. Version 2 is going to pick up where V1 left off, well. Here we go!',
    group: 'Useless Trash',
    url: 'https://open.spotify.com/playlist/3sa6D5iveXB7oyePatTlML',
  },
  {
    id: '4oKmwLuZE5Q3bsyml6Zj03',
    title: 'Useless trash which you should check out_V.1_5.2017',
    shortTitle: 'Useless Trash V.1',
    description: 'HI, My music taste varries and prob a better bio then whatever babble i can come up with',
    group: 'Useless Trash',
    url: 'https://open.spotify.com/playlist/4oKmwLuZE5Q3bsyml6Zj03',
  },
];

export const USER_CONFIG = {
  name: process.env.NEXT_PUBLIC_USER_NAME || 'Gio Guarin',
  username: process.env.NEXT_PUBLIC_USER_USERNAME || '@r1otctrl',
  domain: process.env.NEXT_PUBLIC_DOMAIN || 'gioguar.in',
  title: process.env.NEXT_PUBLIC_USER_TITLE || 'SOCC Engineer · RF & Maker',
  location: process.env.NEXT_PUBLIC_USER_LOCATION || 'South Florida · DCG561/305',
  bio:
    process.env.NEXT_PUBLIC_USER_BIO ||
    'Akamai SOCC Incident Responder, AI red-team researcher, Warwheeling creator (DEF CON RF Village), and Raspberry Pi hydroponics builder.',
  avatar:
    process.env.NEXT_PUBLIC_USER_AVATAR ||
    'https://avatars.githubusercontent.com/u/24503447?v=4',
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'https://gioguarin.com',
};

export const FEATURED_LINKS: LinkItem[] = [
  {
    key: 'portfolio',
    name: 'Portfolio & Field Notes',
    subtitle: 'gioguarin.com',
    url: process.env.NEXT_PUBLIC_PORTFOLIO_URL || 'https://gioguarin.com',
    icon: 'globe',
    badge: 'LIVE',
    featured: true,
  },
  {
    key: 'ddos-globe',
    name: '3D DDoS Attack Globe',
    subtitle: 'ddos.gioguarin.com',
    url: process.env.NEXT_PUBLIC_DDOS_GLOBE_URL || 'https://ddos.gioguarin.com',
    icon: 'shield',
    badge: 'LIVE',
    featured: true,
  },
  {
    key: 'r1otctrl',
    name: 'R1OTCTRL — Hacker Persona',
    subtitle: 'r1otctrl.com · RF & Ops Hub',
    url: 'https://r1otctrl.com',
    icon: 'terminal',
    badge: 'LIVE',
    featured: true,
  },
  {
    key: 'warwheeling',
    name: 'Warwheeling',
    subtitle: 'warwheeling.com · Onewheel × RF',
    url: 'https://warwheeling.com',
    icon: 'radio',
    badge: 'LIVE',
    featured: true,
  },
];

export const SOCIAL_LINKS: LinkItem[] = [
  {
    key: 'plantsandpython',
    name: 'Plants & Python (Hydroponics)',
    subtitle: 'plantsandpython.com · Raspberry Pi NFT automation',
    url: 'https://plantsandpython.com',
    icon: 'cpu',
    badge: 'Maker',
  },
  {
    key: 'instagram-r1otctrl',
    name: 'Instagram — R1OTCTRL',
    subtitle: '@r1otctrl · Hacker persona, RF & builds',
    url: process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://instagram.com/r1otctrl',
    icon: 'instagram',
    badge: 'Persona',
  },
  {
    key: 'warwheeling-talk',
    name: 'Warwheeling: The Wireless Sk8r',
    subtitle: 'DEF CON 32 RF Village Talk (YouTube)',
    url:
      process.env.NEXT_PUBLIC_WARWHEELING_URL ||
      'https://www.youtube.com/watch?v=sJwjOMwJFnU',
    icon: 'radio',
    badge: 'DEF CON',
  },
  {
    key: 'hackerhauseviz',
    name: 'HackerHauseViz (3D Audio Viz)',
    subtitle: 'gioguarin.com/hackerhauseviz · System / Tab Audio + FFT',
    url: 'https://gioguarin.com/hackerhauseviz/',
    icon: 'cpu',
    badge: 'Audio',
  },
  {
    key: 'hall-of-attempts',
    name: 'Hall of Attempts (Live 3D)',
    subtitle: 'gioguarin.com/hall-of-attempts · DeepSeek image-to-3D columns',
    url: 'https://gioguarin.com/hall-of-attempts/',
    icon: 'cpu',
    badge: '3D',
  },
  {
    key: 'field-notes',
    name: 'AI Field Studies (LMFN-01)',
    subtitle: 'gioguarin.com/research · Local LLM red-team evals',
    url:
      process.env.NEXT_PUBLIC_FIELD_NOTES_URL ||
      'https://gioguarin.com/research',
    icon: 'book',
    badge: 'Research',
  },
  {
    key: 'github',
    name: 'GitHub',
    subtitle: 'github.com/gioguarin · 18 public projects',
    url: process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com/gioguarin',
    icon: 'github',
  },
  {
    key: 'x',
    name: 'X / Twitter',
    subtitle: '@r1otctrl',
    url: process.env.NEXT_PUBLIC_TWITTER_URL || 'https://x.com/r1otctrl',
    icon: 'x',
  },
  {
    key: 'linkedin',
    name: 'LinkedIn',
    subtitle: 'linkedin.com/in/guarin',
    url:
      process.env.NEXT_PUBLIC_LINKEDIN_URL ||
      'https://www.linkedin.com/in/guarin/',
    icon: 'linkedin',
  },
];

export const ALL_LINKS: LinkItem[] = [...FEATURED_LINKS, ...SOCIAL_LINKS];

export const NETWORK_DOMAINS: NetworkDomain[] = [
  { domain: 'gioguarin.com', label: 'Portfolio', status: 'live', url: 'https://gioguarin.com' },
  { domain: 'ddos.gioguarin.com', label: '3D Globe', status: 'live', url: 'https://ddos.gioguarin.com' },
  { domain: 'r1otctrl.com', label: 'Hacker Persona', status: 'live', url: 'https://r1otctrl.com' },
  { domain: 'warwheeling.com', label: 'Onewheel × RF', status: 'live', url: 'https://warwheeling.com' },
  { domain: 'plantsandpython.com', label: 'RPi Hydroponics', status: 'live', url: 'https://plantsandpython.com' },
];
