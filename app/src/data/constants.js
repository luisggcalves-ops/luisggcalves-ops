// Game data and fixed art: colours, species, snacks, items, words and icons.
// Nothing here depends on the running game.
export const COLORS = {
  peach: ["#FFC2A8", "#F09C82", "Peach"],
  pink: ["#FFC4D8", "#F293B4", "Bubblegum"],
  mint: ["#A8E8CF", "#6FC9A8", "Mint"],
  lilac: ["#D4C2FA", "#A994E2", "Lilac"],
  butter: ["#FFE69A", "#E8C463", "Butter"],
  sky: ["#B3DBFC", "#7FB4E6", "Sky"],
};
export const INK = "#3B2940";
export const NEEDS = [["food", "Tummy", "--food"], ["joy", "Happiness", "--joy"], ["energy", "Energy", "--energy"], ["clean", "Clean", "--clean"]];
export const AWAKE = { food: -5, joy: -4, energy: -3, clean: -2.5 }; // per hour
export const ASLEEP = { food: -2.5, joy: -1, energy: 15, clean: -1 };
export const STAGES = [[0, "Seed"], [40, "Sprout"], [120, "Young"], [300, "Grown"]];
// Growth paths. Animals show their baby look while young and their grown look at full size.
export const ANIMALS = {
  duck: { label: "Duck", young: "Duckling", grown: "Big duck", blurb: "A sprout on top, a sunny bill and flappy little wings.", fill: "#FFE27E", edge: "#E3AA45", belly: "#FFF5CF", feet: "#FF9F3A", beak: true, wings: true },
  rabbit: { label: "Bunny", young: "Baby bunny", grown: "Big bunny", blurb: "One tall ear, one floppy ear and a cotton-puff tail.", fill: "#FBEBD6", edge: "#D3AD88", belly: "#FFF8EE", nose: "#FF8FAB" },
  cat: { label: "Cat", young: "Kitten", grown: "Cuddly cat", blurb: "A heart on the forehead, white socks and a swishy tail.", fill: "#CFCFD7", edge: "#8C8C9B", belly: "#FFFFFF", feet: "#FFFFFF", arm: "#FFFFFF", nose: "#FF8FAB" },
  dog: { label: "Dog", young: "Puppy", grown: "Good dog", blurb: "Mismatched floppy ears, a few spots and a tail that never stops.", fill: "#FBE7C7", edge: "#CDA172", nose: INK },
  panda: { label: "Panda", young: "Panda cub", grown: "Big panda", blurb: "Leaf-shaped eye patches, round ears and squishy paw pads.", fill: "#FFFDF8", edge: "#CBC1B8", feet: "#3E3843", arm: "#3E3843", nose: INK, patches: true },
};
export const MAGIC = {
  dragon: { young: "Little dragon", grown: "Puff dragon", blurb: "Chubby wings that can't quite fly. Sneezes sparkles." },
  bun: { young: "Bunny puff", grown: "Cloud bun", blurb: "Floppy ears, then floats around on fluffy clouds." },
  spirit: { young: "Leafling", grown: "Forest spirit", blurb: "Leaf ears, then antlers covered in blossoms." },
  star: { young: "Star bean", grown: "Star jelly", blurb: "A glowing antenna, then floats like a space jellyfish." },
};
export const PATHS = {};
for (const [k, v] of Object.entries(ANIMALS)) PATHS[k] = { ...v, group: "animal" };
for (const [k, v] of Object.entries(MAGIC)) PATHS[k] = { ...v, label: v.grown, group: "magic" };
export const LEAFY = { duck: 1, rabbit: 1, cat: 1, dog: 1, panda: 1 };
export const LEAN = { feed: "dragon", play: "bun", game: "bun", cuddle: "spirit", nap: "spirit", bath: "star" };
export const SNACKS = [
  { id: "berry", e: "🍓", label: "Berry", name: "a strawberry", food: 18, joy: 5, clean: 0 },
  { id: "onigiri", e: "🍙", label: "Rice ball", name: "a rice ball", food: 30, joy: 0, clean: 0 },
  { id: "dumpling", e: "🥟", label: "Dumpling", name: "a dumpling", food: 28, joy: 2, clean: 0 },
  { id: "pancake", e: "🥞", label: "Pancake", name: "a tiny pancake", food: 24, joy: 6, clean: -6 },
  { id: "noodles", e: "🍜", label: "Noodles", name: "some noodles", food: 34, joy: 0, clean: -8 },
  { id: "peach", e: "🍑", label: "Peach", name: "a juicy peach", food: 16, joy: 6, clean: -2 },
  { id: "cookie", e: "🍪", label: "Cookie", name: "a cookie", food: 12, joy: 10, clean: -3 },
];
export const TREATS = [
  { id: "cake", e: "🍰", label: "Cake slice", name: "a slice of cake", cost: 12, food: 30, joy: 22, energy: 0, clean: -4, xp: 3 },
  { id: "sushi", e: "🍣", label: "Sushi", name: "some sushi", cost: 10, food: 40, joy: 8, energy: 0, clean: 0, xp: 3 },
  { id: "icecream", e: "🍦", label: "Ice cream", name: "an ice cream", cost: 8, food: 15, joy: 20, energy: 5, clean: -6, xp: 2 },
  { id: "boba", e: "🧋", label: "Bubble tea", name: "a bubble tea", cost: 9, food: 10, joy: 12, energy: 25, clean: 0, xp: 2 },
  { id: "candy", e: "🍬", label: "Sparkle candy", name: "a sparkle candy", cost: 30, food: 5, joy: 10, energy: 0, clean: 0, xp: 15 },
];
export const LOW = { food: "My tummy is rumbling sooo loud…", joy: "I'm lonely. Play with me?", energy: "So… sleepy… can't keep my eyes open…", clean: "I'm a little stinky. Bath time?" };
export const MID = { food: "Is it snack o'clock yet?", joy: "I'm a tiny bit bored.", energy: "I could use a nap soon.", clean: "I rolled in something. Oops!" };
export const happyLines = (nick) => [nick ? `Hi ${nick}! I missed you!` : "Hi hi hi! I missed you!", "I feel great today!", "Everything is perfect right now.", "Can we hang out a little longer?", "Look, I'm bouncing!", "Wanna play a game? Pleeease?"];
export const BOOPS = ["Hehe!", "Boop!", "That tickles!", "Again! Again!", "Eep!", "♥ ♥ ♥"];
export const HEART = "M12 21s-7.5-4.6-9.6-9.3C1 8.4 3 5 6.4 5c2.1 0 3.6 1.2 4.6 2.7C12 6.2 13.5 5 15.6 5 19 5 21 8.4 21.6 11.7 19.5 16.4 12 21 12 21z";
export const heartSvg = (style) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART}" style="${style}"/></svg>`;
export const COIN = `<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FFC23D" stroke="#DE9B12" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#FFE59A" stroke-width="2"/></svg>`;
export const SMALL_HEART = "M0,9 C-12,1 -16,-8 -9,-13 C-5,-16 -1,-14 0,-10 C1,-14 5,-16 9,-13 C16,-8 12,1 0,9 Z";

// Things to wear (constant markup, drawn in the pet's own coordinates)
export const WEAR = {
  bow: { slot: "hat", name: "Big bow", cost: 15, svg: () => `<g transform="translate(-36,-104) rotate(-18)"><path d="M0,0 C-8,-16 -26,-18 -26,0 C-26,18 -8,16 0,0 Z" fill="#FF7EA2" stroke="#E5527A" stroke-width="2.5"/><path d="M0,0 C8,-16 26,-18 26,0 C26,18 8,16 0,0 Z" fill="#FF7EA2" stroke="#E5527A" stroke-width="2.5"/><circle r="6.5" fill="#E5527A"/></g>` },
  flowers: { slot: "hat", name: "Flower crown", cost: 30, svg: () => {
    const spots = [[-50, -94], [-32, -112], [-11, -121], [11, -121], [32, -112], [50, -94]];
    const cols = ["#FF9EB8", "#FFE07A", "#C7B3FF", "#FF9EB8", "#FFE07A", "#C7B3FF"];
    let s = `<path d="M-56,-88 C-40,-118 40,-118 56,-88" fill="none" stroke="#6CC17A" stroke-width="4" stroke-linecap="round"/>`;
    spots.forEach(([x, y], i) => {
      let p = "";
      for (let k = 0; k < 5; k++) p += `<ellipse cx="0" cy="-5.5" rx="4" ry="6" fill="${cols[i]}" transform="rotate(${k * 72})"/>`;
      s += `<g transform="translate(${x},${y})">${p}<circle r="3.6" fill="#FFC23D"/></g>`;
    });
    return s;
  } },
  party: { slot: "hat", name: "Party hat", cost: 25, svg: () => `<g transform="rotate(10)"><path d="M-24,-112 L0,-176 L24,-112 Z" fill="#8FDCC6" stroke="#5DBFA3" stroke-width="2.5" stroke-linejoin="round"/><path d="M-16,-133 L14,-127 M-9,-152 L8,-148" stroke="#FF7EA2" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-178" r="8" fill="#FFD25E"/><path d="M-24,-112 C-8,-106 8,-106 24,-112" fill="none" stroke="#FFD25E" stroke-width="5" stroke-linecap="round"/></g>` },
  beanie: { slot: "hat", name: "Cozy beanie", cost: 35, svg: () => `<path d="M-60,-94 C-58,-146 58,-146 60,-94 Z" fill="#8FB0F5"/><path d="M-30,-136 L-28,-100 M0,-141 L0,-100 M30,-136 L28,-100" stroke="#7898E0" stroke-width="4" stroke-linecap="round"/><rect x="-64" y="-102" width="128" height="18" rx="9" fill="#6E8FDB"/><circle cx="0" cy="-146" r="12" fill="#FFF3F8"/>` },
  chef: { slot: "hat", name: "Chef hat", cost: 40, svg: () => `<g fill="#FFFFFF" stroke="#E7D9E3" stroke-width="2.5"><circle cx="-20" cy="-138" r="17"/><circle cx="20" cy="-138" r="17"/><circle cx="0" cy="-150" r="20"/><rect x="-28" y="-130" width="56" height="22" rx="5"/></g><path d="M-14,-120 V-112 M0,-120 V-112 M14,-120 V-112" stroke="#E7D9E3" stroke-width="2.5" stroke-linecap="round"/>` },
  crown: { slot: "hat", name: "Together crown", cost: 0, streak: 7, svg: () => `<path d="M-32,-108 L-34,-142 L-16,-126 L0,-150 L16,-126 L34,-142 L32,-108 Z" fill="#FFD25E" stroke="#E8A93A" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-120" r="5" fill="#FF7EA2"/><circle cx="-18" cy="-116" r="3.5" fill="#8FDCC6"/><circle cx="18" cy="-116" r="3.5" fill="#8FDCC6"/>` },
  glasses: { slot: "face", name: "Round glasses", cost: 20, svg: () => `<circle cx="-25" cy="-68" r="16" fill="#FFFFFF" opacity=".18"/><circle cx="25" cy="-68" r="16" fill="#FFFFFF" opacity=".18"/><g fill="none" stroke="${INK}" stroke-width="3.5"><circle cx="-25" cy="-68" r="16"/><circle cx="25" cy="-68" r="16"/><path d="M-9,-70 Q0,-76 9,-70 M-41,-70 L-58,-76 M41,-70 L58,-76" stroke-linecap="round"/></g>` },
  shades: { slot: "face", name: "Heart shades", cost: 35, svg: () => `<path transform="translate(-25,-66) scale(1.75)" d="${SMALL_HEART}" fill="#FF5C8A" stroke="${INK}" stroke-width="1.6"/><path transform="translate(25,-66) scale(1.75)" d="${SMALL_HEART}" fill="#FF5C8A" stroke="${INK}" stroke-width="1.6"/><path d="M-8,-74 Q0,-79 8,-74" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M-33,-80 l6,-4" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M17,-80 l6,-4" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".8"/>` },
  stache: { slot: "face", name: "Silly mustache", cost: 15, svg: () => `<path d="M0,-55 C-6,-62 -16,-62 -24,-56 C-30,-52 -37,-54 -39,-61 C-38,-48 -25,-44 -14,-48 C-8,-50 -3,-52 0,-51 C3,-52 8,-50 14,-48 C25,-44 38,-48 39,-61 C37,-54 30,-52 24,-56 C16,-62 6,-62 0,-55 Z" fill="#6B4434"/>` },
  bowtie: { slot: "neck", name: "Bow tie", cost: 15, svg: () => `<g transform="translate(0,-30)"><path d="M0,0 L-21,-12 L-21,12 Z" fill="#E5527A" stroke="#C23E63" stroke-width="2" stroke-linejoin="round"/><path d="M0,0 L21,-12 L21,12 Z" fill="#E5527A" stroke="#C23E63" stroke-width="2" stroke-linejoin="round"/><circle r="5.5" fill="#C23E63"/></g>` },
  scarf: { slot: "neck", name: "Cozy scarf", cost: 25, svg: () => `<path d="M-66,-42 Q0,-24 66,-42 L68,-30 Q0,-10 -68,-30 Z" fill="#7FCBB6" stroke="#5DB09A" stroke-width="2"/><path d="M28,-28 L40,4 L25,7 L18,-25 Z" fill="#7FCBB6" stroke="#5DB09A" stroke-width="2" stroke-linejoin="round"/><path d="M-44,-36 L-40,-27 M-22,-32 L-18,-23 M0,-31 L4,-22 M-56,-38 L-52,-29" stroke="#FFFFFF" stroke-width="3" opacity=".75" stroke-linecap="round"/>` },
  bell: { slot: "neck", name: "Bell collar", cost: 20, svg: () => `<path d="M-64,-42 Q0,-26 64,-42" fill="none" stroke="#FF7EA2" stroke-width="8" stroke-linecap="round"/><circle cx="0" cy="-25" r="9" fill="#FFD25E" stroke="#E8A93A" stroke-width="2.5"/><path d="M-4,-22 L4,-22" stroke="#B8862B" stroke-width="2" stroke-linecap="round"/><circle cx="-3" cy="-29" r="2" fill="#FFFFFF" opacity=".8"/>` },
};
export const SLOTS = [["hat", "Hats"], ["face", "Face"], ["neck", "Neck"]];
export const DECOR = {
  rug: { name: "Fluffy rug", cost: 20, box: "70 226 260 50", svg: () => `<ellipse cx="200" cy="254" rx="124" ry="19" fill="#A9E2D2"/><ellipse cx="200" cy="254" rx="104" ry="13" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="7 7" opacity=".85"/>` },
  plant: { name: "Leafy friend", cost: 25, box: "14 140 100 120", svg: () => `<g transform="translate(62,252)"><path d="M0,-40 C-4,-72 -32,-82 -36,-66 C-32,-54 -10,-52 0,-40 Z" fill="#6CC17A"/><path d="M0,-40 C6,-78 36,-88 38,-70 C34,-58 12,-52 0,-40 Z" fill="#58AE68"/><path d="M0,-40 C-2,-84 8,-104 16,-99 C20,-86 9,-60 0,-40 Z" fill="#7ED08B"/><path d="M-19,0 L-23,-34 L23,-34 L19,0 Z" fill="#FF9E80"/><rect x="-26" y="-41" width="52" height="10" rx="4" fill="#F0846A"/><circle cx="-7" cy="-18" r="2.2" fill="#3B2940"/><circle cx="7" cy="-18" r="2.2" fill="#3B2940"/><path d="M-4,-12 Q0,-9 4,-12" stroke="#3B2940" stroke-width="2" fill="none" stroke-linecap="round"/></g>` },
  painting: { name: "Heart painting", cost: 25, box: "276 60 94 80", svg: () => `<g transform="translate(290,70)"><rect width="66" height="54" rx="6" fill="#E3B38A"/><rect x="6" y="6" width="54" height="42" rx="3" fill="#FFF8EC"/><path d="M33,40 C33,40 17,31 17,21 C17,15 23,12 28,15 C30,16 32,18 33,21 C34,18 36,16 38,15 C43,12 49,15 49,21 C49,31 33,40 33,40 Z" fill="#FF7EA2"/></g>` },
  bunting: { name: "Party bunting", cost: 30, box: "140 18 200 60", svg: () => {
    let s = `<path d="M150,28 Q240,58 330,28" fill="none" stroke="#C9A2B8" stroke-width="2"/>`;
    const cols = ["#FF9EB8", "#FFE07A", "#8FDCC6", "#C7B3FF", "#FF9EB8", "#FFE07A", "#8FDCC6"];
    for (let i = 0; i < 7; i++) {
      const t = (i + .5) / 7, x = 150 + 180 * t, y = 28 * (1 - t) * (1 - t) + 2 * 58 * t * (1 - t) + 28 * t * t;
      s += `<path d="M${x - 9},${y - 1} L${x + 9},${y - 1} L${x},${y + 17} Z" fill="${cols[i]}"/>`;
    }
    return s;
  } },
  lamp: { name: "Glow lamp", cost: 35, box: "310 100 86 160", svg: (night) => `<g transform="translate(352,252)">${night ? `<ellipse cx="0" cy="-92" rx="64" ry="46" fill="#FFE7A8" opacity=".28"/>` : ""}<ellipse cx="0" cy="0" rx="18" ry="5" fill="#C9A2B8"/><rect x="-3" y="-98" width="6" height="98" rx="3" fill="#C9A2B8"/><path d="M-27,-96 L-16,-132 L16,-132 L27,-96 Z" fill="${night ? "#FFE3A0" : "#FFC9D6"}"/><path d="M-27,-96 L27,-96" stroke="#F293B4" stroke-width="4" stroke-linecap="round"/></g>` },
  lights: { name: "Fairy lights", cost: 45, box: "0 0 400 60", svg: () => {
    let s = `<path d="M0,8 Q200,46 400,8" fill="none" stroke="#9E7F95" stroke-width="1.6"/>`;
    const cols = ["#FFE07A", "#FF9EB8", "#8FDCC6", "#C7B3FF"];
    for (let i = 0; i < 14; i++) {
      const t = (i + .5) / 14, x = 400 * t, y = 8 + 76 * t * (1 - t);
      s += `<circle class="twinkle" style="animation-delay:${(i % 4) * .5}s" cx="${x}" cy="${y + 5}" r="4.5" fill="${cols[i % 4]}"/>`;
    }
    return s;
  } },
};
export const DECOR_ORDER = ["lights", "bunting", "painting", "rug", "plant", "lamp"];
export const NUDGES = { hungry: ["I'm hungry!", "is hungry"], miss: ["I miss you!", "misses you"], bath: ["Bath time?", "needs a bath"], play: ["Let's play!", "wants to play a game with you"] };
export const TOPICS = [
  "Favourite food", "Dream trip destination", "Biggest fear", "Comfort movie or show", "Go-to café order",
  "Karaoke song", "Dream job as a kid", "Favourite colour", "First thing I'd buy with lottery money", "Secret talent",
  "Favourite season", "The animal I'd be", "Most-used emoji", "Guilty-pleasure snack", "Perfect date",
  "Song that reminds me of us", "Favourite memory of us", "Biggest pet peeve", "Favourite way to relax", "Celebrity crush",
];
export const FAST_SYMS = ["⚡", "★", "♥", "🍓", "🌙", "🍀"];
export const MEM_FACES = ["🍓", "🍙", "🥟", "🍑", "🍪", "🧁", "🌸", "⭐"];
export const MEM_MOVES = 24;
export const GAME_TITLES = { fast: "Who's Faster ⚡", mem: "Memory Match 🧠", quiz: "How Well Do You Know Me? ❤️", feed: "Feed the Sprout 🍓", draw: "Draw & Guess 🎨", rps: "Rock Paper Scissors ✊" };
export const GAME_SHORT = { fast: "Who's Faster", mem: "Memory Match", quiz: "How Well Do You Know Me?", feed: "Feed the Sprout", draw: "Draw & Guess", rps: "Rock Paper Scissors" };
export const LIVE_GAMES = ["fast", "mem", "feed", "rps"];
export const FRUITS = ["🍓", "🍑", "🍒", "🍇", "🍉", "🍌", "🍍", "🥭", "🍎", "🫐", "🍐", "🥝"];
export const FEED_SECS = 30;
export const DRAW_SECS = 30;
export const WORDS = [
  "cat", "dog", "pizza", "rainbow", "heart", "sun", "house", "ice cream", "flower", "fish", "tree", "star", "moon", "cake",
  "umbrella", "rocket", "snail", "crown", "bicycle", "guitar", "cloud", "butterfly", "apple", "banana", "donut", "snowman",
  "robot", "dragon", "bunny", "ghost", "castle", "balloon", "glasses", "teapot", "car", "boat", "mushroom", "cactus",
  "octopus", "penguin", "popcorn", "kite", "camera", "book", "key", "lighthouse", "sandwich", "burger", "whale", "turtle",
  "bee", "giraffe", "frog", "volcano", "island", "candle", "spider", "owl", "pineapple", "sock", "hat", "bed", "phone",
  "airplane", "train", "duck", "elephant", "lemon", "carrot", "cherry", "mermaid", "unicorn", "pirate", "dinosaur", "sushi",
];
export const INKS = ["#3B2940", "#FF5C8A", "#FF9F4A", "#3DC2A5", "#5B8CFF", "#A26BE0"];
export const WIDTHS = [8, 22];
export const RPS = { r: ["✊", "Rock"], p: ["✋", "Paper"], s: ["✌️", "Scissors"] };
export const BEATS = { r: "s", p: "r", s: "p" };
export const RPS_LOSE = {
  r: ["Wrapped up like a burrito…", "Paper?! Paper beat my rock?!"],
  p: ["Snip snip… ouch.", "I've been… scissored."],
  s: ["My scissors! Crushed!", "Bonk. Rock wins. Again."],
};
export const RPS_WIN = ["Hehe! Too easy!", "Victory dance!", "Did you see that?!", "I'm unstoppable!"];
export const ICONS = {
  feed: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 7c0-1.5 1-2 1-3.5M13 7c0-1.5 1-2 1-3.5"/></svg>',
  play: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="9" cy="14" r="6"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M6.5 11.5a3 3 0 0 1 2.5-1.5" stroke-linecap="round"/></svg>',
  bath: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 12h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z"/><circle cx="8" cy="7" r="2"/><circle cx="14" cy="5" r="1.4"/><circle cx="16.5" cy="8.5" r="1"/></svg>',
  cuddle: '<svg class="ico" viewBox="0 0 24 24"><path d="' + HEART + '" fill="currentColor"/></svg>',
  nap: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  wake: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg>',
  soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
  soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
};
export const LOG_COLOR = { feed: "--food", play: "--joy", bath: "--clean", cuddle: "--joy", nap: "--energy", wake: "--energy", hatch: "--accent", rename: "--muted", buy: "--gold", gift: "--gold", evolve: "--gold", nudge: "--accent", nick: "--joy", game: "--energy", quiz: "--joy" };
export const CARE = ["feed", "play", "bath", "cuddle", "nap", "wake", "game", "quiz"];

