/* Hold & Hustle • Campaign, Endless, avatars and progression */
'use strict';

window.HH_DATA = (() => {
  const LOSS_TITLES = [
    "At this point just wear cardboard",
    "Your bank account laughed in lowercase",
    "Even the instant ramen asked for collateral",
    "Bro tried to speedrun poverty",
    "Inflation ate your lunch and your tuition",
    "Credit score said: 'who dis?'",
    "Landlord changed the locks and the Wi-Fi",
    "Rushed straight into the clearance bin",
    "Your wallet just filed a restraining order",
    "Ramen flavor packet rejected your card",
    "Mom called — she's listing your room on Airbnb",
    "Congratulations, you played yourself on sale",
    "Broke so hard the ATM let out a sigh",
    "Your budget is strictly thoughts and prayers",
    "Sold low, panicked high, napped outside",
    "Not even scammers want your account info",
    "Tuition won. Dignity has left the chat.",
    "Rushed so fast your flip-flops quit",
    "Emergency fund: one bent paperclip and vibes",
    "The landlord is writing a diss track right now",
    "Market saturation smelled the desperation",
    "Portfolio looking like a black-diamond ski slope",
    "Bank app just asked if you're okay, bro",
    "Zero cents, zero chill, 100% cardboard energy"
  ];

  const WIN_TITLES = [
    "More money to date hot mama's in area",
    "Rent paid AND extra guac unlocked",
    "Market tried to humble you. Failed badly.",
    "Patience paid the bills, baby!",
    "Graduated from dry ramen to sizzling steak",
    "Inflation is crying in the corner right now",
    "Certified slow-walker, verified big baller",
    "Your future self just high-fived you",
    "Hot mamas checking your credit score now",
    "Main character energy with zero late fees",
    "Your wallet just fixed its posture",
    "Smooth hands, fat stack, zero stress",
    "Look who pays for everyone's fries now",
    "Slow money hits harder than fast panic",
    "Even the IRS paused to slow-clap",
    "Diamond hands, crispy sneakers, booked plans",
    "Upgraded from 'left on read' to VIP table",
    "That patience flex broke three landlords' hearts",
    "Compound interest just texted 'you up?'",
    "Broke era officially archived in history",
    "Quiet moves, loud bank notifications",
    "Bank account stopped laughing in lowercase",
    "Champagne taste? Now actually affordable.",
    "They rushed. You chilled. You own the floor."
  ];

  const VOICE_QUIPS = {
    rushWarn: ["Whoa... don't rush it!", "Easy now, slow down, broke boy.", "Hey, you're rushing. Take a breath.", "Panic buying detected! Chill out!"],
    panic: ["Panic mode! There goes the budget.", "Too fast! The market ate your wallet.", "Classic rookie rush, my friend."],
    dip: ["Ooh, bought the dip!", "Diamond hands, baby!", "Patient cash money!", "Smooth operator right there."],
    flex: ["Golden flex!", "Back off, inflation!", "Respect the aura.", "Too calm to fail!"],
    hit: ["Ouch... right in the tuition.", "Ow! My credit score felt that.", "Hey! That was my rent money.", "Taxed straight to oblivion."],
    chill: ["Ah... living the good life.", "Deep breaths. Wealth grows slow.", "Sip that coffee. Stay unbothered."],
    upgrade: ["Oh yeah, leveling up that lifestyle!", "Look at you glowing up.", "Big status energy right there!"]
  };

  // 6 Selectable Playable Avatars with distinct visuals & perks!
  const AVATARS = [
    { id: "leo", name: "Leo", tag: "CLASSIC", perk: "+5% All Cash", unlockType: "free", skin: "#fbd3a9", hair: "#3b2f2f", voiceKey: "av_leo", desc: "The original calm ramen legend." },
    { id: "maya", name: "Maya", tag: "SPEED", perk: "+12% Speed & Quick Dash", unlockType: "free", skin: "#e0ac84", hair: "#1e1b4b", voiceKey: "av_maya", desc: "Glides past deadlines without breaking sweat." },
    { id: "chai", name: "Chai", tag: "ZEN PANDA", perk: "-25% Rush Buildup", unlockType: "free", skin: "#ffffff", hair: "#1c1917", voiceKey: "av_chai", desc: "Bamboo vibes. Immune to peer pressure." },
    { id: "raja", name: "Raja", tag: "DEAL SHARK", perk: "+25% DIP & Calm $", unlockType: "level_or_cash", level: 4, cost: 600, skin: "#c98b5b", hair: "#1c1917", voiceKey: "av_raja", desc: "Spots a bargain from three zip codes away." },
    { id: "nova", name: "Nova", tag: "CYBER QUANT", perk: "+30% Flex Charge", unlockType: "level_or_cash", level: 10, cost: 2500, skin: "#f1c29b", hair: "#7c3aed", voiceKey: "av_nova", desc: "Runs cold algorithms on hot markets." },
    { id: "rex", name: "Rex", tag: "GOLDEN BULL", perk: "+2 Max HP & Long Stun", unlockType: "level_or_cash", level: 20, cost: 10000, skin: "#b45309", hair: "#facc15", voiceKey: "av_rex", desc: "Walks slow because nothing stops a bull." }
  ];

  // Four floors per chapter. The final scene unlocks on clearing floor 48.
  const STORY_CHAPTERS = [
    {
      id: 1, unlockLevel: 1, title: "Ch.1: The Ramen Chronicles", tag: "DORM FLOOR",
      scenes: [
        { speaker: "narrator", name: "Narrator", text: "Meet Leo. Twelve cents in checking, one spicy ramen cup, and a dream too big for his landlord.", voiceKey: "story_1_1" },
        { speaker: "mom", name: "Mom", text: "Beta, stop running like rent is chasing you. Rich people walk slow, breathe, and buy the dip!", voiceKey: "story_1_2" },
        { speaker: "leo", name: "Leo", text: "Say less, Mom. Time to dodge late fees, skip panic buys, and leave cardboard life behind!", voiceKey: "story_1_3" }
      ]
    },
    {
      id: 2, unlockLevel: 5, title: "Ch.2: Intern to Mercenary", tag: "CORPORATE",
      scenes: [
        { speaker: "maya", name: "Maya", text: "Look who survived the café rush without crying over oat milk prices. Ready for the corporate zoo?", voiceKey: "story_2_1" },
        { speaker: "brokely", name: "Brokely (Panic Mug)", text: "Buy the hype coin NOW, Leo! Everybody's rushing! Do not read the fine print!", voiceKey: "story_2_2" },
        { speaker: "leo", name: "Leo", text: "Relax, Brokely. When everyone panics, I hold Zen and flex on the Burnout Banshees.", voiceKey: "story_2_3" }
      ]
    },
    {
      id: 3, unlockLevel: 9, title: "Ch.3: Rooftop Ambitions", tag: "WALL ST.",
      scenes: [
        { speaker: "boss", name: "Baron Crash", text: "How quaint... a student with a tailored jacket. Let's see how you handle my Recession Dragon!", voiceKey: "story_3_1" },
        { speaker: "maya", name: "Maya", text: "Three patient Golden Flex blasts crack his armor. Don't get baited by his fire waves!", voiceKey: "story_3_2" },
        { speaker: "leo", name: "Leo", text: "First I slay the dragon. Then we book the rooftop table with extra guac.", voiceKey: "story_3_3" }
      ]
    },
    {
      id: 4, unlockLevel: 13, title: "Ch.4: Going Global", tag: "WORLD TOUR",
      scenes: [
        { speaker: "narrator", name: "Narrator", text: "Leo conquered Wall Street. Now the whole globe wants a piece of his calm energy.", voiceKey: "story_4_1" },
        { speaker: "mom", name: "Mom", text: "Look at my son on a yacht... and he still calls on Sundays. Keep your feet on the ground!", voiceKey: "story_4_2" },
        { speaker: "boss", name: "Baron Crash", text: "Enjoy the breeze, kid. Housing Bubbles and Central Bank Bulls are warming up!", voiceKey: "story_4_3" }
      ]
    },
    {
      id: 5, unlockLevel: 17, title: "Ch.5: Sovereign Mogul", tag: "CITADEL",
      scenes: [
        { speaker: "boss", name: "Baron Crash", text: "Impossible! Nobody walks this calmly through my Black Swan Citadel!", voiceKey: "story_5_1" },
        { speaker: "leo", name: "Leo", text: "You mistook patience for weakness, Baron. My Crash Sovereign crown is waiting upstairs.", voiceKey: "story_5_2" },
        { speaker: "narrator", name: "Narrator", text: "Four floors left. Stay steady, stay golden.", voiceKey: "story_5_3" }
      ]
    },
    {
      id: 6, unlockLevel: 21, title: "Ch.6: Silicon Orbit", tag: "TECH ORBIT",
      scenes: [
        { speaker: "maya", name: "Maya", text: "So you bought a rocket company with spare change? Watch out—AI Hype Drones are buzzing!", voiceKey: "story_6b_1" },
        { speaker: "brokely", name: "Brokely (Panic Mug)", text: "It has quantum in the name! Put our entire lunch money in before launch!", voiceKey: "story_6b_2" },
        { speaker: "leo", name: "Leo", text: "Chill, mug. Read the Patent Trolls, dodge the meteors, and fly calm.", voiceKey: "story_6b_3" }
      ]
    },
    {
      id: 7, unlockLevel: 25, title: "Ch.7: Moonbase Markets", tag: "LUNAR ZONE",
      scenes: [
        { speaker: "narrator", name: "Narrator", text: "Low gravity, high fees. Even the moon has a landlord demanding oxygen deposits.", voiceKey: "story_7_1" },
        { speaker: "boss", name: "Baron Crash", text: "Welcome to my Zero-G Casino! Try not to spin into bankruptcy!", voiceKey: "story_7_2" },
        { speaker: "leo", name: "Leo", text: "Even in space, Baron... slow money wins every single hand.", voiceKey: "story_7_3" }
      ]
    },
    {
      id: 8, unlockLevel: 29, title: "Ch.8: Galactic Reserve", tag: "GALACTIC RESERVE",
      scenes: [
        { speaker: "boss", name: "Baron Crash", text: "Enough! I'm fusing with Cosmic Inflation itself! Seven shields of pure market chaos!", voiceKey: "story_8_1" },
        { speaker: "mom", name: "Mom", text: "You beat dorm ramen, taxes, and dragons. Don't stop now—breathe and take the crown!", voiceKey: "story_8_2" },
        { speaker: "narrator", name: "Narrator", text: "Spinners, meteors, quantum wardens…", voiceKey: "story_8_3" }
      ]
    },
    {
      id: 9, unlockLevel: 33, title: "Ch.9: One Last Token", tag: "NIGHT MARKET",
      scenes: [
        { speaker: "narrator", name: "Narrator", text: "Back home, the night market still smells like fried noodles and burnt wiring.", voiceKey: "story_9b_1" },
        { speaker: "mom", name: "Mom", text: "Honey, the moon just charged me rent for my own noodle cart.", voiceKey: "story_9b_2" },
        { speaker: "leo", name: "Leo", text: "Give me one token. I know where that arcade keeps the receipts.", voiceKey: "story_9b_3" }
      ]
    },
    {
      id: 10, unlockLevel: 37, title: "Ch.10: Cloud Capital", tag: "SKY PORT",
      scenes: [
        { speaker: "maya", name: "Maya", text: "The receipt came from a bank on a cloud. Even the elevator has surge pricing.", voiceKey: "story_10_1" },
        { speaker: "boss", name: "Baron Crash", text: "Welcome aboard! Breathing is free until we reach cruising altitude.", voiceKey: "story_10_2" },
        { speaker: "leo", name: "Leo", text: "Fine. I'll hold my breath and take the scenic route.", voiceKey: "story_10_3" }
      ]
    },
    {
      id: 11, unlockLevel: 41, title: "Ch.11: Liquid Assets", tag: "CORAL EXCHANGE",
      scenes: [
        { speaker: "narrator", name: "Narrator", text: "The cloud bank keeps its rainy day fund six miles underwater.", voiceKey: "story_11_1" },
        { speaker: "maya", name: "Maya", text: "Found the ledger. Every noodle stall pays a satellite called the Golden Goose.", voiceKey: "story_11_2" },
        { speaker: "leo", name: "Leo", text: "Then we're going fishing for the launch codes.", voiceKey: "story_11_3" }
      ]
    },
    {
      id: 12, unlockLevel: 45, title: "Ch.12: Return to Sender", tag: "ORBITAL RELAY",
      scenes: [
        { speaker: "boss", name: "Baron Crash", text: "You can own three moons and still owe me a convenience fee.", voiceKey: "story_12_1" },
        { speaker: "maya", name: "Maya", text: "The satellite sends every bill twice. Turn that signal around.", voiceKey: "story_12_2" },
        { speaker: "leo", name: "Leo", text: "One last delivery. A refund for the whole planet.", voiceKey: "story_12_3" }
      ]
    },
    {
      id: 13, unlockLevel: 49, title: "Ending: Keep the Change", tag: "TRUE ENDING",
      scenes: [
        { speaker: "narrator", name: "Narrator", text: "At dawn, every register on Earth rang in reverse.", voiceKey: "story_13_1" },
        { speaker: "mom", name: "Mom", text: "Look at that. My first refund in thirty years. Hungry?", voiceKey: "story_13_2" },
        { speaker: "leo", name: "Leo", text: "Two bowls, please. And this time, keep the change.", voiceKey: "story_13_3" }
      ]
    }
  ];

  // The story ends at 48. The two extra map pages have no cutscenes or
  // voice keys, so old saves keep their original ending and scene history.
  const BONUS_CHAPTERS = [
    { id: 13, unlockLevel: 49, title: "Encore I · Clocktower", tag: "CLOCKTOWER", bonus: true },
    { id: 14, unlockLevel: 53, title: "Encore II · Aurora", tag: "AURORA", bonus: true }
  ];

  // Visual evolution tiers
  const STATUS_TIERS = [
    { level: 1, title: "Broke Ramen Student", short: "BROKE", power: 10, hair: "#3b2f2f", outfit: "#64748b", accent: "#94a3b8", prop: "noodle", aura: null, glow: 0, hat: null, shades: false, badge: "🍜" },
    { level: 2, title: "Coupon Warrior", short: "COUPON", power: 24, hair: "#3b2f2f", outfit: "#2563eb", accent: "#93c5fd", prop: "coupons", aura: null, glow: 0.1, hat: null, shades: false, badge: "✂️" },
    { level: 3, title: "Side-Gig Hustler", short: "HUSTLER", power: 40, hair: "#3b2f2f", outfit: "#059669", accent: "#6ee7b7", prop: "coffee", aura: "#34d399", glow: 0.18, hat: "beanie", shades: false, badge: "☕" },
    { level: 4, title: "Intern With Wi-Fi", short: "INTERN", power: 60, hair: "#2b211e", outfit: "#0284c7", accent: "#bae6fd", prop: "laptop", aura: "#38bdf8", glow: 0.25, hat: null, shades: false, badge: "💻" },
    { level: 5, title: "Code Mercenary", short: "DEV", power: 86, hair: "#2b211e", outfit: "#4f46e5", accent: "#c7d2fe", prop: "headphones", aura: "#818cf8", glow: 0.34, hat: "phones", shades: false, badge: "🎧" },
    { level: 6, title: "Boutique Founder", short: "FOUNDER", power: 120, hair: "#271e1a", outfit: "#0f766e", accent: "#fef08a", prop: "briefcase", aura: "#2dd4bf", glow: 0.45, hat: null, shades: true, badge: "💼" },
    { level: 7, title: "Angel Investor", short: "ANGEL", power: 165, hair: "#1f1814", outfit: "#1e3a8a", accent: "#fde047", prop: "watch", aura: "#10b981", glow: 0.58, hat: null, shades: true, badge: "📈" },
    { level: 8, title: "Hedge Fund Baron", short: "BARON", power: 225, hair: "#1c1917", outfit: "#1e1b4b", accent: "#facc15", prop: "espresso", aura: "#fbbf24", glow: 0.72, hat: "mini_crown", shades: true, badge: "🥂" },
    { level: 9, title: "Orbital Mogul", short: "ORBITAL", power: 310, hair: "#1c1917", outfit: "#312e81", accent: "#38bdf8", prop: "scepter", aura: "#38bdf8", glow: 0.88, hat: "crown", shades: true, badge: "🚀" },
    { level: 10, title: "Galactic Legend", short: "COSMIC", power: 440, hair: "#1c1917", outfit: "#fefce8", accent: "#f59e0b", prop: "scepter", aura: "#facc15", glow: 1.0, hat: "crown", shades: true, badge: "👑" }
  ];

  // 14 Live Life Upgrades × 7 Tiers (0..6 — 84 total upgrade levels!)
  const LIFE_UPGRADES = [
    { id: "home", name: "Pad", icon: "🏠", effect: "+Max HP", costs: [0, 140, 380, 950, 2400, 6200, 16000], tiers: ["Cardboard Box", "Shared Dorm", "Studio Loft", "Skyline Condo", "Penthouse", "Private Island", "Orbital Mansion"], quip: ["Leaky vibes", "Roommate snores", "Exposed brick!", "Corner window!", "Helipad deck!", "Own zip code!", "Views of Earth!"] },
    { id: "food", name: "Eats", icon: "🍜", effect: "-Rush Buildup", costs: [0, 120, 320, 820, 2100, 5600, 14500], tiers: ["Dry Ramen", "Taco Truck", "Meal Prep", "Sushi Fridays", "Private Chef", "Michelin Room", "Molecular Feast"], quip: ["Extra dust", "Spicy salsa!", "Protein locked", "Omakase glow", "Truffle vibes", "Chef bows", "Tastes like gold"] },
    { id: "drip", name: "Drip", icon: "🧥", effect: "+Flex Power", costs: [0, 160, 440, 1100, 2800, 7400, 19000], tiers: ["Free Tee", "Thrift Drip", "Tailored Fit", "Designer Flex", "Gold Tux", "Diamond Cape", "Starlight Tux"], quip: ["Laundry day", "Vintage swag", "Sharp lapels", "Head turner", "Blinding shine", "Orbit drip", "Shines in space"] },
    { id: "ride", name: "Ride", icon: "🛵", effect: "+Speed & Dash", costs: [0, 150, 400, 980, 2500, 6800, 17500], tiers: ["Broken Flops", "Used Scooter", "Civic Hybrid", "Cyber Coupe", "Private Heli", "Supersonic Jet", "Warp Pod"], quip: ["Slap-slap", "Beep beep!", "50 MPG king", "Silent zoom", "No traffic", "Tokyo lunch", "Zero commute"] },
    { id: "social", name: "Social", icon: "💘", effect: "+Cash Mult", costs: [0, 180, 480, 1250, 3200, 8500, 22000], tiers: ["Zero Texts", "Coffee Dates", "Rooftop Dinner", "Yacht Trip", "VIP Gala", "Global Icon", "Galaxy Crush"], quip: ["Dry phone", "Cute latte!", "City lights!", "Champagne wave", "Hot mama magnet!", "Billboards wave", "All planets simping"] },
    { id: "mind", name: "Zen", icon: "🧘", effect: "+Stun Duration", costs: [0, 130, 360, 900, 2300, 6000, 15500], tiers: ["Doomscroll", "Lo-Fi Beats", "Cold Plunge", "Stoic Monk", "Warren Zen", "Time Bender", "Nirvana Clock"], quip: ["Brain fried", "Chill vibes", "Unbothered", "Ice veins", "Rock solid", "Slows time", "Pure stillness"] },
    { id: "hustle", name: "Hustle", icon: "💼", effect: "+Calm Streak $", costs: [0, 170, 460, 1150, 3000, 7800, 20000], tiers: ["Lost Notes", "Flyer Boy", "Tutor App", "Indie SaaS", "Holding Co.", "Conglomerate", "Dyson Corp"], quip: ["$0 pipeline", "First spark", "Passive ping!", "MRR climbing", "Self-printing", "Owns skyline", "Powers a sun"] },
    { id: "tech", name: "Tech", icon: "💻", effect: "+Flex Charge", costs: [0, 190, 500, 1300, 3400, 8600, 22500], tiers: ["Cracked Phone", "Cafe Wi-Fi", "Dual Monitor", "Pro Studio", "Quant Rig", "AI Butler", "Quantum Mind"], quip: ["3% battery", "Free signal", "Smooth tabs", "Render king", "Zero lag", "Jarvis energy", "Predicts dips"] },
    { id: "health", name: "Gym", icon: "💪", effect: "+Near-Miss $", costs: [0, 160, 430, 1080, 2700, 7200, 18500], tiers: ["Stair Wheeze", "Jogger", "Gym Regular", "Pro Coach", "Cryo Spa", "Bio-Legend", "Immortal Core"], quip: ["Need nap", "Light cardio", "Swole wallet", "Peak posture", "Ice bath", "Never ages", "Cosmic stamina"] },
    { id: "crew", name: "Crew", icon: "🛡️", effect: "+Shield Time", costs: [0, 200, 540, 1400, 3600, 9200, 24000], tiers: ["Solo Griller", "Study Buddy", "Intern Squad", "Tax Wizard", "Legal Army", "Dream Board", "Space Council"], quip: ["All alone", "Shares snacks", "Runs errands", "Saves thousands", "Untouchable!", "World movers", "Galactic shield"] },
    { id: "brand", name: "Brand", icon: "📣", effect: "+Start Flex %", costs: [0, 180, 490, 1280, 3300, 8400, 21000], tiers: ["Nobody", "Meme Page", "Podcast Mic", "Verified Check", "Book Deal", "Household Name", "Cosmic Logo"], quip: ["0 views", "12 likes", "Hot takes", "Blue badge", "Bestseller", "Mom brags", "Seen from Mars"] },
    { id: "luck", name: "Luck", icon: "🍀", effect: "+Coin Value", costs: [0, 210, 560, 1450, 3700, 9500, 24500], tiers: ["Broken Mirror", "Penny Finder", "Green Lights", "Seat Upgrade", "Golden Ticket", "Rng Wizard", "Destiny Mode"], quip: ["Stepped on gum", "Lucky coin", "Smooth drive", "Free first class", "Always early", "Never misses", "Markets obey"] },
    { id: "shoes", name: "Shoes", icon: "👟", effect: "+Chill Cool", costs: [0, 150, 410, 1050, 2650, 7000, 18000], tiers: ["Taped Flops", "Canvas Slip", "Air Walkers", "Cloud Runners", "Gold Loafers", "Zero-G Boots", "Nebula Kicks"], quip: ["Squeaky", "Quiet steps", "Feather light", "Bouncy glide", "Silent flex", "Float walk", "Stardust soles"] },
    { id: "aura", name: "Aura", icon: "✨", effect: "+Flex Radius", costs: [0, 220, 580, 1500, 3900, 9800, 25500], tiers: ["Dim Bulb", "Warm Smile", "Cool Calm", "Room Leader", "Stage Light", "Solar Ring", "Supernova"], quip: ["Invisible", "Friendly vibe", "Turns heads", "Instant clout", "Blinds haters", "Golden glow", "Whole screen bows"] }
  ];

  const LIFE_TREATS = [
    { id: "matcha", name: "Iced Matcha", icon: "🍵", cost: 40, happy: 12, quip: "Oh yeah, overpriced green leaf juice!" },
    { id: "mom", name: "Dinner w/ Mom", icon: "💐", cost: 85, happy: 26, quip: "Mom says don't rush, honey!" },
    { id: "grass", name: "Touch Grass", icon: "🌿", cost: 0, happy: 8, quip: "The sun still exists. Wild." },
    { id: "gym", name: "Day Pass", icon: "💪", cost: 60, happy: 18, quip: "Gains for the wallet and arms!" },
    { id: "spa", name: "Spa Afternoon", icon: "🧖", cost: 240, happy: 45, quip: "Unbothered. Moisturized. Thriving." },
    { id: "friends", name: "Fly Crew Out", icon: "✈️", cost: 650, happy: 95, quip: "Real wealth is picking up the tab." },
    { id: "concert", name: "VIP Concert", icon: "🎤", cost: 1800, happy: 180, quip: "Front row vibes! Zero stress." },
    { id: "star", name: "Name a Star", icon: "🌟", cost: 5500, happy: 400, quip: "Official cosmic flex unlocked!" }
  ];

  // Campaign levels
  const LEVELS = [
    // Ch.1: Ramen Chronicles
    {
      id: 1, chapter: 1, name: "Dorm Debt", subtitle: "Don't rush past Debt Slime!",
      height: 820, reward: 180, bgmMood: "lofi",
      theme: { floorA: "#efe6d5", floorB: "#e5d8c1", wall: "#7c6a58", trim: "#4b3f35", accent: "#d97706", propType: "dorm" },
      chillZones: [{ x: 210, y: 500, w: 120, h: 66, label: "COUCH" }],
      obstacles: [{ x: 52, y: 590, w: 96, h: 32, label: "BUNK" }, { x: 272, y: 375, w: 96, h: 32, label: "LAUNDRY" }, { x: 64, y: 235, w: 84, h: 30, label: "DESK" }],
      enemies: [
        { type: "slime", name: "Late Fee", x: 110, y: 635, patrol: [[95, 645], [325, 645]], speed: 58, r: 22 },
        { type: "saturation", name: "Saturation", x: 210, y: 300, minR: 26, maxR: 92, cycle: 4.8, phase: 0.4 },
        { type: "slime", name: "Overdraft", x: 310, y: 175, patrol: [[100, 175], [320, 175]], speed: 70, r: 22 }
      ],
      coins: [[210, 690], [160, 600], [260, 560], [210, 445], [140, 355], [275, 250], [210, 145]],
      dips: [[210, 300], [120, 465]]
    },
    {
      id: 2, chapter: 1, name: "Coupon Apocalypse", subtitle: "Avoid toll gates & Saturation!",
      height: 880, reward: 290, bgmMood: "lofi",
      theme: { floorA: "#e6f2ec", floorB: "#d4e8de", wall: "#3f6259", trim: "#253e37", accent: "#059669", propType: "store" },
      chillZones: [{ x: 96, y: 540, w: 100, h: 66, label: "SAMPLE" }],
      obstacles: [{ x: 158, y: 630, w: 104, h: 30, label: "AISLE 3" }, { x: 46, y: 390, w: 94, h: 30, label: "AISLE 7" }, { x: 280, y: 390, w: 94, h: 30, label: "FREEZER" }, { x: 162, y: 205, w: 96, h: 28, label: "CHECKOUT" }],
      enemies: [
        { type: "saturation", name: "Saturation", x: 120, y: 685, minR: 26, maxR: 88, cycle: 4.5, phase: 0 },
        { type: "troll", name: "Fee Troll", x: 300, y: 530, r: 23, cycle: 3.8, phase: 0.4 },
        { type: "saturation", name: "Crowded", x: 210, y: 395, minR: 28, maxR: 98, cycle: 4.2, phase: 1.8 },
        { type: "slime", name: "Sales Tax", x: 110, y: 265, patrol: [[85, 265], [335, 265]], speed: 82, r: 21 }
      ],
      coins: [[95, 735], [325, 735], [210, 565], [315, 465], [210, 315], [105, 210], [315, 160]],
      dips: [[210, 395], [305, 620]]
    },
    {
      id: 3, chapter: 1, name: "Espresso Grind", subtitle: "Wait for Inflation & Drones!",
      height: 940, reward: 440, bgmMood: "lofi",
      theme: { floorA: "#eddcc8", floorB: "#e1cbb1", wall: "#5c3d2e", trim: "#38241b", accent: "#ea580c", propType: "cafe" },
      chillZones: [{ x: 315, y: 565, w: 96, h: 64, label: "LOUNGE" }],
      obstacles: [{ x: 56, y: 675, w: 80, h: 34, label: "BAR" }, { x: 250, y: 675, w: 96, h: 34, label: "ROAST" }, { x: 148, y: 465, w: 124, h: 30, label: "ESPRESSO" }, { x: 58, y: 265, w: 84, h: 30, label: "MUFFINS" }, { x: 278, y: 265, w: 84, h: 30, label: "PASTRY" }],
      enemies: [
        { type: "inflation", name: "Inflation", x: 210, y: 590, r: 24, maxPrice: "$19.99", cycle: 4.3, phase: 0.2 },
        { type: "drone", name: "Tip Drone", x: 110, y: 390, cx: 210, cy: 385, rx: 110, ry: 22, speed: 1.4, r: 20 },
        { type: "inflation", name: "Hyper-Latte", x: 210, y: 245, r: 25, maxPrice: "$29.50", cycle: 4.0, phase: 1.9 },
        { type: "saturation", name: "Line Queue", x: 115, y: 155, minR: 22, maxR: 78, cycle: 4.4, phase: 0.9 }
      ],
      coins: [[195, 760], [110, 560], [210, 520], [100, 325], [320, 325], [210, 175], [305, 145]],
      dips: [[260, 590], [210, 325]]
    },
    {
      id: 4, chapter: 1, name: "Rent Is Due", subtitle: "Dodge Landlord stomps & meteors!",
      height: 1000, reward: 660, bgmMood: "funk",
      theme: { floorA: "#dde1e8", floorB: "#cdd3de", wall: "#475569", trim: "#1e293b", accent: "#dc2626", propType: "subway" },
      chillZones: [{ x: 210, y: 635, w: 112, h: 64, label: "BENCH" }],
      obstacles: [{ x: 48, y: 745, w: 104, h: 30, label: "GATE A" }, { x: 268, y: 745, w: 104, h: 30, label: "GATE B" }, { x: 158, y: 495, w: 104, h: 32, label: "PILLAR" }, { x: 54, y: 315, w: 86, h: 30, label: "KIOSK" }, { x: 280, y: 315, w: 86, h: 30, label: "STAIRS" }],
      enemies: [
        { type: "landlord", name: "Landlord", x: 210, y: 800, r: 30, cycle: 3.8, phase: 0.4 },
        { type: "slime", name: "Rent Spike", x: 100, y: 570, patrol: [[75, 570], [345, 570]], speed: 94, r: 22 },
        { type: "meteor", name: "Surprise Bill", x: 295, y: 410, r: 36, cycle: 3.6, phase: 0.8 },
        { type: "landlord", name: "Broker Fee", x: 285, y: 230, r: 28, cycle: 3.5, phase: 1.8 },
        { type: "imp", name: "Deposit", x: 115, y: 175, r: 21, speed: 70 }
      ],
      coins: [[210, 860], [105, 685], [315, 685], [210, 425], [315, 425], [160, 250], [210, 145]],
      dips: [[262, 800], [120, 405]]
    },

    // Ch.2: Intern to Mercenary
    {
      id: 5, chapter: 2, name: "Corporate Ladder", subtitle: "HOLD still inside Burnout cones!",
      height: 1050, reward: 960, bgmMood: "funk",
      theme: { floorA: "#d8eceb", floorB: "#c8e0df", wall: "#1e4d54", trim: "#0f2e33", accent: "#7c3aed", propType: "office" },
      chillZones: [{ x: 96, y: 690, w: 92, h: 60, label: "WATER" }, { x: 315, y: 420, w: 92, h: 60, label: "NAP POD" }],
      obstacles: [{ x: 175, y: 790, w: 120, h: 30, label: "CUBICLE" }, { x: 52, y: 545, w: 106, h: 30, label: "PRINTER" }, { x: 256, y: 545, w: 106, h: 30, label: "BOARD" }, { x: 64, y: 295, w: 100, h: 30, label: "HR DESK" }, { x: 256, y: 295, w: 100, h: 30, label: "CEO" }],
      enemies: [
        { type: "banshee", name: "Burnout", x: 110, y: 615, patrol: [[95, 615], [325, 615]], speed: 58, r: 22, coneLen: 125 },
        { type: "spinner", name: "KPI Wheel", x: 210, y: 455, armLen: 82, speed: 1.15, r: 18 },
        { type: "banshee", name: "Slack Ping", x: 310, y: 360, patrol: [[325, 360], [95, 360]], speed: 66, r: 22, coneLen: 130 },
        { type: "troll", name: "HR Gate", x: 210, y: 215, r: 22, cycle: 3.4, phase: 0.5 },
        { type: "gremlin", name: "5PM Email", x: 110, y: 150, patrol: [[75, 150], [345, 150]], speed: 112, r: 19 }
      ],
      coins: [[95, 875], [315, 735], [210, 625], [210, 390], [115, 225], [305, 225], [210, 130]],
      dips: [[156, 455], [310, 615]]
    },
    {
      id: 6, chapter: 2, name: "Crypto Alley", subtitle: "Ignore the Siren hype ring!",
      height: 1100, reward: 1420, bgmMood: "funk",
      theme: { floorA: "#2a2d43", floorB: "#23263a", wall: "#11131f", trim: "#0a0c14", accent: "#22c55e", propType: "crypto" },
      chillZones: [{ x: 210, y: 690, w: 110, h: 64, label: "COLD WALLET" }],
      obstacles: [{ x: 54, y: 845, w: 92, h: 30, label: "ATM" }, { x: 274, y: 845, w: 92, h: 30, label: "SIGN" }, { x: 162, y: 565, w: 96, h: 30, label: "NODE" }, { x: 52, y: 345, w: 84, h: 30, label: "RIGS" }, { x: 284, y: 345, w: 84, h: 30, label: "DEGEN" }],
      enemies: [
        { type: "rugpull", name: "Rug-Pull", x: 115, y: 780, r: 22, cycle: 3.4, phase: 0 },
        { type: "siren", name: "Hype Siren", x: 300, y: 615, r: 22, pullRadius: 120 },
        { type: "rugpull", name: "Meme Coin", x: 295, y: 475, r: 22, cycle: 3.0, phase: 1.3 },
        { type: "saturation", name: "Gas Fees", x: 130, y: 455, minR: 24, maxR: 88, cycle: 3.8, phase: 0.7 },
        { type: "fomo", name: "Hype Ghost", x: 110, y: 245, r: 23, speed: 98 },
        { type: "drone", name: "Bot Pump", x: 270, y: 205, cx: 275, cy: 200, rx: 65, ry: 20, speed: 1.8, r: 20 }
      ],
      coins: [[210, 935], [210, 815], [105, 635], [315, 535], [210, 385], [120, 175], [310, 145]],
      dips: [[210, 760], [210, 260]]
    },
    {
      id: 7, chapter: 2, name: "Wall St. Zoo", subtitle: "Bulls charge & Flash-Crashes fall!",
      height: 1140, reward: 2050, bgmMood: "funk",
      theme: { floorA: "#e3ece6", floorB: "#d0dfd6", wall: "#1b3b2c", trim: "#0d2117", accent: "#eab308", propType: "wallst" },
      chillZones: [{ x: 315, y: 765, w: 94, h: 60, label: "BONDS" }, { x: 96, y: 435, w: 94, h: 60, label: "T-BILLS" }],
      obstacles: [{ x: 162, y: 880, w: 96, h: 30, label: "TICKER" }, { x: 52, y: 635, w: 80, h: 30, label: "DESK" }, { x: 288, y: 525, w: 80, h: 30, label: "POD" }, { x: 158, y: 295, w: 104, h: 30, label: "BELL" }],
      enemies: [
        { type: "bull", name: "Bear Bull", x: 64, y: 715, side: "left", cycle: 3.4, phase: 0.2, r: 24 },
        { type: "meteor", name: "Flash Crash", x: 195, y: 590, r: 38, cycle: 3.3, phase: 0.2 },
        { type: "saturation", name: "Crowded", x: 285, y: 605, minR: 26, maxR: 86, cycle: 4.0, phase: 2.0 },
        { type: "bull", name: "Margin Call", x: 356, y: 390, side: "right", cycle: 3.1, phase: 1.4, r: 24 },
        { type: "inflation", name: "CPI Spike", x: 210, y: 220, r: 25, maxPrice: "+11.4%", cycle: 3.7, phase: 0.6 },
        { type: "gremlin", name: "Day Trader", x: 300, y: 155, patrol: [[80, 155], [340, 155]], speed: 124, r: 19 }
      ],
      coins: [[95, 960], [320, 960], [210, 810], [115, 530], [315, 455], [210, 360], [105, 195], [315, 225]],
      dips: [[225, 600], [262, 220]]
    },
    {
      id: 8, chapter: 2, name: "Audit Nightmare", subtitle: "Quantum Warden teleports between pads!",
      height: 1180, reward: 2950, bgmMood: "synth",
      theme: { floorA: "#e8e5df", floorB: "#d7d2c7", wall: "#44403c", trim: "#1c1917", accent: "#b91c1c", propType: "irs" },
      chillZones: [{ x: 210, y: 745, w: 110, h: 64, label: "WRITE-OFF" }],
      obstacles: [{ x: 52, y: 920, w: 88, h: 30, label: "FORMS" }, { x: 280, y: 920, w: 88, h: 30, label: "FILING" }, { x: 162, y: 585, w: 96, h: 30, label: "DESK" }, { x: 52, y: 365, w: 82, h: 30, label: "STAMP" }, { x: 286, y: 365, w: 82, h: 30, label: "ARCHIVE" }],
      enemies: [
        { type: "auditor", name: "Tax Auditor", x: 58, y: 845, side: "left", cycle: 3.6, phase: 0, r: 26 },
        { type: "warden", name: "Audit Bot", x: 115, y: 655, ax: 105, ay: 655, bx: 315, by: 655, cycle: 3.1, phase: 0, r: 22 },
        { type: "auditor", name: "IRS Laser", x: 362, y: 495, side: "right", cycle: 3.2, phase: 1.5, r: 26 },
        { type: "rugpull", name: "Fine Notice", x: 145, y: 410, r: 21, cycle: 3.1, phase: 0.4 },
        { type: "auditor", name: "Penalty", x: 58, y: 265, side: "left", cycle: 3.0, phase: 0.9, r: 26 },
        { type: "fomo", name: "Late Fine", x: 295, y: 175, r: 23, speed: 102 }
      ],
      coins: [[210, 995], [105, 800], [315, 800], [210, 665], [120, 520], [310, 445], [210, 320], [115, 165]],
      dips: [[210, 505], [210, 265]]
    },

    // Ch.3: Rooftop Ambitions
    {
      id: 9, chapter: 3, name: "VC Gauntlet", subtitle: "Sharks, Sirens & Creep!",
      height: 1220, reward: 4200, bgmMood: "synth",
      theme: { floorA: "#f2ddd0", floorB: "#e6c8b6", wall: "#5b2a34", trim: "#2d131a", accent: "#f43f5e", propType: "rooftop" },
      chillZones: [{ x: 96, y: 810, w: 94, h: 60, label: "PALM" }, { x: 315, y: 485, w: 94, h: 60, label: "CABANA" }],
      obstacles: [{ x: 162, y: 975, w: 96, h: 30, label: "DECK" }, { x: 256, y: 745, w: 96, h: 30, label: "POOL" }, { x: 64, y: 555, w: 96, h: 30, label: "BAR" }, { x: 158, y: 315, w: 104, h: 30, label: "HELIPAD" }],
      enemies: [
        { type: "shark", name: "VC Shark", cx: 210, cy: 865, rx: 120, ry: 48, speed: 1.55, phase: 0, r: 23 },
        { type: "creep", name: "Creep", x: 130, y: 660, r: 24, pullRadius: 120 },
        { type: "spinner", name: "Equity Spin", x: 285, y: 625, armLen: 78, speed: -1.35, r: 18 },
        { type: "banshee", name: "Burn Rate", x: 110, y: 435, patrol: [[80, 435], [340, 435]], speed: 78, r: 22, coneLen: 135 },
        { type: "bull", name: "Down Round", x: 356, y: 375, side: "right", cycle: 2.9, phase: 0.9, r: 24 },
        { type: "shark", name: "Board Shark", cx: 210, cy: 205, rx: 125, ry: 52, speed: -1.85, phase: 1.5, r: 23 }
      ],
      coins: [[95, 1060], [320, 1060], [210, 910], [115, 735], [310, 560], [120, 495], [315, 295], [210, 145]],
      dips: [[210, 865], [210, 420], [110, 225]]
    },
    {
      id: 10, chapter: 3, name: "The Great Recession", subtitle: "Crack the Dragon with 3 FLEX blasts!",
      height: 920, reward: 6500, bgmMood: "synth", isBoss: true, bossLabel: "RECESSION DRAGON", bossStyle: "crimson",
      theme: { floorA: "#faf3dc", floorB: "#efe2b8", wall: "#3c2f18", trim: "#1c1508", accent: "#eab308", propType: "penthouse" },
      chillZones: [{ x: 96, y: 585, w: 94, h: 66, label: "GOLD RUG" }, { x: 324, y: 585, w: 94, h: 66, label: "GOLD RUG" }],
      obstacles: [{ x: 158, y: 495, w: 104, h: 28, label: "PILLAR" }],
      enemies: [
        { type: "dragon", name: "Recession Dragon", style: "crimson", x: 210, y: 255, r: 44, hp: 3, cycle: 3.6 },
        { type: "fomo", name: "Doom Spark", x: 90, y: 695, r: 20, speed: 84 },
        { type: "saturation", name: "Crash Fog", x: 210, y: 645, minR: 22, maxR: 76, cycle: 4.5, phase: 0.7 }
      ],
      coins: [[100, 770], [320, 770], [210, 560], [110, 405], [310, 405], [150, 325], [270, 325], [210, 145]],
      dips: [[210, 430], [100, 470], [320, 470]],
      heals: [[96, 585], [324, 585]]
    },
    {
      id: 11, chapter: 3, name: "Supply Chain Swamp", subtitle: "Shipping surges & Toll Trolls!",
      height: 1140, reward: 5600, bgmMood: "funk",
      theme: { floorA: "#dfe8ea", floorB: "#ccd8dc", wall: "#2e4756", trim: "#182832", accent: "#0284c7", propType: "warehouse" },
      chillZones: [{ x: 210, y: 740, w: 108, h: 62, label: "DEPOT" }],
      obstacles: [{ x: 52, y: 880, w: 102, h: 32, label: "CRATE A" }, { x: 266, y: 880, w: 102, h: 32, label: "CRATE B" }, { x: 158, y: 615, w: 104, h: 32, label: "CONTAIN" }, { x: 52, y: 375, w: 96, h: 30, label: "DOCK 2" }, { x: 272, y: 375, w: 96, h: 30, label: "CUSTOMS" }],
      enemies: [
        { type: "inflation", name: "Freight", x: 120, y: 790, r: 24, maxPrice: "4x FEE", cycle: 3.7, phase: 0 },
        { type: "troll", name: "Port Troll", x: 300, y: 690, r: 24, cycle: 3.2, phase: 1.0 },
        { type: "slime", name: "Tariff", x: 210, y: 515, patrol: [[75, 515], [345, 515]], speed: 108, r: 22 },
        { type: "saturation", name: "Backorder", x: 210, y: 310, minR: 30, maxR: 106, cycle: 3.8, phase: 0.4 },
        { type: "gremlin", name: "Scalper", x: 115, y: 180, patrol: [[80, 180], [340, 180]], speed: 126, r: 19 }
      ],
      coins: [[210, 960], [100, 670], [320, 600], [210, 440], [100, 260], [320, 260], [210, 140]],
      dips: [[210, 310], [174, 790]]
    },
    {
      id: 12, chapter: 3, name: "Subscription Trap", subtitle: "Dodge auto-renew Sirens & leeches!",
      height: 1180, reward: 6900, bgmMood: "funk",
      theme: { floorA: "#ede4f7", floorB: "#dfd2ee", wall: "#4c1d95", trim: "#2e1065", accent: "#a855f7", propType: "sub" },
      chillZones: [{ x: 96, y: 785, w: 94, h: 60, label: "CANCEL" }, { x: 320, y: 455, w: 94, h: 60, label: "PAUSE" }],
      obstacles: [{ x: 162, y: 920, w: 96, h: 30, label: "POPUP" }, { x: 54, y: 615, w: 90, h: 30, label: "FREE TRIAL" }, { x: 274, y: 615, w: 90, h: 30, label: "TERMS" }, { x: 158, y: 315, w: 104, h: 30, label: "PAYWALL" }],
      enemies: [
        { type: "siren", name: "Auto-Pay", x: 275, y: 810, r: 23, pullRadius: 125 },
        { type: "rugpull", name: "Trial End", x: 125, y: 690, r: 22, cycle: 3.0, phase: 0.3 },
        { type: "creep", name: "Cloud Bill", x: 150, y: 515, r: 24, pullRadius: 125 },
        { type: "banshee", name: "Email Nag", x: 295, y: 385, patrol: [[90, 385], [330, 385]], speed: 80, r: 22, coneLen: 130 },
        { type: "fomo", name: "VIP Upsell", x: 110, y: 205, r: 22, speed: 104 },
        { type: "auditor", name: "Renewal", x: 362, y: 235, side: "right", cycle: 3.0, phase: 0.9, r: 26 }
      ],
      coins: [[95, 990], [320, 990], [210, 740], [210, 560], [110, 440], [315, 290], [210, 140]],
      dips: [[210, 620], [115, 315], [310, 180]]
    },

    // Ch.4: Going Global
    {
      id: 13, chapter: 4, name: "Housing Bubble Bay", subtitle: "Giant bubbles & meteor crashes!",
      height: 1200, reward: 8600, bgmMood: "lofi",
      theme: { floorA: "#e0f2fe", floorB: "#cbe6fa", wall: "#0c4a6e", trim: "#082f49", accent: "#0ea5e9", propType: "housing" },
      chillZones: [{ x: 210, y: 800, w: 110, h: 64, label: "ESCROW" }],
      obstacles: [{ x: 52, y: 950, w: 96, h: 30, label: "HOA" }, { x: 272, y: 950, w: 96, h: 30, label: "OPEN HS" }, { x: 158, y: 650, w: 104, h: 30, label: "BID WAR" }, { x: 52, y: 400, w: 86, h: 30, label: "CONDO" }, { x: 282, y: 400, w: 86, h: 30, label: "MORTG." }],
      enemies: [
        { type: "inflation", name: "Bubble 1", x: 120, y: 870, r: 26, maxPrice: "$1.8M", cycle: 3.6, phase: 0 },
        { type: "landlord", name: "Mega Rent", x: 300, y: 720, r: 29, cycle: 3.3, phase: 1.2 },
        { type: "meteor", name: "Rate Shock", x: 210, y: 520, r: 40, cycle: 3.2, phase: 0.7 },
        { type: "bull", name: "Foreclose", x: 64, y: 330, side: "left", cycle: 2.9, phase: 0.4, r: 24 },
        { type: "landlord", name: "Broker", x: 210, y: 200, r: 28, cycle: 3.1, phase: 1.6 }
      ],
      coins: [[210, 1020], [100, 740], [320, 620], [100, 480], [320, 480], [210, 310], [110, 150]],
      dips: [[210, 520], [295, 290], [66, 870]]
    },
    {
      id: 14, chapter: 4, name: "Algorithm Alley", subtitle: "Sync with Spinners & ignore bait!",
      height: 1220, reward: 10500, bgmMood: "synth",
      theme: { floorA: "#1e293b", floorB: "#172033", wall: "#0f172a", trim: "#020617", accent: "#f43f5e", propType: "algo" },
      chillZones: [{ x: 96, y: 830, w: 94, h: 60, label: "LOG OFF" }, { x: 320, y: 500, w: 94, h: 60, label: "DND" }],
      obstacles: [{ x: 162, y: 980, w: 96, h: 30, label: "FEED" }, { x: 256, y: 740, w: 96, h: 30, label: "REELS" }, { x: 64, y: 540, w: 96, h: 30, label: "VIRAL" }, { x: 158, y: 300, w: 104, h: 30, label: "SHADOW" }],
      enemies: [
        { type: "banshee", name: "Doomscroll", x: 120, y: 900, patrol: [[90, 900], [330, 900]], speed: 78, r: 22, coneLen: 135 },
        { type: "rugpull", name: "Clickbait", x: 145, y: 690, r: 22, cycle: 2.8, phase: 0 },
        { type: "spinner", name: "Algo Wheel", x: 280, y: 615, armLen: 82, speed: 1.45, r: 18 },
        { type: "saturation", name: "Echo Fog", x: 210, y: 425, minR: 30, maxR: 112, cycle: 3.6, phase: 0.8 },
        { type: "drone", name: "Viral Bot", x: 135, y: 235, cx: 210, cy: 230, rx: 115, ry: 22, speed: -2.0, r: 20 }
      ],
      coins: [[95, 1060], [320, 1060], [210, 770], [110, 600], [315, 360], [210, 210], [120, 140]],
      dips: [[210, 425], [315, 680], [262, 210]]
    },
    {
      id: 15, chapter: 4, name: "Luxury Tax Yacht", subtitle: "Sharks, Wardens & Duty Lasers!",
      height: 1240, reward: 12800, bgmMood: "funk",
      theme: { floorA: "#ccfbf1", floorB: "#b3f3e6", wall: "#115e59", trim: "#042f2e", accent: "#0d9488", propType: "yacht" },
      chillZones: [{ x: 210, y: 840, w: 112, h: 62, label: "DECK CHAIR" }],
      obstacles: [{ x: 54, y: 980, w: 96, h: 30, label: "BOW" }, { x: 270, y: 980, w: 96, h: 30, label: "BAR" }, { x: 162, y: 615, w: 96, h: 30, label: "MAST" }, { x: 54, y: 365, w: 90, h: 30, label: "LOUNGE" }, { x: 276, y: 365, w: 90, h: 30, label: "HELI" }],
      enemies: [
        { type: "shark", name: "Tax Shark", cx: 210, cy: 900, rx: 125, ry: 46, speed: 1.7, phase: 0, r: 23 },
        { type: "auditor", name: "Duty Beam", x: 58, y: 745, side: "left", cycle: 3.1, phase: 0.4, r: 26 },
        { type: "siren", name: "Yacht Fee", x: 280, y: 530, r: 24, pullRadius: 128 },
        { type: "warden", name: "Port Guard", x: 110, y: 455, ax: 105, ay: 455, bx: 315, by: 455, cycle: 2.9, phase: 0.8, r: 22 },
        { type: "auditor", name: "Luxury Tax", x: 362, y: 265, side: "right", cycle: 2.8, phase: 1.0, r: 26 },
        { type: "saturation", name: "Sea Mist", x: 145, y: 215, minR: 26, maxR: 92, cycle: 3.6, phase: 0.5 }
      ],
      coins: [[210, 1060], [100, 820], [320, 820], [110, 620], [310, 440], [210, 315], [315, 165]],
      dips: [[210, 900], [140, 520], [285, 220]]
    },
    {
      id: 16, chapter: 4, name: "Central Bank Vault", subtitle: "Rate hikes & Toll Trolls!",
      height: 1260, reward: 15500, bgmMood: "synth",
      theme: { floorA: "#f5f5f4", floorB: "#e7e5e4", wall: "#292524", trim: "#1c1917", accent: "#eab308", propType: "bank" },
      chillZones: [{ x: 96, y: 880, w: 94, h: 60, label: "GOLD" }, { x: 320, y: 545, w: 94, h: 60, label: "RESERVE" }],
      obstacles: [{ x: 158, y: 1020, w: 104, h: 30, label: "DESK" }, { x: 52, y: 715, w: 92, h: 30, label: "BONDS" }, { x: 276, y: 715, w: 92, h: 30, label: "MINT" }, { x: 158, y: 390, w: 104, h: 30, label: "VAULT" }],
      enemies: [
        { type: "bull", name: "Rate Hike", x: 64, y: 940, side: "left", cycle: 2.9, phase: 0, r: 24 },
        { type: "inflation", name: "Hyper CPI", x: 280, y: 800, r: 26, maxPrice: "+18%", cycle: 3.3, phase: 0.7 },
        { type: "bull", name: "QT Bull", x: 356, y: 635, side: "right", cycle: 2.8, phase: 1.3, r: 24 },
        { type: "troll", name: "Vault Fee", x: 145, y: 500, r: 24, cycle: 3.0, phase: 0.2 },
        { type: "inflation", name: "Yield Pop", x: 285, y: 305, r: 26, maxPrice: "7.9%", cycle: 3.2, phase: 1.5 },
        { type: "auditor", name: "Fed Scan", x: 58, y: 215, side: "left", cycle: 2.7, phase: 0.3, r: 26 }
      ],
      coins: [[95, 1100], [320, 1100], [210, 860], [210, 625], [100, 420], [320, 220], [210, 140]],
      dips: [[196, 500], [234, 305], [210, 770]]
    },

    // Ch.5: Sovereign Mogul
    {
      id: 17, chapter: 5, name: "Black Swan Blvd", subtitle: "Sudden meteors & sharp lasers!",
      height: 1260, reward: 19000, bgmMood: "synth",
      theme: { floorA: "#27272a", floorB: "#1f1f23", wall: "#09090b", trim: "#000000", accent: "#facc15", propType: "blackswan" },
      chillZones: [{ x: 210, y: 855, w: 108, h: 62, label: "HEDGE" }, { x: 210, y: 455, w: 108, h: 62, label: "CASH" }],
      obstacles: [{ x: 52, y: 990, w: 96, h: 30, label: "GATE" }, { x: 272, y: 990, w: 96, h: 30, label: "BARRIER" }, { x: 52, y: 630, w: 96, h: 30, label: "WALL" }, { x: 272, y: 630, w: 96, h: 30, label: "WALL" }, { x: 158, y: 275, w: 104, h: 30, label: "SPIRE" }],
      enemies: [
        { type: "shark", name: "Swan Shark", cx: 210, cy: 920, rx: 130, ry: 46, speed: 2.0, phase: 0, r: 23 },
        { type: "auditor", name: "Red Laser", x: 58, y: 745, side: "left", cycle: 2.7, phase: 0, r: 26 },
        { type: "meteor", name: "Swan Crash", x: 145, y: 545, r: 40, cycle: 2.8, phase: 0.4 },
        { type: "rugpull", name: "Crash Trap", x: 275, y: 545, r: 22, cycle: 2.6, phase: 1.5 },
        { type: "bull", name: "Panic Bull", x: 356, y: 360, side: "right", cycle: 2.6, phase: 0.8, r: 24 },
        { type: "auditor", name: "Margin Beam", x: 362, y: 210, side: "right", cycle: 2.7, phase: 1.2, r: 26 }
      ],
      coins: [[210, 1080], [95, 810], [325, 810], [210, 680], [95, 420], [325, 420], [210, 145]],
      dips: [[210, 920], [210, 545], [210, 210]]
    },
    {
      id: 18, chapter: 5, name: "Debt Citadel", subtitle: "Twin Golems & Quantum Wardens!",
      height: 1280, reward: 23500, bgmMood: "synth",
      theme: { floorA: "#fee2e2", floorB: "#fecaca", wall: "#7f1d1d", trim: "#450a0a", accent: "#dc2626", propType: "citadel" },
      chillZones: [{ x: 96, y: 895, w: 94, h: 60, label: "SAFE" }, { x: 320, y: 525, w: 94, h: 60, label: "OASIS" }],
      obstacles: [{ x: 158, y: 1030, w: 104, h: 30, label: "GATE" }, { x: 52, y: 720, w: 94, h: 30, label: "PILLAR" }, { x: 274, y: 720, w: 94, h: 30, label: "PILLAR" }, { x: 158, y: 360, w: 104, h: 30, label: "THRONE" }],
      enemies: [
        { type: "landlord", name: "Debt King", x: 210, y: 940, r: 30, cycle: 3.1, phase: 0 },
        { type: "banshee", name: "Burnout", x: 120, y: 815, patrol: [[85, 815], [335, 815]], speed: 84, r: 22, coneLen: 140 },
        { type: "bull", name: "Left Bull", x: 64, y: 635, side: "left", cycle: 2.7, phase: 0.4, r: 24 },
        { type: "bull", name: "Right Bull", x: 356, y: 585, side: "right", cycle: 2.7, phase: 1.6, r: 24 },
        { type: "warden", name: "Jailer", x: 135, y: 425, ax: 105, ay: 425, bx: 315, by: 425, cycle: 2.7, phase: 0.5, r: 23 },
        { type: "inflation", name: "Mega Tax", x: 290, y: 245, r: 27, maxPrice: "65%", cycle: 3.2, phase: 0.3 }
      ],
      coins: [[95, 1110], [320, 1110], [210, 860], [210, 660], [100, 480], [315, 310], [210, 145]],
      dips: [[264, 940], [135, 425], [236, 245]]
    },
    {
      id: 19, chapter: 5, name: "Monopolist Tower", subtitle: "All-star gauntlet before Crash Sovereign!",
      height: 1300, reward: 29000, bgmMood: "synth",
      theme: { floorA: "#fef9c3", floorB: "#fef08a", wall: "#713f12", trim: "#422006", accent: "#eab308", propType: "monopoly" },
      chillZones: [{ x: 210, y: 900, w: 110, h: 62, label: "CALM" }, { x: 210, y: 495, w: 110, h: 62, label: "CALM" }],
      obstacles: [{ x: 52, y: 1050, w: 96, h: 30, label: "GOLD" }, { x: 272, y: 1050, w: 96, h: 30, label: "GOLD" }, { x: 158, y: 710, w: 104, h: 30, label: "STATUE" }, { x: 52, y: 345, w: 96, h: 30, label: "CROWN" }, { x: 272, y: 345, w: 96, h: 30, label: "SCEPTER" }],
      enemies: [
        { type: "saturation", name: "Monopoly", x: 120, y: 960, minR: 28, maxR: 100, cycle: 3.4, phase: 0 },
        { type: "spinner", name: "Board Wheel", x: 290, y: 950, armLen: 76, speed: 1.5, r: 18 },
        { type: "siren", name: "Lifestyle", x: 135, y: 790, r: 24, pullRadius: 125 },
        { type: "shark", name: "Antitrust", cx: 210, cy: 615, rx: 130, ry: 48, speed: 2.1, phase: 0.4, r: 23 },
        { type: "banshee", name: "PR Spin", x: 310, y: 415, patrol: [[85, 415], [335, 415]], speed: 88, r: 22, coneLen: 140 },
        { type: "auditor", name: "SEC Beam", x: 58, y: 265, side: "left", cycle: 2.6, phase: 0.7, r: 26 }
      ],
      coins: [[210, 1130], [95, 860], [325, 860], [210, 620], [100, 420], [320, 420], [210, 150]],
      dips: [[120, 960], [210, 615], [210, 265]]
    },
    {
      id: 20, chapter: 5, name: "Crash Sovereign", subtitle: "BOSS: Hit with 5 FLEX blasts!",
      height: 980, reward: 42000, bgmMood: "synth", isBoss: true, bossLabel: "CRASH SOVEREIGN", bossStyle: "obsidian",
      theme: { floorA: "#1e1b4b", floorB: "#17143a", wall: "#09071a", trim: "#04030d", accent: "#facc15", propType: "orbital" },
      chillZones: [{ x: 92, y: 635, w: 94, h: 66, label: "ZEN PAD" }, { x: 328, y: 635, w: 94, h: 66, label: "ZEN PAD" }],
      obstacles: [{ x: 158, y: 525, w: 104, h: 28, label: "CORE" }],
      enemies: [
        { type: "dragon", name: "Crash Sovereign", style: "obsidian", x: 210, y: 265, r: 46, hp: 5, cycle: 3.1 },
        { type: "drone", name: "Orbit Bot", cx: 210, cy: 465, rx: 128, ry: 44, speed: 1.9, r: 21 },
        { type: "saturation", name: "Crash Fog", x: 210, y: 700, minR: 24, maxR: 84, cycle: 4.0, phase: 0.7 }
      ],
      coins: [[100, 820], [320, 820], [210, 600], [110, 420], [310, 420], [150, 340], [270, 340], [210, 145]],
      dips: [[210, 465], [96, 515], [324, 515]],
      heals: [[92, 635], [328, 635]]
    },

    // ---- CHAPTER 6: SILICON ORBIT (NEW!) ----
    {
      id: 21, chapter: 6, name: "AI Hype Canyon", subtitle: "Hype Drones swarm when you rush!",
      height: 1180, reward: 52000, bgmMood: "synth",
      theme: { floorA: "#ecfeff", floorB: "#cffafe", wall: "#155e75", trim: "#083344", accent: "#06b6d4", propType: "silicon" },
      chillZones: [{ x: 210, y: 785, w: 108, h: 62, label: "SANDBOX" }],
      obstacles: [{ x: 52, y: 920, w: 92, h: 30, label: "GPU A" }, { x: 276, y: 920, w: 92, h: 30, label: "GPU B" }, { x: 158, y: 605, w: 104, h: 30, label: "PROMPT" }, { x: 52, y: 345, w: 90, h: 30, label: "LAB" }, { x: 278, y: 345, w: 90, h: 30, label: "MODEL" }],
      enemies: [
        { type: "drone", name: "AI Hype", cx: 210, cy: 860, rx: 120, ry: 32, speed: 2.1, r: 21 },
        { type: "drone", name: "Auto Bot", cx: 210, cy: 700, rx: 120, ry: 32, speed: -2.0, r: 21 },
        { type: "siren", name: "Seed Round", x: 135, y: 490, r: 23, pullRadius: 125 },
        { type: "spinner", name: "Token Spin", x: 295, y: 470, armLen: 80, speed: 1.55, r: 18 },
        { type: "warden", name: "Eval Bot", x: 120, y: 215, ax: 100, ay: 215, bx: 320, by: 215, cycle: 2.6, phase: 0, r: 22 }
      ],
      coins: [[95, 1020], [320, 1020], [210, 680], [105, 420], [315, 290], [210, 150]],
      dips: [[210, 860], [210, 480], [210, 215]]
    },
    {
      id: 22, chapter: 6, name: "Server Meltdown", subtitle: "Dodging thermal meteors & fog!",
      height: 1220, reward: 64000, bgmMood: "funk",
      theme: { floorA: "#3b1d1e", floorB: "#2e1516", wall: "#1a0a0b", trim: "#0d0405", accent: "#f97316", propType: "server" },
      chillZones: [{ x: 96, y: 840, w: 94, h: 60, label: "COOLANT" }, { x: 320, y: 490, w: 94, h: 60, label: "FAN" }],
      obstacles: [{ x: 162, y: 970, w: 96, h: 30, label: "RACK 1" }, { x: 256, y: 720, w: 96, h: 30, label: "RACK 2" }, { x: 64, y: 525, w: 96, h: 30, label: "RACK 3" }, { x: 158, y: 295, w: 104, h: 30, label: "BACKUP" }],
      enemies: [
        { type: "meteor", name: "Overheat", x: 135, y: 890, r: 40, cycle: 2.8, phase: 0 },
        { type: "meteor", name: "Crash Spike", x: 295, y: 635, r: 42, cycle: 2.9, phase: 1.2 },
        { type: "inflation", name: "Cloud Bill", x: 135, y: 615, r: 26, maxPrice: "$99K", cycle: 3.1, phase: 0.5 },
        { type: "auditor", name: "Firewall", x: 58, y: 395, side: "left", cycle: 2.6, phase: 0.6, r: 26 },
        { type: "drone", name: "Patch Bot", cx: 210, cy: 205, rx: 120, ry: 28, speed: 2.2, r: 21 }
      ],
      coins: [[95, 1060], [320, 1060], [210, 770], [115, 440], [310, 340], [210, 145]],
      dips: [[210, 635], [140, 395], [290, 205]]
    },
    {
      id: 23, chapter: 6, name: "Patent War Plaza", subtitle: "Toll Trolls lock every lane!",
      height: 1240, reward: 78000, bgmMood: "synth",
      theme: { floorA: "#f1f5f9", floorB: "#e2e8f0", wall: "#334155", trim: "#0f172a", accent: "#6366f1", propType: "patent" },
      chillZones: [{ x: 210, y: 825, w: 110, h: 62, label: "OPEN SRC" }],
      obstacles: [{ x: 52, y: 970, w: 96, h: 30, label: "CLAIM A" }, { x: 272, y: 970, w: 96, h: 30, label: "CLAIM B" }, { x: 158, y: 645, w: 104, h: 30, label: "COURT" }, { x: 52, y: 365, w: 90, h: 30, label: "BRIEF" }, { x: 278, y: 365, w: 90, h: 30, label: "FILING" }],
      enemies: [
        { type: "troll", name: "Patent 1", x: 120, y: 880, r: 24, cycle: 2.9, phase: 0 },
        { type: "troll", name: "Patent 2", x: 300, y: 745, r: 24, cycle: 2.9, phase: 1.4 },
        { type: "warden", name: "Lawyer", x: 120, y: 540, ax: 100, ay: 540, bx: 320, by: 540, cycle: 2.7, phase: 0.4, r: 23 },
        { type: "bull", name: "Lawsuit", x: 356, y: 420, side: "right", cycle: 2.6, phase: 0.8, r: 24 },
        { type: "troll", name: "Royalty", x: 210, y: 225, r: 25, cycle: 2.8, phase: 0.9 }
      ],
      coins: [[210, 1060], [100, 740], [320, 620], [210, 460], [110, 290], [310, 290], [210, 145]],
      dips: [[210, 880], [210, 540], [264, 225]]
    },
    {
      id: 24, chapter: 6, name: "Space Launchpad", subtitle: "Blast past the orbital gauntlets!",
      height: 1260, reward: 96000, bgmMood: "synth",
      theme: { floorA: "#1e293b", floorB: "#0f172a", wall: "#020617", trim: "#000000", accent: "#38bdf8", propType: "launchpad" },
      chillZones: [{ x: 96, y: 885, w: 94, h: 60, label: "POD 1" }, { x: 320, y: 525, w: 94, h: 60, label: "POD 2" }],
      obstacles: [{ x: 158, y: 1020, w: 104, h: 30, label: "FUEL" }, { x: 52, y: 715, w: 92, h: 30, label: "TOWER" }, { x: 276, y: 715, w: 92, h: 30, label: "BLAST" }, { x: 158, y: 365, w: 104, h: 30, label: "BAY" }],
      enemies: [
        { type: "meteor", name: "Debris", x: 120, y: 940, r: 40, cycle: 2.7, phase: 0.2 },
        { type: "drone", name: "Radar", cx: 210, cy: 800, rx: 128, ry: 28, speed: 2.3, r: 21 },
        { type: "spinner", name: "Turbine", x: 210, y: 615, armLen: 88, speed: -1.65, r: 19 },
        { type: "bull", name: "Thruster", x: 64, y: 455, side: "left", cycle: 2.5, phase: 0.5, r: 24 },
        { type: "saturation", name: "Exhaust", x: 210, y: 245, minR: 30, maxR: 108, cycle: 3.3, phase: 0.8 },
        { type: "fomo", name: "Orbit Hype", x: 315, y: 195, r: 22, speed: 122 }
      ],
      coins: [[95, 1110], [320, 1110], [210, 860], [210, 690], [100, 390], [320, 390], [210, 145]],
      dips: [[150, 615], [210, 245], [305, 800]]
    },

    // ---- CHAPTER 7: MOONBASE MARKETS (NEW!) ----
    {
      id: 25, chapter: 7, name: "Lunar Exchange", subtitle: "Zero-G spinners & moon taxes!",
      height: 1260, reward: 118000, bgmMood: "lofi",
      theme: { floorA: "#e5e7eb", floorB: "#d1d5db", wall: "#374151", trim: "#111827", accent: "#a78bfa", propType: "lunar" },
      chillZones: [{ x: 210, y: 840, w: 110, h: 62, label: "CRATER" }],
      obstacles: [{ x: 52, y: 985, w: 96, h: 30, label: "ROVER" }, { x: 272, y: 985, w: 96, h: 30, label: "BASE" }, { x: 158, y: 635, w: 104, h: 30, label: "DOME" }, { x: 52, y: 365, w: 90, h: 30, label: "OXYGEN" }, { x: 278, y: 365, w: 90, h: 30, label: "FLAG" }],
      enemies: [
        { type: "spinner", name: "Moon Ring", x: 130, y: 900, armLen: 76, speed: 1.55, r: 18 },
        { type: "warden", name: "Lunar Bot", x: 280, y: 745, ax: 110, ay: 745, bx: 310, by: 745, cycle: 2.6, phase: 0.4, r: 22 },
        { type: "meteor", name: "Moon Rock", x: 210, y: 525, r: 42, cycle: 2.7, phase: 0.8 },
        { type: "drone", name: "Rover Tax", cx: 210, cy: 265, rx: 125, ry: 34, speed: 2.35, r: 21 },
        { type: "landlord", name: "O2 Rent", x: 210, y: 190, r: 28, cycle: 2.8, phase: 1.1 }
      ],
      coins: [[210, 1070], [100, 740], [320, 620], [100, 440], [320, 440], [210, 290], [210, 145]],
      dips: [[210, 525], [210, 265], [186, 900]]
    },
    {
      id: 26, chapter: 7, name: "Asteroid Mining", subtitle: "Dodge falling rocks & claim ores!",
      height: 1280, reward: 145000, bgmMood: "funk",
      theme: { floorA: "#292524", floorB: "#1c1917", wall: "#0c0a09", trim: "#000000", accent: "#f59e0b", propType: "asteroid" },
      chillZones: [{ x: 96, y: 890, w: 94, h: 60, label: "ORE BAY" }, { x: 320, y: 500, w: 94, h: 60, label: "SHIELD" }],
      obstacles: [{ x: 162, y: 1020, w: 96, h: 30, label: "RIG" }, { x: 256, y: 740, w: 96, h: 30, label: "ROCK" }, { x: 64, y: 520, w: 96, h: 30, label: "ROCK" }, { x: 158, y: 285, w: 104, h: 30, label: "SMELT" }],
      enemies: [
        { type: "meteor", name: "Meteor 1", x: 115, y: 940, r: 42, cycle: 2.5, phase: 0 },
        { type: "meteor", name: "Meteor 2", x: 295, y: 820, r: 42, cycle: 2.5, phase: 1.0 },
        { type: "shark", name: "Ore Shark", cx: 210, cy: 625, rx: 130, ry: 44, speed: 2.2, phase: 0, r: 23 },
        { type: "meteor", name: "Meteor 3", x: 135, y: 400, r: 42, cycle: 2.6, phase: 0.6 },
        { type: "auditor", name: "Space Tax", x: 362, y: 210, side: "right", cycle: 2.5, phase: 0.4, r: 26 },
        { type: "drone", name: "Drone X", cx: 180, cy: 205, rx: 90, ry: 22, speed: -2.4, r: 21 }
      ],
      coins: [[95, 1110], [320, 1110], [210, 860], [210, 625], [100, 340], [320, 340], [210, 145]],
      dips: [[160, 625], [135, 400], [295, 820]]
    },
    {
      id: 27, chapter: 7, name: "Zero-G Casino", subtitle: "Sirens & Roulettes test your Zen!",
      height: 1280, reward: 178000, bgmMood: "funk",
      theme: { floorA: "#311b47", floorB: "#261338", wall: "#160a21", trim: "#0a0410", accent: "#facc15", propType: "casino" },
      chillZones: [{ x: 210, y: 845, w: 112, h: 62, label: "FOLD" }, { x: 210, y: 455, w: 112, h: 62, label: "WALK AWAY" }],
      obstacles: [{ x: 52, y: 985, w: 96, h: 30, label: "SLOTS" }, { x: 272, y: 985, w: 96, h: 30, label: "VIP" }, { x: 52, y: 635, w: 92, h: 30, label: "CHIPS" }, { x: 276, y: 635, w: 92, h: 30, label: "HOUSE" }],
      enemies: [
        { type: "siren", name: "Jackpot", x: 120, y: 910, r: 24, pullRadius: 125 },
        { type: "spinner", name: "Roulette", x: 210, y: 710, armLen: 92, speed: 1.7, r: 19 },
        { type: "rugpull", name: "Rigged", x: 145, y: 540, r: 22, cycle: 2.5, phase: 0.3 },
        { type: "rugpull", name: "All In!", x: 275, y: 540, r: 22, cycle: 2.5, phase: 1.3 },
        { type: "spinner", name: "Wheel 2", x: 210, y: 270, armLen: 92, speed: -1.75, r: 19 },
        { type: "siren", name: "High Roll", x: 320, y: 215, r: 23, pullRadius: 120 }
      ],
      coins: [[210, 1080], [95, 810], [325, 810], [210, 610], [95, 360], [325, 360], [210, 145]],
      dips: [[148, 710], [210, 540], [272, 270]]
    },
    {
      id: 28, chapter: 7, name: "Mars Tax Colony", subtitle: "Red dust, lasers & angry Landlords!",
      height: 1300, reward: 220000, bgmMood: "synth",
      theme: { floorA: "#fde4d4", floorB: "#f6cbb2", wall: "#9a3412", trim: "#431407", accent: "#ea580c", propType: "mars" },
      chillZones: [{ x: 96, y: 915, w: 94, h: 60, label: "SHELTER" }, { x: 320, y: 525, w: 94, h: 60, label: "BIODOME" }],
      obstacles: [{ x: 158, y: 1050, w: 104, h: 30, label: "AIRLOCK" }, { x: 52, y: 745, w: 96, h: 30, label: "SOLAR" }, { x: 272, y: 745, w: 96, h: 30, label: "HAB" }, { x: 158, y: 365, w: 104, h: 30, label: "SENATE" }],
      enemies: [
        { type: "landlord", name: "Mars Rent", x: 210, y: 965, r: 30, cycle: 2.9, phase: 0 },
        { type: "auditor", name: "Red IRS", x: 58, y: 830, side: "left", cycle: 2.5, phase: 0.4, r: 26 },
        { type: "warden", name: "Dust Bot", x: 120, y: 650, ax: 100, ay: 650, bx: 320, by: 650, cycle: 2.5, phase: 0.8, r: 23 },
        { type: "bull", name: "Dust Bull", x: 356, y: 455, side: "right", cycle: 2.4, phase: 0.3, r: 24 },
        { type: "troll", name: "Air Toll", x: 145, y: 275, r: 25, cycle: 2.6, phase: 0.5 },
        { type: "meteor", name: "Storm", x: 295, y: 225, r: 42, cycle: 2.6, phase: 1.2 }
      ],
      coins: [[95, 1130], [320, 1130], [210, 880], [210, 680], [100, 460], [315, 310], [210, 145]],
      dips: [[266, 965], [210, 650], [295, 225]]
    },

    // ---- CHAPTER 8: GALACTIC RESERVE (NEW!) ----
    {
      id: 29, chapter: 8, name: "Dyson Ring Plaza", subtitle: "Energy rings & hyper inflation!",
      height: 1300, reward: 270000, bgmMood: "synth",
      theme: { floorA: "#164e63", floorB: "#0e3a4a", wall: "#082f49", trim: "#020617", accent: "#facc15", propType: "dyson" },
      chillZones: [{ x: 210, y: 900, w: 112, h: 62, label: "SOLAR ZEN" }],
      obstacles: [{ x: 52, y: 1040, w: 96, h: 30, label: "ARRAY" }, { x: 272, y: 1040, w: 96, h: 30, label: "ARRAY" }, { x: 158, y: 690, w: 104, h: 30, label: "PRISM" }, { x: 52, y: 345, w: 96, h: 30, label: "NODE" }, { x: 272, y: 345, w: 96, h: 30, label: "NODE" }],
      enemies: [
        { type: "spinner", name: "Star Ring", x: 130, y: 965, armLen: 80, speed: 1.8, r: 19 },
        { type: "drone", name: "Sun Drone", cx: 290, cy: 825, rx: 95, ry: 28, speed: -2.4, r: 21 },
        { type: "inflation", name: "Star Price", x: 210, y: 585, r: 27, maxPrice: "999%", cycle: 3.0, phase: 0.4 },
        { type: "auditor", name: "Ray Audit", x: 58, y: 455, side: "left", cycle: 2.4, phase: 0.2, r: 26 },
        { type: "spinner", name: "Core Spin", x: 210, y: 245, armLen: 92, speed: 1.85, r: 19 }
      ],
      coins: [[210, 1130], [95, 860], [325, 860], [210, 620], [100, 410], [320, 410], [210, 150]],
      dips: [[264, 585], [148, 245], [186, 965]]
    },
    {
      id: 30, chapter: 8, name: "Time-Travel Hedge", subtitle: "Past, present & future charges!",
      height: 1300, reward: 330000, bgmMood: "synth",
      theme: { floorA: "#ede9fe", floorB: "#ddd6fe", wall: "#4c1d95", trim: "#1e1b4b", accent: "#a855f7", propType: "chrono" },
      chillZones: [{ x: 96, y: 910, w: 94, h: 60, label: "PAUSE" }, { x: 320, y: 515, w: 94, h: 60, label: "REWIND" }],
      obstacles: [{ x: 158, y: 1050, w: 104, h: 30, label: "CLOCK" }, { x: 52, y: 745, w: 96, h: 30, label: "1929" }, { x: 272, y: 745, w: 96, h: 30, label: "2008" }, { x: 158, y: 365, w: 104, h: 30, label: "FUTURE" }],
      enemies: [
        { type: "warden", name: "Chrono 1", x: 115, y: 965, ax: 100, ay: 965, bx: 320, by: 965, cycle: 2.3, phase: 0, r: 23 },
        { type: "bull", name: "1929 Bull", x: 64, y: 830, side: "left", cycle: 2.4, phase: 0.2, r: 24 },
        { type: "meteor", name: "Bubble Pop", x: 210, y: 635, r: 44, cycle: 2.4, phase: 0.8 },
        { type: "warden", name: "Chrono 2", x: 305, y: 445, ax: 320, ay: 445, bx: 100, by: 445, cycle: 2.3, phase: 1.0, r: 23 },
        { type: "bull", name: "2029 Bull", x: 356, y: 270, side: "right", cycle: 2.4, phase: 0.7, r: 24 },
        { type: "fomo", name: "Paradox", x: 115, y: 185, r: 23, speed: 126 }
      ],
      coins: [[95, 1130], [320, 1130], [210, 880], [210, 635], [100, 440], [315, 310], [210, 145]],
      dips: [[210, 965], [262, 635], [210, 270]]
    },
    {
      id: 31, chapter: 8, name: "Multiverse Audit", subtitle: "Every monster at maximum swagger!",
      height: 1320, reward: 410000, bgmMood: "synth",
      theme: { floorA: "#1f2937", floorB: "#111827", wall: "#030712", trim: "#000000", accent: "#ec4899", propType: "multiverse" },
      chillZones: [{ x: 210, y: 920, w: 112, h: 62, label: "SAFE ZONE" }, { x: 210, y: 500, w: 112, h: 62, label: "SAFE ZONE" }],
      obstacles: [{ x: 52, y: 1070, w: 96, h: 30, label: "RIFT A" }, { x: 272, y: 1070, w: 96, h: 30, label: "RIFT B" }, { x: 158, y: 710, w: 104, h: 30, label: "NEXUS" }, { x: 52, y: 345, w: 96, h: 30, label: "GATE A" }, { x: 272, y: 345, w: 96, h: 30, label: "GATE B" }],
      enemies: [
        { type: "troll", name: "Omni Troll", x: 120, y: 980, r: 25, cycle: 2.6, phase: 0 },
        { type: "siren", name: "Meta Siren", x: 300, y: 980, r: 24, pullRadius: 125 },
        { type: "auditor", name: "Omni IRS", x: 58, y: 810, side: "left", cycle: 2.4, phase: 0.4, r: 26 },
        { type: "spinner", name: "Rift Spin", x: 210, y: 615, armLen: 92, speed: 1.9, r: 19 },
        { type: "meteor", name: "Big Bang", x: 145, y: 410, r: 42, cycle: 2.4, phase: 0.6 },
        { type: "warden", name: "Judge", x: 285, y: 245, ax: 105, ay: 245, bx: 315, by: 245, cycle: 2.3, phase: 0.3, r: 23 }
      ],
      coins: [[210, 1150], [95, 880], [325, 880], [150, 615], [100, 390], [320, 390], [210, 150]],
      dips: [[210, 980], [270, 615], [210, 245]]
    },
    {
      id: 32, chapter: 8, name: "Cosmic Inflation", subtitle: "COSMIC BOSS • Land 7 FLEX blasts!",
      height: 1020, reward: 1000000, bgmMood: "synth", isBoss: true, bossLabel: "COSMIC INFLATION", bossStyle: "cosmic",
      theme: { floorA: "#0f0c29", floorB: "#1a1446", wall: "#060414", trim: "#000000", accent: "#f43f5e", propType: "cosmic" },
      chillZones: [{ x: 90, y: 675, w: 96, h: 66, label: "STAR RUG" }, { x: 330, y: 675, w: 96, h: 66, label: "STAR RUG" }],
      obstacles: [{ x: 158, y: 555, w: 104, h: 28, label: "CORE" }],
      enemies: [
        { type: "dragon", name: "Cosmic Inflation", style: "cosmic", x: 210, y: 265, r: 48, hp: 7, cycle: 2.7 },
        { type: "drone", name: "Star Bot", cx: 210, cy: 485, rx: 132, ry: 44, speed: 2.3, r: 21 },
        { type: "spinner", name: "Nebula", x: 210, y: 745, armLen: 72, speed: 1.5, r: 18 },
        { type: "meteor", name: "Nova", x: 210, y: 420, r: 36, cycle: 3.0, phase: 0.9 }
      ],
      coins: [[100, 860], [320, 860], [210, 630], [110, 440], [310, 440], [150, 340], [270, 340], [210, 145]],
      dips: [[210, 485], [96, 540], [324, 540]],
      heals: [[90, 675], [330, 675]]
    }
  ];

  // The refund trail. Each row is placed by hand in world space, with the
  // spawn at height - 72 and the vault at y=74. Stalls use centre coordinates.
  const districts = {
    arcade:  ['#423550', '#2a283f', '#703b53', '#251932', '#ffb459'],
    skyport: ['#f3e1bf', '#e2c89e', '#506578', '#293b4e', '#b45b28'],
    reef:    ['#255362', '#143944', '#24454f', '#0d2635', '#76e2bb'],
    relay:   ['#262d55', '#161837', '#35364d', '#101025', '#f9bf50'],
    clocktower: ['#f7dfb3', '#d8a267', '#205653', '#243338', '#b34d2e'],
    aurora:  ['#30527b', '#18294a', '#285e73', '#132740', '#8cf6d9']
  };
  function district(propType) {
    const [floorA, floorB, wall, trim, accent] = districts[propType];
    return { floorA, floorB, wall, trim, accent, propType };
  }
  const stall = (x, y, label, w = 100) => ({ x: x - w / 2, y: y - 15, w, h: 30, label });
  const rest = (x, y, label) => ({ x, y, w: 94, h: 62, label });
  const foe = (type, name, x, y, r, stats = {}) => ({ type, name, x, y, r, ...stats });
  const wheel = (name, x, y, armLen, speed) => foe('spinner', name, x, y, 18, { armLen, speed });
  const orbit = (type, name, cx, cy, rx, ry, speed) =>
    foe(type, name, cx + rx, cy, 21, { cx, cy, rx, ry, speed });
  const shot = (name, x, y, phase = 0) => foe('troll', name, x, y, 23, { cycle: 2.8, phase });
  const dragon = (name, style, hp, cycle) => foe('dragon', name, 210, 260, 46, { style, hp, cycle });
  const raider = (type, name, x, y) => foe(type, name, x, y, 20, { cycle: 3, extra: true });
  const broadside = (type, name, side, y, phase = 0) =>
    foe(type, name, side === 'left' ? 52 : 368, y, 24, { side, cycle: 2.8, phase });

  LEVELS.push(
    // 9. Borrow Zen from a lantern, duck behind cabinets, then read a feint.
    {
      id: 33, chapter: 9, name: "Lantern Row", subtitle: "Follow the lit lane to refill Zen.",
      theme: district('arcade'), trap: 'LANTERN LANE', height: 1130, reward: 540000, bgmMood: "funk",
      obstacles: [stall(210, 860, 'TOKENS', 126), stall(94, 625, 'NOODLES'), stall(326, 625, 'TEA'), stall(210, 370, 'CHANGE')],
      chillZones: [rest(100, 740, 'STOOL'), rest(320, 470, 'TEA BREAK')],
      enemies: [
        foe('gremlin', 'Coin Slot', 100, 936, 20, { patrol: [[100,936],[320,936]], speed: 99 }),
        foe('landlord', 'Cart Rent', 305, 765, 28, { cycle: 3.6 }),
        wheel('Prize Wheel', 164, 510, 75, 1.55),
        raider('influencer', 'Free Spins', 98, 285),
        shot('Coin Return', 312, 213, 0.35)
      ],
      coins: [[110,980],[310,980],[318,690],[208,592],[92,502],[315,368],[212,224],[210,139]],
      dips: [[206,760],[226,505],[106,355]], heals: [[100,740]]
    },
    {
      id: 34, chapter: 9, name: "Penny Arcade", subtitle: "Use the cabinets for cover. Return a shot to stop the split.",
      theme: district('arcade'), trap: 'BURNER LLC', height: 1190, reward: 600000, bgmMood: "funk",
      obstacles: [stall(116, 963, 'CLAW'), stall(302, 799, 'PINBALL', 130), stall(95, 419, 'PRIZES'), stall(318, 315, 'SKEE BALL')],
      chillZones: [rest(94, 820, 'BENCH'), rest(324, 423, 'SODA')],
      enemies: [
        raider('fragment', 'Penny Stock', 301, 973),
        shot('Insert Coin', 104, 704),
        broadside('bull', 'Tilt!', 'right', 548),
        shot('Try Again', 300, 484, 0.6),
        foe('warden', 'Extra Ball', 130, 251, 22, { ax: 130, ay: 251, bx: 290, by: 209, cycle: 2.9 })
      ],
      coins: [[273,1032],[210,898],[110,881],[98,619],[324,586],[204,440],[212,294],[210,145]],
      dips: [[198,790],[210,552],[98,275]], heals: [[324,423]]
    },
    {
      id: 35, chapter: 9, name: "The Hype Train", subtitle: "Watch the final glint. Parry the lender to break its links.",
      theme: district('arcade'), trap: 'LANTERN LANE', height: 1310, reward: 680000, bgmMood: "synth",
      obstacles: [stall(210, 1100, 'TICKETS', 148), stall(310, 855, 'SOLD OUT', 120), stall(116, 668, 'SNACKS', 124), stall(210, 422, 'STAGE', 152)],
      chillZones: [rest(98, 882, 'LOUNGE'), rest(322, 551, 'BACKSTAGE')],
      enemies: [
        raider('influencer', 'Front Row', 312, 1034),
        raider('syndicate', 'Ticket Fund', 176, 977),
        foe('siren', 'Presale', 126, 764, 22, { pullRadius: 105 }),
        raider('influencer', 'VIP Upgrade', 295, 675),
        broadside('auditor', 'Ticket Scan', 'left', 508),
        foe('landlord', 'Box Office', 220, 263, 30, { cycle: 3.4 })
      ],
      coins: [[210,1170],[95,1060],[315,956],[192,834],[273,741],[210,575],[96,449],[318,349],[211,155]],
      dips: [[218,978],[212,671],[122,280]], heals: [[98,882],[322,551]]
    },
    {
      id: 36, chapter: 9, name: "House of Tokens", subtitle: "Refill Zen in the lantern light. Land five Flex blasts.",
      theme: district('arcade'), trap: 'LANTERN LANE', height: 980, reward: 1100000, bgmMood: "synth",
      isBoss: true, bossLabel: "TOKEN KING", bossStyle: "lantern",
      obstacles: [stall(202, 680, 'ARCADE', 128), stall(91, 425, 'CASH IN', 86), stall(329, 425, 'CASH OUT', 86)],
      chillZones: [rest(99, 555, 'RAMEN'), rest(321, 555, 'TEA')],
      enemies: [
        dragon('Token King', 'lantern', 5, 3.5),
        wheel('Jackpot', 210, 794, 75, 1.45),
        raider('influencer', 'Pay to Win', 210, 497)
      ],
      coins: [[100,815],[320,815],[96,649],[324,649],[207,425],[96,347],[324,347],[210,137]],
      dips: [[210,595],[155,360],[265,360]], heals: [[99,555],[321,555]]
    },

    // 10. The central updraft is a shortcut. The side routes offer refuge.
    {
      id: 37, chapter: 10, name: "Lift Dividend", subtitle: "Ride the centre gust. Step off for a breather.",
      theme: district('skyport'), trap: 'JET STREAM', height: 1270, reward: 750000, bgmMood: "lofi",
      obstacles: [stall(100, 1030, 'BAG DROP'), stall(320, 835, 'FUEL'), stall(100, 620, 'TOWER'), stall(320, 400, 'FIRST')],
      chillZones: [rest(320, 958, 'LOUNGE'), rest(96, 473, 'BALCONY')],
      enemies: [
        orbit('drone', 'Cabin Bag', 212, 946, 104, 36, 1.95),
        broadside('bull', 'Last Call', 'left', 770),
        foe('meteor', 'Air Pocket', 213, 540, 39, { cycle: 3.1, phase: 0.5 }),
        foe('imp', 'Legroom', 100, 344, 20, { speed: 96 }),
        shot('Boarding Fee', 317, 223)
      ],
      coins: [[211,1126],[211,1003],[211,870],[211,729],[211,604],[211,470],[211,335],[211,159]],
      dips: [[315,1060],[102,740],[321,309]], heals: [[96,473]]
    },
    {
      id: 38, chapter: 10, name: "Cloud Cover", subtitle: "Stay in clear air. Cross the fog for a risky Dip.",
      theme: district('skyport'), trap: 'BEAR FOG', height: 1180, reward: 820000, bgmMood: "lofi",
      obstacles: [stall(305, 940, 'RUNWAY', 126), stall(98, 768, 'CABIN', 102), stall(317, 540, 'WING'), stall(94, 301, 'GATE')],
      chillZones: [rest(157, 858, 'CLOUD 9'), rest(252, 405, 'CLEAR')],
      enemies: [
        foe('saturation', 'Condensation', 125, 974, 22, { minR: 22, maxR: 72, cycle: 3.9, phase: 0.9 }),
        orbit('drone', 'Flyover', 210, 682, 124, 27, -1.9),
        raider('leech', 'Air Tax', 104, 492),
        broadside('auditor', 'Radar', 'right', 344, 0.25),
        raider('fragment', 'Hail', 282, 220)
      ],
      coins: [[212,1031],[212,927],[250,794],[166,672],[201,532],[155,432],[248,276],[210,144]],
      dips: [[333,849],[83,608],[327,286]], heals: [[252,405]]
    },
    {
      id: 39, chapter: 10, name: "Surge Pricing", subtitle: "A gust can outrun the drones. Brake before the toll.",
      theme: district('skyport'), trap: 'JET STREAM', height: 1380, reward: 910000, bgmMood: "funk",
      obstacles: [stall(110, 1150, 'GATE A'), stall(310, 1150, 'GATE B'), stall(206, 805, 'TOLL', 118), stall(110, 578, 'FUEL'), stall(310, 578, 'CARGO'), stall(218, 355, 'BRIDGE', 120)],
      chillZones: [rest(320, 966, 'SUN DECK'), rest(98, 471, 'PILOT')],
      enemies: [
        orbit('drone', 'Day Rate', 210, 1055, 123, 32, 2.3),
        orbit('drone', 'Night Rate', 210, 914, 116, 35, -2.1),
        foe('inflation', 'Jet Fuel', 107, 764, 26, { maxPrice: '499%', cycle: 3.6 }),
        broadside('bull', 'Takeoff', 'right', 661, 0.5),
        shot('Seat Fee', 312, 453),
        raider('influencer', 'Gold Class', 138, 250)
      ],
      coins: [[210,1232],[212,1148],[102,977],[322,804],[203,678],[203,578],[201,446],[103,337],[210,143]],
      dips: [[210,990],[115,663],[311,271]], heals: [[320,966],[98,471]]
    },
    {
      id: 40, chapter: 10, name: "Cash Turbulence", subtitle: "Cut out of the jet stream and Flex the Sky Baron.",
      theme: district('skyport'), trap: 'JET STREAM', height: 1050, reward: 1350000, bgmMood: "synth",
      isBoss: true, bossLabel: "SKY BARON", bossStyle: "gale",
      obstacles: [stall(112, 733, 'PORT'), stall(308, 733, 'STARBOARD'), stall(210, 444, 'HELM', 88)],
      chillZones: [rest(108, 570, 'SAIL'), rest(312, 570, 'SAIL')],
      enemies: [
        dragon('Sky Baron', 'gale', 6, 3.35),
        orbit('drone', 'Windfall', 210, 838, 130, 39, 2.25),
        broadside('auditor', 'Air Traffic', 'left', 515, 0.35)
      ],
      coins: [[105,901],[315,901],[211,792],[211,676],[110,428],[310,428],[213,359],[210,136]],
      dips: [[105,639],[315,639],[210,539]], heals: [[108,570],[312,570]]
    },

    // 11. Catch a bubble before crossing shark traffic or a siren's pull.
    {
      id: 41, chapter: 11, name: "Shell Company", subtitle: "Catch a drifting bubble for a shield before crossing the reef.",
      theme: district('reef'), trap: 'AIR BUBBLE', height: 1160, reward: 970000, bgmMood: "lofi",
      obstacles: [stall(300, 938, 'OYSTERS', 125), stall(99, 714, 'CORAL'), stall(288, 473, 'SHELLS', 141), stall(117, 303, 'KELP')],
      chillZones: [rest(101, 909, 'COVE'), rest(112, 442, 'SAND BAR')],
      enemies: [
        orbit('shark', 'Loan Shark', 210, 824, 131, 40, 1.8),
        foe('siren', 'Shell Song', 285, 694, 22, { pullRadius: 115 }),
        raider('leech', 'Sand Dollar', 119, 580),
        orbit('shark', 'Buyout', 210, 376, 121, 30, -2.1),
        shot('Pearl Tax', 298, 236, 0.4)
      ],
      coins: [[135,1016],[209,927],[211,817],[211,688],[277,562],[114,503],[226,372],[206,222],[210,146]],
      dips: [[324,786],[181,596],[77,222]], heals: [[101,909]]
    },
    {
      id: 42, chapter: 11, name: "Offshore Account", subtitle: "Hold at the central vault to win back stolen coins.",
      theme: district('reef'), trap: 'TRUST VAULT', height: 1250, reward: 1060000, bgmMood: "funk",
      obstacles: [stall(210, 1007, 'SAFE', 134), stall(104, 801, 'PEARL'), stall(316, 801, 'PEARL'), stall(210, 455, 'ESCROW', 144), stall(326, 288, 'DEEDS')],
      chillZones: [rest(320, 919, 'INLET'), rest(101, 392, 'HARBOR')],
      enemies: [
        raider('leech', 'Shell Tax', 96, 1032),
        orbit('shark', 'Fund Manager', 210, 868, 110, 31, 2.25),
        raider('leech', 'Sea Levy', 319, 670),
        foe('landlord', 'Tide Lord', 87, 551, 29, { cycle: 3.45, phase: 0.45 }),
        foe('creep', 'Gold Anchor', 314, 379, 22, { pullRadius: 111 }),
        broadside('auditor', 'Leak Scan', 'left', 230)
      ],
      coins: [[305,1083],[94,922],[206,771],[305,732],[210,548],[120,480],[211,347],[127,261],[210,147]],
      dips: [[210,909],[210,625],[322,460]], heals: [[101,392]]
    },
    {
      id: 43, chapter: 11, name: "Short Squeeze", subtitle: "Hold against the current. Shield up for the narrow channel.",
      theme: district('reef'), trap: 'AIR BUBBLE', height: 1360, reward: 1180000, bgmMood: "synth",
      obstacles: [stall(122, 1115, 'WRECK', 136), stall(305, 909, 'ANCHOR', 124), stall(106, 725, 'HULL'), stall(314, 725, 'HULL'), stall(138, 498, 'WRECK', 158), stall(310, 294, 'REEF')],
      chillZones: [rest(100, 938, 'LAGOON'), rest(325, 471, 'CABIN')],
      enemies: [
        foe('siren', 'Bait', 303, 1142, 24, { pullRadius: 125 }),
        orbit('shark', 'Futures', 210, 1014, 116, 38, 2.3),
        shot('Depth Fee', 107, 832),
        raider('fragment', 'Microloan', 292, 641),
        foe('siren', 'Call Option', 101, 571, 23, { pullRadius: 115 }),
        orbit('shark', 'Insider', 210, 384, 130, 32, -2.35),
        raider('syndicate', 'Reef Fund', 133, 250)
      ],
      coins: [[209,1210],[323,1034],[216,946],[205,834],[209,724],[105,652],[319,564],[225,392],[98,302],[209,144]],
      dips: [[193,1010],[212,624],[259,213]], heals: [[100,938],[325,471]]
    },
    {
      id: 44, chapter: 11, name: "The Black Ledger", subtitle: "Cross the shark patrol with a bubble and recover the codes.",
      theme: district('reef'), trap: 'AIR BUBBLE', height: 1090, reward: 1750000, bgmMood: "synth",
      isBoss: true, bossLabel: "DEEP DEBT", bossStyle: "abyss",
      obstacles: [stall(210, 792, 'SUB', 116), stall(102, 555, 'CORAL', 96), stall(318, 555, 'CORAL', 96)],
      chillZones: [rest(93, 658, 'VENT'), rest(327, 658, 'VENT')],
      enemies: [
        dragon('Deep Debt', 'abyss', 6, 3.2),
        orbit('shark', 'Debt Buyer', 210, 724, 138, 26, 2.3),
        raider('leech', 'Undertow', 307, 449)
      ],
      coins: [[105,935],[315,935],[94,790],[327,790],[210,643],[210,512],[97,417],[324,360],[210,139]],
      dips: [[211,695],[211,440],[170,345]], heals: [[93,658],[327,658]]
    },

    // 12. Build Flex on the signal, send back a summons, reverse the fee relay.
    {
      id: 45, chapter: 12, name: "Uplink Fees", subtitle: "Touch a moving beacon to charge Flex. Break the gold tether.",
      theme: district('relay'), trap: 'SATELLITE', height: 1250, reward: 1290000, bgmMood: "synth",
      obstacles: [stall(211, 1001, 'MODEM'), stall(111, 778, 'DISK'), stall(302, 606, 'DISH', 120), stall(147, 351, 'NODE', 162)],
      chillZones: [rest(98, 915, 'REBOOT'), rest(310, 421, 'CACHE')],
      enemies: [
        raider('syndicate', 'Bandwidth', 306, 959),
        shot('Packet Tax', 255, 820, 0.3),
        raider('fragment', 'Spam', 82, 656),
        wheel('Router', 149, 496, 81, 1.72),
        foe('warden', 'Firewall', 280, 306, 23, { ax: 280, ay: 306, bx: 124, by: 212, cycle: 2.55 }),
        raider('influencer', 'Viral Ad', 311, 178)
      ],
      coins: [[210,1092],[108,1002],[315,881],[213,737],[151,589],[249,493],[318,338],[201,229],[210,148]],
      dips: [[204,910],[206,647],[96,439]], heals: [[98,915]]
    },
    {
      id: 46, chapter: 12, name: "Double Billing", subtitle: "Turn the audit beam back on the collectors with a Calm Parry.",
      theme: district('relay'), trap: 'AUDIT LASER', height: 1280, reward: 1430000, bgmMood: "funk",
      obstacles: [stall(110, 1060, 'SEND'), stall(310, 1060, 'REPLY'), stall(212, 877, 'CIPHER', 120), stall(212, 405, 'CODE', 112), stall(309, 236, 'PORT', 90)],
      chillZones: [rest(97, 902, 'RESET'), rest(323, 449, 'BACKUP')],
      enemies: [
        shot('First Notice', 306, 956),
        raider('influencer', 'Reminder', 123, 769),
        raider('fragment', 'Copy Fee', 324, 624),
        shot('Final Notice', 107, 477, 0.6),
        broadside('bull', 'Collections', 'right', 334),
        foe('meteor', 'Overdue', 155, 222, 42, { cycle: 3.15, phase: 1 })
      ],
      coins: [[210,1147],[210,1040],[324,873],[205,735],[151,568],[317,525],[100,359],[216,254],[210,145]],
      dips: [[209,951],[102,649],[320,662]], heals: [[97,902],[323,449]]
    },
    {
      id: 47, chapter: 12, name: "Signal Jam", subtitle: "Burst the leeches before they drain your satellite charge.",
      theme: district('relay'), trap: 'SATELLITE', height: 1450, reward: 1600000, bgmMood: "synth",
      obstacles: [stall(299, 1222, 'RELAY 1', 140), stall(117, 1007, 'RELAY 2', 136), stall(308, 786, 'RELAY 3', 120), stall(210, 568, 'UPLINK', 148), stall(97, 335, 'WEST', 96), stall(323, 335, 'EAST', 96)],
      chillZones: [rest(321, 1039, 'RESET'), rest(100, 682, 'RESYNC')],
      enemies: [
        raider('leech', 'Overage', 105, 1220),
        broadside('auditor', 'Line Check', 'right', 1120),
        orbit('drone', 'Orbiter', 210, 893, 133, 38, 2.28),
        raider('syndicate', 'Cartel', 218, 742),
        raider('leech', 'Data Cap', 314, 626),
        foe('landlord', 'Gatekeeper', 130, 452, 30, { cycle: 3.25, phase: 0.8 }),
        shot('Disconnect', 295, 225, 0.1)
      ],
      coins: [[206,1302],[187,1183],[214,1086],[259,969],[103,900],[209,805],[321,709],[102,560],[278,449],[210,329],[210,141]],
      dips: [[308,1130],[157,774],[214,488],[100,238]], heals: [[321,1039],[100,682]]
    },
    {
      id: 48, chapter: 12, name: "The Golden Goose", subtitle: "Final broadcast! Use the beacons to land seven Flex blasts.",
      theme: district('relay'), trap: 'SATELLITE', height: 1140, reward: 3000000, bgmMood: "synth",
      isBoss: true, bossLabel: "GOLDEN GOOSE", bossStyle: "eclipse",
      obstacles: [stall(106, 884, 'SEND'), stall(314, 884, 'RECEIVE'), stall(210, 701, 'RELAY', 106), stall(100, 479, 'DISH', 90), stall(320, 479, 'DISH', 90)],
      chillZones: [rest(92, 616, 'RETURN'), rest(328, 616, 'REFUND')],
      enemies: [
        dragon('Golden Goose', 'eclipse', 7, 3.05),
        shot('Late Notice', 294, 789, 0.6),
        raider('fragment', 'Split Bill', 121, 765)
      ],
      coins: [[112,989],[308,989],[210,908],[210,817],[101,700],[319,700],[210,534],[100,388],[320,388],[210,141]],
      dips: [[210,623],[210,441],[158,351],[262,351]], heals: [[92,616],[328,616]]
    }
  );

  // Encore. Leave the entire swing of each hand or the track of each
  // star clear of solid cover. The same positions drive art and contact.
  const dial = (x, y, r, speed, phase = 0) => ({ x, y, r, speed, phase });
  const track = (y, speed, phase = 0, span = 125) => ({ y, speed, phase, span });
  const rematch = (name, style, hp, cycle) => ({ ...dragon(name, style, hp, cycle), rematch: true });
  LEVELS.push(
    {
      id: 49, chapter: 13, name: "The Time Loan", subtitle: "HOLD on a sweeping hand for Flex. Miss and Rush climbs.",
      theme: district('clocktower'), trap: 'MINUTE HAND', height: 1280, reward: 1750000, bgmMood: "lofi",
      dials: [dial(210, 1010, 126, 1.1, 0.3), dial(145, 652, 108, -1.3), dial(270, 318, 102, 1.35, 1.5)],
      obstacles: [stall(102, 828, 'SPRING'), stall(318, 828, 'WINDER'), stall(208, 473, 'BELL', 132)],
      chillZones: [rest(322, 665, 'TIME OUT'), rest(95, 347, 'TEA')],
      enemies: [
        foe('gremlin', 'Overtime', 91, 913, 20, { patrol: [[91,913],[329,913]], speed: 130 }),
        shot('Fine Print', 281, 760, .3),
        raider('fragment', 'Seconds', 168, 591),
        broadside('auditor', 'Punch Card', 'right', 405, .2),
        foe('landlord', 'Late Fee', 116, 225, 27, { cycle: 3.3 })
      ],
      coins: [[210,1145],[124,1032],[303,981],[210,846],[156,739],[252,605],[107,473],[315,387],[212,254],[210,140]],
      dips: [[250,945],[93,582],[329,262]], heals: [[322,665],[95,347]]
    },
    {
      id: 50, chapter: 13, name: "Double Shift", subtitle: "Cross the gap between counter-rotating hands. HOLD to bank time.",
      theme: district('clocktower'), trap: 'MINUTE HAND', height: 1370, reward: 1875000, bgmMood: "funk",
      dials: [dial(121, 963, 85, 1.6), dial(299, 963, 85, -1.6, Math.PI),
              dial(121, 522, 85, -1.8, 1.3), dial(299, 522, 85, 1.8, .45)],
      obstacles: [stall(210, 1150, 'OVERTIME', 132), stall(117, 777, 'DAY SHIFT', 126), stall(303, 777, 'NIGHT', 126),
        stall(210, 324, 'PAY SLIP', 150)],
      chillZones: [rest(102, 655, 'LUNCH'), rest(319, 406, 'NAP')],
      enemies: [
        orbit('drone', 'Hour Hand', 210, 1071, 131, 24, 2.2),
        raider('leech', 'Time Theft', 311, 868),
        shot('Deadline', 144, 686, .35),
        broadside('bull', 'Clock Out', 'left', 577),
        raider('influencer', 'Grindset', 90, 359),
        foe('warden', 'Timekeeper', 313, 228, 22, { ax: 313, ay: 228, bx: 106, by: 211, cycle: 2.52 })
      ],
      coins: [[122,1222],[308,1161],[210,1074],[182,928],[210,805],[298,693],[164,582],[213,440],[106,316],[295,239],[210,145]],
      dips: [[72,990],[312,575],[325,322]], heals: [[102,655],[319,406]]
    },
    {
      id: 51, chapter: 13, name: "Compound Interest", subtitle: "Cool your Rush on each hand before the next collector arrives.",
      theme: district('clocktower'), trap: 'MINUTE HAND', height: 1470, reward: 2050000, bgmMood: "synth",
      dials: [dial(143, 1195, 103, -1.85), dial(276, 863, 103, 1.92, .55), dial(143, 538, 102, -2.05, 1.9)],
      obstacles: [stall(321, 1180, 'TICK'), stall(107, 1026, 'TOCK'), stall(98, 836, 'HOURS'),
        stall(313, 711, 'GEARS', 124), stall(320, 511, 'CHIME'), stall(127, 326, 'CUCKOO', 132)],
      chillZones: [rest(307, 1025, 'RESET'), rest(88, 689, 'PAUSE')],
      enemies: [
        raider('syndicate', 'Time Bank', 275, 1290),
        broadside('auditor', 'Bell Curve', 'left', 1100, .35),
        foe('siren', 'Snooze', 314, 923, 22, { pullRadius: 116 }),
        shot('Watch Dog', 112, 746, .45),
        orbit('drone', 'Flywheel', 210, 601, 136, 40, -2.3),
        raider('leech', 'Minute Tax', 238, 411),
        foe('meteor', 'Hammer', 290, 246, 41, { cycle: 2.95, phase: .75 })
      ],
      coins: [[210,1326],[83,1177],[214,1086],[296,953],[193,831],[118,757],[204,617],[124,463],[290,361],[193,233],[210,146]],
      dips: [[170,1127],[343,844],[96,550],[307,287]], heals: [[307,1025],[88,689]]
    },
    {
      id: 52, chapter: 13, name: "The Thirteenth Hour", subtitle: "Catch the hands to charge Flex. Dodge the king’s fault lines.",
      theme: district('clocktower'), trap: 'MINUTE HAND', height: 1170, reward: 3200000, bgmMood: "synth",
      isBoss: true, rematch: true, bossStyle: 'obsidian', bossLabel: 'CLOCKWORK KING',
      dials: [dial(210, 927, 108, 1.35), dial(144, 363, 94, -1.42), dial(313, 365, 68, 1.78, 2.4)],
      obstacles: [stall(112, 764, 'PAST'), stall(308, 764, 'FUTURE'), stall(210, 542, 'PRESENT', 116)],
      chillZones: [rest(98, 624, 'RESET'), rest(322, 624, 'RESET')],
      enemies: [rematch('Clockwork King', 'obsidian', 7, 3.2),
        raider('influencer', 'Last Minute', 302, 851), orbit('drone', 'Pendulum', 210, 684, 134, 27, 2.3)],
      coins: [[129,1015],[290,1015],[210,809],[210,715],[252,608],[92,504],[319,508],[177,345],[316,268],[210,140]],
      dips: [[210,974],[208,655],[113,411],[352,399]], heals: [[98,624],[322,624]]
    },
    {
      id: 53, chapter: 14, name: "First Light", subtitle: "Link two different stars in 5 seconds for a shield and Flex.",
      theme: district('aurora'), trap: 'STAR LINK', height: 1280, reward: 2150000, bgmMood: "lofi",
      tracks: [track(1065, 1), track(827, 1.05, .95), track(559, 1.25, 2.6), track(289, 1.3, 4.2)],
      obstacles: [stall(112, 943, 'FROST'), stall(308, 943, 'FLARE'), stall(210, 675, 'NORTH', 120),
        stall(105, 416, 'ICE'), stall(315, 416, 'ICE')],
      chillZones: [rest(94, 750, 'CABIN'), rest(326, 492, 'FIRE')],
      enemies: [raider('fragment', 'Snow Day', 319, 888), broadside('bull', 'Sled', 'left', 793),
        shot('Snowball', 298, 609), raider('syndicate', 'Tour Fee', 128, 496),
        orbit('drone', 'Aurora Tour', 210, 335, 123, 28, 2.2),
        foe('landlord', 'North Pole', 106, 206, 26, { cycle: 3.42 })],
      coins: [[210,1148],[94,1018],[211,945],[316,886],[200,779],[102,673],[215,617],[235,514],[209,416],[130,246],[210,147]],
      dips: [[311,1125],[331,666],[102,348]], heals: [[94,750],[326,492]]
    },
    {
      id: 54, chapter: 14, name: "Icebreaker", subtitle: "Chase the next star across open ice. Shield up for the patrol.",
      theme: district('aurora'), trap: 'STAR LINK', height: 1380, reward: 2280000, bgmMood: "funk",
      tracks: [track(1154, 1.22, 1.1), track(899, -1.42, 1.55), track(646, 1.48, .65), track(353, -1.54, 2.5)],
      obstacles: [stall(121, 1050, 'WHALE', 132), stall(296, 780, 'PORT', 140), stall(119, 510, 'FLOE', 140), stall(309, 229, 'DOCK')],
      chillZones: [rest(308, 1040, 'DECK'), rest(98, 720, 'LOOKOUT')],
      enemies: [
        shot('Black Ice', 101, 1205), orbit('shark', 'Ice Loan', 210, 954, 136, 34, 2.4),
        raider('leech', 'Heat Loss', 142, 817), broadside('auditor', 'Fog Lamp', 'right', 595, .5),
        orbit('shark', 'Snow Loan', 211, 412, 116, 36, -2.28),
        raider('influencer', 'Polar Plunge', 142, 241)
      ],
      coins: [[210,1232],[305,1104],[211,1034],[143,957],[92,812],[214,704],[302,557],[213,487],[304,412],[100,311],[209,140]],
      dips: [[91,1113],[331,856],[95,605],[263,280]], heals: [[308,1040],[98,720]]
    },
    {
      id: 55, chapter: 14, name: "Polar Freight", subtitle: "Chain stars past the toll booths. Save a shield for the last lane.",
      theme: district('aurora'), trap: 'STAR LINK', height: 1510, reward: 2500000, bgmMood: "synth",
      tracks: [track(1322, 1.44), track(1050, -1.48, 1), track(764, 1.6, 2), track(554, 1.68, 3), track(282, -1.72, 4)],
      obstacles: [stall(210, 1182, 'TICKET', 144), stall(104, 892, 'WEST'), stall(316, 892, 'EAST'),
        stall(210, 665, 'TOLL', 122), stall(106, 426, 'ARRIVE'), stall(314, 426, 'DEPART')],
      chillZones: [rest(103, 985, 'STOVE'), rest(312, 680, 'CABIN')],
      enemies: [
        orbit('drone', 'Ticket Check', 210, 1256, 131, 29, 2.2),
        raider('leech', 'Ticket Stub', 307, 1117), broadside('bull', 'Freight', 'left', 961, .3),
        shot('Snow Plow', 110, 802, .35), raider('syndicate', 'Day Pass', 140, 612),
        foe('siren', 'Whistle', 301, 492, 23, { pullRadius: 127 }),
        broadside('auditor', 'Last Stop', 'right', 251)
      ],
      coins: [[210,1380],[102,1278],[324,1175],[215,1008],[210,906],[323,821],[110,682],[207,611],[211,429],[106,240],[210,145]],
      dips: [[85,1168],[309,990],[130,812],[311,346]], heals: [[103,985],[312,680]]
    },
    {
      id: 56, chapter: 14, name: "Midnight Sun", subtitle: "Link stars to brave the gravity well. Win the Polar Crown.",
      theme: district('aurora'), trap: 'STAR LINK', height: 1210, reward: 5000000, bgmMood: "synth",
      isBoss: true, rematch: true, bossStyle: 'cosmic', bossLabel: 'MIDNIGHT SUN',
      tracks: [track(1016, 1.32, 1), track(771, -1.36), track(465, 1.42, .8), track(330, -1.5, 2.4)],
      obstacles: [stall(212, 894, 'SOLSTICE', 118), stall(114, 632, 'DAWN'), stall(306, 632, 'DUSK')],
      chillZones: [rest(102, 551, 'GLACIER'), rest(318, 551, 'GLACIER')],
      enemies: [rematch('Midnight Sun', 'cosmic', 8, 3.1),
        orbit('drone', 'Equinox', 210, 950, 127, 19, 2.4), raider('leech', 'Sun Spot', 287, 717)],
      coins: [[210,1076],[87,974],[329,906],[124,829],[210,685],[210,588],[182,522],[314,418],[105,248],[210,142]],
      dips: [[204,974],[314,829],[260,395],[148,395]], heals: [[102,551],[318,551]]
    }
  );

  const TROPHIES = [
    { id: "first_win", icon: "🍜", name: "Ramen Survivor", desc: "Clear Level 1" },
    { id: "zen_win", icon: "🧘", name: "Ice Veins", desc: "Win with zero Panic!" },
    { id: "dip_sniper", icon: "💎", name: "Dip Sniper", desc: "Grab 6 DIP gems total" },
    { id: "moved_out", icon: "🏠", name: "Moved Out!", desc: "Upgrade your Pad" },
    { id: "smooth_op", icon: "🕶️", name: "Smooth Operator", desc: "3 Near-Misses in 1 run" },
    { id: "mogul", icon: "🐉", name: "Dragon Slayer", desc: "Clear Level 10" },
    { id: "story_buff", icon: "📖", name: "Story Buff", desc: "Unlock Chapter 3" },
    { id: "global_hero", icon: "🌍", name: "World Hustler", desc: "Clear Level 16" },
    { id: "up_maniac", icon: "⚡", name: "Upgrade Maniac", desc: "Buy 12 Life upgrades" },
    { id: "sovereign", icon: "🏛️", name: "Crash Sovereign", desc: "Beat Boss L20" },
    { id: "rocket_ready", icon: "🚀", name: "Rocket Ready", desc: "Clear Level 24" },
    { id: "moonwalker", icon: "🌙", name: "Moonwalker", desc: "Clear Level 28" },
    { id: "avatar_fan", icon: "🎭", name: "Squad Goals", desc: "Unlock 4 Avatars" },
    { id: "cosmic_god", icon: "👑", name: "Galaxy Legend", desc: "Beat Cosmic Boss L32" },
    { id: "night_shift", icon: "🏮", name: "Night Shift", desc: "Find the arcade receipts in L36" },
    { id: "cloud_nine", icon: "☁️", name: "Cloud Nine", desc: "Ground the Sky Baron in L40" },
    { id: "deep_diver", icon: "🐚", name: "Deep Diver", desc: "Recover the launch codes in L44" },
    { id: "debt_free", icon: "📡", name: "Debt Free", desc: "Return every fee in L48" },
    { id: "time_keeper", icon: "⏳", name: "Borrowed Time", desc: "Stop the Clockwork King in L52" },
    { id: "polar_star", icon: "🌠", name: "Polar Crown", desc: "Outshine the Midnight Sun in L56" },
    { id: "end_w3", icon: "♾️", name: "Grind Rookie", desc: "Reach Endless Wave 3" },
    { id: "end_w5", icon: "🔥", name: "Boss Breaker", desc: "Clear Endless Boss W5" },
    { id: "end_w10", icon: "🌌", name: "Infinite Legend", desc: "Reach Endless Wave 10" }
  ];

  // Endless Mode procedural wave generator (reuses exact art.js propType palettes!)
  const ENDLESS_THEMES = [
    { name: "Dorm Floor", mood: "lofi", chill: "COUCH", labels: ["BUNK", "LAUNDRY", "DESK", "RAMEN", "CHAIR"], theme: { floorA: "#efe6d5", floorB: "#e5d8c1", wall: "#7c6a58", trim: "#4b3f35", accent: "#d97706", propType: "dorm" } },
    { name: "Discount Mart", mood: "lofi", chill: "SAMPLE", labels: ["AISLE 3", "AISLE 7", "FREEZER", "CHECKOUT", "CART"], theme: { floorA: "#e6f2ec", floorB: "#d4e8de", wall: "#3f6259", trim: "#253e37", accent: "#059669", propType: "store" } },
    { name: "Espresso Bar", mood: "lofi", chill: "LOUNGE", labels: ["BAR", "ROAST", "ESPRESSO", "MUFFINS", "PASTRY"], theme: { floorA: "#eddcc8", floorB: "#e1cbb1", wall: "#5c3d2e", trim: "#38241b", accent: "#ea580c", propType: "cafe" } },
    { name: "Corp Floor", mood: "funk", chill: "NAP POD", labels: ["CUBICLE", "PRINTER", "BOARD", "HR DESK", "CEO"], theme: { floorA: "#d8eceb", floorB: "#c8e0df", wall: "#1e4d54", trim: "#0f2e33", accent: "#7c3aed", propType: "office" } },
    { name: "Crypto Alley", mood: "funk", chill: "COLD WALLET", labels: ["ATM", "SIGN", "NODE", "RIGS", "DEGEN"], theme: { floorA: "#2a2d43", floorB: "#23263a", wall: "#11131f", trim: "#0a0c14", accent: "#22c55e", propType: "crypto" } },
    { name: "Wall St.", mood: "funk", chill: "BONDS", labels: ["TICKER", "DESK", "POD", "BELL", "CHART"], theme: { floorA: "#e3ece6", floorB: "#d0dfd6", wall: "#1b3b2c", trim: "#0d2117", accent: "#eab308", propType: "wallst" } },
    { name: "Audit Wing", mood: "synth", chill: "WRITE-OFF", labels: ["FORMS", "FILING", "DESK", "STAMP", "ARCHIVE"], theme: { floorA: "#e8e5df", floorB: "#d7d2c7", wall: "#44403c", trim: "#1c1917", accent: "#b91c1c", propType: "irs" } },
    { name: "VC Rooftop", mood: "synth", chill: "CABANA", labels: ["DECK", "POOL", "BAR", "HELIPAD", "LOUNGE"], theme: { floorA: "#f2ddd0", floorB: "#e6c8b6", wall: "#5b2a34", trim: "#2d131a", accent: "#f43f5e", propType: "rooftop" } },
    { name: "Supply Depot", mood: "funk", chill: "DEPOT", labels: ["CRATE A", "CRATE B", "CONTAIN", "DOCK 2", "CUSTOMS"], theme: { floorA: "#dfe8ea", floorB: "#ccd8dc", wall: "#2e4756", trim: "#182832", accent: "#0284c7", propType: "warehouse" } },
    { name: "Housing Bay", mood: "lofi", chill: "ESCROW", labels: ["HOA", "OPEN HS", "BID WAR", "CONDO", "MORTG."], theme: { floorA: "#e0f2fe", floorB: "#cbe6fa", wall: "#0c4a6e", trim: "#082f49", accent: "#0ea5e9", propType: "housing" } },
    { name: "Algo Alley", mood: "synth", chill: "DND", labels: ["FEED", "REELS", "VIRAL", "SHADOW", "BYTE"], theme: { floorA: "#1e293b", floorB: "#172033", wall: "#0f172a", trim: "#020617", accent: "#f43f5e", propType: "algo" } },
    { name: "Orbital Deck", mood: "synth", chill: "ZEN PAD", labels: ["CORE", "RING", "AIRLOCK", "BEACON", "HULL"], theme: { floorA: "#1e1b4b", floorB: "#17143a", wall: "#09071a", trim: "#04030d", accent: "#facc15", propType: "orbital" } },
    { name: "Lunar Market", mood: "lofi", chill: "CRATER", labels: ["ROVER", "BASE", "DOME", "OXYGEN", "FLAG"], theme: { floorA: "#e5e7eb", floorB: "#d1d5db", wall: "#374151", trim: "#111827", accent: "#a78bfa", propType: "lunar" } },
    { name: "Zero-G Casino", mood: "funk", chill: "FOLD", labels: ["SLOTS", "VIP", "CHIPS", "HOUSE", "TABLE"], theme: { floorA: "#311b47", floorB: "#261338", wall: "#160a21", trim: "#0a0410", accent: "#facc15", propType: "casino" } },
    { name: "Mars Colony", mood: "synth", chill: "BIODOME", labels: ["AIRLOCK", "SOLAR", "HAB", "SENATE", "ROVER"], theme: { floorA: "#fde4d4", floorB: "#f6cbb2", wall: "#9a3412", trim: "#431407", accent: "#ea580c", propType: "mars" } },
    { name: "Dyson Ring", mood: "synth", chill: "SOLAR ZEN", labels: ["ARRAY", "PRISM", "NODE", "SOLAR", "BEAM"], theme: { floorA: "#164e63", floorB: "#0e3a4a", wall: "#082f49", trim: "#020617", accent: "#facc15", propType: "dyson" } },
    { name: "Time Hedge", mood: "synth", chill: "REWIND", labels: ["CLOCK", "1929", "2008", "FUTURE", "PARADOX"], theme: { floorA: "#ede9fe", floorB: "#ddd6fe", wall: "#4c1d95", trim: "#1e1b4b", accent: "#a855f7", propType: "chrono" } },
    { name: "Multiverse", mood: "synth", chill: "SAFE ZONE", labels: ["RIFT A", "RIFT B", "NEXUS", "GATE A", "GATE B"], theme: { floorA: "#1f2937", floorB: "#111827", wall: "#030712", trim: "#000000", accent: "#ec4899", propType: "multiverse" } },
    { name: "Cosmic Rift", mood: "synth", chill: "STAR RUG", labels: ["CORE", "NOVA", "RING", "VOID", "STAR"], theme: { floorA: "#0f0c29", floorB: "#1a1446", wall: "#060414", trim: "#000000", accent: "#f43f5e", propType: "cosmic" } }
  ];

  const ENDLESS_NAMES = {
    slime: ["Late Fee", "Overdraft", "Rent Spike", "Tariff", "Sales Tax"],
    saturation: ["Saturation", "Crowded", "Gas Fees", "Backorder", "Echo Fog"],
    inflation: ["Inflation", "CPI Spike", "Bubble", "Cloud Bill", "Hyper-Latte"],
    drone: ["Tip Drone", "AI Hype", "Bot Pump", "Radar", "Sun Drone"],
    troll: ["Fee Troll", "Patent", "HR Gate", "Port Troll", "Air Toll"],
    banshee: ["Burnout", "Slack Ping", "PR Spin", "Email Nag", "Doomscroll"],
    landlord: ["Landlord", "Broker Fee", "Mega Rent", "O2 Rent", "Mars Rent"],
    meteor: ["Flash Crash", "Rate Shock", "Overheat", "Moon Rock", "Big Bang"],
    rugpull: ["Rug-Pull", "Meme Coin", "Clickbait", "Rigged", "All In!"],
    siren: ["Hype Siren", "Auto-Pay", "Jackpot", "Yacht Fee", "Meta Siren"],
    fomo: ["Hype Ghost", "Late Fine", "VIP Upsell", "Orbit Hype", "Paradox"],
    gremlin: ["5PM Email", "Day Trader", "Scalper", "Ping Bot", "Spam Imp"],
    imp: ["Deposit", "Impulse", "Add-On", "Tip Screen", "Fee Imp"],
    spinner: ["KPI Wheel", "Algo Wheel", "Roulette", "Turbine", "Rift Spin"],
    warden: ["Audit Bot", "Port Guard", "Jailer", "Chrono Bot", "Judge"],
    auditor: ["Tax Auditor", "IRS Laser", "SEC Beam", "Firewall", "Omni IRS"],
    bull: ["Margin Call", "Rate Hike", "Panic Bull", "Dust Bull", "Bear Bull"],
    shark: ["VC Shark", "Tax Shark", "Ore Shark", "Swan Shark", "Board Shark"],
    creep: ["Creep", "Cloud Bill", "Sub Creep", "Lifestyle", "Drift"]
  };

  function makeSeededRng(seed) {
    let a = (seed >>> 0) || 1;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rectHitsCircle(rect, cx, cy, cr) {
    const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    return Math.hypot(cx - nx, cy - ny) < cr;
  }

  function rectsOverlapPad(a, b, pad) {
    return !(a.x + a.w + pad <= b.x || b.x + b.w + pad <= a.x || a.y + a.h + pad <= b.y || b.y + b.h + pad <= a.y);
  }

  function buildEndlessEnemy(type, y, diff, rng, waveNum) {
    const names = ENDLESS_NAMES[type] || ["Hazard"];
    const name = names[Math.floor(rng() * names.length)];
    const phase = Math.round(rng() * 628) / 100;
    const laneX = Math.round(115 + rng() * 190);
    const dir = rng() < 0.5 ? 1 : -1;

    if (type === "slime") {
      const speed = Math.round(Math.min(112, 62 + diff * 48));
      return { type, name, x: laneX, y, patrol: [[85, y], [335, y]], speed, r: 22, phase };
    }
    if (type === "gremlin") {
      const speed = Math.round(Math.min(134, 92 + diff * 42));
      return { type, name, x: laneX, y, patrol: [[80, y], [340, y]], speed, r: 19, phase };
    }
    if (type === "banshee") {
      const speed = Math.round(Math.min(90, 56 + diff * 34));
      return { type, name, x: laneX, y, patrol: [[90, y], [330, y]], speed, r: 22, coneLen: Math.round(118 + diff * 22), phase };
    }
    if (type === "saturation") {
      const maxR = Math.round(Math.min(108, 78 + diff * 28));
      const cycle = Math.round(Math.max(3.2, 4.6 - diff * 1.4) * 100) / 100;
      return { type, name, x: Math.round(135 + rng() * 150), y, minR: 24, maxR, cycle, phase };
    }
    if (type === "inflation") {
      const cycle = Math.round(Math.max(3.0, 4.4 - diff * 1.4) * 100) / 100;
      const prices = ["$19.99", "$49.50", "+28%", "$199", "420%", "999%"];
      const maxPrice = prices[Math.min(prices.length - 1, Math.floor(waveNum / 4))];
      return { type, name, x: Math.round(125 + rng() * 170), y, r: Math.min(26, 23 + Math.round(diff * 3)), maxPrice, cycle, phase };
    }
    if (type === "drone") {
      const rx = Math.round(92 + rng() * 32);
      const ry = Math.round(18 + rng() * 14);
      const cx = 210;
      const cy = y;
      const speed = Math.round(dir * Math.min(2.4, 1.4 + diff * 1.0) * 100) / 100;
      return { type, name, x: Math.round(cx + Math.cos(phase) * rx), y: Math.round(cy + Math.sin(phase) * ry), cx, cy, rx, ry, speed, phase, r: 20 };
    }
    if (type === "troll") {
      const cycle = Math.round(Math.max(2.6, 3.8 - diff * 1.2) * 100) / 100;
      return { type, name, x: Math.round(120 + rng() * 180), y, r: Math.min(24, 22 + Math.round(diff * 2)), cycle, phase };
    }
    if (type === "landlord") {
      const cycle = Math.round(Math.max(2.8, 3.9 - diff * 1.1) * 100) / 100;
      return { type, name, x: Math.round(120 + rng() * 180), y, r: Math.min(30, 28 + Math.round(diff * 2)), cycle, phase };
    }
    if (type === "meteor") {
      const cycle = Math.round(Math.max(2.4, 3.6 - diff * 1.2) * 100) / 100;
      return { type, name, x: Math.round(115 + rng() * 190), y, r: Math.min(42, 36 + Math.round(diff * 6)), cycle, phase };
    }
    if (type === "rugpull") {
      const cycle = Math.round(Math.max(2.5, 3.5 - diff * 1.0) * 100) / 100;
      return { type, name, x: Math.round(115 + rng() * 190), y, r: 22, cycle, phase };
    }
    if (type === "siren") {
      return { type, name, x: Math.round(125 + rng() * 170), y, r: Math.min(24, 22 + Math.round(diff * 2)), pullRadius: Math.round(Math.min(128, 110 + diff * 18)) };
    }
    if (type === "creep") {
      return { type, name, x: Math.round(125 + rng() * 170), y, r: 23, pullRadius: Math.round(Math.min(128, 110 + diff * 18)) };
    }
    if (type === "fomo") {
      return { type, name, x: rng() < 0.5 ? 105 : 315, y, r: 22, speed: Math.round(Math.min(126, 86 + diff * 40)) };
    }
    if (type === "imp") {
      return { type, name, x: rng() < 0.5 ? 105 : 315, y, r: 21, speed: Math.round(Math.min(108, 68 + diff * 40)) };
    }
    if (type === "spinner") {
      const armLen = Math.round(Math.min(86, 70 + diff * 16));
      const speed = Math.round(dir * Math.min(1.9, 1.15 + diff * 0.75) * 100) / 100;
      return { type, name, x: Math.round(135 + rng() * 150), y, armLen, speed, phase, r: 18 };
    }
    if (type === "warden") {
      const ax = Math.round(98 + rng() * 20);
      const bx = Math.round(322 - rng() * 20);
      const cycle = Math.round(Math.max(2.3, 3.2 - diff * 0.9) * 100) / 100;
      return { type, name, x: ax, y, ax, ay: y, bx, by: y, cycle, phase, r: 22 };
    }
    if (type === "auditor") {
      const side = rng() < 0.5 ? "left" : "right";
      const cycle = Math.round(Math.max(2.4, 3.5 - diff * 1.1) * 100) / 100;
      return { type, name, x: side === "left" ? 58 : 362, y, side, cycle, phase, r: 26 };
    }
    if (type === "bull") {
      const side = rng() < 0.5 ? "left" : "right";
      const cycle = Math.round(Math.max(2.4, 3.5 - diff * 1.1) * 100) / 100;
      return { type, name, x: side === "left" ? 52 : 368, y, side, cycle, phase, r: 24 };
    }
    // shark
    const rx = Math.round(104 + rng() * 24);
    const ry = Math.round(32 + rng() * 14);
    const cx = 210;
    const cy = y;
    const speed = Math.round(dir * Math.min(2.25, 1.5 + diff * 0.75) * 100) / 100;
    return { type: "shark", name, x: Math.round(cx + Math.cos(phase) * rx), y: Math.round(cy + Math.sin(phase) * ry), cx, cy, rx, ry, speed, phase, r: 23 };
  }

  function isEndlessPickupSafe(x, y, height, obstacles, enemies, existing) {
    if (x < 36 || x > 384 || y < 120 || y > height - 110) return false;
    if (Math.hypot(x - 210, y - 74) < 54) return false;
    if (Math.hypot(x - 210, y - (height - 72)) < 44) return false;
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      if (x >= ob.x - 20 && x <= ob.x + ob.w + 20 && y >= ob.y - 20 && y <= ob.y + ob.h + 20) return false;
    }
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      const d = Math.hypot(x - e.x, y - e.y);
      if (e.type === "inflation" && d < 42) return false;
      if (e.type === "landlord" && d < 50) return false;
      if (e.type === "troll" && d < 44) return false;
      if (e.type === "spinner" && d < 44) return false;
      if (e.type === "rugpull" && d < 40) return false;
      if (e.type === "dragon" && d < 76) return false;
    }
    for (let i = 0; i < existing.length; i++) {
      if (Math.hypot(x - existing[i][0], y - existing[i][1]) < 34) return false;
    }
    return true;
  }

  function placeEndlessPickups(count, height, obstacles, enemies, existing, rng, preferred) {
    const out = [];
    if (preferred) {
      for (let i = 0; i < preferred.length && out.length < count; i++) {
        const px = Math.round(preferred[i][0]);
        const py = Math.round(preferred[i][1]);
        if (isEndlessPickupSafe(px, py, height, obstacles, enemies, existing)) {
          out.push([px, py]);
          existing.push([px, py]);
        }
      }
    }
    let tries = 0;
    while (out.length < count && tries < 280) {
      tries++;
      const px = Math.round(44 + rng() * 332);
      const py = Math.round(130 + rng() * (height - 250));
      if (isEndlessPickupSafe(px, py, height, obstacles, enemies, existing)) {
        out.push([px, py]);
        existing.push([px, py]);
      }
    }
    // Deterministic grid fallback guarantees count is always satisfied fairly.
    if (out.length < count) {
      for (let gy = 136; gy <= height - 116 && out.length < count; gy += 36) {
        for (let gx = 48; gx <= 372 && out.length < count; gx += 40) {
          if (isEndlessPickupSafe(gx, gy, height, obstacles, enemies, existing)) {
            out.push([gx, gy]);
            existing.push([gx, gy]);
          }
        }
      }
    }
    return out;
  }

  function generateEndlessWave(waveNum, seed) {
    const w = Math.max(1, Math.floor(Number(waveNum) || 1));
    const rng = makeSeededRng(seed != null ? seed : ((w * 2654435761) ^ 0x5f3759df));
    const isBoss = w % 5 === 0;
    const diff = Math.min(1, (w - 1) / 20);
    const reward = Math.round(160 * Math.pow(1.22, Math.min(w - 1, 20)) + w * 45);

    // Keep the seven-boss cycle stable for Daily seeds and saved Endless
    // runs. The rematches depend on their hand-built dial and star paths.
    const bosses = LEVELS.filter(level => level.isBoss && !level.rematch);
    const bossIdx = Math.floor(w / 5) - 1;
    const boss = bosses[Math.max(0,bossIdx) % bosses.length];
    const bossStyle = boss.bossStyle;
    const bossThemeProps = { crimson:"rooftop", obsidian:"orbital", cosmic:"cosmic" };
    const themeObj = isBoss
      ? (boss.id > 32
        ? {theme:boss.theme, chill:boss.chillZones[0].label, labels:[boss.obstacles[0].label]}
        : ENDLESS_THEMES.find(t => t.theme.propType === bossThemeProps[bossStyle]))
      : ENDLESS_THEMES[(w - 1) % ENDLESS_THEMES.length];

    const height = isBoss ? 940 : Math.min(1120, 860 + Math.min(260, (w - 1) * 20));
    const chillZones = [];
    const obstacles = [];
    const enemies = [];
    const spawnPt = { x: 210, y: height - 72, r: 15 };
    const vaultPt = { x: 210, y: 74, r: 48 };

    if (isBoss) {
      const bossHp = Math.min(4, 2 + Math.floor(w / 5));
      const bossLabel = boss.bossLabel;
      chillZones.push(
        { x: 92, y: 615, w: 94, h: 66, label: themeObj.chill },
        { x: 328, y: 615, w: 94, h: 66, label: themeObj.chill }
      );
      obstacles.push({ x: 158, y: 505, w: 104, h: 28, label: themeObj.labels[0] || "PILLAR" });
      enemies.push({
        type: "dragon",
        name: bossLabel,
        style: bossStyle,
        x: 210,
        y: 255,
        r: 45,
        hp: bossHp,
        cycle: Math.round(Math.max(2.6, 3.6 - bossIdx * 0.16) * 100) / 100
      });
      const helperTopPool = ["drone", "saturation", "spinner"];
      const helperBotPool = ["saturation", "fomo", "meteor", "rugpull"];
      const topType = helperTopPool[Math.floor(rng() * helperTopPool.length)];
      const botType = helperBotPool[Math.floor(rng() * helperBotPool.length)];
      const h1 = buildEndlessEnemy(topType, topType === "spinner" ? 405 : 435, diff, rng, w);
      if (topType === "drone") { h1.cx = 210; h1.cy = 445; h1.rx = 122; h1.ry = 26; h1.x = Math.round(210 + Math.cos(h1.phase) * h1.rx); h1.y = Math.round(445 + Math.sin(h1.phase) * h1.ry); }
      if (topType === "spinner") { h1.x = 210; h1.y = 405; h1.armLen = 68; }
      if (topType === "saturation") { h1.x = rng() < 0.5 ? 115 : 305; h1.y = 420; h1.maxR = 72; }
      const h2 = buildEndlessEnemy(botType, 715, diff, rng, w);
      if (botType === "saturation") { h2.x = 210; h2.y = 710; h2.maxR = 72; }
      if (botType === "rugpull") { h2.x = 210; h2.y = 715; }
      if (botType === "meteor") { h2.x = 210; h2.y = 715; h2.r = 36; }
      enemies.push(h1, h2);

      const used = [];
      const heals = placeEndlessPickups(2, height, obstacles, enemies, used, rng, [[92, 615], [328, 615]]);
      const dipCount = 2 + (w >= 10 ? 1 : 0);
      const dips = placeEndlessPickups(dipCount, height, obstacles, enemies, used, rng, [[210, 445], [100, 480], [320, 480]]);
      const coinCount = 7 + (w % 2);
      const coins = placeEndlessPickups(coinCount, height, obstacles, enemies, used, rng, [[105, 790], [315, 790], [210, 560], [105, 390], [315, 390], [150, 320], [270, 320], [210, 145]]);
      return {
        id: 0,
        isEndless: true,
        isBoss: true,
        wave: w,
        chapter: 0,
        name: "Wave " + w + " • " + boss.name,
        subtitle: bossLabel + " · " + bossHp + " FLEX blasts!",
        bossLabel,
        bossStyle,
        height,
        reward,
        bgmMood: "synth",
        theme: { ...themeObj.theme },
        chillZones,
        obstacles,
        enemies,
        coins,
        dips,
        heals
      };
    }

    // Normal wave: alternating enemy lanes and obstacle rows for guaranteed clearance!
    const earlyPool = ["slime", "saturation", "inflation", "drone"];
    const midPool = ["troll", "banshee", "landlord", "meteor", "rugpull", "siren", "fomo", "gremlin", "imp"];
    const highPool = ["spinner", "warden", "auditor", "bull", "shark", "creep"];

    let pool = [...earlyPool];
    if (w >= 3) pool = pool.concat(midPool.slice(0, 5));
    if (w >= 4) pool = pool.concat(midPool.slice(5));
    if (w >= 7) pool = pool.concat(highPool.slice(0, 3));
    if (w >= 8) pool = pool.concat(highPool.slice(3));

    const enemyCount = w === 1 ? 3 : w === 2 ? 4 : w <= 4 ? 4 + (w % 2) : w <= 9 ? 5 : (5 + (rng() < 0.65 ? 1 : 0));
    const topLane = 185;
    const botLane = height - 160;
    const laneStep = (botLane - topLane) / Math.max(1, enemyCount - 1);
    const laneYs = [];
    for (let i = 0; i < enemyCount; i++) laneYs.push(Math.round(topLane + i * laneStep));

    // Reserve 1 chill row (2 on tall waves w >= 6).
    const gapYs = [];
    for (let i = 0; i < enemyCount - 1; i++) gapYs.push(Math.round((laneYs[i] + laneYs[i + 1]) / 2));
    const wantChill = (w >= 6 || height >= 980) && gapYs.length >= 2 ? 2 : 1;
    const chillGapIdx = new Set();
    if (gapYs.length > 0) {
      chillGapIdx.add(Math.floor(gapYs.length / 2));
      if (wantChill >= 2 && gapYs.length >= 2) chillGapIdx.add(0);
    }

    const canAddObstacle = (rect) => {
      if (rect.x < 44 || rect.x + rect.w > 376 || rect.y < 148 || rect.y + rect.h > height - 122) return false;
      if (rectHitsCircle(rect, spawnPt.x, spawnPt.y, spawnPt.r + 32)) return false;
      if (rectHitsCircle(rect, vaultPt.x, vaultPt.y, vaultPt.r + 28)) return false;
      for (const cz of chillZones) {
        const czRect = { x: cz.x - cz.w / 2, y: cz.y - cz.h / 2, w: cz.w, h: cz.h };
        if (rectsOverlapPad(rect, czRect, 16)) return false;
      }
      for (const ob of obstacles) {
        if (rectsOverlapPad(rect, ob, 18)) return false;
      }
      return true;
    };

    const canAddChill = (cz) => {
      const czRect = { x: cz.x - cz.w / 2, y: cz.y - cz.h / 2, w: cz.w, h: cz.h };
      if (czRect.x < 28 || czRect.x + czRect.w > 392 || czRect.y < 150 || czRect.y + czRect.h > height - 120) return false;
      if (rectHitsCircle(czRect, spawnPt.x, spawnPt.y, spawnPt.r + 30)) return false;
      if (rectHitsCircle(czRect, vaultPt.x, vaultPt.y, vaultPt.r + 30)) return false;
      for (const ob of obstacles) if (rectsOverlapPad(czRect, ob, 16)) return false;
      for (const o of chillZones) {
        if (rectsOverlapPad(czRect, { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h }, 16)) return false;
      }
      return true;
    };

    let lblIdx = 0;
    const nextLbl = () => themeObj.labels[(lblIdx++) % themeObj.labels.length] || "BLOCK";

    for (let gi = 0; gi < gapYs.length; gi++) {
      const cy = gapYs[gi];
      const oy = cy - 15;
      if (chillGapIdx.has(gi)) {
        const leftChill = (gi + w) % 2 === 0;
        const cz = { x: leftChill ? 96 : 324, y: cy, w: 96, h: 58, label: themeObj.chill };
        if (canAddChill(cz)) chillZones.push(cz);
        const oppOb = { x: leftChill ? 268 : 56, y: oy, w: 96, h: 30, label: nextLbl() };
        if (canAddObstacle(oppOb)) obstacles.push(oppOb);
      } else if ((gi + w) % 2 === 0) {
        const obA = { x: 52, y: oy, w: 92, h: 30, label: nextLbl() };
        const obB = { x: 276, y: oy, w: 92, h: 30, label: nextLbl() };
        if (canAddObstacle(obA)) obstacles.push(obA);
        if (canAddObstacle(obB)) obstacles.push(obB);
      } else {
        const obC = { x: 158, y: oy, w: 104, h: 30, label: nextLbl() };
        if (canAddObstacle(obC)) obstacles.push(obC);
      }
    }

    // Ensure at least 1 chillZone exists.
    if (chillZones.length === 0) {
      const fallbackCz = { x: 210, y: Math.round(height * 0.56), w: 100, h: 58, label: themeObj.chill };
      if (canAddChill(fallbackCz)) chillZones.push(fallbackCz);
    }

    // Choose varied enemies across lanes; guarantee fresh unlocked types appear promptly!
    const chosenTypes = [];
    if (w >= 3) {
      const guaranteed = w <= 6 ? midPool[(w - 3) % midPool.length] : (w <= 12 ? highPool[(w - 7) % highPool.length] : null);
      if (guaranteed) chosenTypes.push(guaranteed);
    }
    while (chosenTypes.length < enemyCount) {
      let pickPool = pool;
      if (w >= 8 && rng() < 0.45) pickPool = highPool;
      else if (w >= 4 && rng() < 0.55) pickPool = midPool;
      const candidate = pickPool[Math.floor(rng() * pickPool.length)];
      if (chosenTypes.filter((t) => t === candidate).length < 2) chosenTypes.push(candidate);
    }

    for (let i = 0; i < enemyCount; i++) {
      const type = chosenTypes[i];
      const e = buildEndlessEnemy(type, laneYs[i], diff, rng, w);
      // Avoid placing static enemy body on top of a chillZone center or obstacle.
      if (!["drone", "shark", "slime", "gremlin", "banshee", "warden", "bull", "auditor"].includes(type)) {
        for (let attempt = 0; attempt < 8; attempt++) {
          let blocked = false;
          for (const ob of obstacles) if (rectHitsCircle(ob, e.x, e.y, (e.r || 24) + 10)) blocked = true;
          for (const cz of chillZones) {
            const czRect = { x: cz.x - cz.w / 2, y: cz.y - cz.h / 2, w: cz.w, h: cz.h };
            if (rectHitsCircle(czRect, e.x, e.y, (e.r || 24) + 4)) blocked = true;
          }
          if (!blocked) break;
          e.x = Math.round(92 + rng() * 236);
        }
      }
      enemies.push(e);
    }

    const used = [];
    const healPreferred = chillZones.length > 0 ? [[chillZones[0].x, chillZones[0].y + 6]] : undefined;
    const heals = w >= 2 ? placeEndlessPickups(1, height, obstacles, enemies, used, rng, healPreferred) : [];
    const dipCount = w >= 4 ? (2 + (w % 2)) : 2;
    const dips = placeEndlessPickups(dipCount, height, obstacles, enemies, used, rng);
    const coinCount = 6 + (w % 3);
    const coins = placeEndlessPickups(coinCount, height, obstacles, enemies, used, rng);

    return {
      id: 0,
      isEndless: true,
      isBoss: false,
      wave: w,
      chapter: 0,
      name: "Wave " + w + " • " + themeObj.name,
      subtitle: "Endless Grind • Stay calm!",
      height,
      reward,
      bgmMood: themeObj.mood,
      theme: { ...themeObj.theme },
      chillZones,
      obstacles,
      enemies,
      coins,
      dips,
      heals
    };
  }

  return {
    WORLD_W: 420,
    LOSS_TITLES,
    WIN_TITLES,
    VOICE_QUIPS,
    AVATARS,
    STORY_CHAPTERS,
    BONUS_CHAPTERS,
    STATUS_TIERS,
    LIFE_UPGRADES,
    LIFE_TREATS,
    LEVELS,
    TROPHIES,
    generateEndlessWave
  };
})();
