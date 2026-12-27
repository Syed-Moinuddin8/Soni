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
const memoryImageModules = import.meta.glob<string>(
  '../assets/images/*.jpeg',
  { eager: true, import: 'default' }
);

const MEMORY_CAPTIONS = [
  'The Laal Saddi.. 🤭🤭',
  'My Queeen!!',
  "Can't speak get out of those Eyes",
  'My lady Don!!',
  'The Unforgettable momen🤗🤗🥰',
  'My Cutieee 😘',
  'Mera shona baccha',
  'The Unforgettable ride🥰🥹',
  'Thank youuuuu once again for this wonderfulll celebration mera baccha 🫂🫂',
  'The Lovely moments',
  'The hand that I never want to leave and want to hold it for the entire life irrespective of my role in ur life',
  'My both Queens innone frame😘😘',
  'My Queen stuns in any dress',
  'Another lovely movement',
  'My Red Butterfly',
  'You can always rest your self on my sholder baccha',
  'The best movements',
  'The dish that I love to have and always crave fo😁😁',
  'Once again happiest birthday meri jaaan 🫂🫂🫂',
  'Last but not the least have the wonderful day and In sha allah next year I will be with you on ur birthday and you will have the grand celebration 🎉 🎊',
];

const getImageOrder = (path: string): number => {
  const filename = path.split('/').pop() ?? '';
  const match = filename.match(/^(\d+)\./);
  return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
};

const defaultPhotos: PhotoMemory[] = Object.entries(memoryImageModules)
  .filter(([path]) => /^\d+\./.test(path.split('/').pop() ?? ''))
  .sort(([a], [b]) => getImageOrder(a) - getImageOrder(b))
  .map(([path, src]) => {
    const order = getImageOrder(path);
    const caption = MEMORY_CAPTIONS[order - 1] ?? `Memory ${order}`;
    return {
      id: `photo-${order}`,
      src,
      caption,
      date: `Memory ${order}`,
      location: 'Together',
      alt: caption,
    };
  });

export const birthdayConfig: BirthdayConfig = {
  personName: 'Soni',
  senderName: 'Your forever bestie',
  age: '23',
  displayDate: 'December 28',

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
      reason: 'You make even my most ordinary days feel like the best memories.',
      color: '#ff5d73',
      highlight: '#ff9fae',
    },
    {
      id: 'reason-2',
      label: 'Reason No. 2',
      reason: 'Your craziness, laughter and silly talks are things I never want to lose.',
      color: '#f26ca7',
      highlight: '#ffc0dc',
    },
    {
      id: 'reason-3',
      label: 'Reason No. 3',
      reason: 'No matter how messy life gets, having you around makes everything feel a little easier.',
      color: '#ff9e44',
      highlight: '#ffd4a3',
    },
    {
      id: 'reason-4',
      label: 'Reason No. 4',
      reason: "I can be my completely unfiltered, weird self around you, and that's my favourite feeling.",
      color: '#6ec4e8',
      highlight: '#b8e8fa',
    },
    {
      id: 'reason-5',
      label: 'Reason No. 5',
      reason: "If I had to choose my bestie in every lifetime, I'd still choose YOU, Soniii.❤️",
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
  photos: defaultPhotos,

  letterGreeting: '❤️ Mere Pyaare Baccha Soni Ke Naam ❤️',
  letterParagraphs: [
    'Happiest Birthdayyyyy mera bacchaaaa! ❤️😘',
    "Yaar Soni, seriously kabhi socha nahi tha ki humari friendship itni achhi ho jayegi. Jab hum pehli baar mile the na, tab toh humein khud nahi pata tha ki hum ek dusre ke achhe dost bhi ban payenge ya nahi. Aur dekho aaj, hum kahan se kahan aa gaye hain. Hahaha!",
    "Seriously yaar, ab toh tumse baat kiye bina mera ek din bhi nahi nikalta. Roz tumse baat karna, tumhe pareshan karna, tumhari taang kheenchna aur bina kisi reason ke tumhe tease karna meri daily routine ban chuki hai. Aur haan, don't worry, main tumhe aise hi har roz pareshan karne wala hoon. Ye meri job hai aur main isse kabhi resign nahi karne wala. Hahahaha! 😂",
    "Pata nahi yaar kab aur kaise tum meri life ka itna important part ban gayi, but yes, I'm really happy ki tum meri life mein ho. Tumse baat karna, tumhari bakwaas sunna, apni bakwaas sunana aur phir ek dusre ko pareshan karna, seriously I love all these little things.",
    'Aur Soni, aaj tumhare birthday par ek baat confess karni hai. Haan yaar, I LIKE YOU and I LOVE YOU! ❤️',
    "Aur sach bolun toh main tumse shaadi bhi karna chahta hoon, agar meri kismat ne saath diya toh. Hahaha! I know ye thoda unexpected ho sakta hai, but yes, it's true. Agar kabhi tum bhi mujhe apne husband ke roop mein accept kar paayi na, toh mere liye usse zyada khushi ki baat kuch nahi hogi. I don't know future mein kya hoga, but meri taraf se feelings genuine hain baccha. ❤️",
    'Ab ek important baat, please mujhe maaf kar dena un saari cheezon ke liye jinki wajah se maine tumhe hurt kiya hai ya tumhara gussa badhaya hai.',
    "Yaar, seriously mera kabhi bhi intention nahi tha tumhe hurt karne ka. Pata nahi kaise kabhi-kabhi aisi cheezein ho jaati hain aur end mein tumhe takleef hoti hai. Main maanta hoon ki galti meri bhi rahi hai aur chahe maine jaanbujhkar kiya ho ya nahi, tum hurt toh hui ho na. And I'm really really really sorry for that, meri baccha.",
    'Main kabhi nahi chahta tha ki meri wajah se tum upset ho ya tumhara mood kharab ho. But unfortunately aisa hua hai aur uske liye I\'m genuinely sorry yaar.',
    'Aur woh Pune wala time toh seriously mere liye bhi bahut tough tha.',
    'Jab tum Pune gayi thi na, honestly mujhe andar hi andar bahut darr lag raha tha ki kahin main apne person ko kho na doon. Shayad isi wajah se main thoda zyada possessive ho gaya tha aur tumhe bahut pareshan kiya. Main bas nahi chahta tha ki tum mujhse door ho jao, but uss chakkar mein maine tumhe hi hurt kar diya.',
    "I'm really sorry for everything baccha. Mujhe pata hai ki maine tumhe wahan kaafi suffer karwaya hai aur mujhe aisa nahi karna chahiye tha. Please forgive me yaar. I never wanted to make things difficult for you.",
    "Aur haan, tum mujhe iske liye jitna chahe daant lena, gussa kar lena, punish kar lena. Hahaha! I'm ready. 😂 Bas please mujhe maaf kar dena baccha.",
    'Aur ek baat jo main tumhe batana chahta tha, woh ye ki mera Pune aane ka plan actually 10 tareekh ko hi tha. Maine 9th ki night ki bus ticket bhi book kar li thi yaar. Main soch raha tha ki tumhe bina bataye aakar surprise dunga.',
    'Lekin kya hi bolun, ussi time TL ne mujhe office aane ko bol diya aur mera poora plan hi kharab ho gaya. Hahaha! 🥲 Itni excitement se plan kiya tha aur last mein sab kuch cancel karna pada. Seriously, mujhe bahut bura laga tha ki main tumse mil nahi paaya.',
    'Well, koi baat nahi. Kuch surprises abhi bhi pending hain. Dekhte hain kab complete hote hain. 😂❤️',
    "Aur Soni, ek baat aur, chahe humare beech kitni bhi fights ho jaayein, kitna bhi gussa ho jaaye, I really don't want ki humari ye bonding kabhi kharab ho. Tum meri life ki bahut special person ho yaar, aur main genuinely chahta hoon ki tum hamesha khush raho.",
    'At last, meri taraf se tumhare liye bas ek hi wish hai...',
    'Please hamesha aise hi khush rehna, apni smile kabhi mat khona aur life mein jo bhi karna chahti ho na, woh sab achieve karna. Khoob success paana, apne saare dreams complete karna aur life ko full enjoy karna.',
    'Kabhi bhi kisi cheez ke liye apni happiness compromise mat karna. Tumhe life mein woh sab mile jo tum deserve karti ho. Aur haan, jab bhi low feel ho na, toh yaad rakhna ki tumhare paas ek pagal insaan hai jo tumhe pareshan karne ke liye hamesha available rahega. Hahahaha! 😂',
    'Thank you yaar meri life mein aane ke liye. Thank you meri itni achhi bestie banne ke liye. Aur thank you meri daily life ka itna important part banne ke liye.',
    'Once again, Happiest Birthday meri pyaari Soni! ❤️',
    'I LOVE YOU BACCHAAAA! 😘',
    'Ab jao aur apna birthday enjoy karo. Aaj ke din bilkul tension nahi leni hai. Bas khush rehna, smile karna aur khoob saari masti karna.',
    'Lots of hugs, unlimited kisses and endless love mera lovely baccha Soniiii! ❤️😘',
    'Bye bye meri jaan!',
  ],
  letterClosing:
    'Aur haan, kal se phir wahi daily teasing aur pareshan karna continue rahega. Hahahahahaha! 😂❤️',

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
