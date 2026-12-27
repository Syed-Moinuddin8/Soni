export type PhotoFilter = 'original' | 'vintage' | 'cinematic';

export interface PhotoMemory {
  id: string;
  src: string;
  caption: string;
  date: string;
  location: string;
  alt: string;
  filter?: PhotoFilter;
}

export interface BalloonReason {
  id: string;
  label: string;
  reason: string;
  color: string;
  highlight: string;
}

export interface BirthdayConfig {
  personName: string;
  senderName: string;
  age: string; // Shown as numbered candles on the cake, e.g. '21' or '24'
  displayDate: string;
  invitationLine: string;
  invitationHint: string;
  invitationButton: string;
  cupidCaption: string;
  splashEyebrow: string;
  splashTitle: string;
  splashHighlight: string;
  splashSubtitle: string;
  splashButton: string;
  splashFooter: string;
  treeIntro: string;
  treeEyebrow: string;
  treeSecondHeading: string;
  treeBirthdayLinePrefix: string;
  treeBirthdayNameHighlight: string;
  treeSupportMessage: string;
  treeSubtitle: string;
  treeButtonLabel: string;
  treeTransitionToast: string;
  balloonReasons: BalloonReason[];
  hiddenBalloon: BalloonReason;
  photoFilter: PhotoFilter;
  photos: PhotoMemory[];
  letterGreeting: string;
  letterParagraphs: string[];
  letterClosing: string;
  hiddenNote: {
    title: string;
    message: string;
    signOff: string;
  };
  music: {
    title: string;
    artist: string;
    filePath: string; // Drop your MP3 at /public/music/birthday-song.mp3
  };
}

/**
 * ----------------------------------------------------------------------------
 * CENTRALIZED BIRTHDAY CONFIGURATION
 * ----------------------------------------------------------------------------
 * Personalize every scene by editing this single file.
 * Replace photos by placing files in /public/images/ and updating `src`.
 * Replace music by placing an MP3 in /public/music/ and updating `filePath`.
 * ----------------------------------------------------------------------------
 */
export const birthdayConfig: BirthdayConfig = {
  personName: 'Soni',
  senderName: 'Your forever bestie',
  age: '21',
  displayDate: 'December 27',

  invitationLine:
    'Your bestie made this just for you. Find a quiet minute and turn your sound on.',
  invitationHint: 'Made with endless love and laughter.',
  invitationButton: 'Unwrap it',

  cupidCaption: 'a little something, for my favorite bestie',

  splashEyebrow: 'a little wish for someone special...',
  splashTitle: 'Happy Birthday',
  splashHighlight: 'My Favourite Human',
  splashSubtitle:
    'To the girl who makes ordinary moments extraordinary. Life is a little brighter, crazier and so much better with you in it.',
  splashButton: 'Continue to Your Surprise',
  splashFooter: 'With love, your forever bestie.',

  treeIntro: 'Psst... someone very special has a surprise waiting! 💗',
  treeEyebrow: 'Hey Bestie,',
  treeSecondHeading: "It's YOUR Day!",
  treeBirthdayLinePrefix: 'Happiest Birthday, My lovely Baccha,',
  treeBirthdayNameHighlight: 'Soniii!',
  treeSupportMessage:
    'The world got a little more beautiful the day you were born. And honestly, my world got a whole lot better when you became part of it.',
  treeSubtitle:
    "365 days of being YOU. Today, we're celebrating the most wonderful person and the most unforgettable bestie!",
  treeButtonLabel: "Let's Make Some Birthday Magic ✨",
  treeTransitionToast: 'Hold on, Bestie! Your surprises are waiting... 💕',

  balloonReasons: [
    {
      id: 'reason-1',
      label: 'Reason No. 1',
      reason: 'You always show up, no matter how chaotic life gets',
      color: '#ff5d73',
      highlight: '#ff9fae',
    },
    {
      id: 'reason-2',
      label: 'Reason No. 2',
      reason: 'Your laugh instantly fixes my worst days',
      color: '#f26ca7',
      highlight: '#ffc0dc',
    },
    {
      id: 'reason-3',
      label: 'Reason No. 3',
      reason: 'Little bundle of pure joy and chaos',
      color: '#ff9e44',
      highlight: '#ffd4a3',
    },
    {
      id: 'reason-4',
      label: 'Reason No. 4',
      reason: 'You are my safest place to be completely myself',
      color: '#6ec4e8',
      highlight: '#b8e8fa',
    },
    {
      id: 'reason-5',
      label: 'Reason No. 5',
      reason: 'Life is genuinely ten times brighter with you in it',
      color: '#a884f3',
      highlight: '#d6c3ff',
    },
  ],

  hiddenBalloon: {
    id: 'reason-hidden',
    label: 'The Secret Reason',
    reason: "The biggest reason? Simply because you're YOU. And that's more than enough. ❤️",
    color: '#f5b841',
    highlight: '#ffe8a8',
  },

  photoFilter: 'original',
  photos: [
    {
      id: 'photo-1',
      src: '/src/assets/images/memory_sunset_coast_1798356891038.jpg',
      caption: 'Golden hour by the water',
      date: 'Summer',
      location: 'The Boardwalk',
      alt: 'Wooden coastal boardwalk leading into a glowing golden sunset over calm ocean waves',
    },
    {
      id: 'photo-2',
      src: '/src/assets/images/memory_coffee_morning_1798356892234.jpg',
      caption: 'Endless catch-up mornings',
      date: 'Spring',
      location: 'Corner Café',
      alt: 'Sunlit cafe table with two porcelain espresso cups, a croissant, and blush flowers',
    },
    {
      id: 'photo-3',
      src: '/src/assets/images/hero_celebration_portrait_1798356890446.jpg',
      caption: 'My favorite smile in warm light',
      date: 'Birthday',
      location: 'By the Window',
      alt: 'Warm sunlit portrait holding blush garden roses beside sheer linen curtains and a candle',
    },
    {
      id: 'photo-4',
      src: '/src/assets/images/memory_sparklers_night_1798356891965.jpg',
      caption: 'Sparklers & midnight wishes',
      date: 'Autumn',
      location: 'Under the Stars',
      alt: 'Hands holding glowing golden sparklers against a deep twilight sky',
    },
    {
      id: 'photo-5',
      src: '/src/assets/images/memory_flowers_table_1798356889731.jpg',
      caption: 'Candlelight & roses for my bestie',
      date: 'Evening',
      location: 'Favorite Table',
      alt: 'Candlelight dinner table with blush garden roses and two champagne flutes',
    },
    {
      id: 'photo-6',
      src: '/src/assets/images/memory_lantern_sky_1798356892296.jpg',
      caption: 'Every wish rising skyward',
      date: 'December',
      location: 'Lantern Lake',
      alt: 'Warm glowing paper lanterns drifting upward into a starry indigo twilight sky',
    },
  ],

  letterGreeting: 'Dear Soniii,',
  letterParagraphs: [
    'Some people walk into your life and quietly become home — and Baccha, you are honestly that person for me.',
    'Thank you for every late-night rant, every uncontrollable laugh, every tiny check-in, and every moment you reminded me I was never alone.',
    'I hope this new chapter gives you everything you give so freely to everyone else: endless joy, gentle mornings, wild dreams coming true, and reasons to smile every single day.',
    'Never stop being your wonderfully warm, chaotic, irreplaceable self. Here is to us and a hundred more birthdays together.',
  ],
  letterClosing: 'Happiest Birthday, Bestie! ❤️',

  hiddenNote: {
    title: 'A secret just for you, Soni',
    message:
      'If you found this little star, here is one extra reminder: out of all the billions of people on this planet, I still cannot believe how lucky I got having you as my best friend.',
    signOff: 'Love you endlessly, Baccha.',
  },

  music: {
    title: 'Birthday Music Box',
    artist: 'Soft Lullaby',
    filePath: '/music/birthday-song.mp3',
  },
};
