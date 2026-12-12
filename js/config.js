/* Gnomeworks tuning file.
   Almost every number that shapes the game lives here.
   Change a value, reload the page, done.  Bump GW.VERSION on every change. */
window.GW = window.GW || {};

GW.VERSION = '0.2.0-draft.132';

GW.CONFIG = {
  // Shop branding.  Leave logo null until the shop's new logo is final.
  branding: { shopName: 'The Stoned Gnome', logo: null },

  // Bumping the season wipes every player's local save on their next visit.
  season: 1,
  saveKey: 'gnomeworks.save',
  autosaveSeconds: 10,

  offline: { maxHours: 8, efficiency: 1.0 },

  currency: { name: 'Cogs', icon: '⚙️' },

  // Hard ceiling for every running total.  JavaScript numbers break past about 1.8e308
  // (they turn into Infinity), so nothing is allowed to grow past this.
  maxNumber: 1e300,

  machine: {
    tickerItemsPerSec: 2,      // past this many items a second the next-item bar becomes a steady ticker
    baseClicksPerItem: 20,      // clicks for one full turn of the big gear (one item)
    minClicksPerItem: 3,
    // The hatch's factory line (P3.6): one item pops at most every popGapSeconds on The Machine view.  Items made in
    // between still count; they just skip the pop.  Super rares, legendaries, and new shelf finds take the next spot.
    popGapSeconds: 0.9,
    maxVisualDegPerSec: 540     // keeps the big gear readable at huge speeds
  },

  // Wide screens: when the space beside the machine is at least this wide (px), the
  // next-item gauge and the crew move into side rails next to it.
  layout: {
    railMinWidth: 100,
    // Height taken by the banner, view buttons, and gaps around the square machine.  The CSS uses the same numbers.
    machineChrome: 245,
    // Phones held sideways (landscape, short screens): a slim banner, so the machine gets more of the height.
    landscapeQuery: '(orientation: landscape) and (max-height: 540px)',
    landscapeChrome: 118,
    // The sideways sign (2g, Nathan 2026-12-09): phones held sideways (landscape, at most maxHeight px tall, a touch
    // screen) get a small construction sign over the banner's art until the real landscape layout (after 1.0).  A tap
    // hides it for the visit (not saved).  text = Claudia's words, approved by Nathan.  font and maxWidth in px; the
    // sign never covers the cog counter (js/main.js narrows it to the gap between the title and the counter, less gap px
    // each side), and on a narrow banner its words shrink, to minFont at the least, until it fits the banner's height less edge px top and bottom.
    sideways: {
      maxHeight: 500,
      text: '🚧 Sideways play is under construction.  Turn your phone upright for the best fit.',
      hide: 'Hide this sign',
      font: 11, minFont: 9, maxWidth: 340, gap: 6, edge: 2
    },
  },

  // "Not the Cog, But You": each Wizard adds this much to every other gnome type, up to the cap.
  wizardAura: { perWizard: 0.01, cap: 0.5 },

  // Wild Magic event (unlocked by the Wild Magic upgrade).  Junk spins around the machine;
  // tap each one before it fizzles.  style: 'spin' (bare spinning emoji), 'whoosh' (emoji in a
  // purple swirl), 'storm' (whoosh, plus one golden cog-swirl bonus target).  ?wild=<style> overrides.
  wild: {
    style: 'storm', targets: 6, durationSeconds: 9, staggerSeconds: 1.2,
    secondsPerTarget: 8, bonusMultiplier: 3, allClearSeconds: 30,
    minSeconds: 120, maxSeconds: 300, wizardsPerHalving: 40, floorSeconds: 45
  },

  // Clone Attack (needs at least one Cloner).  Escaped clones snatch junk off the belt and
  // run the Shop Floor stairs.  Drag one into the vat to get the junk back.
  clones: {
    count: 4, stealShare: 0.10, wanderSeconds: 3, loops: 2, speed: 24, climbSpeed: 16, fallSpeed: 70,
    rescueSeconds: 10, waitForFloorSeconds: 20,
    minSeconds: 150, maxSeconds: 360, clonersPerHalving: 40, floorSeconds: 60,
    variants: ['normal', 'cyclops', 'goblin', 'twohead', 'slime', 'mushroom', 'crystal', 'cyborg', 'ghost', 'wolf'],
    height: 16,   // cqh on the wide floor (scaled by the layout's scale)
    // Paths are [x %, feet y %] points on each floor picture.  'f' marks a fall (drop straight down).
    paths: {
      wide: { start: [84, 80], loop: [[3, 80], [9.5, 56], [3.5, 55], [12.5, 29], [88, 29], [88, 55, 'f'], [90.5, 55], [97, 80], [84, 80]], exit: [[112, 80]], wander: [70, 92] },
      tall: { start: [84, 80], loop: [[4, 80], [13, 36], [87, 36], [87, 52, 'f'], [93, 52], [98, 80], [84, 80]], exit: [[112, 80]], wander: [68, 92] }
    }
  },

  // The Megagnome: one per player, events only.  He spends food automatically to help with
  // Clone Attack and Wild Magic.  Food comes from the crossbow hunt.
  mega: {
    cost: 100000000000, requires: { producer: 'cloner', oneTime: 'wiz_wild' },
    maxFood: 5, firstCrackSeconds: 4, helpEverySeconds: 2.5,
    huntCooldownSeconds: 600, bolts: 5, shotSeconds: 5, minShotTaps: 20,
    preySpeed: 16, speedUpPerHit: 1.15, boltFlightSeconds: 0.28,
    bossChance: 0.15, bossHits: 3, bossFood: 3, trophyChance: 0.25, trophyPity: 4,
    // Prey: img in assets/mega, which way the picture faces, burst color, size (1 = normal; smaller is harder to hit).
    prey: [
      { id: 'cockatrice', face: 1, burst: 'yellow' }, { id: 'boar', face: 1, burst: 'red' },
      { id: 'octopanther', face: 1, burst: 'purple' }, { id: 'fishfrog', face: -1, burst: 'green' },
      { id: 'shroomturtle', face: 1, burst: 'green', size: 0.75 }, { id: 'wyvern', face: 1, burst: 'purple' },
      { id: 'elk', face: 1, burst: 'red', size: 0.85 }, { id: 'crystalizard', face: -1, burst: 'blue' }
    ],
    boss: { id: 'banana', face: 1, burst: 'white' }
  },

  // Secret game report: tap the bolt next to the version on the Info tab this many times.
  secretTaps: 10,

  // Sound settings (Info tab): the volumes a new save starts with, 0 to 1.  music: the Pressure Spike songs (P3.1).
  audio: { fx: 0.6, music: 0.6 },

  // Views in swipe order (phones: swipe left for the next view, right for the previous).
  // 'shipping' counts only while shipping.enabled is true.
  views: ['machine', 'floor', 'shipping'],
  swipe: { minPixels: 60, maxMilliseconds: 600 },   // how far and how fast a swipe must be

  // Calm motion (Info tab): the gentle animations a device set to reduce motion gets, for any player who picks
  // them.  GW.calm() is true when the device asks for less motion or the switch is on; the device always wins,
  // so its setting locks the switch on.  key = where the switch is saved.  Wording: Claudia, approved by Nathan
  // 2026-11-23.
  motion: {
    key: 'gnomeworks.calm',
    label: 'Calm motion (gentle animations, like a device set to reduce motion)',
    deviceNote: 'Your device is set to reduce motion, so the game uses gentle animations.'
  },

  // Pressure Spike (P3): the Engineer's 16 second arrow lane mini-game.  js/pressure.js; the charts are generated in
  // js/pressure-charts.js.  Every number from work order P3 lives here for tuning with testers.
  pressure: {
    unlockEngineers: 10,                    // from this many Engineers owned
    minSeconds: 300, maxSeconds: 420,       // every 5 to 7 minutes of running game (counts down only while the game runs; no taps needed, P3.1)
    floatSeconds: 15,                       // Pressure! and Vent It! float this long, then the boiler vents on its own
    // Hit windows (seconds from the arrow's beat) and what each does to the gauge (shares of the dial, 0 to 1).
    perfectWindow: 0.090, goodWindow: 0.160,
    perfectDrop: 0.03, goodDrop: 0.02, missRise: 0.015, strayRise: 0.005,
    // The gauge: starts at `start`, creeps up `creepPerSecond` while the arrows run, the painted red zone from `redLine`,
    // blows at once at `max`.  At the song's last beat, under redLine vents, in the red blows.
    start: 0.70, creepPerSecond: 0.015, redLine: 0.775, min: 0, max: 1,
    // Payouts in seconds of production (a blowout never takes cogs below zero).
    ventSeconds: 30, blowoutSeconds: 20,
    travelSeconds: 2.0,                     // an arrow rises from the bottom of the stage to its target in this time
    endCardSeconds: 2,                      // VENTED! or BLOWOUT! shows this long over the stage
    shakeSeconds: 0.45,                     // the blowout's screen shake
    loadWaitSeconds: 6,                     // a song still loading after this many seconds plays from an <audio> element
    // Rhythm timing (Info tab): an audio delay for Bluetooth headphones, in ms, saved on this device.
    delay: { key: 'gnomeworks.rhythmDelay', min: -150, max: 150, step: 10, label: 'Rhythm timing',
      note: 'For Pressure Spike.  Using Bluetooth headphones and the arrows feel early?  Slide it toward +.' },
    // Song N plays with troupe N.  chart = its key in GW.PRESSURE_CHARTS.
    songs: [
      { file: 'assets/sfx/pressure/song_1_flute.mp3', troupe: 'assets/pressure/troupe_1.webp', chart: 'song_1_flute' },
      { file: 'assets/sfx/pressure/song_2_folk.mp3', troupe: 'assets/pressure/troupe_2.webp', chart: 'song_2_folk' },
      { file: 'assets/sfx/pressure/song_3_disco.mp3', troupe: 'assets/pressure/troupe_3.webp', chart: 'song_3_disco' },
      { file: 'assets/sfx/pressure/song_4_breakdance.mp3', troupe: 'assets/pressure/troupe_4.webp', chart: 'song_4_breakdance' },
      { file: 'assets/sfx/pressure/song_5_conspiracy.mp3', troupe: 'assets/pressure/troupe_5.webp', chart: 'song_5_conspiracy' }
    ],
    // whistle: the steam toot when the words appear (P3.1), the same file as the vented session's whistle, on the effects volume.
    sounds: { whistle: 'assets/sfx/pressure/vent.mp3', whistleVolume: 1, vent: 'assets/sfx/pressure/vent.mp3', blowout: 'assets/sfx/pressure/blowout.mp3',
      miss: ['assets/sfx/pressure/miss_1.mp3', 'assets/sfx/pressure/miss_2.mp3', 'assets/sfx/pressure/miss_3.mp3', 'assets/sfx/pressure/miss_4.mp3'],
      songVolume: 1, ventVolume: 1, blowoutVolume: 1, missVolume: 0.8 },
    art: { stageWide: 'assets/pressure/stage_wide.webp', stageTall: 'assets/pressure/stage_tall.webp', gauge: 'assets/pressure/gauge.webp',
      puff: 'assets/pressure/puff.webp', target: 'assets/pressure/target.svg' },
    // The approved mock v0.2's layout, as shares of the stage box (x of its width, y of its height).  The stage box keeps
    // its shape (wide 16:9 when the screen is wider than tall, else tall 9:16), as large as fits, centered.
    layout: {
      wide: { aspect: 16 / 9, troupeW: 0.5375, feetY: 0.906, lanesW: 0.375, lanesTop: 0.098, targetY: 0.167,
        gauge: { x: 0.1175, y: 0.278, w: 0.125 }, plaque: { x: 0.505, y: 0.05, size: 0.021 } },
      tall: { aspect: 9 / 16, troupeW: 0.978, feetY: 0.919, lanesW: 0.70, lanesTop: 0.172, targetY: 0.222,
        gauge: { x: 0.50, y: 0.10, w: 0.211 }, plaque: null },
      gap: 0.03,             // between lanes, a share of the lanes' total width
      arrow: 0.82,           // arrow size, a share of a lane's width
      laneRadius: 0.18,      // lane corner radius, a share of a lane's width
      wordY: 0.72,           // the hit word's top, in arrow sizes below the target centers
      wordSize: 0.42,        // the hit word's size, in arrow sizes
      howtoY: 0.55           // the how-to's center during the count-in, a share of the stage height
    },
    colors: {
      wall: '#16100b',       // the screen around the stage box (the stage's dark wall)
      laneFill: 'rgba(12, 9, 7, 0.49)', laneBorder: 'rgba(214, 160, 46, 0.43)',
      lanes: ['rgb(190, 90, 225)', 'rgb(60, 175, 230)', 'rgb(85, 200, 95)', 'rgb(235, 95, 50)'],   // left, down, up, right
      plaque: '#46280e', word: '#ffe278', needle: '#342016', hubDark: '#603a12', hub: '#d6a02e',
      pressure: '#ff3b2f', vent: '#ffd23f'   // pressure: also the Engineer's crew badge glow on The Machine while the words float (P3.1)
    },
    // The needle, in gauge.webp pixels (368 x 368): glass radius 150 of the 184 half width; 80% forward, 20% back.
    needle: { image: 368, glass: 150, forward: 0.8, back: 0.2, halfWidth: 9, hubOuter: 21, hubInner: 16,
      fromDeg: -100, spanDeg: 200 },      // angle = fromDeg + spanDeg x pressure; 0 is straight up, clockwise is up
    hit: { flashSeconds: 0.12, puffSeconds: 0.5, wordSeconds: 0.4 },
    words: { pressure: 'Pressure!', vent: 'Vent It!', minHeight: 44, gap: 6,
      vented: 'VENTED!', blowout: 'BLOWOUT!', perfect: 'Steamy!', good: 'Hiss!', miss: 'Clank!',
      howto: 'Tap the arrows when they reach the top!', howtoKeys: 'or use the arrow keys or WASD',
      plaque: 'PRESSURE SPIKE', calmToast: 'The boiler vented on its own.', ignoredToast: 'The boiler vented on its own.  Nothing lost.',
      skipToast: 'Vented!  The boiler is calm again.', loading: 'Firing up the boiler…', paused: 'Paused', resume: 'Resume',
      ventCard: 'Vented the steam!  +{amt}', blowCard: 'The boiler blew!  −{amt}', blowCardNone: 'The boiler blew!  Nothing to lose.' },
    keys: { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, a: 0, s: 1, w: 2, d: 3, A: 0, S: 1, W: 2, D: 3 },
    // The boiler taps (P3.2, a secret: nothing in the game names it).  `taps` real taps on the Engineer's boiler on the
    // Shop Floor, each at most `gapSeconds` after the one before, play the whistle and open the stage, skipping the
    // words.  Taps as even as the gear's robot check (tap.robot.maxSpread) start nothing.  No cooldown (Nathan).
    // area: the invisible tap area as shares of his station box (x, y = its top left corner), measured off
    // engineer_static.webp: the boiler body from the gauge to the stack.  minPx: on a touch screen it grows toward
    // this size (px), centered, never past the station's bottom edge (his plate is just under it).
    // puff: puff.webp rising from the stack's mouth (x, y shares of the station box), size = its width as a share
    // of the station's width, rise = how far it rises in station heights.  hissGapSeconds: at most one hiss this often.
    boiler: { taps: 20, gapSeconds: 1, hissGapSeconds: 0.12,
      area: { x: 0.42, y: 0.27, w: 0.58, h: 0.62 }, minPx: 44,
      puff: { x: 0.87, y: 0.30, size: 0.34, seconds: 0.6, rise: 0.35 } }
  },

  // The Packing Line's shipping room (layer 1a: the room and the door chain).  enabled is the switch: live for every
  // player since draft.122 (P3.1, Nathan 2026-12-11); false hides the view and its button.  The old ?ship=1 test flag
  // is retired; a similar flag comes back later for dev testing and release (DECISIONS.md).
  // Each layout has the closed room, its open twin (same size, only the door differs), and the chain:
  // x = the chain's center (% of room width), top (% of room height), h = chain height (% of room height),
  // hitW = width of the invisible tap area around the thin chain (% of room width), so a finger can find it.
  // doorway = the opening just inside the door frame, [x %, y %] corners clockwise from top left.  Traced from
  // where the closed and open twins differ (both themes agree within 1%).  The truck shows only inside it,
  // unless the layout has a truckClip (wide: the truck backs into the room).
  // roller (optional) = an outline of the room art drawn again in front of the chain, so the chain's top hides
  // behind it.
  // truck: h = height (% of room height), top (% of room height), xFrom / xTo = its left edge (% of room width)
  // before it slides in and where it stops.  Tall: top is set so the truck rests on the doorway's floor line
  // (its lowest point touches the line, nothing hangs below).
  // driver: h (% of room height), from = [x of his center %, y of his feet %] at the doorway, fromScale = his
  // size there (farther away), at = [x %, y %] where his feet stand while he waits, full size (grumpy pose,
  // arms crossed).  Depth rule: whatever he stands in front of, his feet sit lower on screen than its floor
  // contact.  Wide: in front of the parked truck, feet 4% lower than its lowest point (76.0), clear of the bench,
  // the chain (1.7% gap), and the conveyor.
  // Tall: in front of the bench's right end, feet 3.3% lower than its front legs (Nathan, 2026-11-22).
  // These truck and driver numbers are Gnomerica's; other regions' trucks and drivers start from them (fleet, 2b).
  // Sizes on phones match the wide room's proportions: truck height / doorway height = 1.121 in both,
  // driver height / bench height = 2.01 in both (bench = front top edge to the foot of the legs).
  shipping: {
    enabled: true,
    tallQuery: '(max-width: 720px)',        // same breakpoint as the Shop Floor
    layouts: {
      wide: {
        closed: 'assets/packing/room_wide.webp', open: 'assets/packing/room_wide_open.webp', aspect: '1600 / 901',
        // The chain hangs right of the doorway, in front of the truck's wheel (Nathan's mock 2).  Its top end sits
        // behind the roller's gear cap (roller, below) through the whole pull and bounce, so the spot where it
        // meets the roller never moves: top 12.2 + 7% of h = 16.3 stays above the cap's bottom (16.9 at the
        // chain), and 12.2 - 30% of the pull = 11.0 stays below its top (9).  Handle bottom at 70.
        chain: { x: 93.45, top: 12.2, h: 57.8, hitW: 4 },
        // roller = the outline of the roller's gear cap, drawn again in front of the chain.
        roller: [[90.06, 11.65], [90.63, 9.99], [91.88, 9.1], [93.75, 8.88], [94.5, 9.1], [94.5, 16.87], [93.44, 17.54],
          [91.56, 17.65], [90.5, 16.65], [90.06, 14.43]],
        doorway: [[80.3, 26.2], [92.2, 20.3], [92.4, 76.9], [80.3, 68.02]],
        // truckClip = where the truck may draw (replaces the doorway clip when present).  The truck backs into the
        // room (Nathan's mock 1): it draws over the left jamb, the wall, and the floor, and only the header (the
        // opening's top line) and the right jamb (its inner edge, measured Day and Night) stay in front of it.
        truckClip: [[-10, -10], [80.3, -10], [80.3, 26.2], [93.2, 19.8], [93.0, 110], [-10, 110]],
        // Size and stopping place measured from Nathan's mock 1 (both mocks agree to the pixel).
        truck: { h: 54.04, top: 22.14, xFrom: 93, xTo: 74.24 },
        driver: {
          h: 32, from: [86.5, 74], fromScale: 0.8, at: [86.5, 80]
        },
        // board = where the work orders pin, inside the lower left parchment frame (its parchment runs x 31.6 to
        // 50.9, y 40.4 to 54.5, Day and Night): [x, y, w, h] in % of the room.
        board: [32.3, 41.1, 17.9, 12.7],
        // Packing (1d), all in % of the room.  conveyor = the painted belt's tap area [x, y, w, h].  box = the open box
        // on the bench: x is its center, y the bottom of its square canvas (the art's own shadow margin sits below the
        // box), h its height.  It stands right of the order board, clear of the slips.  stack = where packed boxes go,
        // on the floor at the truck's rear (x, y, h as for box), and spots = each packed box's place in the stack, in
        // box widths and heights from (x, y), with a small tilt in degrees.  menu = where both menus open [x, y, w, h]:
        // the wide room is short, so it covers the left half (the desk and the board) and leaves the box and the
        // stack in view.
        // The room's tips (1g): belt = the painted belt's outline (it glows at the start of a trip), beltTag = its tag
        // [x of its left edge, y of its center, width].  computer = the painted computer on the desk: hit = its tap
        // area [x, y, w, h] (the monitor and the keyboard, measured from the Day room: x 197 to 341, y 419 to 540 of
        // 1600 x 901), screen = the green glass's outline, which glows while a closed box waits for its stamp.
        conveyor: [0, 84, 84, 16],
        belt: [[0, 84.1], [77.5, 84.1], [80.6, 84.7], [82.8, 86.4], [84.1, 89.2], [84.6, 92.5], [84.6, 100], [0, 100]],
        beltTag: [2, 80.4, 27],
        // boxTag = the "Get a box from the computer!" tag (3d.1), under the computer: [x of its left edge, y of its center, width].
        boxTag: [2, 64, 28.5],
        computer: { hit: [12.3, 46.4, 9.1, 13.6], screen: [[15.1, 48.1], [19.8, 48.1], [19.9, 54.7], [15.0, 54.7]] },
        box: { x: 57, y: 66.4, h: 24 },
        stack: { x: 77.6, y: 84, h: 16, spots: [[-0.36, 0, -3], [0.36, 0, 2], [0, -0.66, -1]] },
        menu: [1, 2, 50, 95],
        // Hand-off (1e), in % of the room.  finishTag = the "Pull to ship!" tag beside the chain's handle: [x of its
        // right edge, y of its center, width].  stonks = the STONKS screen's black glass [x, y, w, h], measured from
        // the Day room (x 855 to 1169, y 155 to 301 of 1600 x 901; the Night twin lines up), inset for its round corners.
        finishTag: [91.6, 66, 9],
        // handTag = the "Hand it to the driver!" tag (1n), above the driver's head: [x of its center, y of its center,
        // width].
        handTag: [85.5, 41.5, 14],
        stonks: [54.2, 18.6, 18.2, 13.6],
        // clips = the two clipboards painted under STONKS (1o), tap areas [x, y, w, h] in % of the room, measured from
        // the Day room (left x 868 to 1005, right 1036 to 1173, both y 331 to 499 of 1600 x 901): card = the left one
        // (the last report card), log = the right one (the Shipping Log).
        clips: { card: [54.2, 36.7, 8.6, 18.7], log: [64.75, 36.7, 8.55, 18.7] },
        // paper = each clipboard's paper below its brass clip (1p), [x, y, w, h] in % of the room, where its face
        // draws: measured from the room art (left x 878 to 994, right 1046 to 1162, both y 375 to 488 of 1600 x 901).
        paper: { card: [54.87, 41.62, 7.32, 12.65], log: [65.38, 41.62, 7.32, 12.65] }
      },
      tall: {
        closed: 'assets/packing/room_tall.webp', open: 'assets/packing/room_tall_open.webp', aspect: '900 / 1599',
        // The chain hangs right of the doorway, in front of the truck's wheel (Nathan's phone mock), centered on the
        // hub of the roller's gear cap.  Its top end stays behind the cap through the whole pull and bounce:
        // top 18.5 + 7% of h = 21.65 stays above the cap's bottom (22.2 at the chain), and the bounce (17.55)
        // stays inside the roller outline (top 16.5).  Handle bottom at 63.5, as in the mock.
        chain: { x: 95.0, top: 18.5, h: 45, hitW: 9 },
        // roller = the outline of the roller's gear cap (and the dark housing above it), drawn again in front of the chain.
        roller: [[90.42, 20.0], [91.1, 18.84], [92.2, 18.14], [92.6, 16.5], [96.73, 16.5], [96.73, 22.2], [95.56, 22.3],
          [93.33, 22.5], [91.67, 22.33], [90.56, 21.26]],
        doorway: [[79.3, 28.9], [94.1, 24.8], [93.8, 67.1], [78.6, 62.6]],
        // The truck backs into the room (Nathan's phone mock): only the header (the opening's top line) and the right
        // jamb (its inner edge, measured row by row Day and Night: 95.0 to 95.33) stay in front of it.
        truckClip: [[-10, -10], [79.3, -10], [79.3, 28.9], [95.3, 24.47], [95.0, 110], [-10, 110]],
        // Size and stopping place measured from Nathan's phone mock.
        truck: { h: 28.48, top: 37.99, xFrom: 95, xTo: 63.7 },
        // In front of the bench's right end, where the mock has him, at full size (the 1b.2 ratio).
        driver: {
          h: 23, from: [86, 65], fromScale: 0.8, at: [83.7, 85.1]
        },
        // board = inside the parchment frame under the STONKS screen (its parchment runs x 31.8 to 69.7, y 38.6 to
        // 48.3).  The parked truck covers the frame from x 63.7, so the board ends at 62 and every slip, stamp
        // corner included, sits clear of the truck (1c-2 addendum).
        board: [32.4, 39.2, 29.6, 8.5],
        // Packing (1d), as in the wide room.  The box sits on the bench left of center, and the stack on the floor at
        // the bench's right end, in front of the driver (the box has the stage).  The menus cover the top of the room,
        // so the board and the box stay in view under them.  The tips and the computer (1g) as in the wide room; the
        // computer runs x 44 to 183, y 770 to 897 of 900 x 1599.
        conveyor: [0, 87, 100, 13],
        belt: [[0, 87.3], [86, 87.3], [91.5, 87.7], [95.5, 89], [98.5, 91.5], [100, 94], [100, 100], [0, 100]],
        beltTag: [3, 83.6, 62],
        boxTag: [3, 64.6, 58],               // the box tag (3d.1): under the computer and the clipboards, on the empty bench
        computer: { hit: [4.9, 48.1, 15.4, 8.1], screen: [[9.4, 49.3], [18.0, 49.3], [18.0, 53.1], [9.4, 53.1]] },
        box: { x: 38, y: 71.4, h: 17 },
        stack: { x: 78, y: 92, h: 11.5, spots: [[-0.36, 0, -3], [0.36, 0, 2], [0, -0.66, -1]] },
        menu: [2, 1, 96, 37],
        // Hand-off (1e), as in the wide room.  stonks: the glass runs x 282 to 630, y 414 to 571 of 900 x 1599.
        finishTag: [93.2, 60.5, 19],
        handTag: [79, 58.5, 34],
        stonks: [32.6, 26.6, 36.2, 8.5],
        // The clipboards (1o): left x 311 to 454, right 487 to 631, both y 789 to 963 of 900 x 1599.  The parked truck
        // covers the right one's right edge; a tap on the part that shows opens it.
        clips: { card: [34.6, 49.3, 15.8, 10.9], log: [54.1, 49.3, 16.0, 10.9] },
        // The clipboards' paper (1p): left x 322 to 443, right 497 to 620, both y 834 to 953 of 900 x 1599.
        paper: { card: [35.78, 52.16, 13.55, 7.5], log: [55.22, 52.16, 13.78, 7.5] }
      }
    },
    // The fleet (2b): one entry per region id (GW.DESTINATIONS.regions), each with its truck, driver, fake truck, and
    // elf.  Each trip picks one region at random, evenly, from the unlocked regions that have an entry
    // (Claudia's draft, approved by Nathan 2026-12-07); a region with no entry never sends a driver.  Drivers always
    // arrive grumpy.
    // truck.img = the truck.  truck.place (optional) = its own numbers on each layout, over layouts.<layout>.truck
    // (any of h, top, xFrom, xTo; the rest come from the layout).
    // driver.img = his grumpy pose, where he waits.  driver.scale (optional, default 1) = his height as a share of
    // layouts.<layout>.driver.h; he stands on the same feet point.  happy = the thumbs-up pose for a perfect shift
    // (1e), the same 400 px canvas height so the baseline holds; shiftX moves it sideways (% of its own width) so its
    // feet stand where the grumpy pose's do.
    // tnp = the TNP trip's pair (1m): the elf imposter in his fake truck, always together (a trip is all GRIP or all
    // TNP), placed by the real pair's numbers, so they back in, park, and stand where the real ones do.  truck.fit:
    // the fake truck draws `scale` times the real truck's height, moved dx and dy (% of the real truck's height) to
    // line up with it.  driver.scale = the elf's height as a share of his region's driver's (his hat tip reaches the
    // driver's hat top).  happy.shiftX as for the driver.
    fleet: {
      // Gnomerica (layer 1): placed by the layouts' own numbers.  His happy canvas is wider (the thumb), and its feet
      // sit 9 px right of its center.  The fake truck's art is the real truck's shape on a slightly different canvas
      // (98.8% of their outlines match at this fit).  The elf's happy feet sit 4 px left of his grumpy pose's.
      gnomerica: {
        truck: { img: 'assets/packing/truck_gnomerica.webp' },
        driver: {
          img: 'assets/packing/driver_gnomerica_grumpy.webp',
          happy: { img: 'assets/packing/driver_gnomerica_happy.webp', shiftX: -3.33 }
        },
        tnp: {
          truck: { img: 'assets/packing/truck_fake_gnomerica.webp', fit: { scale: 1.015, dx: -0.36, dy: 0.54 } },
          driver: {
            img: 'assets/packing/elf_gnomerica_grumpy.webp',
            scale: 1,
            happy: { img: 'assets/packing/elf_gnomerica_happy.webp', shiftX: 2.09 }
          }
        }
      },
      // Gnohio (2b): the truck is the same shape and view, a little taller for its length (1.64 to 1 against 1.70 to
      // 1).  It draws as long as Gnomerica's (its art's length matches), with its rear on the same spot (xTo) and its
      // lowest point on the same floor line (wide 76.18, tall 66.47), so it stands about 4% taller.  The driver: 1.08
      // times Gnomerica's height (2c: Claudia's 2b review, approved by Nathan 2026-12-07; 1.05 read the same size as
      // Gnomerica's driver, since he is narrower).  The elf follows, since his scale is of the driver's height.  His
      // happy feet sit 2.5 px left of his grumpy pose's at 400 px tall.  The fake truck shares the real one's canvas:
      // 99.2% of the outlines match with no fit.  The elf's hat tip and the driver's hat top sit within 1 px of each
      // other at the same height, so scale 1; his happy feet sit 4.5 px left of his grumpy pose's.
      gnohio: {
        truck: {
          img: 'assets/packing/truck_gnohio.webp',
          place: { wide: { h: 56.16, top: 20.02 }, tall: { h: 29.6, top: 36.87 } }
        },
        driver: {
          img: 'assets/packing/driver_gnohio_grumpy.webp',
          scale: 1.08,
          happy: { img: 'assets/packing/driver_gnohio_happy.webp', shiftX: 1.25 }
        },
        tnp: {
          truck: { img: 'assets/packing/truck_fake_gnohio.webp', fit: { scale: 1, dx: 0, dy: 0 } },
          driver: {
            img: 'assets/packing/elf_gnohio_grumpy.webp',
            scale: 1,
            happy: { img: 'assets/packing/elf_gnohio_happy.webp', shiftX: 2.41 }
          }
        }
      },
      // Gnafrica (3b): the same shape and view again, a little taller for its length (1.61 to 1).  It draws as long
      // as Gnomerica's, with its lowest point on the same floor line (wide 76.18, tall 66.47), so it stands about 6%
      // taller.  Its art starts 3 px into its 919 px canvas, so xTo moves left by that much (wide 74.24 to 74.07, tall
      // 63.7 to 63.42) to put its painted rear on Gnomerica's stopping spot.  The driver: 1.12 times Gnomerica's height
      // (Claudia's draft, approved by Nathan with work order 3b; he judges it in his phone test).  His happy pose holds
      // the thumb out on the other side, so its feet sit 13.5 px left of his grumpy pose's at 400 px tall.  The fake
      // truck shares the real one's canvas: 97.8% of the outlines match with no fit (the best small fit found, 1 px
      // left and 2 px down, reaches only 98.0%).  The elf's hat tip sits 2 px of 400 above the driver's hat top at the
      // same height (under 1.2 px in the room), so scale 1, as for the other elves; his happy feet sit 5 px left of his
      // grumpy pose's.
      gnafrica: {
        truck: {
          img: 'assets/packing/truck_gnafrica.webp',
          place: { wide: { h: 57.25, top: 18.93, xTo: 74.07 }, tall: { h: 30.17, top: 36.3, xTo: 63.42 } }
        },
        driver: {
          img: 'assets/packing/driver_gnafrica_grumpy.webp',
          scale: 1.12,
          happy: { img: 'assets/packing/driver_gnafrica_happy.webp', shiftX: 6.52 }
        },
        tnp: {
          truck: { img: 'assets/packing/truck_fake_gnafrica.webp', fit: { scale: 1, dx: 0, dy: 0 } },
          driver: {
            img: 'assets/packing/elf_gnafrica_grumpy.webp',
            scale: 1,
            happy: { img: 'assets/packing/elf_gnafrica_happy.webp', shiftX: 2.6 }
          }
        }
      }
    },
    // The fleet's debug buttons (2b, ?debug=1): `next` cycles the region every trip uses through the unlocked
    // regions with a fleet entry, then back to `random` ({region} = its name); `elf` makes the next trip a TNP trip
    // whatever the shift count (`elfOn` while it waits for the next trip).
    fleetDebug: { next: 'Next truck: {region}', random: 'Random', elf: 'Next: elf', elfOn: 'Next: elf (on)' },
    // A trip: the door opens, the truck backs in and settles, then the driver walks in.  Closing reverses it,
    // and the door shows closed once the truck is gone.  Taps on the chain mid-trip are ignored.
    trip: {
      truckInMs: 1600,      // the truck sliding in from the right
      settleMs: 450,        // the small settle bounce when it stops
      settle: 1.2,          // how far it dips, as a share of its height (%)
      walkDelayMs: 150,     // pause between the truck stopping and the driver setting off
      walkMs: 1400,         // the driver walking in (and out)
      happyMs: 1300,        // a perfect shift: how long the driver beams before he walks out (he leaves smiling, 1e)
      stepMs: 280,          // one step of his walking bob
      bob: 3,               // how high each step lifts him, as a share of his height (%)
      truckOutMs: 1300,     // the truck sliding away
      closeDelayMs: 200,    // after the truck is gone, then the door rolls down
      // The rolling door (1k): the closed door rolls up into the roller before the truck backs in, and back down
      // after it is gone.  A copy of the closed room, clipped to the doorway grown by doorPad % on every side (the
      // twins match outside it), shrinks upward over the open twin.  Reduced motion: a doorCalmMs crossfade.
      doorUpMs: 700,
      doorDownMs: 700,
      doorPad: 2,
      doorCalmMs: 250,
      // The door's rattle while it rolls: a short noise tick every `every` seconds (bandpass hz, q), each `click`
      // seconds long at `vol`, over a low rumble tone (f, vol).  It plays for as long as the door moves.
      rattle: { every: 0.05, hz: 1500, q: 2.5, click: 0.025, vol: 0.07, rumble: { f: 85, vol: 0.05 } }
    },
    chain: {
      img: 'assets/packing/chain.webp',
      pullPercent: 7,       // how far a tap pulls the chain down, as a share of its own height
      pullMs: 450           // the pull-down and bounce back
    },
    // Work orders (layer 1c-2, counts 1h).  When the driver finishes walking in, the board gets up to `count` orders.
    // Each picks one of the unlocked regions (2a: the save's `regions`, the first that many of GW.DESTINATIONS.regions),
    // evenly, skipping any region with no destinations (so Gni's one town turns up as often as Gnomerica's fifteen),
    // then a random place in that region, then one item from that place's buys that the shelf
    // holds more than `keep` of (the last one is the display copy and never ships).  Each order asks for a count:
    // one of `counts` for the item's packing tag (its `pack` in CONFIG.items, '' for none), picked at random from
    // the ones the shelf can spare (its count minus `keep`).  If none fit, the order asks for everything the shelf
    // can spare.  Every order asks for a different item; with repeatItems false, a board with fewer different items
    // to ask for shows fewer slips.  Orders last one trip: not saved, cleared when the door closes.
    orders: {
      count: 3,
      counts: {
        heavy: [1, 2],
        breakable: [2, 3, 4, 6, 10, 12, 24],
        '': [5, 10, 12, 20, 24, 25, 50, 75, 100, 125, 150],
        soft: [25, 50, 100, 144, 200, 250, 300, 500]
      },
      countSign: '\u00d7',                  // between the count and the item's name: "500 × Toilet Paper"
      // Multi-item orders (3a, work order approved by Nathan 2026-12-09): from pack.multi.from unlocked regions, an
      // order from a region listed here asks for [min, max] different items (picked evenly), each at its own count by
      // its packing tag, all from piles the shelf can spare.  Any region not listed asks for 1.  A place that can spare
      // fewer different items asks for as many as it can (at least 1).  Every item on an order counts as used on the
      // board, so no two orders on one board ask for the same item.
      lines: { gnafrica: [2, 3] },
      keep: 1,
      repeatItems: false,
      emptyText: 'Nothing to ship yet.  Make more junk!'    // draft wording (Claudia), shown when no order can be made
    },
    // APPROVED or DENIED (1l).  Every slip is stamped one or the other before it is packed ("Stamp it and pack it",
    // Nathan, 2026-11-23).  The full-size slip has the two stamp buttons in a row under it (`buttons.h` = the row's
    // height as % of the slip's height, `gap` = the space above it, same unit).  A tap slams that stamp onto the slip:
    // it starts `bam.scale` times its size and lands over `bam.ms`, then the BAM (sound: a low tone `f` falling to `to`,
    // `dur` s at `vol`, with a noise burst `noiseHz` for `noiseDur` s at `noiseVol`) and the slip's small `jolt` (% of
    // its size).  The stamp sits where the approved mock has it
    // (art-masters/packing-line/32-approve-deny-stamps/stamps-on-work-order-v1.0.png): place = [x center, y center,
    // width] in % of the slip, measured from the mock (both stamps about 81.5% of the slip's width).  The small slip
    // on the board shows it too.  A stamp can be changed until that order's box is packed.  Unstamped slips glow
    // softly on the board (a tip, off with "Show instructions").  label = the buttons' names for screen readers.
    approval: {
      approved: { img: 'assets/packing/stamp-approved-v1.0.svg', place: [50, 57.9, 81.6], label: 'Stamp it APPROVED' },
      denied: { img: 'assets/packing/stamp-denied-v1.0.svg', place: [50, 60.6, 81.4], label: 'Stamp it DENIED' },
      buttons: { h: 14, gap: 2 },
      bam: { scale: 2.6, ms: 240, jolt: 2.5, f: 150, to: 45, dur: 0.22, vol: 0.32, noiseHz: 600, noiseDur: 0.12, noiseVol: 0.24 }
    },
    // Glitter fakes (1l): TNP's fake work orders, the normal slip with a glitter effect drawn by code.  From the
    // player's `startShift`th shift (counted in the save's `shifts`), each GRIP truck's board has a `chance` of
    // carrying one glitter slip among its orders, never more than `perBoard`.  A fake asks for a normal-looking
    // order from a real town (made the same way as a real one).  The glitter: a pastel shimmer over the paper,
    // under the text, and `stars` four-point sparkles in `colors`, each `size` (min, max) in % of the slip's width,
    // spread over the paper.  They twinkle (`twinkleMs`, each its own delay); with reduced motion they hold still.
    // TNP trips (1m): from the same startShift, each trip has `elfChance` of being a TNP trip (the elf in his fake
    // truck), never more than `maxTnpInRow` in a row (counted in the save's tnpRow).  An elf's slips have no glitter.
    fakes: {
      startShift: 4,
      chance: 0.3,
      elfChance: 0.25,
      maxTnpInRow: 2,
      perBoard: 1,
      stars: 14,
      size: [11, 19],
      colors: ['#fff6c2', '#ffd34d', '#ff9ad5', '#9be7ff', '#ffffff', '#c9a7ff'],
      twinkleMs: 1600
    },
    // A work order slip: Nathan's parchment with live text on top, laid out from the approved mock
    // (art-masters/packing-line/06-work-order/work_order_mock_v0.1.png).  aspect = the paper's width / height.
    // On the board the slips sit side by side, `gap` apart (% of the board's width), as tall as the board allows.
    // stamp = the region stamp's width as % of the slip's width: larger on the board so the stamp corner reads
    // at small size, the mock's size when open.  openSize = an open slip's largest height and width (% of the room's).
    // nightBrightness dims the paper to match the Night room's own parchment.
    slip: {
      paper: 'assets/packing/work_order_paper.webp',
      grip: 'assets/packing/grip-mark-v1.0.svg',
      stampImg: 'assets/packing/stamp_{region}.webp',   // {region} = the region's id
      // Town-only slips (2a, Gnohio draft 1, approved by Nathan 2026-12-07): from this many unlocked regions, slips show
      // the town only (no region name, no region stamp corner, nothing about the region in the spoken label), and
      // the shipping label's region line shows the region of the stamp on the box (blank until a stamp goes on).
      townOnlyFrom: 2,
      aspect: 566 / 800,
      gap: 3,
      stamp: { board: 27, open: 20 },
      openSize: 92,
      nightBrightness: 0.88,
      // The ITEM line ("500 × Toilet Paper" and its picture, 1h): `size` in cqw of the slip's width.  The name and
      // picture stay together; when they do not fit beside the count, the count takes the line above, and a name
      // still wider than the line shrinks to fit, never below `min`.
      // A slip with more than one line in its ITEM block (3a) also shrinks every line together until the block ends
      // above `bottom` (cqh of the slip; the bottom stripes start at 87.2), never below `min`.
      itemFont: { size: 6.4, min: 4.6, bottom: 85.5 },
      // A full size slip with more than one ITEM line (3a.1): on a town-only slip the block's right edge moves out to
      // `multiRight` % of the slip's width from its right side (into the stamp corner those slips leave empty; SHIP TO's
      // edge).  The lines shrink together to put the widest on one line; one still too wide at itemFont.min breaks
      // inside its name, the count kept with the first word ("25 × Alarm" / "Clock").  One-line slips keep 1h's layout.
      multiRight: 10,
      // The small board slip of a multi-item order (3a) shows its first ITEM line, then `more` ({n} = how many other
      // items; Claudia's draft wording from Nathan's "verbal on the slip reads a bit better," 2026-12-09) at `moreFont`
      // (cqw).  Its letters sit at least `moreGap` px of clear space under the item line, measured on screen from the
      // lower of that line's ink and its picture to the top of its own ink (3a.1: the cloud's fonts measured 0.94 px
      // with 3a's fixed margin, Beast's 2.9; measured, both sit at 2.5).  The full size slip lists every item.
      more: 'and {n} more',
      moreFont: 5.2,
      moreGap: 2.5,
      // The space between SHIP TO and the town line (2d): at least `shipGap` px, whatever the slip's size.  On the
      // phone's small board slip the town is about 2.5 px tall, where each font's rounding moves the letters by a pixel
      // or more, so 2c's .9cqh left the two touching in some fonts (Palatino's look-alikes most).  On a small slip the
      // SHIP TO block rises by up to `shipLift` cqh toward the red rule, and the ITEM block moves down by the rest of
      // the extra space; the town line can only go down so far before it meets the region stamp corner (1 region).  A
      // full size slip, where .9cqh is already about that much, is unchanged.  (2c's safety sticker count left the
      // slip in 2f.)
      shipGap: 3,
      shipLift: 1.2
    },
    // Packing (layer 1d).  Orders are packed one at a time, left to right; the box on the bench belongs to the
    // active order.  A tap on the conveyor opens the item menu (the junk `groups`, in shelf order).  Dragging a tile
    // with more than orders.keep on the shelf onto the open box puts the order's count of that item in (1h), or
    // everything the shelf can spare if it has fewer.
    // The White Pages (P3.7, Nathan 2026-12-11): the supplies menu's last tab, a phone book of every place on the map
    // (js/whitepages.js, generated by tools/whitepages.js from the map's locations file; every place but the region
    // headings).  Read only, shown for every player whatever regions are open, never gated.  Each place has a made-up
    // number in the range set aside for fiction, 555-0100 to 555-0199, behind its region's gnomish area code:
    // "(GMR) 555-0147".  A number never changes once given; new places get the next free one in their region, from a
    // hash of their id (so the list never runs in order).  areaCodes = Claudia's draft, approved with the order;
    // gnomadica is the whole chart (Gnuma Gnuma).  unnamed = how a place the map has not named yet is listed
    // (Nathan, 2026-12-11: "Unnamed town"); {region} = its region's name.  Locations come first, alphabetical with a
    // letter header at each new first letter, then People, with only `soon` under it until a later content pass.
    whitePages: {
      areaCodes: { gnomerica: 'GMR', gnohio: 'GHO', gnafrica: 'GAF', slanic: 'SLN', gno_dao_cradle: 'GDC', gni: 'GNI',
        slaanilok: 'SLK', shen_shin: 'SHN', gnufoundland: 'GNF', gnonmoon: 'GNM', gnomadica: 'GDA' },
      exchange: '555', first: 100, last: 199,     // 555-0100 to 555-0199
      unnamed: 'Unnamed town ({region})',
      chart: { id: 'gnomadica', name: 'Gnomadica' },   // the region line for a place on the whole chart (no stamp)
      locations: 'Locations', people: 'People', soon: 'Coming soon.'
    },
    // A tap on the computer opens the supplies menu (1g).  Since 2i it shows one section at a time under a tab
    // for each of `supplies.sections`, in order: Rules (the "Packing Rules" chart, 1i, whatever the instructions
    // setting, 1l), then Packing (the `inside` supplies, 1i), Stickers (the `stickers`, 1j), Stamps (every
    // unlocked region's stamp in the unlock order, 2a: the save's `regions`, the first that many of GW.DESTINATIONS.regions),
    // and White Pages (`whitePages` above, P3.7; never empty, so it always has its tab).  A
    // section with nothing in it has no tab.  The menu opens on `supplies.first` the very first time it ever opens
    // (kept in this browser under `supplies.seenKey`, the key the old Rules bar used, so a player who has seen that
    // bar counts as having seen the menu), then on `whenOpen` while the bench box is open or there is none, and on
    // `whenClosed` once it is closed.  A tab the player taps stays chosen until the menu closes.  Dragging a sticker or a stamp onto a closed box puts it on; an inside supply goes into the
    // open box.  Anything dropped on the wrong side (a sticker or stamp on an open box, junk or an inside supply on
    // a closed one) only shakes the box (`shake`).  menuLabel and supplies.label name the two menus for screen
    // readers.
    // Nothing ships and the shelf does not change until the hand-off (1e).
    pack: {
      menuLabel: 'Junk from the conveyor',
      supplies: { label: 'Supplies from the computer', tabsLabel: 'Supplies sections',
        sections: [{ id: 'rules', name: 'Rules' }, { id: 'packing', name: 'Packing' },
          { id: 'stickers', name: 'Stickers' }, { id: 'stamps', name: 'Stamps' },
          { id: 'pages', name: 'White Pages' }],
        first: 'rules', whenOpen: 'packing', whenClosed: 'stickers', seenKey: 'gnomeworks.rules',
        // The Stamps tab (2i): stampCols stamps across, so a phone shows all ten regions' stamps with no scrolling;
        // more when they fit at the usual tile size.  A tile is never narrower than stampMinPx (every region's name
        // fits at that width), so a narrower menu (a 1280 x 800 desktop, a sideways phone) gets as many columns as
        // fit and scrolls (Nathan, 2026-12-09).
        stampCols: 5, stampMinPx: 54 },
      // The packing tags (1i): each junk item's `pack` in CONFIG.items, shown as its icon (the approved 15b art, the
      // same pictures as the FRAGILE and HEAVY stickers) in a corner of its tile in the item menu, in the chart, and
      // beside the item's picture on the open box.  Never on the work order slip: reading the order is the challenge.
      tags: {
        breakable: { name: 'Breakable', img: 'assets/packing/tag_breakable.webp' },
        heavy: { name: 'Heavy', img: 'assets/packing/tag_heavy.webp' },
        soft: { name: 'Soft', img: 'assets/packing/tag_soft.webp' }
      },
      // The inside supplies (1i), the Packing section: free and unlimited, dragged into an open box like junk (a closed
      // box shakes them off).  Adding one twice changes nothing, and a new item dropped in keeps them.  In the open
      // box they show as small pictures in its opening, each at its box type's `inside` spot (`boxes` below).
      inside: [
        { id: 'peanuts', name: 'Packing peanuts', img: 'assets/packing/supply_peanuts.webp' },
        { id: 'bubble', name: 'Bubble wrap', img: 'assets/packing/supply_bubble_wrap.webp' }
      ],
      // The box types (3c, work order approved by Nathan 2026-12-09; DESIGNS.md "Gnafrica," calls 4 and 5).  The bench
      // box always comes out as the first, the plain box.  From the save's `regions` reaching more than one type's
      // `from`, the Packing tab shows a row of box tiles above the inside supplies (every type whose `from` is reached,
      // in this order, each with its closed picture and `name`), and a box tile dragged onto the open bench box swaps it
      // to that type, with everything in and on it kept (a closed box shakes it off; the same type changes nothing).
      // `regions` = the order regions that need the type; the first type is right for every region no other reached
      // type claims.  A box of the wrong type for its order's region scores "Wrong box" (score.reasons.wrongBox).
      // `rule` = its line on the Rules tab (after the warning stamps line, with its closed picture), once reached.
      // Every number below is in % of the box's square canvas (400 x 400 game copies; the box stands on the canvas's
      // bottom center, so every type draws at the same spot, on the bench, in the hand, and on the stack):
      //   open, closed = its two pictures (same canvas, so they swap with no jump);
      //   label = the open box's item picture [x center, y center, max width] (shown only while open and filled);
      //   mark = the region stamp [x center, y center, width, tilt in degrees], in the face's postage corner;
      //   addr = the shipping label [x center, y center, width] (1o);
      //   inside = each inside supply's picture in the open box [x center, y of its bottom, width];
      //   stickers = FRAGILE and HEAVY's slots [x center, y top] and their width (1j);
      //   warn = the warning stamps' slots [x center, y bottom], width, and height (2f; each fits inside that size);
      //   badge = the "+N" badge's size (cqw of the canvas), its spot `at` [left, top] in % of the item picture, and
      //   its `shift` in % of its own size (3a; its words and colors are in `multi.badge`).
      // The plain box (draft.81 to 3a; every number as it was): the art fills x 55 to 345 and y 53 to 346 of the
      // canvas, its face 3 to 97% across and 21 to 97% down the art (box face v0.3, docs/DESIGNS.md).  The stamp is
      // 10% of the box's width, 4.5% of its width in from the face's top and right.  FRAGILE and HEAVY: 8.5% of the
      // width (24.6 px) with a 2% gap, tops level with the stamp's.  SHARP and ELECTRONICS: the lower right at
      // FRAGILE's size (24.6 by 34 px) and gap, the corner slot's right edge and both bottoms the stamp's gap in.  The
      // label: 50% of the box's width, centered, 56% down it.  The inside supplies sit in its opening (x 23 to 77%, y 14
      // to 30%).
      // The cooler (3c): the approved temperature-controlled box (checklist 11), drawn at the plain box's width with its
      // own shape, about 6% taller, bottoms level, centered on the same spot.  The game copies are the masters on a
      // 1358 px square around the cooler (art.py, docs/ASSETS.md), so its art fills x 55 to 345 and y 38 to 346 (290
      // by 308 px; open, its lid off, y 87 to 346).  Its face is box face v0.3's `FACE['temp']` (tools/mocks/
      // box_face_mock.py): 10 to 90% across and 48 to 86% down the art, x 84 to 316 and y 185.8 to 302.9.  Its layout
      // is `L['temp']`, read against the art's own width (290) and height (308): the one gap `m` 3.5% of the width
      // (10.15 px) in from the face's top, right, and bottom; the stamp 8.5% of the width (24.65 px wide, 30.5 tall),
      // its right edge at 305.85 px and its top at 196 px; FRAGILE and HEAVY 7.5% of the width (21.75 px) with a 1.5%
      // gap (4.35 px), the first's left edge at 94.15 px, tops level with the stamp's; SHARP and ELECTRONICS at
      // FRAGILE's size (21.75 by 30.3 px) and gap, the corner slot's right edge at 305.85 px and both bottoms at
      // 292.7 px; the label 40% of the width (116 px) centered, its center 62.5% down the art (230.5 px).  FRAGILE and
      // HEAVY end where the label starts (142 px) and SHARP and ELECTRONICS start where it ends (258 px), as v0.3
      // draws them; the warning stamps sit 0.8 px under the label.  Open, its blue cavity runs about x 100 to 297 and
      // y 105 to 145 (the white lip): the supplies stand on the lip at the plain box's spots scaled to the cavity, and
      // the item picture sits low on the cream front (y 53 to 75%, the front runs about 42 to 76%), so the box's middle
      // stays bare cardboard to tap, as on the plain box (a tap on the picture opens the box contents screen, 3a).
      boxes: [
        { id: 'plain', name: 'Plain box', from: 1, regions: [],
          open: 'assets/packing/box_plain_open.webp', closed: 'assets/packing/box_plain_closed.webp',
          label: [48, 69, 62], mark: [77.2, 36.4, 7.25, 0], addr: [50, 54.3, 36.25],
          inside: { peanuts: [37, 33, 26], bubble: [63, 33, 32] },
          stickers: { slots: [[22.3, 31.9], [29.9, 31.9]], width: 6.16 },
          warn: { slots: [[77.74, 81.04], [70.14, 81.04]], width: 6.16, height: 8.5 },
          badge: { size: 9.5, at: [0, 0], shift: [-30, -20] } },
        { id: 'temp', name: 'Cooler', from: 3, regions: ['gnafrica', 'gnonmoon'],     // Gnonmoon's orders come once it unlocks
          open: 'assets/packing/box_temp_open.webp', closed: 'assets/packing/box_temp_closed.webp',
          label: [48, 64, 56], mark: [73.38, 52.81, 6.16, 0], addr: [50, 57.63, 29],
          inside: { peanuts: [38, 37, 24], bubble: [62, 37, 29] },
          stickers: { slots: [[26.26, 49.0], [32.78, 49.0]], width: 5.44 },
          warn: { slots: [[73.74, 73.18], [67.22, 73.18]], width: 5.44, height: 7.56 },
          badge: { size: 9.5, at: [0, 0], shift: [-30, -20] },
          rule: 'Shipping to Gnafrica?  Use the cooler.' }                              // draft words (Claudia)
      ],
      // The outside stickers (1j), the Stickers section: free and unlimited, dragged onto a closed box before or after its stamp (1n)
      // (an open box shakes them off).  Adding one twice changes nothing.  `need` = the packing tag whose item needs
      // it (scored as `reason`); on any other item it does nothing.  They sit in the box face's upper left (box face
      // v0.3, docs/DESIGNS.md), side by side in menu order, FRAGILE first; a box with one sticker uses the first slot.
      // Their slots and width are each box type's `stickers` (`boxes` above, 3c); tilt in degrees.  The plain box's
      // rule: the face (3 to 97% across, 21 to 97% down the box art at x 55 to 345, y 53 to 346 of the
      // 400 x 400 canvas) gets the stamp's gap (4.5% of the box's width, 13 px) from its top and left; each sticker
      // is 8.5% of the box's width (24.6 px) with a 2% gap (5.8 px) between them, so the first's left edge is at
      // 76.8 px and its center 89.1 px (22.3%), the second's center 119.5 px (29.9%), and both tops at 127.6 px
      // (31.9%), level with the stamp's top.  The art is cropped tight like the mock's, so FRAGILE draws 34 px tall
      // and HEAVY 35.  Drawn solid and on top like the stamp.  pressMs = the sticker pressing on, then the box's
      // small `jolt` (% of its height) and the pat, a softer sound than the stamp's thump: `pat` = its tone (Hz,
      // falling to `to`), length (s), and loudness, and a short noise (`noiseHz`, `noiseDur`, `noiseVol`).
      stickers: {
        list: [
          { id: 'fragile', name: 'Fragile', img: 'assets/packing/sticker_fragile.webp', need: 'breakable', reason: 'noFragile' },
          { id: 'heavy', name: 'Heavy', img: 'assets/packing/sticker_heavy.webp', need: 'heavy', reason: 'noHeavy' }
        ],
        tilt: 0,
        pressMs: 180,
        jolt: 1,
        pat: { f: 260, to: 190, dur: 0.07, vol: 0.12, noiseHz: 1800, noiseDur: 0.05, noiseVol: 0.08 }
      },
      // Warning stamps (2f, Gnohio's rule; DESIGNS.md "Warning stamps," approved by Nathan 2026-12-09; they replaced
      // 2c's counted safety stickers).  From `from` unlocked regions the Stickers section adds the `list` tiles after
      // FRAGILE and HEAVY.  Each behaves like FRAGILE: free and unlimited, dragged onto a closed box (an open box shakes
      // it off), a second drop changes nothing, and reopening keeps it.  `mark` = the item mark that needs it (an
      // item's `marks` in CONFIG.items, separate from its one packing tag), scored as `reason` from `from` regions; on
      // any other item it does nothing.  No icon shows an item's marks anywhere: players judge sharp or electronic from
      // the item itself.  img = the game copy (Claudia's one-color outline stamps, 16b), name = the tile's words.
      // nameSize (3f) = the name's size in % of its tile's width, in place of the usual 15.5 (still between .5 and
      // .7 rem): "ELECTRONICS" is one long word, and at the usual size it ran past its 77 px tile on a 412 px phone.
      // On the box face (v0.3's one-gap rule): the lower right, side by side at FRAGILE and HEAVY's size and gap, drawn
      // on top like them, only while the box is closed.  Their slots ([x center, y bottom] in % of the box's square
      // canvas, the first nearest the corner), width, and height are each box type's `warn` (`boxes` above, 3c); one
      // stamp alone takes the first, two go in menu order (SHARP in the corner).  On the plain box the face runs 63.7 to 336.3 px across and 114.5 to 337.2 px down the 400 px canvas; the stamp's gap (13.05 px) from
      // its right and bottom puts the corner slot's right edge at 323.25 px and both bottoms at 324.15 px (81.04%).
      // FRAGILE's size: 24.6 px wide (`width` 6.16) and 34 px tall (`height` 8.5); each stamp fits inside that box
      // (SHARP is wider than tall, so it draws 24.6 by 22.3 px; ELECTRONICS draws 20.2 by 34 px), centered across it
      // and standing on its bottom.  With FRAGILE's 2% gap (5.8 px) the corner slot's center is 310.95 px (77.74%) and
      // the next 280.55 px (70.14%).  The label (x 31.9 to 68.1%, y 44.6 to 64%) clears them.
      // Each goes on with FRAGILE's press and jolt (`stickers.pressMs`, `.jolt`) and `thump`, a stamp thump lighter
      // than the region stamp's (GW.sfx.thump: 120 Hz falling to 60, 0.16 s at 0.28, noise 350 Hz for 0.08 s at
      // 0.18): its tone (Hz, falling to `to`), length (s), and loudness, and a short noise.
      warn: {
        from: 2,
        list: [
          { id: 'sharp', name: 'Sharp', img: 'assets/packing/warn_sharp.webp', mark: 'sharp', reason: 'noSharp' },
          { id: 'electronics', name: 'Electronics', nameSize: 13, img: 'assets/packing/warn_electronics.webp', mark: 'electronics', reason: 'noElectronics' }
        ],
        thump: { f: 150, to: 80, dur: 0.1, vol: 0.18, noiseHz: 500, noiseDur: 0.06, noiseVol: 0.12 }
      },
      // A save from before 2f may hold 2c's safety sticker words in its last shift (the report card's reasons and the
      // log's lines).  On load they are dropped (js/state.js): these reasons leave each saved row's list (a row left
      // with none reads as a check), these log lines leave each saved log, and the old safety sticker page's id
      // (`page`) leaves the seen pages.
      oldSafety: {
        page: 'gnohio',
        reasons: ['No safety stickers', 'Wrong sticker count'],
        log: ['The box had so many safety stickers, the driver felt safer just looking at it.',
          'The driver counted the safety stickers twice and frowned both times.']
      },
      // The "Packing Rules" chart, the supplies menu's Rules tab (1i, a tab since 2i): its heading, then one line per
      // rule, its icon (an inside supply's id or a tag's id) and its words.  Draft wording (Claudia).  It always
      // shows, whatever the instructions setting (Nathan, 2026-11-23, 1l; this replaced 1j's hiding).  The tab
      // replaced 1k's minimizing bar and its chevron; the bar's old saved choice is no longer read.
      chart: {
        title: 'Packing Rules',
        rows: [
          { icon: 'peanuts', text: 'Every box: packing peanuts.' },
          { icon: 'breakable', text: 'Breakable: bubble wrap and a Fragile sticker.' },
          { icon: 'heavy', text: 'Heavy: a Heavy sticker.' },
          { icon: 'soft', text: 'Soft: nothing to worry about!' },
          // From pack.warn.from unlocked regions (2f, draft wording, Claudia): both warning stamp pictures.
          { icon: 'warn', text: 'Sharp or electronic?  Add the Sharp or Electronics sticker.', warn: true }
        ]
      },
      // The box shaking off something meant for the other side: `times` swings `pct` % of its width each way over
      // `ms`.  Reduced motion: one small swing (calmPct, calmTimes).
      shake: { pct: 4, times: 3, ms: 420, calmPct: 1.5, calmTimes: 1 },
      groups: ['laundry', 'bathroom', 'office', 'workshop', 'kitchen', 'toys', 'inventions', 'random'],
      // The box's pictures, its item picture (label), and the region stamp's spot (mark) are each box type's (`boxes`
      // above, 3c).  The stamp is drawn solid and on top of the box, the stack, and the driver.
      // The shipping label (1o): the approved address label (07) goes on every box as it closes (the printer prints
      // it; no drag) and shows whenever the box is closed (on the bench, in the hand, on the stack), drawn above the
      // box and below the stickers and the stamp.  Its place = [x center, y center, width] in % of the box's square
      // canvas, each box type's `addr` (`boxes` above, 3c), from the box face mock v0.3 (tools/mocks/box_face_mock.py:
      // on the plain box the label is 50% of the box's width, centered across the box and 56% down it): the box art runs
      // x 55 to 345 and y 53 to 346 of 400 x 400, so its center is 200 px (50%), 53 + 0.56 x 293 = 217.1 px (54.3%),
      // and its width 145 px (36.25%).  The game copy
      // is cropped tight like the mock's, so the mock's fractions hold.  Its three ruled lines carry live text in
      // --font: the town, the region, and `via`.  lines = each line's y in % of the label's height (measured on the
      // game copy: 40.0, 54.9, 70.7), the text's bottom sitting on it; left and right = where the text may run, in %
      // of the label's width (the lines run 29.2 to 92.5; the mock starts the text at 31).  font = each line's size
      // in cqw of the label's width (the mock's 16%, 10%, and 8.5% of the label's height); a town too long for its
      // line shrinks to fit, never below `min` (same unit).
      addr: {
        img: 'assets/packing/address_label.webp',
        lines: [40.0, 54.9, 70.7],
        left: 31,
        right: 91.5,
        font: [8.6, 5.4, 4.6],
        min: 3.6,
        // Each line's clip gets `room` of extra space on every side (2d): `em` of the line's size plus `px`, outside
        // the line's writing area, so no font's letters are cut off and the shrink-to-fit still uses the writing area
        // (left to right).  The letters stay where they were.
        room: { em: 0.45, px: 2.5 },
        via: 'via GRIP'
      },
      // The item menu's frame: the approved supply drawer (05a), drawn as a nine-slice so the brass corners keep
      // their shape, the wood sides stretch, and the parchment fills the middle.  slice = the corner size in the
      // game copy's pixels (512 x 768; 62 = 124 in the 1024 x 1536 master, the brass corner and the parchment's
      // round corner), border = how wide the frame draws on screen per layout, in px.
      menuFrame: { img: 'assets/packing/menu_frame.webp', slice: 62, border: { wide: 34, tall: 24 } },
      // The scroll cue (3d; Claudia's draft, approved by Nathan with work order 3d, 2026-12-09), on every menu list
      // (the item menu, each supplies tab, the box contents screen): while a list has more below its bottom edge, its
      // last `fade` px fade out and a small brass down chevron (`w` x `h` px, `stroke` px lines) sits centered on its
      // bottom edge, `lift` px above it.  Both go once the list is scrolled to within `endPx` of its end and come back
      // if it is scrolled up; a list that fits shows neither.  The chevron bobs `bob` px down and back every `bobMs`
      // (still with reduced or Calm motion).  Neither catches taps, and screen readers skip the chevron.
      scrollCue: { fade: 24, endPx: 2, w: 22, h: 12, stroke: 3, lift: 3, bob: 2, bobMs: 1600 },
      // The menu on touch: a finger that holds still holdMs on a tile picks it up; one that moves slopPx first
      // scrolls the menu, and becomes a drag of the tile it pressed once it leaves the menu.  A mouse picks a tile
      // up after slopPx.  dropPad widens the box's drop area (% of its size on each side).
      holdMs: 220,
      slopPx: 8,
      dropPad: 12,
      stampMs: 260,         // the stamp coming down
      thumpMs: 220,         // the box's little jolt as it lands
      // Handing the box to the driver (1n): a closed box dragged onto him (his picture's outline grown by padX % of
      // its width and padY % of its height on each side) goes to the stack; anywhere else it springs back over backMs.
      // drop (1o): the driver sets it on the stack in one eased arc over `ms`: it rises `rise` of the box's height
      // (%) at the top of the arc, then comes down, growing or shrinking to its stack size and turning to its tilt on
      // the way.  It lands with one small settle (`settleMs`, squashing `settle` % of its height) and the thump, and
      // stops.  Reduced motion: a straight slide over `calmMs`, no settle.  `frames` = how many points draw the arc.
      hand: { padX: 25, padY: 8, backMs: 320,
        drop: { ms: 560, rise: 22, settleMs: 200, settle: 3.5, calmMs: 300, frames: 32 } },
      nextMs: 300,          // the next order's box appearing
      // Getting your own box (3d.1, Nathan, 2026-12-09): from `from` unlocked regions (when there is a choice of box),
      // no box comes out on its own, at the start of a trip, after an APPROVED stamp, or after a hand-off.  The player
      // drags a box tile from the Packing tab onto the empty bench (where the box stands, grown by `pad` % of its size
      // on each side), and it lands open and empty for the leftmost APPROVED order, with the box's pop-in (nextMs).
      // With no APPROVED order waiting the tile springs back.  Below `from` the plain box comes out on its own.
      fetch: { from: 3, pad: 25 },
      // Multi-item boxes (3a, work order approved by Nathan 2026-12-09): from `from` unlocked regions every drop adds to
      // the open box, whatever the order's region.  An item on the order goes in at its line's count, any other at its
      // tag's smallest count (the first number of its orders.counts list), either way never more than the shelf can
      // spare; an item already in the box only shakes it.  The box remembers the order things went in.  The open box
      // shows the last item in; with more under it, a badge drawn in code reads `badge.text` ({n} = how many are
      // under it): its size and spot are each box type's `badge` (3c: `size` = its height in cqw of the box's canvas,
      // `at` = [left, top] in % of the item's label (the picture's top left corner), `shift` = how far it moves off
      // that point, in % of its own size); `bg`, `ink`, and `ring` its colors.  `said` = the open box's spoken label with more than one item ({list} = every item, top
      // first).  A tap on the item's picture (or the badge) opens the box contents screen (`contents`); a tap anywhere
      // else on the box closes it, as before.
      multi: {
        from: 3,
        badge: { text: '+{n}', bg: '#7a1f14', ink: '#fff6dc', ring: '#fff6dc' },   // its size and spot: each box type's `badge` (3c)
        said: 'In the box, top first: {list}'
      },
      // The box contents screen (3a): on the supply drawer frame (05a) in the menus' place and size, and it works like
      // them (one open at a time; a tap outside it or Escape closes it).  `title` heads it; then every item, the last
      // one in at the top, with its picture, "50 × Socks," its tag icon, and a button that takes it out (`remove`, its
      // spoken name, {item} = the item's name), between the `top` and `bottom` marks; the list scrolls.  The inside
      // supplies show under the list as small pictures (`supplies` = their spoken name).  Taking out the last item
      // closes the screen and leaves the box open and empty.  Draft words (Claudia, work order 3a).  label = its name
      // for screen readers.
      // On the tall (phone) layout it packs tighter, so a 3-item box shows the heading, TOP, all three rows, BOTTOM, and
      // the supplies at 390 x 844 and 412 x 915 without scrolling (3a.1): `tall` = the heading's font (rem) and padding
      // [top, bottom] (px), the TOP and BOTTOM marks' font (rem) and padding (px), each row's padding (px), the item
      // picture and its emoji (px; at least 30), and the supplies row's pictures and padding [top, bottom] (px).  The ✕
      // stays 34 px square.  The wide layout keeps 3a's sizes (css/style.css).  A ✕ takes its item out on a tap: on
      // release, when the pointer moved no more than slopPx; a press that moves farther scrolls the list.
      contents: { label: 'What is in the box', title: 'In the box', top: 'TOP', bottom: 'BOTTOM', remove: 'Take out {item}',
        supplies: 'Packing supplies in the box',
        tall: { headFont: 0.95, headPad: [0, 2], endFont: 0.62, endPad: 1, rowPad: 2, pic: 34, picFont: 27, supply: 24, footPad: [3, 1] } }
    },
    // Scoring a hand-off (1e).  Each order with the ordered item, the right supplies inside (1i: packing peanuts in
    // every box, bubble wrap around a Breakable item), the right stickers outside (1j: FRAGILE on a Breakable item,
    // HEAVY on a Heavy one; extras do nothing), and the right region stamp is right and adds
    // `right` Stonks for its region (set by region difficulty, never by pile size); any other order subtracts
    // `wrong`.  Stonks never go below 0.  Draft amounts (Claude Code, 1e); Gnomerica is the first, easiest region.
    // Gnohio's amounts are Claudia's draft, approved by Nathan with work order 2a (2026-12-07).  A region with no
    // entry of its own scores as Gnomerica (the first region in GW.DESTINATIONS.regions).
    // reasons = the report card's words for each kind of miss.  A closed box with an item ships even without a
    // stamp ("No stamp"); an open or empty box does not ship ("Not packed").
    // The stamp calls (1l, approved 2026-11-22; draft amounts): a real order APPROVED and packed right scores as above.
    // A real order DENIED is "Denied a real order", scored as unfilled (`wrong`).  A real order left unstamped is
    // "Not approved" (1m, below).  A fake DENIED is right ("Caught a fake!", `caught`), a fake APPROVED is wrong whether packed or
    // not ("Approved a fake", `approved`; a packed fake's box still ships), and a fake left unstamped is "Missed a
    // fake" (`missed`).  `ours` moves our Stonks and `tnp` TNP's line.  A perfect shift also moves TNP by
    // `perfectTnp` (clean shifts push TNP back down, so losses never stack forever).  Neither line goes below 0.
    // Not approved (1m v0.2, Nathan): a real order never stamped is "Not approved", a small hit (`notApproved`),
    // so a GRIP driver sent away with nothing stamped costs only a little; one APPROVED but not packed stays "Not
    // packed" (`wrong`).
    // TNP trips (1m, draft amounts): `elf.sentAway` when the chain is pulled with nothing handed over (a short card,
    // `sentPacking`, no rows); `elf.shipped` for each packed box handed to the elf ("Shipped to TNP"; the box ships, so
    // the shelf drops).  An elf order not handed over reads `kept`, a right row.  perfectTnp is for GRIP trips only.
    score: {
      regions: { gnomerica: { right: 10, wrong: 3 }, gnohio: { right: 12, wrong: 3 }, gnafrica: { right: 15, wrong: 3 } },
      fake: { caught: { ours: 5, tnp: -5 }, approved: { ours: 0, tnp: 10 }, missed: { ours: 0, tnp: 5 } },
      notApproved: { ours: -1, tnp: 0 },
      elf: { sentAway: { ours: 0, tnp: -5 }, shipped: { ours: -3, tnp: 10 } },
      perfectTnp: -5,
      reasons: { item: 'Wrong item', missing: 'Missing item', noStamp: 'No stamp', wrongStamp: 'Wrong stamp', notPacked: 'Not packed',
        noPeanuts: 'No peanuts', noBubble: 'No bubble wrap', noFragile: 'No Fragile', noHeavy: 'No Heavy',
        noSharp: 'No Sharp', noElectronics: 'No Electronics',     // 2f
        wrongBox: 'Wrong box',                                                // 3c
        deniedReal: 'Denied a real order', approvedFake: 'Approved a fake', missedFake: 'Missed a fake',
        notApproved: 'Not approved', shippedTnp: 'Shipped to TNP' },
      caught: 'Caught a fake!',          // a right row's line for a fake DENIED, in green
      sentPacking: 'TNP driver sent packing!',   // the short card for an elf sent away (1m), in green, beside the elf
      kept: 'Kept from TNP',             // a right row's line for an elf's order not handed over (1m), in green
      // The report card shows a row's main reason, the first of these that applies, then `more` for the rest
      // ("No peanuts +1", draft, Claudia).  {n} = how many more.  The screen-reader label lists them all.
      order: ['approvedFake', 'missedFake', 'deniedReal', 'notApproved', 'notPacked', 'item', 'missing', 'wrongBox', 'noPeanuts', 'noBubble', 'noFragile', 'noHeavy', 'noSharp', 'noElectronics', 'noStamp', 'wrongStamp'],
      more: ' +{n}',
      // Wrong box (3c, from more than one reached box type, pack.boxes): a GRIP order whose box is not the type its
      // region needs (a Gnafrica order in a plain box, or a cooler on an order from any region the cooler does not
      // list), scored as `wrong`.  It comes right after Missing item (draft order, Claudia: the box is the first
      // thing packed).  TNP trips and glitter fakes score as before, whatever the box.
      // Multi-item boxes (3a, from pack.multi.from regions): "Wrong item" when nothing ordered is in the box, "Missing
      // item" (scored as `wrong`) when some of it is.  Extras (shelf junk not on the order) on a box that is otherwise
      // right still score a check, with the gray note `extrasNote` (draft words) and `extras` less than the region's
      // `right`; a row already wrong loses nothing more for them.  The box rules follow everything in the box.  The
      // report card's item line names the first ordered item and `more` for the rest ("50 × Socks +2").
      extras: 1,
      extrasNote: 'Extras in the box'
    },
    // When every order's box is handed to the driver (1n), the chain glows and sways gently and a brass tag by its handle shows
    // `text` until it is pulled (draft wording, Claudia).  swayDeg = how far it swings each way, swayMs = one swing.
    // Reduced motion: the glow and the tag, no sway.
    finish: { text: 'Pull to ship!', swayDeg: 1.6, swayMs: 1400 },
    // The room's other tips (1g), draft wording (Claudia).  belt = the tag beside the glowing belt at the start of a
    // trip (hand = the driver's tag, draft wording, Claudia, 1n).  pulseMs = one breath of the belt's, the computer's, and the driver's glow (none with reduced motion).  setting = the
    // instructions setting's label while the Packing Line shows (every tip in the room follows it).
    tips: {
      belt: 'Tap the belt to fill the box!',
      hand: 'Hand it to the driver!',      // the tag near the driver while a closed box sits on the bench (1n)
      box: 'Get a box from the computer!', // the tag by the computer while the bench waits for the player's box (3d.1)
      pulseMs: 1600,
      setting: 'Show instructions (the big signs during events, and the Packing Line\'s tips)'
    },
    // The report card (09), shown over the room once the door has closed.  aspect = the paper's width / height;
    // openSize = its largest height and width (% of the room's), as for an open slip.  Places on the card, in %
    // of the card, measured from the master (1199 x 1312): rows = each row's top and bottom, box = the tick box's
    // center x and width, text = the words' left and right, pic = the dashed picture frame's left and right,
    // total = the band under the last row (its center y).  font = each line's size in cqw (1% of the card's width):
    // town, item, and reason each stay on one line, and a line too long for the row shrinks its own text to fit,
    // never below its `fontMin`, and only past that ends with "..." (1e.1).  The three lines fill about 85% of a row.
    card: {
      img: 'assets/packing/report_card.webp',
      aspect: 822 / 900,
      openSize: 94,
      rows: [[26.3, 44.4], [45.0, 63.6], [64.3, 82.5]],
      box: [13.6, 8.8],
      text: [22.4, 62],
      pic: [63.1, 92.0],
      total: 86.3,
      font: { town: 5.2, item: 4.2, why: 4.2, total: 5.4 },
      fontMin: { town: 3.4, item: 3.2, why: 3.2, total: 3.4 },
      // The bottom line (1l, draft wording): {ours} and {tnp} = each line's change this shift ("+5", "−3", "0").
      totalText: 'Stonks this shift: {ours}   TNP: {tnp}',
      // A good shift (1q): a GRIP shift where every real order scores a check.  `text` (approved by Nathan
      // 2026-11-23) shows on a small gold tag over the card's bottom stripes, centered at `y` (% of the card's
      // height), `font` in cqw of the card's width.  The save counts good shifts in goodShifts (all time) and
      // goodSinceUnlock (since the last region opened, 3e); TNP trips count neither way.  While the next region is
      // locked and has a count (regions.goodShiftsFor, 2e), the line reads `progress` instead ({have} = the good
      // shifts since the last unlock, this one counted, never past {need}; {region} = its name; Claudia's draft words,
      // approved with 2e by Nathan 2026-12-08), at `progressFont` so the longest ("5 of 5 for Gnafrica") fits the card
      // on both layouts.
      good: { text: 'Good shift! \u2b50', progress: 'Good shift! \u2b50 {have} of {need} for {region}', y: 93.6, font: 4.6, progressFont: 4.4 },
      fitSlack: 0.97        // shrink to this share of the exact fit, so rounding never leaves a sliver cut off
    },
    // The clipboards under STONKS (1o): the left one opens the last shift's report card again (nothing is scored),
    // the right one the Shipping Log.  Before the first shift neither does anything.  The last shift's rows and logs
    // are saved (the save's lastShift; only the last shift, so the save stays small).
    // The Shipping Log: the blank parchment from the work order (06, approved as the log page, checklist 36) with live
    // text, sized like an open slip (`openSize` % of the room, `aspect` the paper's width / height).  It lists each
    // box shipped last shift (town, count and item, its ✔ or ✘); a tap on one opens its log.  A tap or Escape steps
    // back, then closes.  title = the list's heading; empty = the list's line when no box shipped (draft wording,
    // Claude Code).  font = the page's text size in cqw of its width, shrunk to fit the page, never below fontMin.
    // Each box's log is made once, at the hand-off, and saved, so reopening shows the same lines.
    log: {
      title: 'Shipping Log',
      empty: 'No boxes shipped last shift.',
      aspect: 566 / 800,
      openSize: 92,
      font: 4.6,
      fontMin: 2.6,
      // How a log is built (docs/lore/shipping-log-v0.1.md, approved by Nathan 2026-11-23; copied exactly, change
      // them there first; Gnohio's are in shipping-log-gnohio-v0.2.md): the start line, then `roadCount` (min, max) road lines from the box's region's and the general
      // lines (no repeats), then `packCount` (min, max) packing lines whose condition is true, shuffled together,
      // then the end line for the box's result.  Times start at `startMin` (minutes after midnight, 08:00) and step
      // `stepMin` (min, max) minutes per line, rounded to `stepRound`.  {town} = the order's town, {item} its item,
      // {count} its count.  An elf's box (TNP) swaps the road lines for `tnp.road` and always ends with `tnp.end`.
      // A packed fake (Approved a fake) ships on GRIP's truck, so it gets a GRIP log with one of `fake.road` and
      // `fake.end` (1p).
      roadCount: [4, 5],
      packCount: [1, 2],
      startMin: 480,
      stepMin: [10, 50],
      stepRound: 5,
      start: 'Loaded onto the truck at the Gnomeworks dock.',
      road: {
        gnomerica: [
          'Rolled down the Brass Road.  The brass roofs were extra shiny today.',
          'Stopped for the old public clock.  It said lunch time.  It always says lunch time.',
          'Crossed the Central Rail.  A train waved.  The driver waved back.',
          'A Smog Ant marched across the road.  Everyone waited politely.',
          'A Barking Mimic pretended to be a mailbox.  Nobody fell for it this time.',
          'A Hootgear rode on the truck roof for three miles.',
          'A Cogsnake curled up in the spare tire.  It got a free ride.',
          'Picked a Pebblem out of a wheel.  It looked a little sad about it.',
          'The Great Lunch Whistle blew.  The driver ate a sandwich.',
          'Drove past Gnomish Farms.  It smelled like breakfast.',
          'Got stuck in Cogbottom behind a parade of gears.',
          'A lamia engineer waved from the top of a steam pipe.',
          'A goblin bookkeeper counted the boxes twice.  Same number both times!',
          'The road went downhill.  Then it went downhill again.  The workers say it always does.',
          'Brassleaf oaks lined the road.  Their leaves jingled in the wind.'
        ],
        // Gnohio's road lines (2d): docs/lore/shipping-log-gnohio-v0.2.md, approved by Nathan 2026-12-07.
        gnohio: [
          'Waited at a little bridge while a line of Moomoos crossed.  One mooed at the truck.',
          'A Bawker chased the truck for a mile.  Then it gave up and laid an egg.',
          'Some Oinkers rolled in the mud by the road.  They looked very happy about it.',
          'Rode a barge across River\'s Belt.  The pilot showed us his lucky brick.',
          'The Postmaster\'s Bell rang as a riverboat left.  Somebody\'s package is on its way!',
          'Drove past a field of Multi-eared Qurn.  It was listening.',
          'Bought a bag of Ulmabeans at a farm stand.  The driver saved them for later.',
          'Passed the forest with the treants\' secret grove.  The driver did not stop.  Nobody stops.',
          'A Tickhop hopped onto the dashboard.  Then it hopped right back out.',
          'A family of Potamice sat by the river and watched the barges go by.',
          'A Bloomlet waved its petals at the truck.',
          'Took a wrong turn at Fort Gnomehagen.  A gnome in an old uniform pointed the way.',
          'Drove past the Museum of the World\'s Largest Piece of Confetti.  It still won\'t fit through the door.',
          'Every road went downhill to a sandwich shop.  The driver stopped at three of them.',
          'Apple blossoms blew across the road like pink snow.',
          'A fishing pole stuck out from every bridge.  Somebody caught a boot.'
        ],
        // Gnafrica's road lines (3d): docs/lore/shipping-log-gnafrica-v0.1.md, approved by Nathan 2026-12-09.
        gnafrica: [
          'The weather office said it would be windy.  It was right again.',
          'Passed the old "Almost There" sign.  We have seen it in three different places now.',
          'The road was under a dune again, so we followed the stone markers.',
          'Stopped at a well with blue stones.  Blue stones mean the water is safe.',
          'The sign at Hot Fire Volcano says HOT FIRE.  The driver believed it.',
          'A sign at Minor Heat Volcano says "Minor Heat, Major Complaints."',
          'A Magmander named Toast was asleep in the bakery window again.',
          'Auntie Ember showed the driver how to cross hot rock without burning his socks.',
          'Saw the giant sock sign from miles away.  Sockarillo must be close!',
          'Gliders floated over Flybar.  The driver held onto his hat.',
          'Had stew at Grit Spit and Fellers.  The cook stirred it with a shovel.',
          'A guide swore there is a third volcano.  The map says "probably lunch."',
          'A sphinx asked the driver a riddle before he could fill his water jug.',
          'Dug under a dune for treasure.  Found an old picnic basket.',
          'The Dungeon of Anger grumbled under the road.  The driver said "please," just in case.',
          'Pretty Good Chances said there was a pretty good chance of sunshine.  There was.',
          'Hot sand all day, cold stars all night.  The driver needed a blanket.',
          'A village was arguing about who folded the shade cloth last.',
          'A Zapfox raced the truck, then zipped off into the dunes.',
          'A line of Pebblems rolled across the road.  We waited for them to pass.',
          'A Dunehopper hopped right over the hood.'
        ],
        any: [
          'Flat tire!  Fixed in four minutes.  A new record.',
          'Took a shortcut.  It was longer.  Shortcuts usually are.',
          'Rain.  The driver turned on the wipers and hummed.',
          'Stopped for gas.  And a snack.  Mostly the snack.',
          'A goat stood in the road.  The goat won.',
          'The radio played the same song four times.  The driver sang along all four times.'
        ]
      },
      // Packing lines, each used only when its `when` is true for the box: peanuts / noPeanuts (in the box or not),
      // bubble (bubble wrap in it), fragile / heavy (the sticker on it), heavyBare (a Heavy item with no HEAVY
      // sticker), soft (a Soft item), many (the order's count is `manyAt` or more), warnRight / warnMissing (2f, from
      // pack.warn.from regions: a box whose item needs a warning stamp has every one it needs, or is missing one; Gnohio
      // lore v0.2, Claudia's drafts approved by Nathan with work order 2f, 2026-12-09).
      // A multi-item box (3a) follows everything in it: heavyBare when any Heavy item lacks HEAVY, soft when any item
      // is Soft, the warning stamp lines across every mark.  many uses the order's line with the largest count at or
      // above manyAt, and its {item} and {count} name that line; any other {item} or {count} names the first line.
      manyAt: 100,
      packing: [
        { when: 'peanuts', text: 'Hit a big bump.  The packing peanuts kept everything snug.' },
        { when: 'noPeanuts', text: 'Hit a big bump.  Something inside went CLUNK.' },
        { when: 'bubble', text: 'The driver heard a tiny pop.  Just the bubble wrap.  Phew.' },
        { when: 'fragile', text: 'The driver saw the FRAGILE sticker and drove extra slow.' },
        { when: 'heavy', text: 'Two gnomes lifted the HEAVY box together.  Teamwork!' },
        { when: 'heavyBare', text: 'Someone tried to lift the box with one hand.  Ouch.' },
        { when: 'soft', text: 'The box was very squishy.  The driver used it as a pillow at a red light.' },
        { when: 'many', text: '{count} of them?  {town} must really need {item}.' },
        { when: 'warnRight', text: 'The driver saw the warning stamps and carried the box extra carefully.' },
        { when: 'warnMissing', text: 'A warning stamp was missing, so the driver had to guess what was inside.' },
        // A box with extras, shelf junk not on the order (3a, lore v0.3, Claudia's draft approved by Nathan with work
        // order 3a, 2026-12-09).  {extra} = one of the extras, by name.
        { when: 'extras', text: '{town} found a surprise {extra} in the box.  They kept it.' },
        // Wrong box (3c, lore v0.4, Claudia's drafts approved by Nathan with work order 3c, 2026-12-09): `boxMissing`
        // when the order's region needed box type `box` and the box was another (only for an order from `region`, when
        // set), `boxExtra` when the box was type `box` and the order's region did not need it.
        { when: 'boxMissing', box: 'temp', region: 'gnafrica', text: 'The plain box baked in the Gnafrican sun.  Everything inside came out warm.' },
        { when: 'boxExtra', box: 'temp', text: '{town} got a cooler they never needed.  They use it for picnics now.' }
      ],
      // End lines by the box's result: right (one of the two, at random), item (Wrong item), noStamp (No stamp), and
      // other (any other miss).
      end: {
        right: ['Delivered to {town}.  They said thank you!', 'Delivered to {town}.  A kid there did a happy dance.'],
        item: 'Delivered to {town}.  They opened it and looked very confused.',
        noStamp: '{town}\'s post office sent it back to check the stamp.  It got there late.',
        other: 'Delivered to {town}.  A little bumped, but it got there.'
      },
      tnp: {
        road: [
          'The truck turned north.  Gnomerica is not north.',
          'The driver\'s beard fell off at a stop sign.  He put it back on.',
          'Jingle bells were heard from the truck.',
          'Someone in the truck kept humming a holiday song.  Very suspicious.',
          'Last seen heading somewhere with a lot of snow.'
        ],
        end: 'Delivered to... the North Pole?  Uh oh.'
      },
      // An approved fake (lore doc v0.2, approved by Nathan 2026-11-23): a glitter order APPROVED and packed ships on
      // GRIP's truck, so its log is built as usual, plus one of `fake.road` in the middle (at random), and always
      // ends with `fake.end`.
      fake: {
        road: [
          'The address had glitter on it.  Hmm.',
          'The driver checked the map twice.  The road to {town} looked a little too sparkly.'
        ],
        end: 'Delivered to {town}.  But nobody there ordered it!  A gnome in a jingly hat took it.'
      }
    },
    // The clipboards' faces (1p): drawn in code on each clipboard's painted paper (layouts.<layout>.paper), so each
    // says what it is at a glance.  Draft design, Claudia and Claude Code.  The left one is a tiny report card: its
    // title on two lines, then `rows` little rows, each a box with the last shift's ✔ (green) or ✘ (red) for that
    // row (empty boxes before the first shift, or past the shift's rows) and a short line.  The right one is the
    // Shipping Log: its title on two lines, a small red truck drawn in code (the address label's truck), and `lines`
    // ruled lines.  Sizes are in % of the paper's width (cqw) or height (cqh): pad = the paper's inside margin
    // [top, sides] (cqh, cqw); title = the title's size (cqw) and its line height; box = a row's box (cqw), mark =
    // its ✔ or ✘ (cqw), rowH = each row's height (cqh), rowGap = space above the rows (cqh), lineW = a row's line
    // as a share of what is left of the row (%); truck = the truck's width (cqw) and the space above it (cqh);
    // rule = the space between ruled lines (cqh).  Night dims them with the room, as the slips.
    // glow: after a shift both clipboards glow softly (breathing over pulseMs, steady with reduced motion) until
    // each is opened once; it follows "Show instructions."  The save's lastShift.unread remembers which still glow.
    clipFace: {
      card: { title: ['REPORT', 'CARD'] },
      log: { title: ['SHIPPING', 'LOG'] },
      pad: [5, 7],
      title: [16.5, 0.98],
      rows: 3,
      rowGap: 4,
      rowH: 17,
      box: 14,
      mark: 13,
      lineW: 84,
      truck: [46, 3],
      lines: 3,
      rule: 8.5,
      glow: { pulseMs: 2000 }
    },
    // The STONKS screen: two lines of the last `history` shift totals, GRIP (our Stonks, `color`) and TNP (`tnp`,
    // in TNP red from its logo, 1l), each labeled with its number, on one shared scale.  Both move when the report
    // card closes, counting over tickMs.  The saved shifts spread across the glass's full width, first to last; a
    // single shift draws a flat line across at its value, with the dot at its right end (1f).  A history shorter than
    // the other (TNP's in a save from before 1l) starts at 0 on the left.
    ticker: { label: 'GRIP', history: 10, tickMs: 900, color: '#46f06a', tnp: { label: 'TNP', color: '#b3202a' } },
    // The tutorial (1q): short pages that each show the first time their thing appears in the room, once per save
    // (the save's tutorial.seen).  Words by Claudia, approved by Nathan 2026-11-23; change them only with his okay.
    // Each page: id, title, text, pic (a small shot of the real room, made by tools/tutorial-shots.js), alt (the
    // picture's words for screen readers), and old: which older saves (no tutorial in the save) count it as seen:
    // 'shifts' = a save with 1 or more shifts, 'fakes' = one with fakes.startShift shifts or more.
    // When each shows (js/shipping.js): welcome = entering the Shipping view; stamp = the first time work orders
    // appear on the board; pack = the first time a box comes out onto the bench; hand = the first time a box is
    // closed; fakes = the start of the first shift where fakes can appear (the truck arriving).
    // A page is a pop-up over the whole screen with one button, `gotIt`.  Only a real tap or Enter on it counts,
    // and not in the first `armMs` after it shows, so a stray tap during play can't skip it.  Pages due together
    // show one after the other.  width = the page's largest width in px (it never passes `vw` % of the screen);
    // pic = the pictures' size in px (width, height).  ?tutorial=reset in the address clears the seen pages.
    // The How to Ship book: Nathan's painted bookshelf on the room's wall (1q.1, art 39) is the button that reopens
    // the pages seen so far, one at a time, with `back` and `next`.  It has no words on it; `label` is its screen
    // reader name.  book.spot.<layout> = [x of its left edge, y of its top, width], in % of the room, measured from
    // Nathan's mocks (docs/art-style/references/how-to-ship-shelf-mock-wide.png and -tall.png); its height follows
    // the art's shape.  It glows like the clipboards (CONFIG.shipping.clipFace.glow.pulseMs) from the first page
    // seen until the book is first opened (the save's tutorial.bookOpened), a tip, so "Show instructions" hides it.
    // At Night it shows its painted night twin (1q.2, how_to_ship_shelf_night.webp, listed in js/theme.js), in the
    // same spot at the same width.
    tutorial: {
      gotIt: 'Got it!',
      back: '\u2039 Back',
      next: 'Next \u203a',
      armMs: 400,
      width: 460,
      vw: 92,
      pic: [480, 300],
      pages: [
        { id: 'welcome', old: 'shifts', title: 'Welcome to the Packing Line!', pic: 'assets/tutorial/welcome.webp',
          alt: 'The truck backed in at the open door, and its driver.',
          text: 'A truck comes to the door with orders.  Pack every order, then pull the chain to send the truck on its way.  That is one shift.  Get every order right for a good shift!' },
        { id: 'stamp', old: 'shifts', title: 'Read and stamp.', pic: 'assets/tutorial/stamp.webp',
          alt: 'An open work order with the APPROVED and DENIED stamps under it.',
          text: 'Tap an order to read it.  Stamp it APPROVED if it is real, or DENIED if it is not.  You only pack the orders you approve.' },
        { id: 'pack', old: 'shifts', title: 'Pack the box.', pic: 'assets/tutorial/pack.webp',
          alt: 'The belt, the computer, and an open box on the bench.',
          text: 'Tap the belt and drag the item into the box.  Tap the computer for packing peanuts, bubble wrap, stickers, and stamps.  The Packing Rules say what each item needs.  Then close the box and stamp it.' },
        { id: 'hand', old: 'shifts', title: 'Hand it over.', pic: 'assets/tutorial/hand.webp',
          alt: 'A closed box held over the driver.',
          text: 'Drag the closed box to the driver.  When every box is done, pull the chain to close the door.  Then read your report card to see how you did!' },
        { id: 'fakes', old: 'fakes', title: 'Watch out for fakes!', pic: 'assets/tutorial/fakes.webp',
          alt: 'A sparkly fake work order, and the elf in his fake truck.',
          text: 'TNP wants to trick you.  An order that sparkles is fake, so stamp it DENIED.  If an elf drives up in a fake truck, pull the chain to send him away.' },
        // A region's page (2d): `region` = the region whose unlock card first shows it (CONFIG.shipping.regions.card.
        // rulePage), so it never shows at 1 region.  Gnohio's: draft words by Claudia, approved by Nathan with work
        // order 2d (2026-12-08); its picture is made by tools/tutorial-shots.js (node tools/tutorial-shots.js gnohio).
        // 2f: the warning stamp page (Claudia's words, approved by Nathan with work order 2f, 2026-12-09) took a new id,
        // so a save that saw 2c's safety sticker page ('gnohio') sees this one once; the old id is no page now.
        { id: 'gnohio-warn', region: 'gnohio', title: 'New in Gnohio: warning stamps!', pic: 'assets/tutorial/gnohio.webp',
          alt: 'An open work order for Scissors, beside a closed box with the Sharp sticker on it.',
          text: 'Anything sharp gets the Sharp sticker, and anything electronic gets the Electronics sticker.  Drag them onto the closed box.  Orders show only the town now, so tap the map on the wall to find its region, and stamp the box for that region.' },
        // Gnafrica's page (3d): Claudia's words, approved by Nathan with work order 3d (2026-12-09); the alt is her draft.
        // Its picture is made by tools/tutorial-shots.js (node tools/tutorial-shots.js gnafrica).
        { id: 'gnafrica-cooler', region: 'gnafrica', title: 'New in Gnafrica: the cooler!', pic: 'assets/tutorial/gnafrica.webp',
          alt: 'An open work order for three things, beside an open cooler.',
          text: 'Gnafrica is hot, so its boxes go in the cooler.  From now on you pick every box: tap the computer and drag a box from Packing onto the bench.  Gnafrica orders ask for two or three things, so drag in each one.  Tap the picture on the box to see what is inside, or to take something out.  Every other region still uses the plain box.' }
      ],
      book: {
        label: 'How to Ship',
        img: 'assets/packing/how_to_ship_shelf.webp',
        spot: { wide: [21.5, 37.1, 8.5], tall: [10.1, 31.9, 18.3] }
      }
    },
    // Regions (1r): the wall map, the map viewer, and the unlock card.  The save's `regions` = how many regions are
    // unlocked, in the unlock order of GW.DESTINATIONS.regions (Gnomerica first); every save starts at 1.
    // liveUnlock = whether anything in play unlocks a region (on from 2e, Nathan 2026-12-08).  goodShiftsFor = the
    // good shifts since the last region opened (the save's goodSinceUnlock, 3e) that open each region, by region id:
    // Gnohio at 5 (Nathan, 2026-11-23) and Gnafrica at 5 (Nathan, 2026-12-09); the count restarts at 0 at each
    // unlock, and the all-time goodShifts only counts.  A region with no entry never opens in play; later regions get
    // theirs with their own builds.  The unlock happens on the good shift that reaches the count (never on load), and
    // its card follows the report card.  tag = the map viewer's progress tag on the next locked region while it has a
    // count: `text` ({have}, {need}, {region}; Claudia's draft words, approved with 2e), `font` in px (`phoneFont` below
    // shipping.tallQuery, 3f: at 15 px the tag covered most of its region on a phone), and `at` = where
    // its center sits on each region, in % of the map picture (Gnohio's gray plain, west of Cogington; Gnafrica's open
    // desert below its two volcanoes, clear of the Dry Ridge, 3e).  The wall map in the room has no tag.
    // wall = the wall map in the room's upper parchment frame: Nathan's clean map (05-wall-map/map_clean.png,
    // trimmed, 400 px wide: about twice its largest size on screen, and 3x on a phone), fitted inside `frame` (the frame's inner parchment [x, y, w, h] in % of the room,
    // measured by Claudia) with `inset` % of the frame's height of parchment showing all around.  Night dims it
    // like the slips (shipping.slip.nightBrightness).
    // map = the map viewer: `state` is the picture for N unlocked regions ({n} = 01 to 10), `size` its pixels,
    // loaded only when the viewer opens.  It fits the screen at first, with `margin` px around it; zoom stops at
    // maxZoom (CSS pixels per picture pixel: 1 = the picture's full size), and `wheelStep` is one wheel notch's zoom.
    // card = the unlock card, built like a tutorial page (the same paper, font, and "Got it!" with
    // tutorial.armMs): width in px (and vw, never wider than the screen) for each layout (wide above
    // shipping.tallQuery, tall below), the close-up's size in px, and the postcard stack: its box size in % of the
    // card's width and height in px, each card's tilt (top card last), and turnMs for one turn over.
    // debug = the debug bar's two test buttons (?debug=1).
    // list = each region's close-up (rendered by tools/map/region_states.py, lit in the state where it unlocks)
    // and its three postcards (game copies of art-masters/postcards, made with tools/art.py resize --max 512), in
    // the unlock order.
    regions: {
      liveUnlock: true,
      goodShiftsFor: { gnohio: 5, gnafrica: 5 },
      tag: { text: '{region}: {have} of {need} good shifts', font: 15, phoneFont: 13, at: { gnohio: [24.5, 51], gnafrica: [28, 89] } },
      max: 10,
      wall: {
        img: 'assets/packing/wall_map.webp', aspect: 400 / 231, inset: 6, label: 'Map of Gnomadica',
        frame: { wide: [31.25, 17.2, 19.06, 17.43], tall: [31.11, 12.2, 39.11, 10.44] }
      },
      map: {
        state: 'assets/map/map-state-{n}.webp', size: [2048, 1419], margin: 12, maxZoom: 1, wheelStep: 1.15,
        close: 'Close', label: 'Map of Gnomadica',
        // The safety net (2g): a tap on the dark area around the picture closes the viewer.  A tap moves no more than
        // `move` px and lifts within `ms`; anything else (a drag, a pinch) still moves the map.  After a press closes
        // the viewer, the rest of it stays off the room for up to eatMs.
        tap: { move: 10, ms: 500, eatMs: 700 }
      },
      // rulePage (2d) = how a region's tutorial page shows on its card, per layout: 'inline' (under the close-up and
      // the postcards) or 'next' (the button reads "Next ›" and the page follows in the same panel).  On a 390 x 664
      // phone the card alone already fills about 620 px, so the page follows there; the wide card has the room.
      card: {
        heading: 'Drivers can now deliver to a new region!',
        rulePage: { wide: 'inline', tall: 'next' },
        width: { wide: 680, tall: 460 }, vw: 92,
        closeup: [1024, 768],
        stack: { tilts: [-7, 5, -2], turnMs: 320 }
      },
      debug: { unlock: 'Unlock next region', reset: 'Reset regions' },
      list: [
        { id: 'gnomerica', closeup: 'assets/map/closeup-gnomerica.webp', postcards: ['postcard_gnomerica_cogbottom', 'postcard_gnomerica_fields', 'postcard_gnomerica_windmill'] },
        { id: 'gnohio', closeup: 'assets/map/closeup-gnohio.webp', postcards: ['postcard_gnohio_festival', 'postcard_gnohio_forbidden', 'postcard_gnohio_rivers'] },
        { id: 'gnafrica', closeup: 'assets/map/closeup-gnafrica.webp', postcards: ['postcard_gnafrica_desert', 'postcard_gnafrica_sockarillo', 'postcard_gnafrica_volcano'] },
        { id: 'slanic', closeup: 'assets/map/closeup-slanic.webp', postcards: ['postcard_slanic_bog', 'postcard_slanic_fairy_fen', 'postcard_slanic_mycelia'] },
        { id: 'gno_dao_cradle', closeup: 'assets/map/closeup-gno-dao-cradle.webp', postcards: ['postcard_gnodaocradle_6thAge', 'postcard_gnodaocradle_cogbend', 'postcard_gnodaocradle_crystal'] },
        { id: 'gni', closeup: 'assets/map/closeup-gni.webp', postcards: ['postcard_gni_eversummer', 'postcard_gni_gnaagh', 'postcard_gni_shrubberies'] },
        { id: 'slaanilok', closeup: 'assets/map/closeup-slaanilok.webp', postcards: ['postcard_slaanilok_glowing', 'postcard_slaanilok_jade', 'postcard_slaanilok_legpit'] },
        { id: 'shen_shin', closeup: 'assets/map/closeup-shen-shin.webp', postcards: ['postcard_shenshin_ferry', 'postcard_shenshin_ridge', 'postcard_shenshin_tablesedge'] },
        { id: 'gnufoundland', closeup: 'assets/map/closeup-gnufoundland.webp', postcards: ['postcard_gnufoundland_FrozenFields', 'postcard_gnufoundland_gnyannis', 'postcard_gnufoundland_WerewolfLondon'] },
        { id: 'gnonmoon', closeup: 'assets/map/closeup-gnonmoon.webp', postcards: ['postcard_gnonmoon_demonsgutt', 'postcard_gnonmoon_harbor', 'postcard_gnonmoon_threeidols'] }
      ],
      postcardPath: 'assets/postcards/{name}.webp'
    },
    // The leave warning (1f): tapping The Machine or Shop Floor while the driver waits with orders on the board
    // shows this over the room.  `go` runs the same hand-off as pulling the chain, and the view switches once the
    // report card closes.  Draft wording (Claudia).  width = the pop-up's width in % of the room, per layout;
    // slice = the parchment's edge in the slip paper's pixels (566 x 800), drawn `edge` px wide on screen.
    leave: {
      title: 'Leave the Packing Line?',
      text: 'This ends the day and sends the truck off as it is.',
      stay: 'Stay',
      go: 'Send it off',
      width: { wide: 62, tall: 86 },
      slice: 60,
      edge: { wide: 26, tall: 20 }
    }
  },

  tap: {
    maxTapsPerSecond: 12,       // human cap; extra taps are ignored (fast humans hold 6 to 10 a second)
    // Auto clicker check: people tap with uneven timing, auto clickers tap like a metronome.  Over the last
    // `window` taps, if tapping is at least `minRate` a second and the typical distance from the middle gap
    // is under `maxSpread` (as a share of the middle gap, so one browser stutter doesn't count), the gnomes
    // go on strike: taps do nothing until the timing passes `humanSpread` or the gear rests `restSeconds`.
    // Taking a Break: after `workSeconds` of nonstop gear tapping (no pause longer than `pauseSeconds`),
    // the gnomes take a break.  Taps do nothing until the gear has been left alone for `seconds`;
    // tapping during the break starts the timer over, so an auto clicker stays on break.
    break: { workSeconds: 60, pauseSeconds: 2, seconds: 5 },
    robot: {
      window: 40, minRate: 4, maxSpread: 0.015, humanSpread: 0.03, restSeconds: 3,
      lines: [
        'Beep boop?  The gnomes spotted a robot on the gear and went on strike.',
        'Gnome Union Rule #1: no robots on the gear.  Taps paused until a real hand shows up.',
        'The Tiny Gnome says your finger is suspiciously perfect.',
        'Nice try, TNP Corp.  Robots don\'t get cogs here.',
        'The gear refuses to be clicked by a toaster.'
      ]
    },
    activeWindowSeconds: 30,    // tapping the gear this recently makes popups "hot" (Legendary possible)
    labelFadeSeconds: 60        // the word TAP under the little gear fades away this long after the page opens (0 = never)
  },

  // Rare popups on the side of the machine.  Only a real tap can claim them.
  popup: {
    minSeconds: 45,
    maxSeconds: 120,
    lifetimeSeconds: 20,
    legendaryChance: 0.09,      // chance a claimed HOT popup is a Legendary (only if you have been tapping)
    superRareChance: 0.45,       // chance it is a Super Rare (otherwise a Lucky Sprocket)
    pityCount: 6,               // guarantees a Super Rare or better after this many Sprockets
    legendaryPity: 25,          // guarantees a Legendary on a hot popup after this many popups without one
    luckySprocketSeconds: 60    // Lucky Sprocket pays this many seconds of production (min 50 taps worth)
  },

  // Item rarity tiers for the machine.  bonus = extra cogs as a fraction of one turn.
  tiers: {
    common:    { label: 'Common',     weight: 70, bonus: 0.10, color: '#c9b79c' },
    uncommon:  { label: 'Uncommon',   weight: 22, bonus: 0.50, color: '#7fc97f' },
    rare:      { label: 'Rare',       weight: 12, bonus: 2.00, color: '#6fa8ff' },
    superrare: { label: 'Super Rare', weight: 0,  bonus: 0,    color: '#c77dff' },  // popups only
    legendary: { label: 'Legendary',  weight: 0,  bonus: 0,    color: '#ffb703' }   // popups only
  },

  // Item groups for the shelf, in display order.
  groups: [
    { id: "treasures", name: "Legendary Treasures" },
    { id: "monsters", name: "Tiny Monsters", layout: 'families', variants: ['normal', 'glowing', 'goopy', 'evil'] },
    { id: 'plops', name: 'Number Twos', layout: 'families', variants: ['normal', 'steam', 'prize', 'golden'] },
    { id: "laundry", name: "Laundry & Clothing" },
    { id: "bathroom", name: "Bathroom Disasters" },
    { id: "office", name: "Office Nonsense" },
    { id: "workshop", name: "Workshop Junk" },
    { id: "kitchen", name: "Kitchen Experiments" },
    { id: "toys", name: "Toys & Curiosities" },
    { id: "inventions", name: "Questionable Inventions" },
    { id: "random", name: "Absolutely Random" },
  ],

  // Emoji items use the bundled Twemoji art in assets/emoji.  img paths override it.
  // pack = the item's one packing tag (1i: breakable, heavy, soft).  marks = its warning marks (2f: 'sharp',
  // 'electronics'), each needing its warning stamp from CONFIG.shipping.pack.warn.from regions.  No icon shows marks.
  items: [
    // Laundry & Clothing
    { id: "socks", name: "Socks", group: "laundry", tier: "common", emoji: "🧦", pack: 'soft' },
    { id: "underpants", name: "Underpants", group: "laundry", tier: "common", emoji: "🩲", pack: 'soft' },
    { id: "shorts", name: "Shorts", group: "laundry", tier: "common", emoji: "🩳", pack: 'soft' },
    { id: "sneaker", name: "Sneaker", group: "laundry", tier: "common", emoji: "👟" },
    { id: "boot", name: "Work Boot", group: "laundry", tier: "uncommon", emoji: "🥾" },
    { id: "gloves", name: "Gloves", group: "laundry", tier: "uncommon", emoji: "🧤", pack: 'soft' },
    { id: "scarf", name: "Scarf", group: "laundry", tier: "common", emoji: "🧣", pack: 'soft' },
    { id: "necktie", name: "Necktie", group: "laundry", tier: "common", emoji: "👔", pack: 'soft' },
    { id: "flipflop", name: "Flip-Flop", group: "laundry", tier: "common", emoji: "🩴" },
    { id: "cap", name: "Ball Cap", group: "laundry", tier: "common", emoji: "🧢", pack: 'soft' },
    { id: "jeans", name: "Jeans", group: "laundry", tier: "common", emoji: "👖", pack: 'soft' },
    { id: "coat", name: "Coat", group: "laundry", tier: "common", emoji: "🧥", pack: 'soft' },
    // Bathroom Disasters
    { id: "toilet", name: "Toilet", group: "bathroom", tier: "common", emoji: "🚽", pack: 'heavy' },
    { id: "poop_knife", name: "Poop Knife", group: "bathroom", tier: "uncommon", emoji: "🔪", marks: ['sharp'] },
    { id: "plunger", name: "Plunger", group: "bathroom", tier: "common", emoji: "🪠" },
    { id: "tp", name: "Toilet Paper", group: "bathroom", tier: "common", emoji: "🧻", pack: 'soft' },
    { id: "soap", name: "Soap", group: "bathroom", tier: "common", emoji: "🧼" },
    { id: "sponge", name: "Sponge", group: "bathroom", tier: "common", emoji: "🧽", pack: 'soft' },
    { id: "toothbrush", name: "Toothbrush", group: "bathroom", tier: "common", emoji: "🪥" },
    { id: "bucket", name: "Bucket", group: "bathroom", tier: "common", emoji: "🪣" },
    { id: "bathtub", name: "Bathtub", group: "bathroom", tier: "uncommon", emoji: "🛁", pack: 'heavy' },
    { id: "lotion", name: "Lotion", group: "bathroom", tier: "common", emoji: "🧴" },
    { id: "razor", name: "Razor", group: "bathroom", tier: "common", emoji: "🪒", marks: ['sharp'] },
    { id: "comb", name: "Hair Pick", group: "bathroom", tier: "common", emoji: "🪮" },
    // Office Nonsense
    { id: "pencil", name: "Pencil", group: "office", tier: "common", emoji: "✏️" },
    { id: "pen", name: "Pen", group: "office", tier: "common", emoji: "🖊️" },
    { id: "crayon", name: "Crayon", group: "office", tier: "common", emoji: "🖍️" },
    { id: "paperclip", name: "Paperclip", group: "office", tier: "common", emoji: "📎" },
    { id: "pushpin", name: "Pushpin", group: "office", tier: "common", emoji: "📌", marks: ['sharp'] },
    { id: "scissors", name: "Scissors", group: "office", tier: "uncommon", emoji: "✂️", marks: ['sharp'] },
    { id: "ruler", name: "Ruler", group: "office", tier: "common", emoji: "📏" },
    { id: "triangle", name: "Triangle Ruler", group: "office", tier: "common", emoji: "📐" },
    { id: "books", name: "Stack of Books", group: "office", tier: "uncommon", emoji: "📚", pack: 'heavy' },
    { id: "wastebasket", name: "Wastebasket", group: "office", tier: "common", emoji: "🗑️" },
    { id: "clipboard", name: "Clipboard", group: "office", tier: "common", emoji: "📋" },
    { id: "printer", name: "Printer", group: "office", tier: "common", emoji: "🖨️", pack: 'heavy', marks: ['electronics'] },
    // Workshop Junk
    { id: "cog", name: "Spare Cog", group: "workshop", tier: "common", emoji: "⚙️" },
    { id: "bolt", name: "Nut and Bolt", group: "workshop", tier: "common", emoji: "🔩" },
    { id: "wrench", name: "Wrench", group: "workshop", tier: "common", emoji: "🔧" },
    { id: "hammer", name: "Hammer", group: "workshop", tier: "common", emoji: "🔨" },
    { id: "screwdriver", name: "Screwdriver", group: "workshop", tier: "common", emoji: "🪛" },
    { id: "saw", name: "Saw", group: "workshop", tier: "common", emoji: "🪚", marks: ['sharp'] },
    { id: "magnet", name: "Magnet", group: "workshop", tier: "common", emoji: "🧲" },
    { id: "toolbox", name: "Toolbox", group: "workshop", tier: "uncommon", emoji: "🧰", pack: 'heavy' },
    { id: "brick", name: "Brick", group: "workshop", tier: "common", emoji: "🧱", pack: 'heavy' },
    { id: "ladder", name: "Ladder", group: "workshop", tier: "uncommon", emoji: "🪜", pack: 'heavy' },
    { id: "clamp", name: "Clamp", group: "workshop", tier: "common", emoji: "🗜️" },
    { id: "hook", name: "Hook", group: "workshop", tier: "common", emoji: "🪝", marks: ['sharp'] },
    // Kitchen Experiments
    { id: "spoon", name: "Spoon", group: "kitchen", tier: "common", emoji: "🥄" },
    { id: "beans", name: "Can o' Beans", group: "kitchen", tier: "common", emoji: "🥫" },
    { id: "salt", name: "Salt Shaker", group: "kitchen", tier: "common", emoji: "🧂", pack: 'breakable' },
    { id: "teapot", name: "Teapot", group: "kitchen", tier: "uncommon", emoji: "🫖", pack: 'breakable' },
    { id: "bowl", name: "Bowl", group: "kitchen", tier: "common", emoji: "🥣", pack: 'breakable' },
    { id: "fork_knife", name: "Fork and Knife", group: "kitchen", tier: "common", emoji: "🍴", marks: ['sharp'] },
    { id: "potato", name: "Potato", group: "kitchen", tier: "common", emoji: "🥔" },
    { id: "cheese", name: "Wedge of Cheese", group: "kitchen", tier: "uncommon", emoji: "🧀" },
    { id: "pretzel", name: "Pretzel", group: "kitchen", tier: "common", emoji: "🥨" },
    { id: "banana", name: "Banana", group: "kitchen", tier: "common", emoji: "🍌" },
    { id: "frying_pan", name: "Frying Pan", group: "kitchen", tier: "common", emoji: "🍳", pack: 'heavy' },
    { id: "jar", name: "Jar", group: "kitchen", tier: "common", emoji: "🫙", pack: 'breakable' },
    // Toys & Curiosities
    { id: "dice", name: "Lucky Die", group: "toys", tier: "common", emoji: "🎲" },
    { id: "puzzle", name: "Puzzle Piece", group: "toys", tier: "common", emoji: "🧩" },
    { id: "yoyo", name: "Yo-Yo", group: "toys", tier: "common", emoji: "🪀" },
    { id: "kite", name: "Kite", group: "toys", tier: "common", emoji: "🪁" },
    { id: "dart", name: "Dartboard", group: "toys", tier: "common", emoji: "🎯" },
    { id: "balloon", name: "Balloon", group: "toys", tier: "common", emoji: "🎈", pack: 'breakable' },
    { id: "eightball", name: "Magic 8-Ball", group: "toys", tier: "uncommon", emoji: "🎱", pack: 'breakable' },
    { id: "maracas", name: "Maracas", group: "toys", tier: "common", emoji: "🪇" },
    { id: "magic_wand", name: "Magic Wand", group: "toys", tier: "uncommon", emoji: "🪄" },
    { id: "fishing_rod", name: "Fishing Rod", group: "toys", tier: "common", emoji: "🎣" },
    { id: "teddy", name: "Teddy Bear", group: "toys", tier: "common", emoji: "🧸", pack: 'soft' },
    { id: "boomerang", name: "Boomerang", group: "toys", tier: "common", emoji: "🪃" },
    // Questionable Inventions
    { id: "test_tube", name: "Test Tube", group: "inventions", tier: "common", emoji: "🧪", pack: 'breakable' },
    { id: "petri", name: "Petri Dish", group: "inventions", tier: "common", emoji: "🧫", pack: 'breakable' },
    { id: "battery", name: "Battery", group: "inventions", tier: "common", emoji: "🔋", marks: ['electronics'] },
    { id: "dead_battery", name: "Dead Battery", group: "inventions", tier: "common", emoji: "🪫", marks: ['electronics'] },
    { id: "lightbulb", name: "Lightbulb", group: "inventions", tier: "common", emoji: "💡", pack: 'breakable', marks: ['electronics'] },
    { id: "plug", name: "Plug", group: "inventions", tier: "common", emoji: "🔌", marks: ['electronics'] },
    { id: "extinguisher", name: "Fire Extinguisher", group: "inventions", tier: "uncommon", emoji: "🧯", pack: 'heavy' },
    { id: "firecracker", name: "Firecracker", group: "inventions", tier: "uncommon", emoji: "🧨" },
    { id: "alarm_clock", name: "Alarm Clock", group: "inventions", tier: "common", emoji: "⏰", marks: ['electronics'] },
    { id: "control_knobs", name: "Control Knobs", group: "inventions", tier: "common", emoji: "🎛️", marks: ['electronics'] },
    { id: "microscope", name: "Microscope", group: "inventions", tier: "common", emoji: "🔬", pack: 'breakable' },
    { id: "dish", name: "Satellite Dish", group: "inventions", tier: "common", emoji: "📡", marks: ['electronics'] },
    // Absolutely Random
    { id: "mousetrap", name: "Mousetrap", group: "random", tier: "common", emoji: "🪤" },
    { id: "log", name: "Log", group: "random", tier: "common", emoji: "🪵", pack: 'heavy' },
    { id: "chair", name: "Chair", group: "random", tier: "common", emoji: "🪑", pack: 'heavy' },
    { id: "plant", name: "Potted Plant", group: "random", tier: "common", emoji: "🪴", pack: 'breakable' },
    { id: "candle", name: "Candle", group: "random", tier: "uncommon", emoji: "🕯️" },
    { id: "broom", name: "Broom", group: "random", tier: "common", emoji: "🧹" },
    { id: "basket", name: "Laundry Basket", group: "random", tier: "common", emoji: "🧺", pack: 'soft' },
    { id: "box", name: "Cardboard Box", group: "random", tier: "common", emoji: "📦" },
    { id: "flute", name: "Flute", group: "random", tier: "common", emoji: "🪈" },
    { id: "amphora", name: "Old Vase", group: "random", tier: "uncommon", emoji: "🏺", pack: 'breakable' },
    { id: "pet_rock", name: "Pet Rock", group: "random", tier: "common", emoji: "🪨", pack: 'heavy' },
    { id: "cart", name: "Shopping Cart", group: "random", tier: "common", emoji: "🛒", pack: 'heavy' },
    // Tiny Monsters.  One family per row on the shelf: normal, glowing, goopy, evil.
    // Normal ones come out of the machine (Rare).  The rest only come from popups.
    { id: 'rabbit_normal', name: 'Tickhop', group: 'monsters', family: 'rabbit', variant: 'normal', tier: 'rare', img: 'assets/monsters/rabbit_normal.webp' },
    { id: 'rabbit_glowing', name: 'Glowhop', group: 'monsters', family: 'rabbit', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/rabbit_glowing.webp' },
    { id: 'rabbit_goopy', name: 'Goophop', group: 'monsters', family: 'rabbit', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/rabbit_goopy.webp' },
    { id: 'rabbit_evil', name: 'Hexhop', group: 'monsters', family: 'rabbit', variant: 'evil', tier: 'legendary', img: 'assets/monsters/rabbit_evil.webp' },
    { id: 'owl_normal', name: 'Hootgear', group: 'monsters', family: 'owl', variant: 'normal', tier: 'rare', img: 'assets/monsters/owl_normal.webp' },
    { id: 'owl_glowing', name: 'Glowl', group: 'monsters', family: 'owl', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/owl_glowing.webp' },
    { id: 'owl_goopy', name: 'Goowl', group: 'monsters', family: 'owl', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/owl_goopy.webp' },
    { id: 'owl_evil', name: 'Scowl', group: 'monsters', family: 'owl', variant: 'evil', tier: 'legendary', img: 'assets/monsters/owl_evil.webp' },
    { id: 'lizard_normal', name: 'Magmander', group: 'monsters', family: 'lizard', variant: 'normal', tier: 'rare', img: 'assets/monsters/lizard_normal.webp' },
    { id: 'lizard_glowing', name: 'Glimmander', group: 'monsters', family: 'lizard', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/lizard_glowing.webp' },
    { id: 'lizard_goopy', name: 'Goomander', group: 'monsters', family: 'lizard', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/lizard_goopy.webp' },
    { id: 'lizard_evil', name: 'Doomander', group: 'monsters', family: 'lizard', variant: 'evil', tier: 'legendary', img: 'assets/monsters/lizard_evil.webp' },
    { id: 'turtle_normal', name: 'Shroomtle', group: 'monsters', family: 'turtle', variant: 'normal', tier: 'rare', img: 'assets/monsters/turtle_normal.webp' },
    { id: 'turtle_glowing', name: 'Runetle', group: 'monsters', family: 'turtle', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/turtle_glowing.webp' },
    { id: 'turtle_goopy', name: 'Slimetle', group: 'monsters', family: 'turtle', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/turtle_goopy.webp' },
    { id: 'turtle_evil', name: 'Grimtle', group: 'monsters', family: 'turtle', variant: 'evil', tier: 'legendary', img: 'assets/monsters/turtle_evil.webp' },
    { id: 'fox_normal', name: 'Zapfox', group: 'monsters', family: 'fox', variant: 'normal', tier: 'rare', img: 'assets/monsters/fox_normal.webp' },
    { id: 'fox_glowing', name: 'Lumifox', group: 'monsters', family: 'fox', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/fox_glowing.webp' },
    { id: 'fox_goopy', name: 'Goofox', group: 'monsters', family: 'fox', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/fox_goopy.webp' },
    { id: 'fox_evil', name: 'Snarlfox', group: 'monsters', family: 'fox', variant: 'evil', tier: 'legendary', img: 'assets/monsters/fox_evil.webp' },
    { id: 'mouse_normal', name: 'Potamice', group: 'monsters', family: 'mouse', variant: 'normal', tier: 'rare', img: 'assets/monsters/mouse_normal.webp' },
    { id: 'mouse_glowing', name: 'Lumimouse', group: 'monsters', family: 'mouse', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/mouse_glowing.webp' },
    { id: 'mouse_goopy', name: 'Goopamice', group: 'monsters', family: 'mouse', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/mouse_goopy.webp' },
    { id: 'mouse_evil', name: 'Hexamice', group: 'monsters', family: 'mouse', variant: 'evil', tier: 'legendary', img: 'assets/monsters/mouse_evil.webp' },
    { id: 'fluffbat_normal', name: 'Fluffbat', group: 'monsters', family: 'fluffbat', variant: 'normal', tier: 'rare', img: 'assets/monsters/fluffbat_normal.webp' },
    { id: 'fluffbat_glowing', name: 'Glowbat', group: 'monsters', family: 'fluffbat', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/fluffbat_glowing.webp' },
    { id: 'fluffbat_goopy', name: 'Gloopbat', group: 'monsters', family: 'fluffbat', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/fluffbat_goopy.webp' },
    { id: 'fluffbat_evil', name: 'Vampuff', group: 'monsters', family: 'fluffbat', variant: 'evil', tier: 'legendary', img: 'assets/monsters/fluffbat_evil.webp' },
    { id: 'golem_normal', name: 'Pebblem', group: 'monsters', family: 'golem', variant: 'normal', tier: 'rare', img: 'assets/monsters/golem_normal.webp' },
    { id: 'golem_glowing', name: 'Glowlem', group: 'monsters', family: 'golem', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/golem_glowing.webp' },
    { id: 'golem_goopy', name: 'Goolem', group: 'monsters', family: 'golem', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/golem_goopy.webp' },
    { id: 'golem_evil', name: 'Grimlem', group: 'monsters', family: 'golem', variant: 'evil', tier: 'legendary', img: 'assets/monsters/golem_evil.webp' },
    { id: 'sprout_normal', name: 'Bloomlet', group: 'monsters', family: 'sprout', variant: 'normal', tier: 'rare', img: 'assets/monsters/sprout_normal.webp' },
    { id: 'sprout_glowing', name: 'Glowbulb', group: 'monsters', family: 'sprout', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/sprout_glowing.webp' },
    { id: 'sprout_goopy', name: 'Goobloom', group: 'monsters', family: 'sprout', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/sprout_goopy.webp' },
    { id: 'sprout_evil', name: 'Chomplet', group: 'monsters', family: 'sprout', variant: 'evil', tier: 'legendary', img: 'assets/monsters/sprout_evil.webp' },
    { id: 'snake_normal', name: 'Cogsnake', group: 'monsters', family: 'snake', variant: 'normal', tier: 'rare', img: 'assets/monsters/snake_normal.webp' },
    { id: 'snake_glowing', name: 'Neonsnake', group: 'monsters', family: 'snake', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/snake_glowing.webp' },
    { id: 'snake_goopy', name: 'Gooconda', group: 'monsters', family: 'snake', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/snake_goopy.webp' },
    { id: 'snake_evil', name: 'Venomcog', group: 'monsters', family: 'snake', variant: 'evil', tier: 'legendary', img: 'assets/monsters/snake_evil.webp' },
    { id: 'slime_normal', name: 'Jellybub', group: 'monsters', family: 'slime', variant: 'normal', tier: 'rare', img: 'assets/monsters/slime_normal.webp' },
    { id: 'slime_glowing', name: 'Glowjelly', group: 'monsters', family: 'slime', variant: 'glowing', tier: 'superrare', img: 'assets/monsters/slime_glowing.webp' },
    { id: 'slime_goopy', name: 'Gloob', group: 'monsters', family: 'slime', variant: 'goopy', tier: 'superrare', img: 'assets/monsters/slime_goopy.webp' },
    { id: 'slime_evil', name: 'Shadooze', group: 'monsters', family: 'slime', variant: 'evil', tier: 'legendary', img: 'assets/monsters/slime_evil.webp' },
    // Number Twos.  Made when Mara's image generator was being a real turd.
    { id: 'plop_normal', name: 'Ploppy',    group: 'plops', family: 'plop', variant: 'normal', tier: 'rare',      img: 'assets/plops/plop_normal.webp' },
    { id: 'plop_steam',  name: 'Cogplop',   group: 'plops', family: 'plop', variant: 'steam',  tier: 'superrare', img: 'assets/plops/plop_steam.webp' },
    { id: 'plop_prize',  name: 'Prizeplop', group: 'plops', family: 'plop', variant: 'prize',  tier: 'superrare', img: 'assets/plops/plop_prize.webp' },
    { id: 'plop_golden', name: 'Goldplop',  group: 'plops', family: 'plop', variant: 'golden', tier: 'legendary', img: 'assets/plops/plop_golden.webp' },
    // Legendary Treasures (popups only)
    { id: 'purple_underpants', name: 'Lucky Purple Underpants', group: 'treasures', tier: 'legendary', img: 'assets/treasures/purple_underpants.png', pixel: true },
    { id: 'diamond_pick', name: 'Diamond Pickaxe', group: 'treasures', tier: 'legendary', img: 'assets/treasures/diamond_pick.webp', marks: ['sharp'] },
    { id: 'magic_sword', name: 'Magical Sword', group: 'treasures', tier: 'legendary', img: 'assets/treasures/magic_sword.webp', marks: ['sharp'] },
    // Only from beating the Banana Monster in a hunt (never from shinies).
    { id: 'banana_trophy', name: 'Banana Monster Trophy', group: 'treasures', tier: 'legendary', img: 'assets/treasures/banana_trophy.webp', huntOnly: true }
  ],

  // Hat of the month.  Month 1 = January.  Missing months use the default.
  // Hat of the month for the gnomes on the Shop Floor.  Month 1 = January.  Missing months use the default.
  // Preview any hat by adding ?hat=witch (or santa, easter, clover, valentine, classic) to the address.
  hats: {
    default: { id: 'classic', name: 'Classic Gnome Hat' },
    byMonth: {
      2:  { id: 'valentine', name: 'Valentine Hat' },
      3:  { id: 'clover',    name: 'Shamrock Hat' },
      4:  { id: 'easter',    name: 'Bunny Hat' },
      10: { id: 'witch',     name: 'Witch Hat' },
      12: { id: 'santa',     name: 'Santa Hat' }
    },
    // Where the hat sits on each picture: [center x %, brim y %, width %].
    spots: {
      tiny_static:    [74.5, 21.5, 31], tiny_action:    [58.6, 25.5, 31],
      twohand_static: [74.7, 21.5, 30], twohand_action: [58.1, 31.5, 28],
      cloner_static:  [74.1, 29.0, 27], cloner_action:  [63.4, 36.0, 26],
      warrior_static: [55.5, 18.5, 31], warrior_action: [50.5, 13.0, 32],
      necro_static:   [58.5, 19.0, 24], necro_action:   [70.3, 19.5, 23]
    }
  },

  // Gnomes that click for you.  rate = clicks per second each.
  producers: [
    { id: 'tiny',    icon: 'icon_tiny', name: 'Tiny Gnome',    desc: 'Cranks the little gear with one hand.',
      baseCost: 15,   growth: 1.15, rate: 0.5, unlock: { cogsSeen: 10 } },
    { id: 'tinier',  icon: 'icon_necro', name: 'Gnome Necromancer', desc: 'Raises skeleton gnomes to crank for him.  No lunch breaks.  No lungs.',
      baseCost: 250,  growth: 1.15, rate: 4,   unlock: { producer: 'tiny', count: 10 } },
    { id: 'warrior', icon: 'icon_warrior', name: 'Warrior Gnome', desc: 'The might of adventure powers the machine.',
      baseCost: 1100, growth: 1.15, swipesPerSec: 2, unlock: { cogsSeen: 800 } },
    { id: 'cloner',  icon: 'icon_cloner', name: 'Gnome Cloner',  desc: 'Bubbling vat, questionable ethics, endless coworkers.',
      baseCost: 12000, growth: 1.15, rate: 40, unlock: { cogsSeen: 8000 } },
    { id: 'matryoshka', icon: 'icon_matryoshka', name: 'Matryoshka Gnome', desc: 'Open him up.  There is another gnome inside.  And another.',
      baseCost: 140000, growth: 1.15, rate: 260, unlock: { cogsSeen: 90000 } },
    { id: 'wizard', icon: 'icon_wizard', name: 'Gnome Wizard', desc: 'It is not the cog that turns, but you.',
      baseCost: 1600000, growth: 1.15, rate: 1400, unlock: { cogsSeen: 1000000 } },
    { id: 'engineer', icon: 'icon_engineer', name: 'Gnome Engineer', desc: 'Taps the gauge, turns the wheel, wipes his brow.',
      baseCost: 20000000, growth: 1.15, rate: 7500, unlock: { cogsSeen: 12500000 } },
    { id: 'bortho', icon: 'icon_bortho', name: 'Bortho', desc: "Wind him up and he's Wackelwerk.",
      baseCost: 51000000000, growth: 1.15, rate: 1700000, unlock: { cogsSeen: 32000000000 } }
  ],

  // The Shop Floor: where each gnome type works.  slot = station number (0 to 11, bottom row first).
  // parts are drawn left to right, h = height as a percent of the floor.
  floor: {
    // The stop-and-go belt (P3.8): slots evenly spaced slots along the belt.  An item waiting in the factory line
    // appears in the first slot, the belt holds holdSeconds, then everything slides one slot right in slideSeconds.
    // With nothing waiting the belt stays still.  Items made in between still count and are not drawn.  tile = the
    // texture's stripe spacing in cqw (P3.5).  Each shelf row flashes at most once per shelfFlashSeconds.
    belt: { slots: 7, holdSeconds: 1.0, slideSeconds: 0.35, fadeSeconds: 0.15, tile: 3.6 },
    shelfFlashSeconds: 0.5,
    // Two backgrounds: wide for desktop, tall for phones.  slots are [x %, feet line %].
    layouts: {
      wide: {
        bg: 'assets/bg/floor.webp', aspect: '1600 / 900', scale: 1, plateDrop: 2.1, plateW: 8.6, plateFont: 1.05,
        belt: { left: 9.4, width: 81.2, top: 87.4, height: 5.6, ride: 89.6 },
        slots: [
          [22.9, 80.0], [41.0, 80.0], [59.5, 80.0], [78.1, 80.0],
          [22.9, 54.0], [41.0, 54.0], [59.5, 54.0], [78.1, 54.0],
          [22.9, 28.0], [41.0, 28.0], [59.5, 28.0], [78.1, 28.0]
        ]
      },
      tall: {
        bg: 'assets/bg/floor_tall.webp', aspect: '900 / 1599', scale: 0.5, plateDrop: 1.5, plateW: 11.4, plateFont: 1.9,
        belt: { left: 11.5, width: 77, top: 83.4, height: 4.2, ride: 85.4 },
        slots: [
          [22.0, 66.1], [42.3, 66.1], [62.2, 66.1], [81.8, 66.1],
          [22.8, 51.5], [43.0, 51.5], [62.2, 51.5], [81.6, 51.5],
          [25.2, 35.6], [43.6, 35.6], [62.2, 35.6], [80.8, 35.6]
        ]
      }
    },
    stations: {
      tiny:       { label: 'Tiny', slot: 0, parts: [{ img: 'tiny_static', h: 17, upgrade: { two_hands: 'twohand_static' } }] },
      tinier:     { label: 'Necro', slot: 1, parts: [{ img: 'skeleton_static', h: 8.5, overlap: 3 }, { img: 'necro_static', h: 16, actionDx: -21 }] },
      warrior:    { label: 'Warrior', slot: 2, parts: [{ img: 'warrior_static', h: 17, weapon: true, z: 2 }, { img: 'dummy_static', h: 12, anim: 'hit' }] },
      cloner:     { label: 'Cloner', slot: 3, parts: [{ img: 'cloner_static', h: 17, z: 2, overlap: 3 }, { img: '../clones/vat_full', h: 13, anim: 'none', cls: 'part-vat' }] },
      matryoshka: { label: 'Matryoshka', slot: 4, parts: [{ img: 'matry_closed', h: 15, stages: [[25, 'matry_set5', 13], [10, 'matry_set3', 14]] }] },
      wizard:     { label: 'Wizard', slot: 5, parts: [{ img: 'wizard_static', h: 17, anim: 'spin' }] },
      // The Engineer plays a fixed 5 second loop picture (anim 'loop'); paused he shows his rest still, and under Calm
      // he swaps rest and wheel turn (engineer_action) on the crew's beat.  No hat spot: his cap is his look.
      engineer:   { label: 'Engineer', slot: 7, parts: [{ img: 'engineer_static', h: 17, anim: 'loop', loop: 'engineer_loop' }] },
      // Bortho (P4): a fixed 3.5 second loop like the Engineer's; Calm swaps bortho_static and bortho_action.  h 25.55:
      // his box is taller than he is (the cog's arc, the arm's spin), so his body stands as tall as the Engineer's 17.
      // No hat spot (Nathan: no hats for Bortho).
      // cabinet: the invisible tap area over his cabinet (P4, js/bortho.js) as shares of the station box (x, y = its top
      // left corner), measured from the bake (the cabinet starts at 0.524 across, his body covers it to 0.63); on a touch
      // screen it grows toward minPx, centered, never past the station's bottom edge, like the boiler's.  A real tap
      // rattles the station (rattleSeconds, rattlePx side to side, on transform), puffs puff.webp from the funnel (puff:
      // x, y shares of the station box, size = width as a share of the station's width, rise in station heights), and
      // floats `words` above the station for wordSeconds (at least minHeight px tall, gap px above it); a tap while they
      // float starts them over.  Under Calm: the words only.
      bortho:     { label: 'Bortho', slot: 10, parts: [{ img: 'bortho_static', h: 25.55, anim: 'loop', loop: 'bortho_loop' }],
        cabinet: { x: 0.64, y: 0.14, w: 0.36, h: 0.84, minPx: 44,
          rattleSeconds: 0.3, rattlePx: 3,
          puff: { x: 0.768, y: 0.212, size: 0.3, seconds: 0.6, rise: 0.3 },
          words: "It's working ok!", wordSeconds: 1.5, minHeight: 44, gap: 4, color: '#ffd23f' } },
      mega:       { label: 'Megagnome', slot: 6, parts: [{ img: '../mega/mega_idle', h: 22, anim: 'jiggle', cls: 'part-mega' }] }
    },

    // Squish and boing.  Faster gnome types bounce faster, within these limits (seconds per bounce).
    anim: { slowest: 2.2, fastest: 0.45, boing: 0.55,
      // The Megagnome is not a producer, so he jiggles on his own beat (seconds between jiggles, jiggle length).
      megaEvery: 2.4, megaJiggle: 0.9 },
    // Loop parts (the Engineer, Bortho): the loop picture's length and the moments of its sounds in it, in ms.  All are
    // fixed by the picture itself; these only time the sounds, on the loop's clock or, under Calm, on the Calm beat's.
    // hissAt: the Engineer's code-made steam hiss.  sounds (P4): files played at `at` ms into each pass, through the
    // chatter switch and budget like the hiss, at soundVolume (0.12: the files peak near -6 dB, so about -24 dB, between
    // the Engineer's hiss and the Warrior's thud).
    loop: { engineer_loop: { ms: 5000, hissAt: 3450 },
      bortho_loop: { ms: 3500, soundVolume: 0.12, sounds: [
        { at: 300, file: 'assets/sfx/bortho/key.mp3' }, { at: 500, file: 'assets/sfx/bortho/key.mp3' },
        { at: 700, file: 'assets/sfx/bortho/key.mp3' }, { at: 900, file: 'assets/sfx/bortho/key.mp3' },
        { at: 2300, file: 'assets/sfx/bortho/clunk.mp3' }] } },
    // Plates shrink to fit (P2): a plate's text may fill at most this share of its width before it gets smaller.
    plateFit: 0.96,

    // Warrior weapons, pinned to his fists.  len = length as a share of his height.
    // fist / fistAct = [x %, y %] of the warrior picture.  rot = weapon angle in each pose.
    weapons: {
      grip: 80, fist: [76, 57], fistAct: [91, 52], rot: 115, rotAct: 188,
      byValue: {
        3: { img: 'weapon_dagger', len: 0.5 }, 4: { img: 'weapon_sword', len: 0.7 },
        5: { img: 'weapon_hammer', len: 0.66 },  6: { img: 'weapon_wand', len: 0.58 },
        7: { img: 'weapon_staff', len: 0.8 },   8: { img: 'weapon_stick', len: 0.8 }
      }
    }
  },

  // Leveled upgrades (buy many times).
  leveled: [
    { id: 'knuckles', name: 'Brass Knuckles',    desc: '+1 click per tap.',
      baseCost: 50,   growth: 2.5, maxLevel: 50, unlock: { cogsSeen: 30 } },
    { id: 'faster',   name: 'Faster Gears',      desc: '+25% to everything that clicks.',
      baseCost: 1000, growth: 4,   maxLevel: 40, unlock: { cogsSeen: 600 } },
    { id: 'ratio',    name: 'Better Gear Ratio', desc: 'The big gear needs 15% fewer clicks per item.',
      baseCost: 200,  growth: 3,   maxLevel: 12, unlock: { itemsMade: 3 } },
    { id: 'poker',    name: 'Auto Poker',        desc: 'Buggers every gnome into clicking 10% faster.',
      baseCost: 500,  growth: 2,   maxLevel: 60, unlock: { producer: 'tiny', count: 5 } }
  ],

  // One-time upgrades.
  oneTime: [
    { id: 'two_hands',  name: 'Double-Handed Cranking', desc: 'Tiny gnomes use both hands.  Tiny gnomes x2.',
      cost: 200,     unlock: { producer: 'tiny', count: 5 } },
    { id: 'inv_mitts',  name: 'Spring-Loaded Mitts',    desc: 'A tiny gnome invention.  Tiny gnomes x2.',
      cost: 2000,    unlock: { producer: 'tiny', count: 15 } },
    { id: 'inv_elbows', name: 'Clockwork Elbows',       desc: 'Another tiny gnome invention.  Tiny gnomes x2.',
      cost: 25000,   unlock: { producer: 'tiny', count: 30 } },
    { id: 'inv_steam',  name: 'Steam Gauntlets',        desc: 'Wildly unsafe.  Tiny gnomes x2.',
      cost: 300000,  unlock: { producer: 'tiny', count: 50 } },
    // Necromancer line (P1).  mult = { producer, x }: that gnome type's output is multiplied by x.
    { id: 'necro_polish',  name: 'Bone Polish',   desc: 'Shiny skeletons crank smoother.  Necromancers x2.',
      cost: 3000,          mult: { producer: 'tinier', x: 2 }, unlock: { producer: 'tinier', count: 5 } },
    { id: 'necro_arms',    name: 'Spare Arms',    desc: 'Every skeleton borrows an extra pair.  Necromancers x2.',
      cost: 30000,         mult: { producer: 'tinier', x: 2 }, unlock: { producer: 'tinier', count: 15 } },
    { id: 'necro_night',   name: 'Night Shift',   desc: 'Skeletons do not sleep.  Now neither does the crank.  Necromancers x2.',
      cost: 400000,        mult: { producer: 'tinier', x: 2 }, unlock: { producer: 'tinier', count: 30 } },
    { id: 'necro_crew',    name: 'Skeleton Crew', desc: 'He raises the whole graveyard shift.  Necromancers x2.',
      cost: 5000000,       mult: { producer: 'tinier', x: 2 }, unlock: { producer: 'tinier', count: 50 } },
    // Cloner line (P1).
    { id: 'clone_vat',     name: 'Bigger Vat',        desc: 'More goo, more gnomes.  Cloners x2.',
      cost: 150000,        mult: { producer: 'cloner', x: 2 }, unlock: { producer: 'cloner', count: 5 } },
    { id: 'clone_double',  name: 'Double Batch',      desc: 'Two at a time.  They argue about who is the original.  Cloners x2.',
      cost: 1500000,       mult: { producer: 'cloner', x: 2 }, unlock: { producer: 'cloner', count: 15 } },
    { id: 'clone_copy',    name: 'Copy of a Copy',    desc: 'A little blurry, still cranks.  Cloners x2.',
      cost: 20000000,      mult: { producer: 'cloner', x: 2 }, unlock: { producer: 'cloner', count: 30 } },
    { id: 'clone_cloner',  name: 'Clone the Cloner',  desc: 'He finally thought of it.  Cloners x2.',
      cost: 250000000,     mult: { producer: 'cloner', x: 2 }, unlock: { producer: 'cloner', count: 50 } },
    // Matryoshka line (P1).
    { id: 'matry_more',    name: 'One More Inside',          desc: 'There was room for another.  Matryoshkas x2.',
      cost: 1800000,       mult: { producer: 'matryoshka', x: 2 }, unlock: { producer: 'matryoshka', count: 5 } },
    { id: 'matry_thin',    name: 'Thinner Shells',           desc: 'Thinner shells, more gnomes per gnome.  Matryoshkas x2.',
      cost: 18000000,      mult: { producer: 'matryoshka', x: 2 }, unlock: { producer: 'matryoshka', count: 15 } },
    { id: 'matry_nest',    name: 'Nesting Instinct',         desc: 'They stack themselves now.  Matryoshkas x2.',
      cost: 220000000,     mult: { producer: 'matryoshka', x: 2 }, unlock: { producer: 'matryoshka', count: 30 } },
    { id: 'matry_all',     name: 'Gnomes All the Way Down',  desc: 'Nobody has found the last one yet.  Matryoshkas x2.',
      cost: 2500000000,    mult: { producer: 'matryoshka', x: 2 }, unlock: { producer: 'matryoshka', count: 50 } },
    // Wizard line.
    { id: 'wiz_robes',    name: 'Dizzy Robes',               desc: 'Robes cut for maximum twirl.  Wizards x2.',
      cost: 20000000,     mult: { producer: 'wizard', x: 2 }, unlock: { producer: 'wizard', count: 5 } },
    { id: 'wiz_ccw',      name: 'Counter-Clockwise Casting', desc: 'Spin the other way.  Nobody knows why it works.  Wizards x2.',
      cost: 200000000,    mult: { producer: 'wizard', x: 2 }, unlock: { producer: 'wizard', count: 15 } },
    { id: 'wiz_beard',    name: 'Tornado Beard',             desc: 'The beard spins too.  Wizards x2.',
      cost: 2500000000,   mult: { producer: 'wizard', x: 2 }, unlock: { producer: 'wizard', count: 30 } },
    { id: 'wiz_pirouette', name: 'Perpetual Pirouette',      desc: 'He has not stopped since Tuesday.  Wizards x2.',
      cost: 30000000000,  mult: { producer: 'wizard', x: 2 }, unlock: { producer: 'wizard', count: 50 } },
    { id: 'wiz_not_cog',  name: 'Not the Cog, But You',      desc: 'Every Wizard makes all other gnomes 1% faster (up to +50%).',
      cost: 1000000000,   aura: true, unlock: { producer: 'wizard', count: 25 } },
    { id: 'wiz_wild',     name: 'Wild Magic',                desc: 'Let the Wizards lose control now and then.  Tap the spinning junk for cogs.',
      cost: 100000000,    unlock: { producer: 'wizard', count: 10 } },
    // Engineer line (P2).
    { id: 'eng_gaskets',  name: 'Fresh Gaskets', desc: 'No more hissing leaks.  Engineers x2.',
      cost: 250000000,    mult: { producer: 'engineer', x: 2 }, unlock: { producer: 'engineer', count: 5 } },
    { id: 'eng_glass',    name: 'Clean Glass',   desc: 'Now he can read the gauge without squinting.  Engineers x2.',
      cost: 2500000000,   mult: { producer: 'engineer', x: 2 }, unlock: { producer: 'engineer', count: 15 } },
    { id: 'eng_rag',      name: 'Lucky Rag',     desc: 'Never washed.  Never fails.  Engineers x2.',
      cost: 30000000000,  mult: { producer: 'engineer', x: 2 }, unlock: { producer: 'engineer', count: 30 } },
    { id: 'eng_whistle',  name: 'Steam Whistle', desc: 'Toot toot!  The loudest boiler in Gnomadica.  Engineers x2.',
      cost: 375000000000, mult: { producer: 'engineer', x: 2 }, unlock: { producer: 'engineer', count: 50 } },
    // Bortho line (P4).
    { id: 'bortho_oil',    name: 'Fresh Oil',      desc: 'A drop on every gear.  He squeaks less.  Bortho x2.',
      cost: 640000000000,     mult: { producer: 'bortho', x: 2 }, unlock: { producer: 'bortho', count: 5 } },
    { id: 'bortho_spring', name: 'Tighter Spring', desc: "Wound one more click.  He insists it's fine.  Bortho x2.",
      cost: 6400000000000,    mult: { producer: 'bortho', x: 2 }, unlock: { producer: 'bortho', count: 15 } },
    { id: 'bortho_cogs',   name: 'Spare Cogs',     desc: 'A pocket full, just in case.  Bortho x2.',
      cost: 77000000000000,   mult: { producer: 'bortho', x: 2 }, unlock: { producer: 'bortho', count: 30 } },
    { id: 'bortho_key',    name: 'Perpetual Key',  desc: 'The key turns itself now.  Nobody asked how.  Bortho x2.',
      cost: 960000000000000,  mult: { producer: 'bortho', x: 2 }, unlock: { producer: 'bortho', count: 50 } },
    { id: 'rally',      name: 'Rally Cry',              desc: 'Each tap also adds 5% of your gnome clicks per second.',
      cost: 25000,   unlock: { cogsSeen: 10000 } },
    // Warrior weapons.  Each one replaces the last.
    { id: 'w_sword',  name: 'Sword',           desc: 'Warrior swipes now hit for 4.',  cost: 5000,     weapon: 4, unlock: { producer: 'warrior', count: 1 } },
    { id: 'w_hammer', name: 'Hammer',          desc: 'Warrior swipes now hit for 5.',  cost: 25000,    weapon: 5, requires: 'w_sword' },
    { id: 'w_wand',   name: 'Wand',            desc: 'Warrior swipes now hit for 6.',  cost: 100000,   weapon: 6, requires: 'w_hammer' },
    { id: 'w_staff',  name: 'Staff',           desc: 'Warrior swipes now hit for 7.',  cost: 400000,   weapon: 7, requires: 'w_wand' },
    { id: 'w_stick',  name: 'Gnome on a Stick', desc: 'Swipes hit for 8, and the gnome on the stick clicks +1.', cost: 1500000, weapon: 8, stick: true, requires: 'w_staff' }
  ],

  warrior: { baseWeapon: 3, baseWeaponName: 'Dagger' },

  // The debug bar's tools (?debug=1 only).  perf = the perf recorder (P3.4, js/perf.js): seconds recorded per tap;
  // refreshMinFrames = idle frames in the first second needed for the refresh estimate (else all of that second's);
  // revokeMs = how long the downloaded file's blob link lives; the button's words and the toast ({n} seconds left, {file} the name).
  debug: {
    perf: { seconds: 15, refreshMinFrames: 10, revokeMs: 60000,
      label: 'Record perf', recording: 'Recording\u2026 {n}', saved: 'Perf saved: {file}' }
  }
};
