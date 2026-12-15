// scenes.js — the five Pasar Pagi scenes and their fifty differences.
// One dawn-to-dusk walk through a Nusantara market town: market, coffee stall,
// little station, fish harbour, rice terraces at dusk. Every scene is drawn
// from named objects in render.js; each difference below names the object that
// changes between the left (original) and right (changed) panel, where it sits
// in the 640x480 panel, and how big a click it accepts. Kinds are kept fair:
// something vanishes, changes colour, shifts, flips, or appears.

export const PANEL_W = 640;
export const PANEL_H = 480;

const d = (id, name, kind, x, y, r) => ({ id, name, kind, x, y, r });

export const SCENES = [
  {
    id: 'pasar',
    title: 'Pasar Pagi',
    subtitle: 'Scene 1 · the morning market wakes',
    seconds: 240,
    diffs: [
      d('awning', 'the middle awning turned plum', 'colour', 320, 128, 48),
      d('lamp', 'a hanging lamp went out', 'vanish', 92, 152, 32),
      d('chili', 'the chilli string was sold', 'vanish', 470, 170, 36),
      d('bananas', 'the bananas went back to green', 'colour', 150, 254, 38),
      d('apples', 'the apples turned green', 'colour', 390, 366, 42),
      d('cat', 'the market cat slipped away', 'vanish', 548, 404, 40),
      d('scale', 'the scales tipped the other way', 'flip', 262, 294, 38),
      d('umbrella', 'the vendor umbrella changed colour', 'colour', 76, 264, 44),
      d('rooster', 'the rooster left the roof', 'vanish', 522, 84, 34),
      d('chick', 'a chick hatched by the crates', 'appear', 454, 426, 30),
    ],
  },
  {
    id: 'warung',
    title: 'Warung Kopi',
    subtitle: 'Scene 2 · coffee, radio and rain on the zinc roof',
    seconds: 225,
    diffs: [
      d('clock', 'the wall clock jumped ahead', 'shift', 540, 92, 38),
      d('menu', 'the coffee price went up', 'shift', 150, 112, 50),
      d('kettle', 'the kettle was swapped for a teal one', 'colour', 330, 260, 42),
      d('cup', 'a cup was taken from the table', 'vanish', 452, 354, 32),
      d('antenna', 'the radio antenna swung over', 'flip', 94, 240, 40),
      d('bulb', 'the middle bulb burned out', 'vanish', 320, 66, 32),
      d('flower', 'the hibiscus bloomed yellow', 'colour', 586, 302, 34),
      d('poster', 'the poster sun became a moon', 'shift', 452, 130, 42),
      d('stool', 'a stool was carried off', 'vanish', 210, 394, 38),
      d('jar', 'the coffee jar filled with sugar', 'colour', 238, 180, 32),
    ],
  },
  {
    id: 'stasiun',
    title: 'Stasiun Kecil',
    subtitle: 'Scene 3 · the little station, one train a day',
    seconds: 210,
    diffs: [
      d('clock', 'the station clock tells a new time', 'shift', 320, 84, 40),
      d('signal', 'the signal turned green', 'colour', 586, 212, 36),
      d('suitcase', 'the suitcase was painted blue', 'colour', 150, 394, 40),
      d('bag', 'the bag left the bench', 'vanish', 452, 350, 36),
      d('passenger', 'the passenger ducked from the window', 'vanish', 238, 264, 34),
      d('smoke', 'a puff of steam drifted off', 'vanish', 96, 148, 42),
      d('stripe', 'the carriage stripe turned orange', 'colour', 470, 288, 46),
      d('hat', 'the porter changed his cap', 'colour', 542, 352, 32),
      d('bird', 'one more bird joined the wire', 'appear', 122, 68, 30),
      d('lamp', 'the platform lamp went dark', 'vanish', 192, 178, 32),
    ],
  },
  {
    id: 'pelabuhan',
    title: 'Pelabuhan Ikan',
    subtitle: 'Scene 4 · boats in with the morning catch',
    seconds: 195,
    diffs: [
      d('gull', 'a gull flew off', 'vanish', 150, 78, 34),
      d('lantern', 'the dock lantern went out', 'vanish', 110, 258, 34),
      d('sail', 'the big sail was dyed red', 'colour', 302, 172, 54),
      d('flag', 'a bunting flag changed colour', 'colour', 472, 98, 42),
      d('barrel', 'a barrel was rolled away', 'vanish', 550, 370, 38),
      d('bucket', 'a bucket appeared on the dock', 'appear', 394, 418, 32),
      d('fishjump', 'a fish leapt by the boat', 'appear', 254, 344, 36),
      d('hull', 'the boat stripe changed colour', 'colour', 472, 302, 46),
      d('netfish', 'the fish slipped out of the net', 'vanish', 122, 316, 40),
      d('cratefish', 'the crate fish turned pink', 'colour', 302, 394, 42),
    ],
  },
  {
    id: 'sawah',
    title: 'Sawah Senja',
    subtitle: 'Scene 5 · rice terraces at dusk, the hardest light',
    seconds: 180,
    diffs: [
      d('sun', 'the sun sank lower', 'shift', 472, 104, 46),
      d('scarehat', "the scarecrow's hat turned red", 'colour', 180, 222, 38),
      d('bell', "the buffalo's bell fell silent", 'vanish', 424, 342, 36),
      d('duck', 'a duck waddled off', 'vanish', 122, 412, 32),
      d('window', 'the hut window went dark', 'vanish', 542, 252, 34),
      d('coconuts', 'the coconuts were picked', 'vanish', 88, 152, 36),
      d('fireflies', 'fireflies came out early', 'appear', 322, 302, 38),
      d('basket', "the farmer's basket changed colour", 'colour', 262, 362, 36),
      d('reflection', 'the sun left the water', 'vanish', 472, 422, 46),
      d('bird', 'a bird left the evening sky', 'vanish', 252, 80, 32),
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
