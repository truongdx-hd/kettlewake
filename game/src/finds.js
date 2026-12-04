// Every site worth landing for: what it costs in days, what it is, and how it changes the voyage.
// gift: water | warmth | days | basin | spout | whistle | cosy | coal | ember | sieve | glass | chart | verse | (none: renown only)

export const FINDS = [
  { id: 'tea', world: 'nettlewick', site: 'The green kitchen', days: 1, renown: 2, gift: 'warmth', title: 'Nettle Tea for Strangers', note: 'It stings, then it sings. The boiler has not been this warm since launch.', effect: 'Warmth filled' },
  { id: 'postbox', world: 'nettlewick', site: 'Under the hedge', days: 1, renown: 2, gift: 'chart', charts: ['dunmarrow', 'lanternrind', 'mothparish'], title: 'Postbox of Unsent Letters', note: 'Three letters, three addresses. None of them is on the almanac chart.', effect: 'Three worlds charted' },
  { id: 'whale', world: 'puddle', site: 'The deep end', days: 2, renown: 5, title: 'A Whale in Ankle Water', note: 'It lies on its side and is perfectly content. It asked after the weather.', effect: 'Renown' },
  { id: 'keeper', world: 'puddle', site: 'The lighthouse', days: 1, renown: 2, gift: 'chart', charts: ['thimble', 'cogmoss', 'loom'], title: "The Keeper's Wet Chart", note: 'Drawn in soap on the lamp-room glass: the way to Old Marm.', effect: 'Three worlds charted' },
  { id: 'bell', world: 'dunmarrow', site: 'The tallest bell', days: 2, renown: 3, gift: 'whistle', title: 'The Bell That Rings Downward', note: 'We filed a sliver from its lip for the whistle. Worlds twice as far will hear us.', effect: 'Whistle carries much further' },
  { id: 'footprints', world: 'dunmarrow', site: 'The still dune', days: 1, renown: 3, title: 'Sand That Keeps Footprints', note: 'One set goes out. One set comes back, a good deal larger.', effect: 'Renown' },
  { id: 'verse1', world: 'lanternrind', site: 'Inside the rind', days: 2, renown: 4, gift: 'verse', title: 'The Lamplit Verse', note: 'The lamps go out one at a time, in order, humming. The order is the tune.', effect: 'A verse of the Waking Tune' },
  { id: 'lamp', world: 'lanternrind', site: 'The crack', days: 1, renown: 2, gift: 'warmth', title: 'A Lamp Lit From Within', note: 'No oil, no wick. It only wanted somebody to carry it.', effect: 'Warmth filled' },
  { id: 'spout', world: 'cogmoss', site: 'The gear yard', days: 2, renown: 3, gift: 'spout', title: 'A Second Spout', note: 'It fits. Why does it fit? Whoever wound this world flew a kettle too.', effect: 'Thrust a third stronger' },
  { id: 'clock', world: 'cogmoss', site: 'The moss clock', days: 1, renown: 3, gift: 'days', amount: 6, title: 'The Clock That Grows', note: 'It flowers on the hour. We picked six hours that turned out to be days.', effect: '+6 days' },
  { id: 'coal', world: 'ashby', site: 'The smallest crater', days: 2, renown: 3, gift: 'coal', title: 'Coal That Purrs', note: 'It curls up in the firebox and will not be moved.', effect: 'Warmth lasts longer' },
  { id: 'glassrain', world: 'ashby', site: 'The south slope', days: 1, renown: 4, title: 'Warm Glass Rain', note: 'It sets on the hull as beads. The Kettlewake looks dressed for a wedding.', effect: 'Renown' },
  { id: 'verse2', world: 'loom', site: 'The long thread', days: 2, renown: 4, gift: 'verse', title: 'The Woven Verse', note: 'Pluck any thread and the whole ring hums one note back.', effect: 'A verse of the Waking Tune' },
  { id: 'night', world: 'loom', site: 'The dye vats', days: 1, renown: 4, title: 'A Yard of Unused Night', note: 'Folded, unworn, still with the stars pinned in.', effect: 'Renown' },
  { id: 'basin', world: 'thimble', site: 'The dimple field', days: 2, renown: 3, gift: 'basin', title: 'The Deep Basin', note: 'A dimple came loose. Hammered into the hull, it holds half as much again.', effect: 'Water tank +50' },
  { id: 'crab', world: 'thimble', site: 'The rim', days: 1, renown: 3, title: 'The Seamstress Crab', note: 'She mended a hole in the mate’s sleeve and would take no payment.', effect: 'Renown' },
  { id: 'thunder', world: 'snowglass', site: 'The blue shelf', days: 2, renown: 5, title: 'Thunder, Frozen Mid-Clap', note: 'It has been about to finish for nine hundred years.', effect: 'Renown' },
  { id: 'mirror', world: 'snowglass', site: 'The tall pane', days: 1, renown: 3, gift: 'glass', title: 'A Pane That Shows Tomorrow', note: 'In it, the Kettlewake flies toward a small blue flame. We noted the stars behind her.', effect: 'Search ring drawn in' },
  { id: 'cosy', world: 'hushwood', site: 'The quiet cabin', days: 2, renown: 3, gift: 'cosy', title: 'The Knitted Cosy', note: 'Exactly our size, with a hole for the spout. Nobody home to thank.', effect: 'The Cold bites half as hard' },
  { id: 'trees', world: 'hushwood', site: 'The ring of pines', days: 1, renown: 3, title: 'Trees That Hush', note: 'We told them a secret. They passed it on, but kindly.', effect: 'Renown' },
  { id: 'verse3', world: 'mothparish', site: 'The patient lamp', days: 2, renown: 4, gift: 'verse', title: 'The Moth Verse', note: 'Ten thousand wings, one beat. We counted it on our fingers.', effect: 'A verse of the Waking Tune' },
  { id: 'mothmap', world: 'mothparish', site: 'The vestry', days: 1, renown: 3, gift: 'chart', charts: ['snowglass', 'umberhull', 'eggmoon'], title: 'A Moth With a Map on Her Wings', note: 'Left wing, the Pale Aunt. Right wing, two worlds out in the Cold.', effect: 'Three worlds charted' },
  { id: 'breath', world: 'sleepingox', site: 'The warm valley', days: 1, renown: 3, gift: 'days', amount: 8, title: 'One Breath of the Ox', note: 'In, and the stars slow down. Out, and we had eight days more than before.', effect: '+8 days' },
  { id: 'sieve', world: 'sleepingox', site: 'Between the horns', days: 2, renown: 4, gift: 'sieve', title: 'The Comet Sieve', note: 'A bird’s nest of silver wire. Ice goes in as boulders and comes out as water.', effect: 'Comets give double water' },
  { id: 'verse4', world: 'umberhull', site: 'The engine room', days: 2, renown: 7, gift: 'verse', title: 'The Drowned Verse', note: 'The great engine stopped mid-bar. We finished the bar for it.', effect: 'A verse of the Waking Tune' },
  { id: 'cup', world: 'umberhull', site: "The captain's table", days: 1, renown: 6, title: 'The Last Cup of Captain Odd', note: 'Still warm. The chair, also, still warm.', effect: 'Renown' },
  { id: 'hatch', world: 'eggmoon', site: 'The knocking', days: 3, renown: 10, title: 'It Hatches', note: 'Small, damp and the colour of morning. It thinks the Kettlewake is its mother.', effect: 'Great renown' },
  { id: 'ember', world: 'eggmoon', site: 'The yolk', days: 2, renown: 5, gift: 'ember', title: 'The Yolk Ember', note: 'A coal of some unborn sun. The boiler can never go quite cold again.', effect: 'Warmth never falls below 30' },
];

export const findsOn = (worldId) => FINDS.filter((f) => f.world === worldId);
export const findById = (id) => FINDS.find((f) => f.id === id);
