// The chart of the Saucer Reach: three suns, fourteen worlds and the ice that drifts between them.

export const SUNS = [
  { id: 'hearthstar', name: 'Hearthstar', x: 0, y: 0, r: 150, heat: 1050, core: '#ffe08a', mid: '#ffb347', edge: '#f2763d', halo: '255,150,70' },
  { id: 'marm', name: 'Old Marm', x: 2300, y: -800, r: 195, heat: 1000, core: '#ff9a6b', mid: '#e8533f', edge: '#a92b45', halo: '232,70,70' },
  { id: 'aunt', name: 'The Pale Aunt', x: -2100, y: 1200, r: 115, heat: 950, core: '#ffffff', mid: '#c9f0ee', edge: '#7cc7d6', halo: '120,205,220' },
];

// colours: ground, patch, light, dark. landmark: what stands on the rim and on the surface.
export const WORLDS = [
  { id: 'nettlewick', name: 'Nettlewick', x: -560, y: 330, r: 118, landmark: 'nettle', spring: true,
    colours: ['#5fa05a', '#3f7f55', '#a8cf6a', '#23513f'], sky: ['#f7c98b', '#f2a37a', '#b9688a'],
    hail: 'Hedges the height of chapels. Somebody has left a lamp on.' },
  { id: 'puddle', name: 'Puddle', x: 640, y: -390, r: 126, landmark: 'lighthouse', spring: true,
    colours: ['#3aa6b5', '#2a7f9c', '#8fdcd0', '#1c5474'], sky: ['#ffe2a8', '#f6b08a', '#6fb6bd'],
    hail: 'All sea, one ankle deep, and one lighthouse.' },
  { id: 'dunmarrow', name: 'Dunmarrow', x: 590, y: 530, r: 130, landmark: 'bell', spring: false,
    colours: ['#e0a04a', '#c97a3c', '#f6cf7d', '#8a4a35'], sky: ['#ffd98a', '#f29a5c', '#c2566a'],
    hail: 'Dunes full of bells, buried to the shoulder.' },
  { id: 'lanternrind', name: 'Lantern Rind', x: -660, y: -500, r: 114, landmark: 'lantern', spring: false, sings: true,
    colours: ['#8d5a9e', '#6a3f86', '#ffcf6a', '#43265f'], sky: ['#6a3f86', '#a2558f', '#f08a6c'],
    hail: 'A hollow world, cracked like a rind and lit from inside.' },
  { id: 'cogmoss', name: 'Cogmoss', x: 1690, y: -640, r: 130, landmark: 'gear', spring: false,
    colours: ['#8f9a4c', '#b2703f', '#d3c765', '#4f5733'], sky: ['#f5c07a', '#d9795a', '#7c5a6e'],
    hail: 'Something wound this world up. Moss has been unwinding it since.' },
  { id: 'ashby', name: 'Ashby Fold', x: 2700, y: -1430, r: 124, landmark: 'volcano', spring: false,
    colours: ['#7a3d4c', '#54293f', '#ff8a4a', '#361b30'], sky: ['#ff9a5a', '#c9485a', '#5a2a4c'],
    hail: 'Nine small volcanoes, all snoring.' },
  { id: 'loom', name: 'The Loom', x: 2910, y: -300, r: 112, landmark: 'spindle', spring: false, sings: true, ring: ['#f4d9b0', '#e58a7a', '#8f5a8c'],
    colours: ['#d9697a', '#a9476c', '#ffc0a0', '#6a2b57'], sky: ['#ffcfa8', '#e58a8a', '#7a4a86'],
    hail: 'Threads run from pole to pole and out past the air.' },
  { id: 'thimble', name: 'Thimble', x: 2130, y: -205, r: 92, landmark: 'thimble', spring: true,
    colours: ['#b9c3cc', '#8695ab', '#eef0e2', '#58647f'], sky: ['#f2ead0', '#c9b8b8', '#7a88a8'],
    hail: 'A small dimpled world that rings when tapped.' },
  { id: 'snowglass', name: 'Snowglass', x: -2830, y: 640, r: 122, landmark: 'crystal', spring: true,
    colours: ['#a9dbe6', '#79b4d2', '#f3fdfb', '#48779f'], sky: ['#e8fbf5', '#a7dbe0', '#6a86b8'],
    hail: 'Glass grows here the way grass does elsewhere.' },
  { id: 'hushwood', name: 'Hushwood', x: -1440, y: 1780, r: 126, landmark: 'pine', spring: false,
    colours: ['#e6ebe4', '#a9bcc0', '#ffffff', '#536a7c'], sky: ['#c6dfe0', '#8aa6bc', '#4a5a86'],
    hail: 'White trees. They lean in when you stop talking.' },
  { id: 'mothparish', name: 'Moth Parish', x: -1400, y: 720, r: 116, landmark: 'mothlamp', spring: false, sings: true,
    colours: ['#54608c', '#3c4470', '#f3d98a', '#262b50'], sky: ['#3c4470', '#6a6a9c', '#e8b98a'],
    hail: 'Ten thousand moths and one very patient lamp.' },
  { id: 'sleepingox', name: 'Sleeping Ox', x: -2760, y: 1860, r: 134, landmark: 'horn', spring: false,
    colours: ['#b98a6a', '#8f6250', '#ecd0a4', '#5a3a3c'], sky: ['#f2d2aa', '#c99a8a', '#6a5a7c'],
    hail: 'The hills go up. The hills go down. They are breathing.' },
  { id: 'umberhull', name: 'Umberhull', x: 330, y: 2080, r: 136, landmark: 'hull', spring: false, sings: true, cold: true,
    colours: ['#8a5a3c', '#5f3c34', '#d9a05a', '#38242c'], sky: ['#4a4a78', '#7a5a7c', '#d98a5a'],
    hail: 'Not a world. A ship, the size of one, with trees in it.' },
  { id: 'eggmoon', name: 'Eggmoon', x: -620, y: -2020, r: 120, landmark: 'shell', spring: false, cold: true,
    colours: ['#f0e2c4', '#d3b99a', '#fffaf0', '#9a7f7a'], sky: ['#2f3566', '#5a5a94', '#f2cfa0'],
    hail: 'Something inside knocked back.' },
];

export const PILOT_BERTHS = [[-2500, -1650], [1950, 1750], [900, -2650], [-900, 3150], [3350, 1150]];

export const COMETS = [
  { x: -150, y: -900, vx: 34, vy: 9, r: 30 }, { x: 1150, y: 260, vx: -14, vy: 30, r: 34 },
  { x: -1150, y: 1150, vx: 22, vy: -18, r: 32 }, { x: 900, y: 1500, vx: -30, vy: 8, r: 36 },
  { x: -1600, y: -1200, vx: 26, vy: 20, r: 36 }, { x: 2100, y: 400, vx: 16, vy: 24, r: 32 },
  { x: -300, y: 2700, vx: 24, vy: -14, r: 38 }, { x: 600, y: -1500, vx: -20, vy: 16, r: 34 },
];

export const worldById = (id) => WORLDS.find((w) => w.id === id);
export const nearestSun = (x, y) => SUNS.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b));
