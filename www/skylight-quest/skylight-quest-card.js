/**
 * Skylight Family Quest — Custom Lovelace Card (<skylight-quest-card>)
 * Illustrated storybook gamification, daily task-driven quest trail,
 * character customization, unified shop, and streak-unlocked cottage decorator.
 * Supports 3 viewing modes: `landscape`, `portrait`, and `portrait-half`.
 */

// body: which hero someone starts as, "g" girl or "b" boy (the default). Anyone can switch on the Hero tab.
const PLAYERS = [
  { key: "mom",    name: "Mom",    todo: "todo.mom",    colorVar: "--mom-default-primary-color",    color: "#fb8072", body: "g" },
  { key: "dad",    name: "Dad",    todo: "todo.dad",    colorVar: "--dad-default-primary-color",    color: "#80b1d3" },
  { key: "henry",  name: "Henry",  todo: "todo.henry",  colorVar: "--henry-default-primary-color",  color: "#fdbf6f" },
  { key: "liesel", name: "Liesel", todo: "todo.liesel", colorVar: "--liesel-default-primary-color", color: "#cab2d6" },
  { key: "alvin",  name: "Alvin",  todo: "todo.alvin",  colorVar: "--alvin-default-primary-color",  color: "#8dd3c7" },
  { key: "laurel", name: "Laurel", todo: "todo.laurel", colorVar: "--laurel-default-primary-color", color: "#fccde5" },
  { key: "peter",  name: "Peter",  todo: "todo.peter",  colorVar: "--peter-default-primary-color",  color: "#e5c94b" },
];

// Measured 11-waypoint trail coordinates (0..10) from grid_landscape.png (16:9)
const LANDSCAPE_PATH = [
  [16.0, 62.5], // 0: Cottage Meadow
  [23.0, 65.5], // 1: Wildflower Bend
  [30.5, 58.0], // 2: Pond Approach
  [38.5, 53.0], // 3: Dish-Dragon Pond
  [46.5, 50.0], // 4: Bridge Bank
  [54.5, 45.5], // 5: Soap-Suds Rapids
  [62.5, 42.5], // 6: Ridge Gate
  [69.5, 40.5], // 7: Lantern Walk
  [77.0, 42.5], // 8: Lantern Ridge
  [83.0, 39.0], // 9: Castle Switchback
  [82.5, 31.5], // 10: Chore Castle
];

// Measured 11-waypoint trail coordinates (0..10) from grid_portrait.png (3:4)
const PORTRAIT_PATH = [
  [62.0, 91.5], // 0: Cottage Meadow
  [38.0, 88.5], // 1: Wildflower Bend
  [16.5, 76.5], // 2: Rowboat Shore
  [12.5, 52.0], // 3: Dish-Dragon Pond
  [46.0, 51.5], // 4: Berry Wood curve along painted ochre trail
  [66.0, 54.0], // 5: Soap-Suds Rapids
  [87.5, 43.0], // 6: Creek Turn
  [69.0, 38.0], // 7: Lantern Walk
  [43.0, 36.5], // 8: Lantern Ridge
  [65.0, 31.0], // 9: Castle Switchback
  [65.0, 25.0], // 10: Chore Castle
];

const LANDMARKS = {
  0:  { name: "Cottage Meadow",   short: "Start" },
  3:  { name: "Dish-Dragon Pond", short: "Pond" },
  5:  { name: "Soap-Suds Rapids", short: "Rapids" },
  8:  { name: "Lantern Ridge",    short: "Ridge" },
  10: { name: "Chore Castle",     short: "Goal" },
};

// Weekly bosses, keyed by the options of input_select.game_boss
const BOSSES = {
  "Sock Goblin":     { art: "b_sck.png", taunt: "Finders keepers! Every second sock is mine." },
  "Dust Bunny King": { art: "b_dst.png", taunt: "Bow before the fluff beneath your beds!" },
  "Laundry Golem":   { art: "b_lnd.png", taunt: "Each unfolded shirt makes me stronger." },
  "Crumb Kraken":    { art: "b_krk.png", taunt: "Eight arms, and not one of them sweeps." },
};
const DEFAULT_BOSS = { art: "b_sck.png", taunt: "You'll never tidy me away!" };

// Lamp posts and windows painted on the maps, in % of the artwork. Lit after dark.
const LANDSCAPE_LAMPS = [
  [60.9, 38.4], [63.8, 35.7], [67.6, 34.1], [71.4, 35.1], [74.8, 37.2], [78.3, 38.8], [65.8, 40.3], [70.4, 41.1],
  [74.1, 42.6], [77.8, 43.4], [81.5, 43.1], [84.7, 41.0], [86.1, 35.6], [84.7, 33.1], [81.3, 35.4], [79.7, 32.1],
];
const PORTRAIT_LAMPS = [
  [17.0, 34.0], [23.5, 32.9], [29.3, 31.4], [34.7, 30.7], [39.7, 31.5], [44.7, 33.2], [49.9, 34.8],
  [55.3, 36.2], [60.8, 37.0], [66.2, 35.2], [71.5, 33.7], [77.0, 32.9], [82.3, 33.1], [87.0, 33.4],
];
const LANDSCAPE_WINDOWS = [[10.9, 54.9], [83.1, 21.3]];
const PORTRAIT_WINDOWS = [[71.4, 84.9], [65.4, 18.2]];

// Where today's calendar signposts stand, in reading order (morning first)
const LANDSCAPE_SIGNS = [[11, 82], [27.5, 88], [44, 82], [60.5, 88], [76, 80], [89, 89]];
const PORTRAIT_SIGNS = [[83, 60], [83, 68.5], [83, 77], [83, 85.5], [83, 94]];

// What a calendar event becomes in the story. First match wins.
const EVENT_KINDS = [
  { re: /birthday|\bb-?day\b/i,                                         icon: "e_cake.png", place: "Birthday Bunting" },
  { re: /dentist|orthodont|doctor|\bdr\b|appointment|check-?up|clinic|vet\b/i, icon: "e_troll.png", place: "Troll Bridge" },
  { re: /soccer|football|baseball|basketball|hockey|swim|gym|tennis|practice|match|\bgame\b|karate|dance|ballet/i, icon: "e_shield.png", place: "Tournament Field" },
  { re: /piano|violin|guitar|music|choir|band|concert|recital|theat/i,   icon: "e_lute.png", place: "Bard's Stage" },
  { re: /school|class|homework|exam|test\b|lesson|tutor|library|study/i, icon: "e_scroll.png", place: "Scroll Tower" },
  { re: /party|sleepover|play ?date|celebrat|movie/i,                    icon: "e_tent.png", place: "Festival Tent" },
  { re: /flight|airport|trip|travel|vacation|train|camp/i,               icon: "p_drg.png", place: "Dragon Flight" },
  { re: /dinner|lunch|breakfast|brunch|restaurant|bbq/i,                 icon: "e_roast.png", place: "Royal Feast" },
  { re: /meeting|work|call|office|shift/i,                               icon: "e_swords.png", place: "War Council" },
  { re: /shop|store|grocer|pick ?up|errand/i,                            icon: "e_basket.png", place: "Market Square" },
  { re: /church|mass|temple|mosque|synagogue/i,                          icon: "e_bell.png", place: "Bell Chapel" },
];
const DEFAULT_KIND = { icon: "e_flag.png", place: "Waypoint" };

// Weather entity state -> what the sky over the map does
const WEATHER = {
  "sunny":           { icon: "sun", label: "Sunny",         fx: ["sun"] },
  "clear-night":     { icon: "moon", label: "Clear night",   fx: [] },
  "partlycloudy":    { icon: "partly", label: "Partly cloudy", fx: ["sun"], clouds: 2 },
  "cloudy":          { icon: "cloud", label: "Cloudy",        fx: ["grey"], clouds: 4 },
  "fog":             { icon: "fog", label: "Foggy",         fx: ["fog"] },
  "windy":           { icon: "wind", label: "Windy",         fx: ["wind"], clouds: 1 },
  "windy-variant":   { icon: "wind", label: "Windy",         fx: ["wind"], clouds: 3 },
  "rainy":           { icon: "rain", label: "Rainy",         fx: ["grey", "rain"], clouds: 3 },
  "pouring":         { icon: "rain", label: "Pouring",       fx: ["storm", "rain", "rain2"], clouds: 4 },
  "lightning":       { icon: "bolt", label: "Thunder",       fx: ["storm", "bolt"], clouds: 4 },
  "lightning-rainy": { icon: "storm", label: "Thunderstorm",  fx: ["storm", "rain", "bolt"], clouds: 4 },
  "snowy":           { icon: "snow", label: "Snowing",       fx: ["frost", "snow"], clouds: 2 },
  "snowy-rainy":     { icon: "snow", label: "Sleet",         fx: ["grey", "snow", "rain"], clouds: 3 },
  "hail":            { icon: "snow", label: "Hail",          fx: ["storm", "snow"], clouds: 3 },
};

// Raise this when pictures change, so browsers fetch them again
const ART_VERSION = 5;

const EVENT_REFRESH_MS = 5 * 60 * 1000;
const SEEN_KEY = "skylight_quest_seen_v1";

// slot: c costume, h hat, g gear, p pet, d cottage decor. Sorted by price.
const COSTUMES = [
  { id: "c_vil", slot: "c", name: "Meadow Adventurer", cost: 0, desc: "Cozy moss-green tunic for everyday quests." },
  { id: "c_knt", slot: "c", name: "Broom Knight", cost: 40, desc: "Polished tin-pot plate armor for brave sweepers." },
  { id: "c_grd", slot: "c", name: "Garden Keeper", cost: 40, desc: "Patched dungarees with a daisy in the pocket." },
  { id: "c_chf", slot: "c", name: "Kitchen Captain", cost: 45, desc: "A crisp white jacket that fears no spaghetti." },
  { id: "c_ran", slot: "c", name: "Puddle Jumper", cost: 45, desc: "Sunny raincoat and boots made for splashing." },
  { id: "c_rog", slot: "c", name: "Suds Scout", cost: 50, desc: "Teal capelet and trusty dishcloth at the ready." },
  { id: "c_bee", slot: "c", name: "Busy Bumblebee", cost: 55, desc: "Stripes, wings and never a moment idle." },
  { id: "c_det", slot: "c", name: "Lost-Sock Detective", cost: 60, desc: "Tweed cape for cracking the case of the missing sock." },
  { id: "c_wiz", slot: "c", name: "Golden-Spoon Mage", cost: 65, desc: "Starry indigo robes enchanted with tidy magic." },
  { id: "c_fir", slot: "c", name: "Fire Brigade Hero", cost: 65, desc: "Bright-striped coat for daring rescues." },
  { id: "c_nin", slot: "c", name: "Quiet-Feet Ninja", cost: 70, desc: "Tidies the whole room without a sound." },
  { id: "c_brd", slot: "c", name: "Merry Minstrel", cost: 70, desc: "Two-colored tunic for singing while you sweep." },
  { id: "c_pir", slot: "c", name: "Pirate Swabber", cost: 75, desc: "Nobody swabs a deck like this buccaneer." },
  { id: "c_frs", slot: "c", name: "Frost Wanderer", cost: 80, desc: "Fur-trimmed coat stitched with snowflakes." },
  { id: "c_din", slot: "c", name: "Dino Romper", cost: 85, desc: "Rawr! Comes with a tail and tiny toe claws." },
  { id: "c_fai", slot: "c", name: "Forest Fairy", cost: 90, desc: "Leaf dress and wings that catch the light." },
  { id: "c_drg", slot: "c", name: "Dragon Tamer", cost: 90, desc: "Fiery vermilion scale cloak from Dish-Dragon Pond." },
  { id: "c_gwn", slot: "c", name: "Rose Garden Gown", cost: 100, desc: "A ball gown with roses down the skirt." },
  { id: "c_ast", slot: "c", name: "Star Explorer", cost: 110, desc: "Space suit for chores on far-off moons." },
  { id: "c_sup", slot: "c", name: "Captain Tidy", cost: 115, desc: "Cape, star and the power of clean floors." },
  { id: "c_roy", slot: "c", name: "Chore Monarch", cost: 120, desc: "Sunburst royal velvet mantle for household legends." },
];

const HATS = [
  { id: "h_flw", slot: "h", name: "Wildflower Garland", cost: 25, desc: "Berry-wood wreath woven with meadow blossoms." },
  { id: "h_bow", slot: "h", name: "Big Red Bow", cost: 25, desc: "Polka dots you can see from the castle." },
  { id: "h_str", slot: "h", name: "Straw Sun Hat", cost: 30, desc: "Shade for long days in the garden." },
  { id: "h_rai", slot: "h", name: "Puddle Hat", cost: 30, desc: "Keeps every last drop off your nose." },
  { id: "h_bea", slot: "h", name: "Bobble Beanie", cost: 30, desc: "Knitted by Grandma, topped with a pompom." },
  { id: "h_sun", slot: "h", name: "Sun-Lion Crown", cost: 35, desc: "Golden sunburst crown fit for a bright day." },
  { id: "h_ear", slot: "h", name: "Bunny Ears", cost: 35, desc: "For hopping from one chore to the next." },
  { id: "h_cat", slot: "h", name: "Cat Ears", cost: 35, desc: "Purrfect for sneaking up on dust bunnies." },
  { id: "h_chf", slot: "h", name: "Puffy Chef Hat", cost: 35, desc: "The taller the hat, the tastier the soup." },
  { id: "h_hlm", slot: "h", name: "Knight Visor Crest", cost: 40, desc: "Sturdy colander helm with a red feather plume." },
  { id: "h_bee", slot: "h", name: "Bumble Feelers", cost: 40, desc: "They wiggle when you hurry." },
  { id: "h_det", slot: "h", name: "Sleuth's Cap", cost: 40, desc: "Every clue fits under this tweed cap." },
  { id: "h_wiz", slot: "h", name: "Starry Wizard Hat", cost: 45, desc: "Crooked indigo felt hat sprinkled with stars." },
  { id: "h_fir", slot: "h", name: "Fire Chief Helmet", cost: 45, desc: "Shiny, red and ready for the bell." },
  { id: "h_frg", slot: "h", name: "Froggy Hood", cost: 50, desc: "It watches where you're going." },
  { id: "h_pir", slot: "h", name: "Pirate Tricorne", cost: 55, desc: "Hat of the terror of the seven sinks." },
  { id: "h_mus", slot: "h", name: "Toadstool Cap", cost: 55, desc: "Borrowed from the edge of the forest." },
  { id: "h_vik", slot: "h", name: "Viking Helm", cost: 60, desc: "Horns first, dishes second." },
  { id: "h_hrn", slot: "h", name: "Dragon-Horn Circlet", cost: 75, desc: "Vermilion dragon horns set in golden flame." },
  { id: "h_tia", slot: "h", name: "Moonstone Tiara", cost: 80, desc: "Silver points with a glowing blue stone." },
];

const GEAR = [
  { id: "g_brm", slot: "g", name: "Enchanted Broom", cost: 30, desc: "Sweeps dust bunnies clear across the meadow." },
  { id: "g_dst", slot: "g", name: "Feather Duster", cost: 30, desc: "Tickles cobwebs until they let go." },
  { id: "g_mop", slot: "g", name: "Mighty Mop", cost: 30, desc: "Spills don't stand a chance." },
  { id: "g_bkt", slot: "g", name: "Bubble Bucket", cost: 30, desc: "Always full of the best bubbles." },
  { id: "g_spg", slot: "g", name: "Sponge Shield", cost: 35, desc: "Blocks sticky spills and sink splashes." },
  { id: "g_rke", slot: "g", name: "Leaf Rake", cost: 35, desc: "Makes piles that are perfect for jumping in." },
  { id: "g_wtr", slot: "g", name: "Watering Can", cost: 35, desc: "Grows sunflowers as tall as you." },
  { id: "g_pan", slot: "g", name: "Sunny-Side Pan", cost: 35, desc: "Breakfast is served, hero." },
  { id: "g_spr", slot: "g", name: "Bubble Sprayer", cost: 40, desc: "Spritzes sparkling soap suds in one squeeze." },
  { id: "g_net", slot: "g", name: "Butterfly Net", cost: 40, desc: "Catch, admire and let go again." },
  { id: "g_bok", slot: "g", name: "Book of Tidy Spells", cost: 40, desc: "Page one: \"Put it back where you found it.\"" },
  { id: "g_spn", slot: "g", name: "Golden Spoon", cost: 45, desc: "Shining kitchen relic for dinner helpers." },
  { id: "g_umb", slot: "g", name: "Ladybird Umbrella", cost: 45, desc: "Red with white spots, rain or shine." },
  { id: "g_swd", slot: "g", name: "Wooden Sword", cost: 45, desc: "For duels before dinner." },
  { id: "g_flg", slot: "g", name: "Quest Banner", cost: 50, desc: "Wave it when the last chore is done." },
  { id: "g_lnt", slot: "g", name: "Ridge Lantern", cost: 55, desc: "Lights the mountain road at dusk." },
  { id: "g_bal", slot: "g", name: "Party Balloons", cost: 55, desc: "Three balloons, all of them yours." },
  { id: "g_shd", slot: "g", name: "Pot-Lid Shield", cost: 60, desc: "Once a pot lid, now a legend." },
  { id: "g_lut", slot: "g", name: "Minstrel's Lute", cost: 65, desc: "Plays a tune that makes brooms dance." },
  { id: "g_wnd", slot: "g", name: "Star Wand", cost: 70, desc: "Swish, flick, sparkle." },
];

const COMPANIONS = [
  { id: "p_mse", slot: "p", name: "Cheese Mouse", cost: 40, desc: "Finds every crumb, saves the cheese." },
  { id: "p_slm", slot: "p", name: "Sparkle Suds Buddy", cost: 45, desc: "A bubbly turquoise helper who loves dish duty." },
  { id: "p_hdg", slot: "p", name: "Apple Hedgehog", cost: 45, desc: "Carries snacks on his back." },
  { id: "p_frg", slot: "p", name: "Frog Prince", cost: 45, desc: "No kisses needed, just clean socks." },
  { id: "p_trt", slot: "p", name: "Garden Tortoise", cost: 50, desc: "Slow, steady and always finishes." },
  { id: "p_pny", slot: "p", name: "Meadow Pony", cost: 50, desc: "Faithful brown pony from outside the cottage." },
  { id: "p_bny", slot: "p", name: "Carrot Bunny", cost: 50, desc: "Not the dusty kind." },
  { id: "p_cat", slot: "p", name: "Grey Mouser", cost: 55, desc: "Approves of warm laundry." },
  { id: "p_dog", slot: "p", name: "Loyal Pup", cost: 55, desc: "Wags at every finished chore." },
  { id: "p_pen", slot: "p", name: "Scarf Penguin", cost: 60, desc: "Waddles along in a warm red scarf." },
  { id: "p_tgr", slot: "p", name: "Sun-Face Tiger Cub", cost: 60, desc: "Cheerful striped cub with a golden sun mane." },
  { id: "p_owl", slot: "p", name: "Wise Owl", cost: 65, desc: "Helps with homework, mostly by blinking." },
  { id: "p_fox", slot: "p", name: "Clever Fox", cost: 70, desc: "Knows every shortcut on the trail." },
  { id: "p_rob", slot: "p", name: "Tin Helper", cost: 80, desc: "Beep. Dishes. Boop." },
  { id: "p_drg", slot: "p", name: "Pocket Dish-Dragon", cost: 85, desc: "Tiny fiery dragon who dries plates in a flash." },
  { id: "p_uni", slot: "p", name: "Moonbeam Unicorn", cost: 95, desc: "Leaves a little stardust wherever it walks." },
];

// x, y, w: starting place and width in % of the room. zone: w wall, h hanging, r rug, f floor.
const DECOR = [
  { id: "d_plt", slot: "d", name: "Potted Berry Tree", cost: 25, x: 14, y: 64, w: 13, zone: "f", desc: "Miniature teal berry tree in terracotta." },
  { id: "d_wth", slot: "d", name: "Berry Wreath", cost: 25, x: 39, y: 34, w: 11, zone: "w", desc: "Evergreen wreath with a big red bow." },
  { id: "d_mus", slot: "d", name: "Toadstool Stool", cost: 25, x: 22, y: 82, w: 11, zone: "f", desc: "Just the right height for tying shoes." },
  { id: "d_snf", slot: "d", name: "Sunflower Pot", cost: 25, x: 86, y: 72, w: 12, zone: "f", desc: "Three sunflowers that always face you." },
  { id: "d_rug", slot: "d", name: "Sunburst Oval Rug", cost: 30, x: 48, y: 82, w: 28, zone: "r", desc: "Hand-woven folk rug in ochre, red & teal." },
  { id: "d_rg2", slot: "d", name: "Patchwork Rug", cost: 30, x: 50, y: 84, w: 26, zone: "r", desc: "Every square was once somebody's shirt." },
  { id: "d_hrb", slot: "d", name: "Drying Herbs", cost: 30, x: 70, y: 22, w: 14, zone: "h", desc: "Lavender, mint and something for soup." },
  { id: "d_shl", slot: "d", name: "Mug Shelf", cost: 30, x: 63, y: 36, w: 13, zone: "w", desc: "Everyone's favorite mug has a hook." },
  { id: "d_ted", slot: "d", name: "Big Teddy", cost: 30, x: 79, y: 82, w: 12, zone: "f", desc: "Excellent listener. One patched tummy." },
  { id: "d_bnt", slot: "d", name: "Party Bunting", cost: 35, x: 36, y: 23, w: 20, zone: "h", desc: "Because today is worth celebrating." },
  { id: "d_drm", slot: "d", name: "Marching Drum", cost: 35, x: 33, y: 84, w: 11, zone: "f", desc: "Rat-a-tat-tat, time to tidy up!" },
  { id: "d_lmp", slot: "d", name: "Hanging Lantern", cost: 35, x: 50, y: 18, w: 11, zone: "h", desc: "Warm wrought-iron lantern hung from rafters." },
  { id: "d_map", slot: "d", name: "Treasure Map", cost: 35, x: 45, y: 35, w: 14, zone: "w", desc: "X marks the missing remote." },
  { id: "d_ptr", slot: "d", name: "Family Portrait", cost: 35, x: 57, y: 35, w: 13, zone: "w", desc: "Everybody held still for once." },
  { id: "d_mob", slot: "d", name: "Starry Mobile", cost: 40, x: 62, y: 23, w: 12, zone: "h", desc: "Moon, stars and one small planet." },
  { id: "d_tbl", slot: "d", name: "Tea & Berry Table", cost: 40, x: 65, y: 76, w: 16, zone: "f", desc: "Round timber table with mug and berries." },
  { id: "d_tap", slot: "d", name: "Moon Wall Tapestry", cost: 40, x: 33, y: 34, w: 13, zone: "w", desc: "Plum banner embroidered with moon and stars." },
  { id: "d_rck", slot: "d", name: "Rocking Chair", cost: 40, x: 77, y: 65, w: 14, zone: "f", desc: "Creaks in a friendly way." },
  { id: "d_cak", slot: "d", name: "Celebration Cake", cost: 40, x: 59, y: 85, w: 11, zone: "f", desc: "Three cherries, no calories." },
  { id: "d_glb", slot: "d", name: "Spinning Globe", cost: 40, x: 26, y: 63, w: 12, zone: "f", desc: "Close your eyes and point." },
  { id: "d_mir", slot: "d", name: "Golden Mirror", cost: 45, x: 69, y: 38, w: 11, zone: "w", desc: "Mirror, mirror, who did the dishes?" },
  { id: "d_clk", slot: "d", name: "Cuckoo Clock", cost: 45, x: 27, y: 35, w: 11, zone: "w", desc: "Tells you when it's time to tidy." },
  { id: "d_bks", slot: "d", name: "Storybook Shelf", cost: 45, x: 73, y: 53, w: 15, zone: "f", desc: "Tall wooden bookcase packed with tales." },
  { id: "d_xms", slot: "d", name: "Festive Fir", cost: 45, x: 26, y: 56, w: 17, zone: "f", desc: "Candles, baubles and a golden star." },
  { id: "d_cag", slot: "d", name: "Songbird", cost: 45, x: 75, y: 26, w: 10, zone: "h", desc: "Sings along with the washing-up." },
  { id: "d_win", slot: "d", name: "Round Window", cost: 50, x: 60, y: 36, w: 14, zone: "w", desc: "A burrow-sized view of the hills." },
  { id: "d_chs", slot: "d", name: "Wildflower Chest", cost: 50, x: 37, y: 69, w: 14, zone: "f", desc: "Painted wooden chest for quest treasures." },
  { id: "d_ten", slot: "d", name: "Reading Tent", cost: 50, x: 28, y: 66, w: 19, zone: "f", desc: "One grown-up allowed, if they knock." },
  { id: "d_trn", slot: "d", name: "Toy Steam Train", cost: 50, x: 44, y: 86, w: 16, zone: "f", desc: "Next stop: under the sofa." },
  { id: "d_rkh", slot: "d", name: "Rocking Horse", cost: 50, x: 70, y: 83, w: 15, zone: "f", desc: "Gallops all day without leaving the rug." },
  { id: "d_cld", slot: "d", name: "Bubbling Cauldron", cost: 55, x: 38, y: 80, w: 13, zone: "f", desc: "Smells like soup. Is probably soup." },
  { id: "d_bed", slot: "d", name: "Patchwork Quilt Bed", cost: 55, x: 31, y: 68, w: 22, zone: "f", desc: "Warm timber bed with a stitched quilt." },
  { id: "d_crs", slot: "d", name: "Family Crest", cost: 55, x: 51, y: 33, w: 14, zone: "w", desc: "Crossed spoons for a house of brave cooks." },
  { id: "d_sof", slot: "d", name: "Red Velvet Sofa", cost: 60, x: 66, y: 65, w: 22, zone: "f", desc: "Room for everyone if you squeeze." },
  { id: "d_cat", slot: "d", name: "Sleeping Hearth Cat", cost: 60, x: 41, y: 80, w: 12, zone: "f", desc: "Ginger tabby snoozing on a teal cushion." },
  { id: "d_tel", slot: "d", name: "Star Telescope", cost: 60, x: 15, y: 72, w: 15, zone: "f", desc: "Points at the window, just in case." },
  { id: "d_frp", slot: "d", name: "Stone Hearth", cost: 65, x: 50, y: 54, w: 21, zone: "f", desc: "Crackling fireplace with a little red kettle." },
  { id: "d_arm", slot: "d", name: "Standing Armor", cost: 70, x: 82, y: 58, w: 14, zone: "f", desc: "He won't move. Probably." },
  { id: "d_aqu", slot: "d", name: "Fish Tank", cost: 75, x: 37, y: 62, w: 18, zone: "f", desc: "Three fish, one tiny castle." },
  { id: "d_pia", slot: "d", name: "Upright Piano", cost: 80, x: 63, y: 60, w: 21, zone: "f", desc: "Only slightly out of tune." },
];

// Where hats and gear sit on the hero: [left, top, width] in the 320 x 420 space
// all costume and head pictures share.
const FIT = {
  h_flw: [90.0, 16.0, 141.0],
  h_bow: [80.0, -21.0, 160.0],
  h_str: [50.0, -19.0, 219.0],
  h_rai: [57.0, -25.0, 207.0],
  h_bea: [78.0, -57.0, 164.0],
  h_sun: [74.0, -35.0, 171.0],
  h_ear: [93.0, -77.0, 135.0],
  h_cat: [91.0, -27.0, 137.0],
  h_chf: [75.0, -74.0, 170.0],
  h_hlm: [62.0, -68.0, 195.0],
  h_bee: [91.0, -55.0, 138.0],
  h_det: [88.0, -38.0, 145.0],
  h_wiz: [65.0, -85.0, 190.0],
  h_fir: [65.0, -35.0, 190.0],
  h_frg: [82.0, -37.0, 156.0],
  h_pir: [62.0, -29.0, 196.0],
  h_mus: [68.0, -50.0, 184.0],
  h_vik: [46.0, -43.0, 230.0],
  h_hrn: [74.0, -46.0, 172.0],
  h_tia: [99.0, -24.0, 121.0],
  g_brm: [34.0, 177.0, 113.0],
  g_dst: [24.0, 124.0, 92.0],
  g_mop: [50.0, 113.0, 79.0],
  g_bkt: [41.0, 284.0, 80.0],
  g_spg: [23.0, 201.0, 102.0],
  g_rke: [26.0, 76.0, 81.0],
  g_wtr: [-13.0, 278.0, 138.0],
  g_pan: [12.0, 153.0, 96.0],
  g_spr: [34.0, 250.0, 89.0],
  g_net: [10.0, 9.0, 91.0],
  g_bok: [46.0, 213.0, 82.0],
  g_spn: [-15.0, 134.0, 114.0],
  g_umb: [-18.0, 52.0, 174.0],
  g_swd: [34.0, 88.0, 81.0],
  g_flg: [-45.0, 54.0, 144.0],
  g_lnt: [50.0, 291.0, 62.0],
  g_bal: [-40.0, 67.0, 153.0],
  g_shd: [22.0, 207.0, 104.0],
  g_lut: [29.0, 129.0, 109.0],
  g_wnd: [12.0, 139.0, 91.0],
};
// Gear carried in front of the hand instead of gripped by it
const GEAR_IN_FRONT = new Set(["g_spg", "g_shd", "g_bok"]);

// --- Epic style: each person can switch from the storybook to painted fantasy heroes ---
// Pictures: art/epic/b_<outfit>.webp (man) and g_<outfit>.webp (woman), all 620 x 880 in the same pose
const OUTFITS = [
  { id: "k_trv", slot: "k", name: "Road-Worn Traveler",  cost: 0,   desc: "A plain cloak, good boots, and a very long road." },
  { id: "k_sct", slot: "k", name: "Night Scout",         cost: 40,  desc: "Black leather and quiet feet. Nobody saw a thing." },
  { id: "k_rng", slot: "k", name: "Greenwood Ranger",    cost: 50,  desc: "The forest keeps its paths open for this cloak." },
  { id: "k_wld", slot: "k", name: "Marcher of the Wilds", cost: 60, desc: "Fur, leather, and a winter that gave up first." },
  { id: "k_kni", slot: "k", name: "Oath Knight",         cost: 80,  desc: "Steel to hold the line, blue so friends can find it." },
  { id: "k_stm", slot: "k", name: "Storm Mage",          cost: 90,  desc: "The runes hum shortly before the thunder does." },
  { id: "k_emb", slot: "k", name: "Ember Mage",          cost: 110, desc: "The seams never quite stopped burning." },
  { id: "k_elf", slot: "k", name: "Silverleaf Warden",   cost: 120, desc: "Each plate is hammered as thin as a leaf, and none has broken." },
  { id: "k_blk", slot: "k", name: "Thornplate Outcast",  cost: 130, desc: "Not here to be liked. Here to be there when it counts." },
  { id: "k_slt", slot: "k", name: "Stormlit Plate",      cost: 150, desc: "Heavy as a cliff, until the light wakes up in it." },
  { id: "k_drg", slot: "k", name: "Dragonscale Slayer",  cost: 170, desc: "The dragon was asked first. It said no." },
  { id: "k_kng", slot: "k", name: "High Sovereign",      cost: 200, desc: "A crown is optional. The cape does the talking." },
];

// grip: the point of the picture that sits in the hand, in %; h: height in the 900 x 880 scene
const ARMS = [
  { id: "w_mac", slot: "w", name: "Spiked Mace",       cost: 35, grip: [50, 70], h: 330, desc: "Simple questions, simple answers." },
  { id: "w_shl", slot: "w", name: "Wolfhead Shield",   cost: 40, grip: [40, 46], h: 250, front: true, desc: "It growls at whatever comes too close." },
  { id: "w_bow", slot: "w", name: "Yew Longbow",       cost: 45, grip: [22, 50], h: 520, desc: "Older than the kingdom, and still faster." },
  { id: "w_lan", slot: "w", name: "Ghostflame Lantern", cost: 50, grip: [50, 5], h: 210, desc: "Burns blue when something old is listening." },
  { id: "w_axe", slot: "w", name: "Rune-Edged Axe",    cost: 60, grip: [50, 62], h: 440, desc: "Both edges have a name. Only one is polite." },
  { id: "w_ham", slot: "w", name: "Mountain Hammer",   cost: 75, grip: [45, 66], h: 420, desc: "Takes a stubborn arm and a flat floor." },
];

// x: middle of the feet, y: ground line, h: height in the same scene; back: stands behind the hero
const COMPANY = [
  { id: "q_rvn", slot: "q", name: "Carrion Raven",     cost: 40,  x: 690, y: 862, h: 200, desc: "Knows every secret and shares about half." },
  { id: "q_owl", slot: "q", name: "Winter Owl",        cost: 50,  x: 690, y: 862, h: 215, desc: "Judges silently. Is usually right." },
  { id: "q_wlf", slot: "q", name: "Dire Wolf",         cost: 60,  x: 700, y: 866, h: 320, desc: "Chose you. That is how it works." },
  { id: "q_stg", slot: "q", name: "Lightcrown Stag",   cost: 80,  x: 700, y: 840, h: 600, back: true, desc: "Where it walks, the frost lets go." },
  { id: "q_pan", slot: "q", name: "Shadow Panther",    cost: 90,  x: 700, y: 866, h: 290, desc: "You will hear it only if it wants you to." },
  { id: "q_gol", slot: "q", name: "Mossback Golem",    cost: 100, x: 715, y: 864, h: 330, desc: "Slept for a thousand years. Still a bit grumpy." },
  { id: "q_ber", slot: "q", name: "Armored Bear",      cost: 110, x: 690, y: 846, h: 430, back: true, desc: "Forged its own opinions, and its own armor." },
  { id: "q_hrs", slot: "q", name: "Black Destrier",    cost: 130, x: 690, y: 836, h: 640, back: true, desc: "Has never lost a charge or refused an apple." },
  { id: "q_grf", slot: "q", name: "Cliff Griffin",     cost: 140, x: 690, y: 842, h: 520, back: true, desc: "Half eagle, half lion, entirely in charge." },
  { id: "q_spr", slot: "q", name: "Storm Spirit",      cost: 150, x: 720, y: 800, h: 520, back: true, desc: "A piece of the storm that decided to stay." },
  { id: "q_phx", slot: "q", name: "Ember Phoenix",     cost: 160, x: 710, y: 700, h: 470, back: true, desc: "Ends well. Then starts again." },
  { id: "q_dra", slot: "q", name: "Bronze Drake",      cost: 180, x: 700, y: 866, h: 360, desc: "Small for a dragon. Do not say so." },
];
// Middle of the raised fist in the 900 x 880 scene, for [man, woman]
const EPIC_HAND = {
  k_trv: [[271, 308], [276, 326]],
  k_sct: [[259, 301], [272, 309]],
  k_rng: [[272, 308], [274, 325]],
  k_wld: [[271, 308], [273, 326]],
  k_kni: [[269, 309], [269, 324]],
  k_stm: [[260, 301], [272, 308]],
  k_emb: [[259, 300], [271, 309]],
  k_elf: [[260, 302], [270, 292]],
  k_blk: [[254, 304], [268, 294]],
  k_slt: [[252, 301], [266, 309]],
  k_drg: [[256, 304], [265, 291]],
  k_kng: [[258, 303], [268, 294]],
};

const TITLES = [
  { id: "t_wan", slot: "t", name: "the Wanderer",       cost: 20,  desc: "For those who do not mind the long way round." },
  { id: "t_unb", slot: "t", name: "the Unbroken",       cost: 30,  desc: "Fell seven times. Stood up eight." },
  { id: "t_asw", slot: "t", name: "Ashwalker",          cost: 40,  desc: "Went through the fire, not around it." },
  { id: "t_oth", slot: "t", name: "Oathkeeper",         cost: 45,  desc: "Said it. Did it." },
  { id: "t_wlf", slot: "t", name: "Wolf of the North",  cost: 50,  desc: "Winter knows this name." },
  { id: "t_run", slot: "t", name: "Runebearer",         cost: 55,  desc: "Reads what others only step over." },
  { id: "t_nwt", slot: "t", name: "of the Last Watch", cost: 60, desc: "Awake so that the rest can sleep." },
  { id: "t_shd", slot: "t", name: "Shadowbane",         cost: 70,  desc: "Darkness keeps a respectful distance." },
  { id: "t_stm", slot: "t", name: "Stormborn",          cost: 85,  desc: "Arrived with the thunder and never quite left." },
  { id: "t_drg", slot: "t", name: "Dragonsworn",        cost: 100, desc: "There was a bargain. Nobody asks about it." },
  { id: "t_kng", slot: "t", name: "Kingmaker",          cost: 120, desc: "Has no crown. Decides who does." },
  { id: "t_leg", slot: "t", name: "the Living Legend",  cost: 150, desc: "The songs are, for once, too modest." },
];

// A helper holds 255 characters (42 items), so what someone owns is spread over four
const OWNED_FIELDS = ["owned", "owned_2", "owned_3", "owned_4"];
const MAX_DECOR = 20; // what fits in the 255 characters of a room layout

const SHOP_CATS = [
  { id: "c", icon: "shirt",  label: "Costumes", items: COSTUMES },
  { id: "h", icon: "hat",    label: "Hats",     items: HATS },
  { id: "g", icon: "broom",  label: "Gear",     items: GEAR },
  { id: "p", icon: "paw",    label: "Pets",     items: COMPANIONS },
  { id: "d", icon: "sofa",   label: "Decor",    items: DECOR },
  { id: "r", icon: "gift",   label: "Rewards",  items: [] },
];

const EPIC_CATS = [
  { id: "k", icon: "shirt",    label: "Armor",      items: OUTFITS },
  { id: "w", icon: "axe",      label: "Weapons",    items: ARMS },
  { id: "q", icon: "paw",      label: "Companions", items: COMPANY },
  { id: "t", icon: "medal",    label: "Titles",     items: TITLES },
  ...SHOP_CATS.slice(4),
];
const isEpic = (stats) => stats.equipped.s === "e";
const catsFor = (stats) => (isEpic(stats) ? EPIC_CATS : SHOP_CATS);
const WORN = new Set(["c", "h", "g", "p", "k", "w", "q", "t"]); // slots that can be tried on
const ALWAYS_ON = { c: "c_vil", k: "k_trv" }; // slots that are never empty; free from the start

// Places to try, in order, when a piece's usual spot in the room is taken
const ROOM_SPOTS = {
  w: [[27, 34], [39, 34], [51, 34], [63, 34], [74, 34], [33, 50], [45, 50], [57, 50], [69, 50]],
  h: [[50, 18], [36, 22], [64, 22], [25, 22], [76, 22]],
  r: [[48, 82], [28, 84], [72, 84]],
  f: [[30, 58], [44, 58], [58, 58], [72, 58], [15, 70], [86, 70], [29, 71], [73, 71], [22, 84], [36, 85], [66, 85], [80, 84], [90, 85], [10, 85]],
};
const roomBox = (def, x, y) => ({ x, y, w: def.w, h: (def.w * 16) / 9 });

// The usual spot if it is free, else the least crowded one
function freeSpot(def, placed) {
  const others = placed.filter((p) => ITEM_BY_ID[p.id].zone === def.zone).map((p) => roomBox(ITEM_BY_ID[p.id], p.x, p.y));
  if (def.zone === "f") others.push({ x: 53, y: 73, w: 12, h: 26 }); // the hero
  let best = null;
  for (const [x, y] of [[def.x, def.y], ...ROOM_SPOTS[def.zone]]) {
    const a = roomBox(def, x, y);
    const crowd = others.reduce((sum, b) => {
      const ox = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2);
      const oy = Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2);
      return ox > 0 && oy > 0 ? sum + (ox * oy) / Math.min(a.w * a.h, b.w * b.h) : sum;
    }, 0);
    if (!best || crowd < best.crowd - 0.01) best = { x, y, crowd };
    if (crowd < 0.15) break;
  }
  return { id: def.id, x: best.x, y: best.y };
}

const ALL_ITEMS = [...COSTUMES, ...HATS, ...GEAR, ...COMPANIONS, ...DECOR, ...OUTFITS, ...ARMS, ...COMPANY, ...TITLES];
const ITEM_BY_ID = Object.fromEntries(ALL_ITEMS.map((item) => [item.id, item]));

function parseEquipped(raw) {
  const res = { h: "", g: "", p: "", w: "", q: "", t: "", b: "", s: "", ...ALWAYS_ON };
  if (!raw || raw === "unknown" || raw === "unavailable") return res;
  for (const part of String(raw).split(";")) {
    const [k, v] = part.split("=");
    if (k === "b") {
      if (v === "g" || v === "b") res.b = v;
    } else if (k === "s") {
      if (v === "e") res.s = v;
    } else if (k && k in res && v && ITEM_BY_ID[v]) {
      res[k] = v;
    }
  }
  if (!res.c || !ITEM_BY_ID[res.c]) res.c = "c_vil";
  return res;
}

function parseOwned(raw) {
  const set = new Set(Object.values(ALWAYS_ON));
  if (!raw || raw === "unknown" || raw === "unavailable") return set;
  for (const part of String(raw).split(",")) {
    const id = part.trim();
    if (id && ITEM_BY_ID[id]) set.add(id);
  }
  return set;
}

function parseRoom(raw) {
  const placed = [];
  let lanternGlow = false;
  if (!raw || raw === "unknown" || raw === "unavailable") return { placed, lanternGlow };
  const [itemsPart, flagsPart] = String(raw).split(";");
  if (flagsPart && flagsPart.includes("lantern=1")) lanternGlow = true;
  if (itemsPart) {
    for (const token of itemsPart.split(",")) {
      const t = token.trim();
      if (!t) continue;
      const [id, coords] = t.split("@");
      if (!id || !ITEM_BY_ID[id]) continue;
      let x = ITEM_BY_ID[id].x;
      let y = ITEM_BY_ID[id].y;
      if (coords) {
        const [xs, ys] = coords.split(":");
        const xn = Number(xs);
        const yn = Number(ys);
        if (Number.isFinite(xn) && Number.isFinite(yn)) {
          x = Math.max(8, Math.min(92, xn));
          y = Math.max(10, Math.min(92, yn));
        }
      }
      if (!placed.some((p) => p.id === id)) {
        placed.push({ id, x, y });
      }
    }
  }
  return { placed, lanternGlow };
}

function serializeRoom(placed, lanternGlow) {
  const body = placed
    .map((p) => `${p.id}@${Math.round(p.x)}:${Math.round(p.y)}`)
    .join(",");
  return lanternGlow ? `${body};lantern=1` : body;
}

function parseItemCostLabel(label) {
  const str = String(label || "");
  const m = str.match(/\((\d+)\)\s*$/);
  const cost = m ? parseInt(m[1], 10) : 0;
  const clean = str.replace(/\s*\(\d+\)\s*$/, "").trim();
  return { raw: str, name: clean, cost };
}

function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function localDay(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function joinNames(names) {
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

class SkylightQuestCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {
      mode: "landscape",
      asset_base: "/local/skylight-quest/art",
      card_height: "",
      calendar_path: "family-calendar",
      home_path: "home",
      fullscreen_path: "family-quest-portrait",
      split_path: "family-calendar-portrait",
      parents_hash: "#questparents",
      weather_entity: "weather.home",
      living_map: true,   // weather, daylight and today's events on the map
      sound: true,        // fanfare when someone reaches the castle or the boss falls
      calendars: {
        ...Object.fromEntries(PLAYERS.map((p) => [p.key, `calendar.${p.key}`])),
        family: "calendar.family",
        birthdays: "calendar.birthdays",
        holidays: "calendar.holidays",
      },
    };
    this._hass = null;
    this._tab = "quest";          // quest | hero | shop | cottage
    this._questPanel = "tasks";   // tasks | leaderboard (used in compact / portrait-half)
    this._heroSlot = "c";         // c | h | g | p
    this._shopCat = "c";   // an id from SHOP_CATS
    this._previewItemId = "";
    this._selectedPlayer = "henry";
    this._todos = {};             // { mom: { items: [...], loaded: true }, ... }
    this._todoTimestamps = {};    // track last todo state change to re-fetch
    this._fetchingTodos = false;
    this._refetchTodos = false;
    this._events = [];            // today's calendar events, sorted by time
    this._eventsAt = 0;
    this._eventsSig = "";
    this._fetchingEvents = false;
    this._worldTimer = null;
    this._lastDamage = null;      // to shake the boss when it takes a hit
    this._bossHitUntil = 0;
    this._celebrations = [];
    this._celebrating = null;
    this._celebrateTimer = null;
    this._seenMemory = {};
    this._audio = null;
    this._lastSig = "";
    this._toast = null;
    this._toastTimer = null;
    this._drag = null;
    this._localRoom = null;       // { player, placed, lanternGlow } during/right after drag
    this._rendered = false;

    this._ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        const root = this.shadowRoot?.querySelector(".sq-root");
        if (root) {
          root.toggleAttribute("data-tight", height > 0 && height < 590);
          root.toggleAttribute("data-narrow", width > 0 && width < 720);
        }
      }
    });
  }

  connectedCallback() {
    this._ro.observe(this);
    if (!this._rendered) this._render();
    // Events pass and the sun sets even when nothing in Home Assistant changes
    this._worldTimer = setInterval(() => this._refreshEventsIfNeeded(), 60 * 1000);
  }

  disconnectedCallback() {
    this._ro.disconnect();
    clearInterval(this._worldTimer);
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._celebrations = [];
    this._endCelebration();
  }

  setConfig(config) {
    this._config = {
      ...this._config,
      ...(config || {}),
      calendars: { ...this._config.calendars, ...(config?.calendars || {}) },
    };
    this._lastSig = "";
    if (this._rendered) this._render();
  }

  getCardSize() {
    return this._config.mode === "portrait" ? 12 : 8;
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (!hass) return;

    // Sync active player from HA input_select.game_player on initial load or external change
    const haPlayer = (hass.states["input_select.game_player"]?.state || "").toLowerCase();
    if (first && PLAYERS.some((p) => p.key === haPlayer)) {
      this._selectedPlayer = haPlayer;
    }

    const sig = this._computeStateSignature(hass);
    if (sig !== this._lastSig) {
      this._lastSig = sig;
      this._refreshTodosIfNeeded(hass);
      if (!this._drag) {
        this._render();
      }
      this._checkCelebrations();
    }
    this._refreshEventsIfNeeded();
  }

  _computeStateSignature(hass) {
    const s = hass.states || {};
    const parts = [
      s["input_select.game_boss"]?.state,
      s["input_number.game_boss_hp"]?.state,
      s["input_boolean.game_boss_defeated"]?.state,
      s["input_number.game_bosses_defeated"]?.state,
      s["input_text.game_boss_reward"]?.state,
      s["input_boolean.game_paused"]?.state,
      this._config.living_map ? s[this._config.weather_entity]?.state : "",
      this._config.living_map ? s[this._config.weather_entity]?.attributes?.temperature : "",
      this._config.living_map ? this._getSkyPhase() : "",
      s["input_number.game_todo_points"]?.state,
      s["input_number.game_home_unlock_streak"]?.state,
      s["input_select.game_player"]?.state,
      s["input_select.game_chore"]?.state,
      s["input_select.game_reward"]?.state,
      JSON.stringify(s["input_select.game_chore"]?.attributes?.options || []),
      JSON.stringify(s["input_select.game_reward"]?.attributes?.options || []),
    ];
    for (const p of PLAYERS) {
      parts.push(
        s[`input_number.${p.key}_points`]?.state,
        s[`input_number.${p.key}_lifetime`]?.state,
        s[`input_number.${p.key}_week`]?.state,
        s[`input_boolean.${p.key}_castle_today`]?.state,
        s[`input_number.${p.key}_streak`]?.state,
        s[`input_number.${p.key}_best_streak`]?.state,
        s[`input_number.${p.key}_todo_done`]?.state,
        s[`input_boolean.${p.key}_active_today`]?.state,
        ...OWNED_FIELDS.map((f) => s[`input_text.${p.key}_${f}`]?.state),
        s[`input_text.${p.key}_equipped`]?.state,
        s[`input_text.${p.key}_room`]?.state,
        s[p.todo]?.state,
        s[p.todo]?.last_changed
      );
    }
    return parts.join("|");
  }

  async _refreshTodosIfNeeded(hass, force = false) {
    if (!hass) return;
    if (this._fetchingTodos) {
      this._refetchTodos = true; // changed again mid-fetch: look once more afterwards
      return;
    }
    // Clearing completed tasks changes only the done count, not the to-do entity
    const stamp = (p) =>
      [hass.states[p.todo]?.state, hass.states[p.todo]?.last_changed, hass.states[`input_number.${p.key}_todo_done`]?.state].join(":");
    const toFetch = PLAYERS.filter((p) => {
      const ts = stamp(p);
      return force || !this._todos[p.key] || this._todoTimestamps[p.key] !== ts;
    });
    if (toFetch.length === 0) return;

    this._fetchingTodos = true;
    try {
      await Promise.all(
        toFetch.map(async (p) => {
          const ts = stamp(p);
          let items = [];
          try {
            if (typeof hass.callWS === "function") {
              const resp = await hass.callWS({
                type: "call_service",
                domain: "todo",
                service: "get_items",
                service_data: { entity_id: p.todo },
                return_response: true,
              });
              const data = resp?.response?.[p.todo]?.items || resp?.[p.todo]?.items;
              if (Array.isArray(data)) items = data;
            }
          } catch (_err) {
            // Silently ignore if todo entity isn't created yet
          }
          this._todos[p.key] = { items, loaded: true };
          this._todoTimestamps[p.key] = ts;
        })
      );
    } finally {
      this._fetchingTodos = false;
      if (!this._drag) this._render();
      if (this._refetchTodos) {
        this._refetchTodos = false;
        this._refreshTodosIfNeeded(this._hass);
      }
    }
  }

  // --- Living map: today's calendar, weather and daylight ---

  async _refreshEventsIfNeeded() {
    const hass = this._hass;
    if (!hass || !this._config.living_map || this._fetchingEvents || typeof hass.callWS !== "function") return;
    const calendars = Object.entries(this._config.calendars).filter(([, id]) => id && hass.states[id]);
    if (calendars.length === 0) return;
    const sig = localDay() + calendars.map(([, id]) => hass.states[id].last_updated).join("|");
    if (sig === this._eventsSig && Date.now() - this._eventsAt < EVENT_REFRESH_MS) return;

    this._fetchingEvents = true;
    this._eventsSig = sig;
    this._eventsAt = Date.now();
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    try {
      const resp = await hass.callWS({
        type: "call_service",
        domain: "calendar",
        service: "get_events",
        service_data: {
          entity_id: calendars.map(([, id]) => id),
          start_date_time: dayStart.toISOString(),
          end_date_time: dayEnd.toISOString(),
        },
        return_response: true,
      });
      const merged = new Map();
      for (const [owner, id] of calendars) {
        for (const ev of resp?.response?.[id]?.events || []) {
          const dateOnly = !String(ev.start).includes("T");
          const start = dateOnly ? dayStart : new Date(ev.start);
          const end = dateOnly ? dayEnd : new Date(ev.end);
          const summary = String(ev.summary || "Event").trim();
          // The same event on two calendars is one signpost with two owners
          const key = `${summary.toLowerCase()}@${dateOnly ? "day" : start.getTime()}`;
          if (merged.has(key)) {
            merged.get(key).owners.push(owner);
            continue;
          }
          const kind = owner === "birthdays"
            ? EVENT_KINDS[0]
            : EVENT_KINDS.find((k) => k.re.test(summary)) || DEFAULT_KIND;
          merged.set(key, {
            summary,
            location: ev.location || "",
            start: start.getTime(),
            end: end.getTime(),
            allDay: dateOnly || start < dayStart,
            birthday: kind === EVENT_KINDS[0],
            icon: owner === "holidays" ? "e_star.png" : kind.icon,
            place: owner === "holidays" ? "Holiday" : kind.place,
            owners: [owner],
          });
        }
      }
      this._events = [...merged.values()].sort((a, b) => a.start - b.start);
    } catch (_err) {
      // Keep the events we have; the next refresh tries again
    } finally {
      this._fetchingEvents = false;
      if (this._tab === "quest" && !this._drag) this._render();
    }
  }

  _getSkyPhase() {
    const sun = this._hass?.states["sun.sun"];
    if (!sun) return "day";
    const elevation = Number(sun.attributes?.elevation);
    if (!Number.isFinite(elevation)) return sun.state === "below_horizon" ? "night" : "day";
    return elevation > 4 ? "day" : elevation > -6 ? "dusk" : "night";
  }

  _formatTime(ms) {
    const fmt = this._hass?.locale?.time_format;
    const opts = { hour: "numeric", minute: "2-digit" };
    if (fmt === "12" || fmt === "24") opts.hour12 = fmt === "12";
    return new Date(ms).toLocaleTimeString(this._hass?.locale?.language, opts);
  }

  _ownerLook(owner) {
    const p = PLAYERS.find((x) => x.key === owner);
    return {
      name: p ? p.name : owner.charAt(0).toUpperCase() + owner.slice(1),
      color: `var(--${owner}-default-primary-color, ${p ? p.color : "#f5b700"})`,
    };
  }

  _showEvent(idx) {
    const ev = this._events[idx];
    if (!ev) return;
    const who = joinNames(ev.owners.map((o) => this._ownerLook(o).name));
    const when = ev.allDay ? "all day" : `${this._formatTime(ev.start)} – ${this._formatTime(ev.end)}`;
    this._showToast(`${ev.place}: ${ev.summary} · ${who} · ${when}${ev.location ? ` · ${ev.location}` : ""}`, "muted");
  }

  _renderSky(isPortrait) {
    if (!this._config.living_map) return "";
    const phase = this._getSkyPhase();
    const wx = WEATHER[this._hass?.states[this._config.weather_entity]?.state] || { fx: [] };
    const lamps = isPortrait ? PORTRAIT_LAMPS : LANDSCAPE_LAMPS;
    const windows = isPortrait ? PORTRAIT_WINDOWS : LANDSCAPE_WINDOWS;
    const fx = wx.fx.filter((f) => f !== "sun" || phase === "day");

    const clouds = Array.from({ length: wx.clouds || 0 }, (_, i) => {
      // A negative delay from the clock keeps clouds in place when the card re-renders
      const secs = 90 + i * 34;
      const delay = -((Date.now() / 1000 + i * 41) % secs);
      return `<img class="sq-cloud" src="${escHtml(this._art(`cloud${(i % 3) + 1}.png`))}" alt="" style="top:${[4, 12, 1, 16][i]}%; width:${[17, 12, 21, 14][i]}%; animation-duration:${secs}s; animation-delay:${delay.toFixed(1)}s;" />`;
    }).join("");

    const glows = phase === "day" ? "" : [
      ...lamps.map(([x, y], i) => `<span class="sq-lamp" style="left:${x}%; top:${y}%; animation-delay:${-(i % 5) * 0.7}s;"></span>`),
      ...windows.map(([x, y]) => `<span class="sq-lamp is-window" style="left:${x}%; top:${y}%;"></span>`),
    ].join("");

    const bunting = this._events.some((e) => e.birthday) ? this._renderBunting(isPortrait) : "";
    return `
      <div class="sq-sky" data-phase="${phase}" aria-hidden="true">
        ${bunting}
        <div class="sq-sky-clip">
          ${clouds}
          <div class="sq-fx sq-fx-${phase}"></div>
          ${fx.map((f) => `<div class="sq-fx sq-fx-${f}"></div>`).join("")}
        </div>
        ${glows}
      </div>
    `;
  }

  _renderBunting(isPortrait) {
    // Strung between the castle towers
    const [file, x, y, w] = isPortrait ? ["bunting-portrait.png", 56.2, 16.4, 18.4] : ["bunting-landscape.png", 78.4, 17.6, 9.6];
    return `<img class="sq-bunting" src="${escHtml(this._art(file))}" alt="" style="left:${x}%; top:${y}%; width:${w}%;" />`;
  }

  _renderEventSigns(isPortrait) {
    if (!this._config.living_map) return { signs: "", chips: "" };
    const slots = isPortrait ? PORTRAIT_SIGNS : LANDSCAPE_SIGNS;
    const now = Date.now();
    const indexed = this._events.map((ev, idx) => ({ ev, idx }));
    const timed = indexed.filter(({ ev }) => !ev.allDay);
    // On a packed day, drop what's already over before anything still to come
    const over = timed.filter(({ ev }) => ev.end <= now).length;
    const from = Math.min(Math.max(0, timed.length - slots.length), over);
    const shown = timed.slice(from, from + slots.length);
    const next = shown.find(({ ev }) => ev.end > now);

    const signs = shown.map(({ ev, idx }, i) => {
      const cls = ev.end <= now ? "is-past" : next && next.idx === idx ? "is-next" : "";
      const dots = ev.owners.map((o) => `<i style="background:${this._ownerLook(o).color}"></i>`).join("");
      return `
        <button class="sq-sign ${cls}" data-action="show-event" data-idx="${idx}"
                style="left:${slots[i][0]}%; top:${slots[i][1]}%;"
                title="${escHtml(`${ev.place}: ${ev.summary}`)}">
          <img class="sq-sign-icon" src="${escHtml(this._art(ev.icon))}" alt="" />
          <span class="sq-sign-text">
            <span class="sq-sign-time">${escHtml(this._formatTime(ev.start))}${dots}</span>
            <span class="sq-sign-name">${escHtml(ev.summary)}</span>
          </span>
        </button>
      `;
    }).join("");

    const allDay = indexed.filter(({ ev }) => ev.allDay);
    let chips = allDay.slice(0, 2)
      .map(({ ev, idx }) => `<button class="sq-map-chip" data-action="show-event" data-idx="${idx}"><img src="${escHtml(this._art(ev.icon))}" alt="" />${escHtml(ev.summary)}</button>`)
      .join("");
    const hidden = timed.length - shown.length + Math.max(0, allDay.length - 2);
    if (hidden > 0) chips += `<span class="sq-map-chip">+${hidden} more today</span>`;
    return { signs, chips };
  }

  // --- Celebrations: castle moments and boss defeats ---

  _readSeen() {
    try {
      return JSON.parse(localStorage.getItem(SEEN_KEY)) || {};
    } catch (_e) {
      return this._seenMemory;
    }
  }

  _writeSeen(seen) {
    this._seenMemory = seen;
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    } catch (_e) {}
  }

  // "Seen" is remembered per screen, so a castle reached from the to-do page or a
  // phone still gets its moment the next time this card is opened.
  _checkCelebrations() {
    const s = this._hass?.states || {};
    const seen = this._readSeen();
    const today = localDay();
    const castle = { ...(seen.castle || {}) };
    const arrived = PLAYERS.filter(
      (p) => s[`input_boolean.${p.key}_castle_today`]?.state === "on" && castle[p.key] !== today
    );
    const bossCount = Number(s["input_number.game_bosses_defeated"]?.state) || 0;
    const bossFell = s["input_boolean.game_boss_defeated"]?.state === "on" && seen.boss !== bossCount;
    if (arrived.length === 0 && !bossFell) return;

    for (const p of arrived) castle[p.key] = today;
    this._writeSeen({ castle, boss: bossFell ? bossCount : seen.boss });
    if (arrived.length > 0) this._celebrations.push({ type: "castle", keys: arrived.map((p) => p.key) });
    if (bossFell) this._celebrations.push({ type: "boss" });
    this._nextCelebration();
  }

  _nextCelebration() {
    if (this._celebrating || this._celebrations.length === 0) return;
    const slot = this.shadowRoot?.querySelector(".sq-celebrate-slot");
    if (!slot) return;
    const c = (this._celebrating = this._celebrations.shift());
    const s = this._hass?.states || {};
    const epic = c.type === "castle" && c.keys.every((k) => isEpic(this._getPlayerStats(k)));

    let inner = "";
    if (c.type === "castle") {
      const heroes = PLAYERS.filter((p) => c.keys.includes(p.key));
      const bonus = Number(s["input_number.game_castle_bonus"]?.state) || 0;
      inner = `
        <div class="sq-cel-heroes">${heroes.map((p) => this._renderPaperDoll(this._getPlayerStats(p.key).equipped, "cel", p.color)).join("")}</div>
        <img class="sq-cel-chest" src="${escHtml(this._art("chest.png"))}" alt="" />
        <h2>${escHtml(joinNames(heroes.map((p) => p.name)))} reached Chore Castle!</h2>
        <p>Every task done today${bonus > 0 ? ` · <strong>+${bonus} ★</strong> castle treasure${heroes.length > 1 ? " each" : ""}` : ""}</p>
      `;
    } else {
      const boss = this._getBoss();
      inner = `
        <img class="sq-cel-boss" src="${escHtml(this._art(boss.art))}" alt="" />
        <h2>The ${escHtml(boss.name)} is defeated!</h2>
        <p>${boss.reward ? `The whole family earned: <strong>${this._icon("gift")} ${escHtml(boss.reward)}</strong>` : "The whole family did it together!"}</p>
      `;
    }

    const colors = PLAYERS.map((p) => p.color).concat("#f5b700", "#c94032");
    const confetti = Array.from({ length: 70 }, (_, i) =>
      `<i style="left:${(Math.random() * 100).toFixed(1)}%; background:${colors[i % colors.length]}; --dx:${(Math.random() * 160 - 80).toFixed(0)}px; --r:${(Math.random() * 1080 - 540).toFixed(0)}deg; animation-delay:${(Math.random() * 1.6).toFixed(2)}s; animation-duration:${(2.6 + Math.random() * 2).toFixed(2)}s;"></i>`
    ).join("");

    slot.innerHTML = `<div class="sq-celebrate" role="status"><div class="sq-confetti" aria-hidden="true">${confetti}</div><div class="sq-cel-card ${epic ? "is-epic" : ""}">${inner}<small>Tap to continue</small></div></div>`;
    slot.firstElementChild.addEventListener("click", () => this._endCelebration());
    this._celebrateTimer = setTimeout(() => this._endCelebration(), 9000);
    this._playFanfare(c.type === "boss");
  }

  _endCelebration() {
    clearTimeout(this._celebrateTimer);
    this._celebrating = null;
    const slot = this.shadowRoot?.querySelector(".sq-celebrate-slot");
    if (slot) slot.innerHTML = "";
    this._nextCelebration();
  }

  // Browsers only allow sound once the screen has been touched, so the audio
  // context is created on the first tap.
  _unlockAudio() {
    if (!this._config.sound) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!this._audio && Ctx) this._audio = new Ctx();
    if (this._audio?.state === "suspended") this._audio.resume();
  }

  _playFanfare(big) {
    const ctx = this._audio;
    if (!this._config.sound || !ctx || ctx.state !== "running") return;
    const notes = big
      ? [[392, 0, 0.14], [392, 0.16, 0.14], [392, 0.32, 0.14], [523, 0.48, 0.4], [466, 0.9, 0.2], [523, 1.12, 0.2], [587, 1.34, 0.2], [784, 1.56, 0.9]]
      : [[523, 0, 0.14], [659, 0.15, 0.14], [784, 0.3, 0.14], [1047, 0.45, 0.6]];
    for (const [freq, at, len] of notes) {
      const t = ctx.currentTime + 0.05 + at;
      for (const mult of [1, 1.5]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = freq * mult;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(mult === 1 ? 0.16 : 0.05, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + len + 0.05);
      }
    }
  }

  // --- Weekly boss ---

  _getBoss() {
    const s = this._hass?.states || {};
    const name = s["input_select.game_boss"]?.state;
    if (!name || name === "unavailable" || name === "unknown") return null;
    const reward = s["input_text.game_boss_reward"]?.state || "";
    return {
      name,
      ...(BOSSES[name] || DEFAULT_BOSS),
      hp: Math.max(1, Number(s["input_number.game_boss_hp"]?.state) || 400),
      damage: PLAYERS.reduce((sum, p) => sum + (Number(s[`input_number.${p.key}_week`]?.state) || 0), 0),
      defeated: s["input_boolean.game_boss_defeated"]?.state === "on",
      trophies: Number(s["input_number.game_bosses_defeated"]?.state) || 0,
      reward: ["unknown", "unavailable"].includes(reward) ? "" : reward,
      paused: s["input_boolean.game_paused"]?.state === "on",
    };
  }

  _renderBossBanner() {
    const boss = this._getBoss();
    if (!boss) return "";
    if (this._lastDamage !== null && boss.damage > this._lastDamage) this._bossHitUntil = Date.now() + 700;
    this._lastDamage = boss.damage;
    const hit = !boss.defeated && Date.now() < this._bossHitUntil;

    // Each person's stars are their own slice of the damage bar
    const scale = 100 / Math.max(boss.hp, boss.damage);
    const slices = PLAYERS.map((p) => ({ p, week: this._getPlayerStats(p.key).week }))
      .filter(({ week }) => week > 0)
      .map(({ p, week }) => `<span style="width:${(week * scale).toFixed(2)}%; background: var(${p.colorVar}, ${p.color});" title="${escHtml(p.name)}: ${week} ★"></span>`)
      .join("");
    const daysLeft = 7 - ((new Date().getDay() + 6) % 7);
    const timing = boss.paused ? `${this._icon("rest")} Paused` : `${this._icon("sand")} ${daysLeft === 1 ? "Last day!" : `${daysLeft} days left`}`;
    const trophies = boss.trophies > 0 ? `<span title="Bosses defeated">${this._icon("trophy")} ×${boss.trophies}</span>` : "";

    return `
      <section class="sq-boss ${boss.defeated ? "is-defeated" : ""} ${hit ? "is-hit" : ""}">
        <img class="sq-boss-art" src="${escHtml(this._art(boss.art))}" alt="${escHtml(boss.name)}" />
        <div class="sq-boss-info">
          <div class="sq-boss-row">
            <strong class="sq-boss-name">${escHtml(boss.name)}</strong>
            <span class="sq-boss-taunt">${boss.defeated ? "Defeated! A new foe arrives on Monday." : `“${escHtml(boss.taunt)}”`}</span>
            <span class="sq-boss-meta">${trophies}<span>${timing}</span></span>
          </div>
          <div class="sq-boss-bar" role="progressbar" aria-label="Boss damage" aria-valuemin="0" aria-valuemax="${boss.hp}" aria-valuenow="${Math.min(boss.hp, boss.damage)}">${slices}</div>
          <div class="sq-boss-row">
            <span>${this._icon("e_swords")} <strong>${boss.damage}</strong> / ${boss.hp} ★ together this week</span>
            <span class="sq-boss-reward">${this._icon("gift")} ${boss.reward ? escHtml(boss.reward) : "Pick a family reward in Parents"}</span>
          </div>
        </div>
      </section>
    `;
  }

  _getPlayerStats(key) {
    const s = this._hass?.states || {};
    const num = (ent, d = 0) => {
      const v = Number(s[ent]?.state);
      return Number.isFinite(v) ? v : d;
    };
    const points = num(`input_number.${key}_points`, 0);
    const lifetime = num(`input_number.${key}_lifetime`, 0);
    const week = num(`input_number.${key}_week`, 0);
    const streak = num(`input_number.${key}_streak`, 0);
    const bestStreak = num(`input_number.${key}_best_streak`, 0);
    const activeToday = s[`input_boolean.${key}_active_today`]?.state === "on";
    const owned = parseOwned(OWNED_FIELDS.map((f) => s[`input_text.${key}_${f}`]?.state || "").join(","));
    const equipped = parseEquipped(s[`input_text.${key}_equipped`]?.state);
    equipped.b = equipped.b || PLAYERS.find((p) => p.key === key)?.body || "b";
    equipped.name = PLAYERS.find((p) => p.key === key)?.name || "";
    equipped.level = Math.floor(lifetime / 100) + 1;
    const roomRaw = s[`input_text.${key}_room`]?.state || "";
    const room =
      this._localRoom && this._localRoom.player === key
        ? this._localRoom
        : { player: key, ...parseRoom(roomRaw) };

    const todoList = this._todos[key]?.items || [];
    const totalTasks = todoList.length;
    const doneTasks = todoList.filter((it) => it.status === "completed").length;
    // Fallback to HA entity count if todo.get_items hasn't loaded yet
    const fallbackPending = num(`todo.${key}`, 0);
    const fallbackDone = num(`input_number.${key}_todo_done`, 0);
    const effTotal = totalTasks > 0 ? totalTasks : fallbackPending + fallbackDone;
    const effDone = totalTasks > 0 ? doneTasks : fallbackDone;

    const progress = effTotal > 0 ? Math.min(1, effDone / effTotal) : 0;
    const step = effTotal > 0 ? Math.min(10, Math.round(progress * 10)) : 0;
    const level = Math.floor(lifetime / 100) + 1;
    const xpPct = lifetime % 100;

    return {
      key,
      points,
      lifetime,
      week,
      streak,
      bestStreak,
      activeToday,
      owned,
      equipped,
      room,
      todoList,
      doneTasks: effDone,
      totalTasks: effTotal,
      progress,
      step,
      level,
      xpPct,
    };
  }

  _getMaxWeek() {
    return Math.max(0, ...PLAYERS.map((p) => Number(this._hass?.states[`input_number.${p.key}_week`]?.state) || 0));
  }

  _getBadges(stats, maxWeek, unlockStreak) {
    const badges = [];
    if (stats.lifetime > 0) badges.push({ icon: "sprout", label: "First Quest" });
    if (stats.lifetime >= 100) badges.push({ icon: "e_star", label: "100 ★ Earned" });
    if (stats.lifetime >= 500) badges.push({ icon: "trophy", label: "500 ★ Hero" });
    if (stats.bestStreak >= 7) badges.push({ icon: "flame", label: "7-Day Streak" });
    if (stats.bestStreak >= unlockStreak) badges.push({ icon: "cottage", label: "Cottage Keeper" });
    if (stats.bestStreak >= 30) badges.push({ icon: "gem", label: "30-Day Legend" });
    if (stats.week > 0 && stats.week === maxWeek) badges.push({ icon: "crown", label: "Leading This Week" });
    return badges;
  }

  _getUnlockStreak() {
    const v = Number(this._hass?.states["input_number.game_home_unlock_streak"]?.state);
    return Number.isFinite(v) && v >= 1 ? v : 7;
  }

  _getTodoPointsValue() {
    const v = Number(this._hass?.states["input_number.game_todo_points"]?.state);
    return Number.isFinite(v) && v >= 1 ? v : 5;
  }

  _showToast(msg, tone = "gold") {
    this._toast = { msg, tone };
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this._toast = null;
      this._renderToastOnly();
    }, 2800);
    this._renderToastOnly();
  }

  _renderToastOnly() {
    const el = this.shadowRoot?.querySelector(".sq-toast-slot");
    if (!el) return;
    if (!this._toast) {
      el.innerHTML = "";
      return;
    }
    el.innerHTML = `<div class="sq-toast sq-toast-${escHtml(this._toast.tone)}">${escHtml(this._toast.msg)}</div>`;
  }

  _art(file) {
    const base = String(this._config.asset_base || "/local/skylight-quest/art").replace(/\/+$/, "");
    return `${base}/${file}?v=${ART_VERSION}`;
  }

  // A painted icon: i_<name>.png, or one of the e_ event pictures
  _icon(name, label = "") {
    const file = name.startsWith("e_") ? name : `i_${name}`;
    return `<img class="sq-ico" src="${escHtml(this._art(`${file}.png`))}" alt="${escHtml(label)}"${label ? ` title="${escHtml(label)}"` : ""} draggable="false" />`;
  }

  // Painted textures used from the stylesheet. Resolved against the page, because
  // a relative url() inside a custom property has no reliable base.
  _artVars() {
    const files = { sign: "sign.png", "sign-next": "sign-next.png", rain: "wx-rain.png", snow: "wx-snow.png", wind: "wx-wind.png", peaks: "quest-map-landscape.jpg", mist: "epic/mist.jpg" };
    return Object.entries(files)
      .map(([k, f]) => ` --art-${k}: url('${escHtml(new URL(this._art(f), document.baseURI).href)}');`)
      .join("");
  }

  _selectPlayer(key) {
    if (!PLAYERS.some((p) => p.key === key)) return;
    this._selectedPlayer = key;
    this._localRoom = null;
    const pObj = PLAYERS.find((p) => p.key === key);
    if (this._hass && pObj) {
      this._hass.callService("input_select", "select_option", {
        entity_id: "input_select.game_player",
        option: pObj.name,
      });
    }
    this._render();
  }

  async _toggleTask(idx) {
    const pObj = PLAYERS.find((p) => p.key === this._selectedPlayer);
    const cache = this._todos[this._selectedPlayer];
    if (!pObj || !cache || !cache.items[idx]) return;

    const item = cache.items[idx];
    const nextStatus = item.status === "completed" ? "needs_action" : "completed";
    const todoPts = this._getTodoPointsValue();

    // Optimistic update so map token moves immediately
    cache.items[idx] = { ...item, status: nextStatus };
    this._render();

    if (nextStatus === "completed") {
      this._showToast(`+${todoPts} ★ ${item.summary} — onward along the trail!`, "gold");
    } else {
      this._showToast(`-${todoPts} ★ Unchecked "${item.summary}"`, "muted");
    }

    if (this._hass) {
      try {
        await this._hass.callService("todo", "update_item", {
          entity_id: pObj.todo,
          item: item.uid || item.summary,
          status: nextStatus,
        });
      } catch (_err) {
        // Fallback by summary if uid failed
        try {
          await this._hass.callService("todo", "update_item", {
            entity_id: pObj.todo,
            item: item.summary,
            status: nextStatus,
          });
        } catch (_err2) {}
      }
      setTimeout(() => this._refreshTodosIfNeeded(this._hass, true), 450);
    }
  }

  async _claimBonusChore(choreLabel) {
    const pObj = PLAYERS.find((p) => p.key === this._selectedPlayer);
    if (!pObj || !this._hass) return;
    const parsed = parseItemCostLabel(choreLabel);
    if (parsed.cost <= 0) {
      this._showToast("Add bonus chores in Parents → Quest Chores!", "muted");
      return;
    }
    await this._hass.callService("script", "game_award_selected", {
      player: pObj.name,
      chore_label: choreLabel,
    });
    this._showToast(`+${parsed.cost} ★ ${parsed.name}!`, "gold");
  }

  async _buyItem(item) {
    const pObj = PLAYERS.find((p) => p.key === this._selectedPlayer);
    if (!pObj || !this._hass) return;
    const stats = this._getPlayerStats(pObj.key);
    if (stats.owned.has(item.id)) return;
    if (stats.points < item.cost) {
      this._showToast(`Need ${item.cost} ★ (${pObj.name} has ${stats.points} ★)`, "warn");
      return;
    }
    await this._hass.callService("script", "game_buy_item", {
      player: pObj.name,
      item_id: item.id,
      item_name: item.name,
      cost: item.cost,
    });
    this._showToast(`Unlocked ${item.name}!`, "emerald");
  }

  async _equipItem(slot, itemId) {
    const pObj = PLAYERS.find((p) => p.key === this._selectedPlayer);
    if (!pObj || !this._hass) return;
    await this._hass.callService("script", "game_equip_item", {
      player: pObj.name,
      slot,
      item_id: itemId,
    });
    const item = ITEM_BY_ID[itemId];
    this._showToast(slot === "s" ? (itemId ? `${pObj.name} enters the realm.` : `${pObj.name} is back in the storybook.`) : slot === "b" ? `${pObj.name} looks ready for adventure!` : item ? `Equipped ${item.name}` : "Removed accessory", "emerald");
  }

  async _redeemReward(rewardLabel) {
    const pObj = PLAYERS.find((p) => p.key === this._selectedPlayer);
    if (!pObj || !this._hass) return;
    const parsed = parseItemCostLabel(rewardLabel);
    if (parsed.cost <= 0) {
      this._showToast("Add rewards in Parents → Quest Rewards!", "muted");
      return;
    }
    const stats = this._getPlayerStats(pObj.key);
    if (stats.points < parsed.cost) {
      this._showToast(`Not enough ★ – ${pObj.name} has ${stats.points} ★, needs ${parsed.cost} ★`, "warn");
      return;
    }
    await this._hass.callService("script", "game_redeem_selected", {
      player: pObj.name,
      reward_label: rewardLabel,
    });
    this._showToast(`Redeemed "${parsed.name}" for ${parsed.cost} ★!`, "gold");
  }

  _getSlotLimit(bestStreak, unlockStreak) {
    if (bestStreak >= 30) return MAX_DECOR;
    if (bestStreak >= 14) return 10;
    if (bestStreak >= unlockStreak) return 6;
    return 0;
  }

  async _toggleDecorInRoom(itemId) {
    const key = this._selectedPlayer;
    const pObj = PLAYERS.find((p) => p.key === key);
    const stats = this._getPlayerStats(key);
    const unlockStreak = this._getUnlockStreak();
    if (stats.bestStreak < unlockStreak) return;

    const limit = this._getSlotLimit(stats.bestStreak, unlockStreak);
    const placed = [...stats.room.placed];
    const idx = placed.findIndex((p) => p.id === itemId);
    if (idx >= 0) {
      placed.splice(idx, 1);
    } else {
      if (placed.length >= limit) {
        this._showToast(`Cottage holds ${limit} items${limit < MAX_DECOR ? " (reach 14d/30d streak for more!)" : ""}`, "warn");
        return;
      }
      placed.push(freeSpot(ITEM_BY_ID[itemId], placed));
    }
    await this._saveRoomLayout(pObj, placed, stats.room.lanternGlow);
  }

  async _autoTidyRoom() {
    const key = this._selectedPlayer;
    const pObj = PLAYERS.find((p) => p.key === key);
    const stats = this._getPlayerStats(key);
    const unlockStreak = this._getUnlockStreak();
    const limit = this._getSlotLimit(stats.bestStreak, unlockStreak);
    // Keep what is already in the room, then fill up with the rest
    const inRoom = new Set(stats.room.placed.map((p) => p.id));
    const ownedDecor = DECOR.filter((d) => stats.owned.has(d.id))
      .sort((a, b) => inRoom.has(b.id) - inRoom.has(a.id))
      .slice(0, limit);
    if (ownedDecor.length === 0) {
      this._showToast("Buy cottage decorations in the Shop first!", "muted");
      return;
    }
    const placed = [];
    for (const d of ownedDecor) placed.push(freeSpot(d, placed));
    await this._saveRoomLayout(pObj, placed, stats.room.lanternGlow);
    this._showToast("Cottage tidied up!", "emerald");
  }

  async _toggleLanternGlow() {
    const key = this._selectedPlayer;
    const pObj = PLAYERS.find((p) => p.key === key);
    const stats = this._getPlayerStats(key);
    if (stats.bestStreak < 14) return;
    await this._saveRoomLayout(pObj, stats.room.placed, !stats.room.lanternGlow);
  }

  async _saveRoomLayout(pObj, placed, lanternGlow) {
    this._localRoom = { player: pObj.key, placed, lanternGlow };
    this._render();
    if (this._hass) {
      await this._hass.callService("script", "game_save_room", {
        player: pObj.name,
        layout: serializeRoom(placed, lanternGlow),
      });
    }
  }

  _navigateTo(viewOrHash) {
    if (!viewOrHash) return;
    if (viewOrHash.startsWith("#")) {
      window.location.hash = viewOrHash;
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      return;
    }
    // Check if preview harness handles navigation cleanly
    const ev = new CustomEvent("skylight-navigate", {
      detail: { path: viewOrHash },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    const notCanceled = this.dispatchEvent(ev);
    if (!notCanceled) return;

    // Standard Home Assistant Lovelace relative view navigation
    const parts = window.location.pathname.split("/").filter(Boolean);
    const base = parts.length >= 2 ? `/${parts[0]}/${viewOrHash.replace(/^\//, "")}` : `/${viewOrHash.replace(/^\//, "")}`;
    history.pushState(null, "", base);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  // The dressed hero as a stack of pictures. Everything is placed in the 320 x 420
  // space the costumes are painted in, so it fits at any size.
  _renderFigure(equipped, { pet = true } = {}) {
    const costume = ITEM_BY_ID[equipped.c] || ITEM_BY_ID.c_vil;
    const girl = equipped.b === "g";
    const layer = (file, cls = "", style = "", alt = "") =>
      `<img class="${cls}" style="${style}" src="${escHtml(this._art(`${file}.png`))}" alt="${escHtml(alt)}" draggable="false" />`;
    const worn = (id) => {
      const [x, y, w] = FIT[id];
      return layer(id, "sq-fig-worn", `left:${((x / 320) * 100).toFixed(2)}%; top:${((y / 420) * 100).toFixed(2)}%; width:${((w / 320) * 100).toFixed(2)}%;`, ITEM_BY_ID[id].name);
    };
    return `
      <div class="sq-fig">
        ${girl ? layer("head_g_back") : ""}
        ${layer(costume.id, "", "", costume.name)}
        ${equipped.g ? worn(equipped.g) : ""}
        ${equipped.g && !GEAR_IN_FRONT.has(equipped.g) ? layer(costume.id, "sq-fig-hand") : ""}
        ${layer(girl ? "head_g" : "head_b")}
        ${equipped.h ? worn(equipped.h) : ""}
        ${pet && equipped.p ? layer(equipped.p, "sq-fig-pet", "", ITEM_BY_ID[equipped.p].name) : ""}
      </div>
    `;
  }

  // Fonts have to be registered on the page, not in the shadow root
  _loadEpicFont() {
    if (this._epicFont || typeof FontFace === "undefined") return;
    this._epicFont = new FontFace("Quest Cinzel", `url("${new URL(this._art("epic/cinzel-700.woff2"), document.baseURI).href}")`, { weight: "700" });
    this._epicFont.load().then((f) => document.fonts.add(f)).catch(() => {});
  }

  // Head and hat only, for round badges
  _renderFace(equipped) {
    if (equipped.s === "e") {
      return `<span class="sq-face"><img class="sq-face-art" src="${escHtml(this._epicArt(equipped))}" alt="" draggable="false" /></span>`;
    }
    return `<span class="sq-face ${equipped.h ? "has-hat" : ""}">${this._renderFigure({ ...equipped, g: "" }, { pet: false })}</span>`;
  }

  _epicArt(equipped) {
    return this._art(`epic/${equipped.b === "g" ? "g" : "b"}_${equipped.k.slice(2)}.webp`);
  }

  // The epic hero as a stack of pictures in a 900 x 880 scene: companion, hero,
  // weapon, and then the fist once more so that it closes around the weapon.
  _renderEpicFigure(equipped) {
    const pct = (v, of) => `${((v / of) * 100).toFixed(2)}%`;
    const art = (id) => escHtml(this._art(`epic/${id}.webp`));
    const outfit = ITEM_BY_ID[equipped.k];
    const arm = ITEM_BY_ID[equipped.w];
    const pet = ITEM_BY_ID[equipped.q];
    const hero = (cls = "") => `<img class="sq-efig-hero ${cls}" src="${escHtml(this._epicArt(equipped))}" alt="${cls ? "" : escHtml(outfit.name)}" draggable="false" />`;
    const [hx, hy] = EPIC_HAND[equipped.k][equipped.b === "g" ? 1 : 0];
    const petHtml = pet
      ? `<img class="sq-efig-pet" style="left:${pct(pet.x, 900)}; bottom:${pct(880 - pet.y, 880)}; height:${pct(pet.h, 880)};" src="${art(pet.id)}" alt="${escHtml(pet.name)}" draggable="false" />`
      : "";
    const armHtml = arm
      ? `<img class="sq-efig-arm" style="left:${pct(hx, 900)}; top:${pct(hy, 880)}; height:${pct(arm.h, 880)}; transform: translate(-${arm.grip[0]}%, -${arm.grip[1]}%);" src="${art(arm.id)}" alt="${escHtml(arm.name)}" draggable="false" />`
      : "";
    return `
      <div class="sq-efig" style="--hx:${pct(hx - 140, 620)}; --hy:${pct(hy, 880)};">
        <div class="sq-efig-ground"></div>
        ${pet?.back ? petHtml : ""}
        ${hero()}
        ${armHtml}
        ${arm && !arm.front ? hero("sq-efig-fist") : ""}
        ${pet?.back ? "" : petHtml}
      </div>
    `;
  }

  _renderThumb(item, equipped) {
    if (item.slot === "t") return `<div class="sq-title-thumb">${escHtml(item.name)}</div>`;
    if (item.slot === "k") return `<img class="sq-ethumb" src="${escHtml(this._epicArt({ ...equipped, k: item.id }))}" alt="${escHtml(item.name)}" />`;
    if (item.slot === "w" || item.slot === "q") return `<img src="${escHtml(this._art(`epic/${item.id}.webp`))}" alt="${escHtml(item.name)}" />`;
    const body = equipped.b;
    return item.slot === "c"
      ? this._renderFigure({ c: item.id, b: body })
      : `<img src="${escHtml(this._art(`${item.id}.png`))}" alt="${escHtml(item.name)}" />`;
  }

  _renderPaperDoll(equipped, sizeClass = "md", playerColor = "#fdbf6f") {
    const epic = equipped.s === "e";
    return `
      <div class="sq-doll sq-doll-${sizeClass} ${epic ? "is-epic-doll" : ""}" style="--player-color: ${escHtml(playerColor)};">
        <div class="sq-doll-aura"></div>
        ${epic ? this._renderEpicFigure(equipped) : this._renderFigure(equipped)}
      </div>
    `;
  }

  _renderTopBar(activePlayer, activeStats, unlockStreak) {
    const mode = this._config.mode || "landscape";
    const isHalf = mode === "portrait-half";
    const isPortrait = mode === "portrait";

    const rosterHtml = PLAYERS.map((p) => {
      const st = this._getPlayerStats(p.key);
      const isSel = p.key === activePlayer.key;
      return `
        <button class="sq-pill ${isSel ? "is-active" : ""}"
                data-action="select-player" data-player="${p.key}"
                style="--p-col: var(${p.colorVar}, ${p.color});">
          <span class="sq-pill-dot"></span>
          <span class="sq-pill-name">${escHtml(p.name)}</span>
          <span class="sq-pill-prog">${st.doneTasks}/${st.totalTasks}</span>
        </button>
      `;
    }).join("");

    let navBtns = "";
    if (mode === "landscape") {
      navBtns = `
        <button class="sq-nav-btn" data-action="nav" data-target="${escHtml(this._config.calendar_path)}">${this._icon("cal")} Calendar</button>
        <button class="sq-nav-btn" data-action="nav" data-target="${escHtml(this._config.home_path)}">${this._icon("home")} Home</button>
        <button class="sq-nav-btn" data-action="nav" data-target="${escHtml(this._config.parents_hash)}">${this._icon("tool")} Parents</button>
      `;
    } else if (isHalf) {
      navBtns = `
        <button class="sq-nav-btn" data-action="nav" data-target="${escHtml(this._config.fullscreen_path)}">${this._icon("full")} Full</button>
        <button class="sq-nav-btn" data-action="nav" data-target="${escHtml(this._config.parents_hash)}" title="Parents" aria-label="Parents">${this._icon("tool")}</button>
      `;
    } else if (isPortrait) {
      navBtns = `
        <button class="sq-nav-btn" data-action="nav" data-target="${escHtml(this._config.split_path)}">${this._icon("split")} Split View</button>
        <button class="sq-nav-btn" data-action="nav" data-target="${escHtml(this._config.parents_hash)}">${this._icon("tool")} Parents</button>
      `;
    }

    const cottageLocked = activeStats.bestStreak < unlockStreak;
    const tabs = [
      { id: "quest",   icon: "map", label: "Quest" },
      { id: "hero",    icon: "hero", label: "Hero" },
      { id: "shop",    icon: "bag", label: "Shop" },
      { id: "cottage", icon: cottageLocked ? "lock" : "cottage", label: "Cottage" },
    ];

    const tabsHtml = tabs
      .map(
        (t) => `
      <button class="sq-tab ${this._tab === t.id ? "is-active" : ""}" data-action="set-tab" data-tab="${t.id}">
        ${this._icon(t.icon)}<span>${t.label}</span>
      </button>
    `
      )
      .join("");

    return `
      <header class="sq-header">
        <div class="sq-header-row1">
          <div class="sq-brand">
            ${this._icon("sparkle")}
            <span class="sq-brand-title">Family Quest</span>
          </div>
          <div class="sq-roster">${rosterHtml}</div>
          <div class="sq-header-right">
            <div class="sq-balance-pill" title="Spendable Points">
              <span class="sq-star">★</span>
              <span>${activeStats.points}</span>
            </div>
            <div class="sq-meta-pill" title="Level & Current Streak">
              Lv ${activeStats.level} · ${this._icon("flame")} ${activeStats.streak}d
            </div>
            <div class="sq-nav-group">${navBtns}</div>
          </div>
        </div>
        <div class="sq-header-row2">
          <div class="sq-tabs">${tabsHtml}</div>
          <div class="sq-active-summary" style="--p-col: var(${activePlayer.colorVar}, ${activePlayer.color});">
            <span class="sq-sum-badge">${escHtml(activePlayer.name)}</span>
            <span>Today: <strong>${activeStats.doneTasks}/${activeStats.totalTasks}</strong> tasks (${Math.round(activeStats.progress * 100)}%)</span>
            <span>·</span>
            <span>Best Streak: <strong>${activeStats.bestStreak}d</strong></span>
          </div>
        </div>
      </header>
    `;
  }

  _renderQuestMap(activePlayer, activeStats) {
    const isPortraitFull = this._config.mode === "portrait";
    const coords = isPortraitFull ? PORTRAIT_PATH : LANDSCAPE_PATH;
    const mapImg = isPortraitFull ? "quest-map-portrait.jpg" : "quest-map-landscape.jpg";

    // Build SVG polyline path across the 11 waypoints
    const fullPoints = coords.map(([x, y]) => `${x},${y}`).join(" ");
    const activeCoords = coords.slice(0, activeStats.step + 1);
    const activePoints = activeCoords.map(([x, y]) => `${x},${y}`).join(" ");

    const stonesSvg = coords
      .map(([x, y], idx) => {
        const reached = idx <= activeStats.step;
        const lm = LANDMARKS[idx];
        const r = lm ? 2.1 : 1.55;
        return `
          <g class="sq-stone-g">
            <circle cx="${x}" cy="${y}" r="${r + 0.5}" fill="#2a2420" />
            <circle cx="${x}" cy="${y}" r="${r}" fill="${reached ? "#f5b700" : "#f5e9ce"}" />
            ${lm ? `<circle cx="${x}" cy="${y}" r="0.8" fill="#c94032" />` : ""}
          </g>
        `;
      })
      .join("");

    // Group players by their current waypoint step so shared stones fan out cleanly
    const byStep = new Map();
    for (const p of PLAYERS) {
      const st = this._getPlayerStats(p.key);
      if (!byStep.has(st.step)) byStep.set(st.step, []);
      byStep.get(st.step).push({ p, st });
    }

    const tokensHtml = [];
    for (const [stepIdx, group] of byStep.entries()) {
      const [bx, by] = coords[Math.min(10, Math.max(0, stepIdx))];
      const n = group.length;
      group.forEach(({ p, st }, idx) => {
        // Fan out tokens gently around the waypoint
        let dx = 0;
        let dy = 0;
        if (n > 1) {
          const angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
          const radX = isPortraitFull ? 3.8 : 2.6;
          const radY = isPortraitFull ? 2.6 : 4.2;
          dx = Math.cos(angle) * radX;
          dy = Math.sin(angle) * radY;
        }
        const isSel = p.key === activePlayer.key;
        tokensHtml.push(`
          <button class="sq-map-token ${isSel ? "is-selected" : ""}"
                  data-action="select-player" data-player="${p.key}"
                  style="left:${(bx + dx).toFixed(2)}%; top:${(by + dy).toFixed(2)}%; --p-col: var(${p.colorVar}, ${p.color});"
                  title="${escHtml(p.name)}: ${st.doneTasks}/${st.totalTasks} tasks (Step ${st.step}/10)">
            <span class="sq-token-ring">
              ${this._renderFace(st.equipped)}
            </span>
            <span class="sq-token-tag">${escHtml(p.name)}</span>
          </button>
        `);
      });
    }

    // Current landmark name
    let landmarkName = "Meadow Trail";
    for (let i = activeStats.step; i >= 0; i--) {
      if (LANDMARKS[i]) {
        landmarkName = LANDMARKS[i].name;
        break;
      }
    }

    const wx = this._config.living_map && this._hass?.states[this._config.weather_entity];
    const wxLook = wx && WEATHER[wx.state];
    const temp = Number(wx?.attributes?.temperature);
    const { signs, chips } = this._renderEventSigns(isPortraitFull);

    return `
      <div class="sq-map-wrap">
        <div class="sq-map-stage ${isPortraitFull ? "is-portrait" : "is-landscape"}">
          <img class="sq-map-bg" src="${escHtml(this._art(mapImg))}" alt="Family Quest Adventure Map" />
          ${this._renderSky(isPortraitFull)}
          <svg class="sq-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points="${fullPoints}" fill="none" stroke="rgba(42,36,32,0.45)" stroke-width="1.35" stroke-dasharray="1.8 1.6" stroke-linecap="round" stroke-linejoin="round" />
            ${activeCoords.length > 1 ? `<polyline points="${activePoints}" fill="none" stroke="#f5b700" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />` : ""}
            ${stonesSvg}
          </svg>
          ${signs}
          ${tokensHtml.join("")}
          <div class="sq-map-top">
            <div class="sq-map-hud">
              <span class="sq-hud-place">${this._icon("pin")} ${escHtml(landmarkName)}</span>
              <span class="sq-hud-sep">·</span>
              <span>Step ${activeStats.step}/10</span>
            </div>
            ${wxLook ? `<span class="sq-map-chip">${this._icon(wxLook.icon)} ${wxLook.label}${Number.isFinite(temp) ? ` ${Math.round(temp)}°` : ""}</span>` : ""}
            ${chips}
          </div>
        </div>
      </div>
    `;
  }

  _renderTasksCard(activePlayer, activeStats) {
    const todoPts = this._getTodoPointsValue();
    const items = activeStats.todoList;
    const chores = this._hass?.states["input_select.game_chore"]?.attributes?.options || [];
    const selectedChore = this._hass?.states["input_select.game_chore"]?.state || chores[0] || "";

    const tasksHtml =
      items.length > 0
        ? items
            .map((it, idx) => {
              const done = it.status === "completed";
              return `
                <button class="sq-task-row ${done ? "is-done" : ""}" data-action="toggle-task" data-idx="${idx}">
                  <span class="sq-checkbox">${done ? "✓" : ""}</span>
                  <span class="sq-task-text">${escHtml(it.summary)}</span>
                  <span class="sq-task-pts">${done ? "Earned" : `+${todoPts} ★`}</span>
                </button>
              `;
            })
            .join("")
        : `<div class="sq-empty-note">No tasks found on <code>${escHtml(activePlayer.todo)}</code> yet. Add daily tasks in Home Assistant To-Do or claim a bonus chore below!</div>`;

    const pct = activeStats.totalTasks > 0 ? Math.round((activeStats.doneTasks / activeStats.totalTasks) * 100) : 0;

    return `
      <div class="sq-panel-card sq-tasks-card">
        <div class="sq-panel-head" style="--p-col: var(${activePlayer.colorVar}, ${activePlayer.color});">
          <div class="sq-panel-title">
            <span class="sq-swatch"></span>
            <span>${escHtml(activePlayer.name)}'s Tasks Today</span>
          </div>
          <span class="sq-count-badge">${activeStats.doneTasks} / ${activeStats.totalTasks} · ${pct}%</span>
        </div>
        <div class="sq-prog-bar"><div class="sq-prog-fill" style="width:${pct}%; background: var(${activePlayer.colorVar}, ${activePlayer.color});"></div></div>
        <div class="sq-task-list">${tasksHtml}</div>
        <div class="sq-bonus-bar">
          <select class="sq-select" data-action="select-chore" aria-label="Bonus chore">
            ${chores.map((c) => `<option value="${escHtml(c)}" ${c === selectedChore ? "selected" : ""}>${escHtml(c)}</option>`).join("")}
          </select>
          <button class="sq-btn-primary" data-action="claim-chore">${this._icon("tick")} Bonus</button>
        </div>
      </div>
    `;
  }

  _renderLeaderboardCard() {
    const unlockStreak = this._getUnlockStreak();
    const maxWeek = this._getMaxWeek();
    const rows = PLAYERS.map((p) => ({ p, st: this._getPlayerStats(p.key) }))
      .sort((a, b) => b.st.week - a.st.week || b.st.lifetime - a.st.lifetime);

    const rowsHtml = rows
      .map(({ p, st }, idx) => {
        const badges = this._getBadges(st, maxWeek, unlockStreak)
          .slice(0, 4)
          .map((b) => this._icon(b.icon, b.label))
          .join("");
        const isSel = p.key === this._selectedPlayer;
        return `
          <button class="sq-lb-row ${isSel ? "is-selected" : ""}" data-action="select-player" data-player="${p.key}">
            <span class="sq-lb-rank">${idx === 0 && st.week > 0 ? this._icon("crown") : idx + 1}</span>
            <span class="sq-lb-ava" style="--p-col: var(${p.colorVar}, ${p.color});">${this._renderFace(st.equipped)}</span>
            <span class="sq-lb-info">
              <span class="sq-lb-name" style="color: var(${p.colorVar}, ${p.color});">${escHtml(p.name)}</span>
              <span class="sq-lb-sub">Lv ${st.level} · ${this._icon("flame")}${st.streak}d · ${st.doneTasks}/${st.totalTasks} today ${badges}</span>
            </span>
            <span class="sq-lb-pts" title="Stars earned this week">★ ${st.week}</span>
          </button>
        `;
      })
      .join("");

    return `
      <div class="sq-panel-card sq-lb-card">
        <div class="sq-panel-head">
          <div class="sq-panel-title">${this._icon("trophy")} This Week's Stars</div>
          <span class="sq-count-badge">Resets Monday</span>
        </div>
        <div class="sq-lb-list">${rowsHtml}</div>
      </div>
    `;
  }

  _renderQuestTab(activePlayer, activeStats) {
    const mode = this._config.mode || "landscape";
    const mapHtml = this._renderBossBanner() + this._renderQuestMap(activePlayer, activeStats);
    const tasksHtml = this._renderTasksCard(activePlayer, activeStats);
    const lbHtml = this._renderLeaderboardCard();

    if (mode === "portrait-half") {
      return `
        <div class="sq-quest-grid is-half">
          <div class="sq-quest-left">${mapHtml}</div>
          <div class="sq-quest-right">
            <div class="sq-subswitch">
              <button class="sq-subbtn ${this._questPanel === "tasks" ? "is-active" : ""}" data-action="set-qpanel" data-qpanel="tasks">${this._icon("tick")} Today's Tasks</button>
              <button class="sq-subbtn ${this._questPanel === "leaderboard" ? "is-active" : ""}" data-action="set-qpanel" data-qpanel="leaderboard">${this._icon("trophy")} Leaderboard</button>
            </div>
            ${this._questPanel === "tasks" ? tasksHtml : lbHtml}
          </div>
        </div>
      `;
    }

    if (mode === "portrait") {
      return `
        <div class="sq-quest-grid is-portrait">
          <div class="sq-quest-top">${mapHtml}</div>
          <div class="sq-quest-bottom">
            ${tasksHtml}
            ${lbHtml}
          </div>
        </div>
      `;
    }

    // Landscape
    return `
      <div class="sq-quest-grid is-landscape">
        <div class="sq-quest-left">${mapHtml}</div>
        <div class="sq-quest-right">
          ${tasksHtml}
          ${lbHtml}
        </div>
      </div>
    `;
  }

  _renderHeroTab(activePlayer, activeStats, unlockStreak) {
    const maxWeek = this._getMaxWeek();
    const badges = this._getBadges(activeStats, maxWeek, unlockStreak);
    const epic = isEpic(activeStats);
    const cats = catsFor(activeStats).filter((c) => WORN.has(c.id));
    const curGroup = cats.find((c) => c.id === this._heroSlot) || cats[0];
    const equippedId = activeStats.equipped[curGroup.id] || "";

    const cardsHtml = curGroup.items
      .map((it) => {
        const owned = activeStats.owned.has(it.id);
        const isEq = equippedId === it.id;
        return `
          <div class="sq-item-card ${isEq ? "is-equipped" : ""} ${!owned ? "is-locked" : ""}">
            <div class="sq-item-thumb">
              ${this._renderThumb(it, activeStats.equipped)}
            </div>
            <div class="sq-item-name">${escHtml(it.name)}</div>
            ${
              owned
                ? `<button class="sq-btn-sm ${isEq ? "is-active" : ""}" data-action="equip" data-slot="${it.slot}" data-id="${isEq && !ALWAYS_ON[it.slot] ? "" : it.id}">
                    ${isEq ? (ALWAYS_ON[it.slot] ? "Equipped" : "Unequip") : "Equip"}
                   </button>`
                : `<button class="sq-btn-sm is-shop" data-action="goto-shop-item" data-id="${it.id}">
                    ${this._icon("lock")} ${it.cost} ★
                   </button>`
            }
          </div>
        `;
      })
      .join("");

    return `
      <div class="sq-split-grid">
        <div class="sq-stage-panel">
          ${this._renderPaperDoll(activeStats.equipped, "lg", `var(${activePlayer.colorVar}, ${activePlayer.color})`)}
          <div class="sq-picks">
            <div class="sq-body-pick" role="group" aria-label="Hero">
              ${(epic ? [["b", "Man"], ["g", "Woman"]] : [["b", "Boy"], ["g", "Girl"]])
                .map(([id, label]) => `
                <button class="${activeStats.equipped.b === id ? "is-active" : ""}" data-action="equip" data-slot="b" data-id="${id}" title="${label}" aria-label="${label}" aria-pressed="${activeStats.equipped.b === id}">
                  ${this._renderFace({ ...activeStats.equipped, b: id, h: "" })}
                </button>`)
                .join("")}
            </div>
            <div class="sq-style-pick" role="group" aria-label="Style">
              ${[["", "Storybook"], ["e", "Epic"]]
                .map(([id, label]) => `<button class="${activeStats.equipped.s === id ? "is-active" : ""}" data-action="equip" data-slot="s" data-id="${id}" aria-pressed="${activeStats.equipped.s === id}">${label}</button>`)
                .join("")}
            </div>
          </div>
          <div class="sq-hero-stats">
            <div class="sq-hero-name" style="color: var(${activePlayer.colorVar}, ${activePlayer.color});">${escHtml(activePlayer.name)}${epic && activeStats.equipped.t ? ` ${escHtml(ITEM_BY_ID[activeStats.equipped.t].name)}` : ""} · Level ${activeStats.level}</div>
            <div class="sq-xp-row">
              <span>XP to Lv ${activeStats.level + 1}</span>
              <span>${activeStats.xpPct} / 100 ★</span>
            </div>
            <div class="sq-prog-bar"><div class="sq-prog-fill" style="width:${activeStats.xpPct}%; background: #f5b700;"></div></div>
            <div class="sq-streak-line">
              <span>${this._icon("flame")} Current Streak: <strong>${activeStats.streak}d</strong></span>
              <span>${this._icon("medal")} Best Streak: <strong>${activeStats.bestStreak}d</strong></span>
            </div>
            <div class="sq-badge-row">
              ${badges.length ? badges.map((b) => `<span class="sq-badge-chip">${this._icon(b.icon)} ${escHtml(b.label)}</span>`).join("") : `<span class="sq-empty-note">Complete today's first task to earn ${this._icon("sprout")} First Quest!</span>`}
            </div>
          </div>
        </div>
        <div class="sq-wardrobe-panel">
          <div class="sq-subswitch">
            ${cats
              .map((c) => `<button class="sq-subbtn ${curGroup.id === c.id ? "is-active" : ""}" data-action="set-hslot" data-slot="${c.id}">${this._icon(c.icon)} ${c.label}</button>`)
              .join("")}
          </div>
          <div class="sq-item-grid">${cardsHtml}</div>
        </div>
      </div>
    `;
  }

  _renderShopTab(activePlayer, activeStats, unlockStreak) {
    const cats = catsFor(activeStats);
    const cat = (cats.find((c) => c.id === this._shopCat) || cats[0]).id;
    const catItems = cats.find((c) => c.id === cat).items;

    // Live Try-On state
    let previewItem = ITEM_BY_ID[this._previewItemId] || null;
    if (previewItem && previewItem.slot !== cat) previewItem = null;
    if (!previewItem && catItems.length > 0) {
      previewItem = catItems.find((i) => !activeStats.owned.has(i.id)) || catItems[0];
    }

    const previewEq = { ...activeStats.equipped };
    if (previewItem && WORN.has(previewItem.slot)) {
      previewEq[previewItem.slot] = previewItem.id;
    }

    const isDecorPreview = previewItem && previewItem.slot === "d";
    const cottageUnlocked = activeStats.bestStreak >= unlockStreak;

    let previewStageHtml = "";
    if (cat === "r") {
      previewStageHtml = `
        <div class="sq-reward-hero">
          <div class="sq-reward-emblem">${this._icon("gift")}</div>
          <h3>Family Reward Shop</h3>
          <p>Spend <strong>${escHtml(activePlayer.name)}</strong>'s ★ points on real-world family treats & perks!</p>
          <div class="sq-shop-bal">Balance: <strong>★ ${activeStats.points}</strong></div>
        </div>
      `;
    } else if (previewItem) {
      const owned = activeStats.owned.has(previewItem.id);
      const canAfford = activeStats.points >= previewItem.cost;
      const isEq = WORN.has(previewItem.slot) && activeStats.equipped[previewItem.slot] === previewItem.id;
      let actionBtn = "";
      if (!owned) {
        actionBtn = `<button class="sq-btn-primary ${!canAfford ? "is-disabled" : ""}" data-action="buy-item" data-id="${previewItem.id}">Buy for ${previewItem.cost} ★</button>`;
      } else if (isDecorPreview) {
        actionBtn = `<button class="sq-btn-primary" data-action="set-tab" data-tab="cottage">${cottageUnlocked ? `${this._icon("cottage")} Place in Cottage` : `${this._icon("lock")} Unlocks at ${unlockStreak}d Streak`}</button>`;
      } else {
        actionBtn = `<button class="sq-btn-primary" data-action="equip" data-slot="${previewItem.slot}" data-id="${isEq && !ALWAYS_ON[previewItem.slot] ? "" : previewItem.id}">${isEq ? "✓ Equipped" : "Equip Now"}</button>`;
      }

      previewStageHtml = `
        <div class="sq-tryon-box">
          <div class="sq-tryon-label">${isDecorPreview ? "Cottage Decor Preview" : "Live Hero Try-On"}</div>
          ${
            isDecorPreview
              ? `<div class="sq-decor-preview"><img src="${escHtml(this._art(`${previewItem.id}.png`))}" alt="${escHtml(previewItem.name)}" /></div>`
              : this._renderPaperDoll(previewEq, "md", `var(${activePlayer.colorVar}, ${activePlayer.color})`)
          }
          <div class="sq-tryon-info">
            <div class="sq-tryon-title">${escHtml(previewItem.name)}</div>
            <div class="sq-tryon-desc">${escHtml(previewItem.desc)}</div>
            <div class="sq-tryon-actions">
              <span class="sq-shop-bal">★ ${activeStats.points}</span>
              ${actionBtn}
            </div>
          </div>
        </div>
      `;
    }

    let gridHtml = "";
    if (cat === "r") {
      const rewards = this._hass?.states["input_select.game_reward"]?.attributes?.options || [];
      gridHtml = `
        <div class="sq-rewards-list">
          ${rewards
            .map((rLabel) => {
              const parsed = parseItemCostLabel(rLabel);
              const valid = parsed.cost > 0;
              const afford = activeStats.points >= parsed.cost;
              return `
                <div class="sq-reward-row">
                  <div class="sq-reward-info">
                    <div class="sq-reward-name">${this._icon("gift")} ${escHtml(parsed.name)}</div>
                    <div class="sq-reward-cost">${valid ? `${parsed.cost} ★` : "Parent setup needed"}</div>
                  </div>
                  ${
                    valid
                      ? `<button class="sq-btn-primary ${!afford ? "is-disabled" : ""}" data-action="redeem-reward" data-reward="${escHtml(rLabel)}">Redeem</button>`
                      : ""
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    } else {
      gridHtml = `
        <div class="sq-item-grid">
          ${catItems
            .map((it) => {
              const owned = activeStats.owned.has(it.id);
              const isPrev = previewItem && previewItem.id === it.id;
              const afford = activeStats.points >= it.cost;
              return `
                <div class="sq-item-card ${isPrev ? "is-previewing" : ""} ${owned ? "is-owned" : ""}"
                     data-action="preview-item" data-id="${it.id}">
                  <div class="sq-item-thumb">
                    ${this._renderThumb(it, activeStats.equipped)}
                  </div>
                  <div class="sq-item-name">${escHtml(it.name)}</div>
                  ${
                    owned
                      ? `<span class="sq-owned-pill">✓ Owned</span>`
                      : `<button class="sq-btn-sm ${afford ? "is-buy" : "is-cant"}" data-action="buy-item" data-id="${it.id}">${it.cost} ★</button>`
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    }

    return `
      <div class="sq-split-grid sq-shop-grid">
        <div class="sq-stage-panel sq-shop-preview">${previewStageHtml}</div>
        <div class="sq-wardrobe-panel">
          <div class="sq-subswitch">
            ${cats.map((c) => `<button class="sq-subbtn ${cat === c.id ? "is-active" : ""}" data-action="set-shopcat" data-cat="${c.id}">${this._icon(c.icon)} ${c.label}</button>`).join("")}
          </div>
          ${cat === "d" && !cottageUnlocked ? `<div class="sq-cottage-banner">${this._icon("lock")} ${escHtml(activePlayer.name)}'s Cottage unlocks at a <strong>${unlockStreak}-day</strong> best streak (currently ${activeStats.bestStreak}d) — items bought now stay saved!</div>` : ""}
          ${gridHtml}
        </div>
      </div>
    `;
  }

  _renderCottageTab(activePlayer, activeStats, unlockStreak) {
    const unlocked = activeStats.bestStreak >= unlockStreak;
    if (!unlocked) {
      const steps = Array.from({ length: unlockStreak }, (_, i) => i + 1);
      const stones = steps
        .map(
          (day) => `
          <div class="sq-streak-stone ${activeStats.bestStreak >= day ? "is-lit" : ""}">
            <span>${activeStats.bestStreak >= day ? this._icon("flame") : day}</span>
          </div>
        `
        )
        .join("");

      return `
        <div class="sq-cottage-locked-wrap">
          <div class="sq-cottage-stage">
            <img class="sq-cottage-bg" src="${escHtml(this._art("cottage-locked.jpg"))}" alt="Storybook Cottage Exterior" />
            <div class="sq-locked-overlay">
              <div class="sq-locked-card">
                <div class="sq-locked-title">${this._icon("lock")} ${escHtml(activePlayer.name)}'s Cozy Cottage</div>
                <p>Reach a <strong>${unlockStreak}-day best streak</strong> to unlock the cottage key and decorate inside!</p>
                <div class="sq-streak-meter">${stones}</div>
                <div class="sq-streak-progress-text">Best Streak: <strong>${activeStats.bestStreak} / ${unlockStreak} days</strong> (Current: ${activeStats.streak}d)</div>
                <div class="sq-tier-pills">
                  <span>${this._icon("cottage")} ${unlockStreak}d: 6 Decor Slots</span>
                  <span>${this._icon("lantern")} 14d: 10 Slots + Evening Glow</span>
                  <span>${this._icon("crown")} 30d: 20 Slots</span>
                </div>
                <button class="sq-btn-primary" data-action="goto-decor-shop">${this._icon("bag")} Preview Cottage Decor</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const limit = this._getSlotLimit(activeStats.bestStreak, unlockStreak);
    const placed = activeStats.room.placed;
    const placedIds = new Set(placed.map((p) => p.id));
    const ownedDecor = DECOR.filter((d) => activeStats.owned.has(d.id));

    // Rugs, wall, floor (what stands nearer covers what is behind it), then hanging things.
    // The hero stands at z-index 4, feet at 88%.
    const bottom = (p) => p.y + (ITEM_BY_ID[p.id].w * 8) / 9;
    const depth = (p) => ({ w: 1, r: 2, h: 6 })[ITEM_BY_ID[p.id].zone] || (bottom(p) < 88 ? 3 : 5);
    const sortedPlaced = [...placed].sort((a, b) => depth(a) - depth(b) || bottom(a) - bottom(b));
    const decorEls = sortedPlaced
      .map((p) => {
        const def = ITEM_BY_ID[p.id];
        if (!def) return "";
        const isDragging = this._drag && this._drag.id === p.id;
        return `
          <div class="sq-room-item ${isDragging ? "is-dragging" : ""}"
               data-drag-id="${p.id}"
               style="left:${p.x}%; top:${p.y}%; width:${def.w}%; z-index:${depth(p)};"
               title="Drag to move ${escHtml(def.name)}">
            <img src="${escHtml(this._art(`${def.id}.png`))}" alt="${escHtml(def.name)}" draggable="false" />
          </div>
        `;
      })
      .join("");


    const trayHtml =
      ownedDecor.length > 0
        ? ownedDecor
            .map((d) => {
              const on = placedIds.has(d.id);
              return `
                <button class="sq-tray-item ${on ? "is-placed" : ""}" data-action="toggle-room-item" data-id="${d.id}">
                  <img src="${escHtml(this._art(`${d.id}.png`))}" alt="${escHtml(d.name)}" />
                  <span>${escHtml(d.name)}</span>
                  <em>${on ? "Remove" : "Place"}</em>
                </button>
              `;
            })
            .join("")
        : `<div class="sq-empty-note">You haven't bought any cottage decorations yet — visit the <strong>Shop → Decor</strong> tab!</div>`;

    return `
      <div class="sq-cottage-unlocked-grid">
        <div class="sq-cottage-stage-col">
          <div class="sq-cottage-stage ${activeStats.room.lanternGlow ? "is-evening" : ""}" data-room-stage>
            <img class="sq-cottage-bg" src="${escHtml(this._art("cottage-room.jpg"))}" alt="Cozy Cottage Interior" draggable="false" />
            ${activeStats.room.lanternGlow ? `<div class="sq-evening-glow"></div>` : ""}
            ${decorEls}
            <div class="sq-room-hero" style="left:52%; top:73%; z-index:4;">
              ${this._renderFigure(activeStats.equipped)}
            </div>
            <div class="sq-room-hint">${this._icon("hand")} Drag furniture anywhere to arrange · ${placed.length}/${limit} placed</div>
          </div>
        </div>
        <div class="sq-cottage-tray-col">
          <div class="sq-panel-head">
            <div class="sq-panel-title">${this._icon("cottage")} ${escHtml(activePlayer.name)}'s Decor</div>
            <div class="sq-tray-actions">
              ${activeStats.bestStreak >= 14 ? `<button class="sq-btn-sm ${activeStats.room.lanternGlow ? "is-active" : ""}" data-action="toggle-glow">${this._icon("lantern")} Glow</button>` : ""}
              <button class="sq-btn-sm" data-action="auto-tidy">${this._icon("sparkle")} Auto-Tidy</button>
              <button class="sq-btn-sm is-shop" data-action="goto-decor-shop">+ Shop</button>
            </div>
          </div>
          <div class="sq-tray-grid">${trayHtml}</div>
        </div>
      </div>
    `;
  }

  _render() {
    this._rendered = true;
    const mode = this._config.mode || "landscape";
    const activePlayer = PLAYERS.find((p) => p.key === this._selectedPlayer) || PLAYERS[0];
    const activeStats = this._getPlayerStats(activePlayer.key);
    const unlockStreak = this._getUnlockStreak();
    const heightStyle = this._config.card_height ? `height: ${escHtml(this._config.card_height)};` : "";

    let bodyHtml = "";
    if (this._tab === "quest") bodyHtml = this._renderQuestTab(activePlayer, activeStats);
    else if (this._tab === "hero") bodyHtml = this._renderHeroTab(activePlayer, activeStats, unlockStreak);
    else if (this._tab === "shop") bodyHtml = this._renderShopTab(activePlayer, activeStats, unlockStreak);
    else bodyHtml = this._renderCottageTab(activePlayer, activeStats, unlockStreak);

    if (isEpic(activeStats)) this._loadEpicFont();

    // The celebration sits outside the re-rendered part, so a state update
    // arriving halfway through doesn't restart its animation.
    if (!this.shadowRoot.querySelector(".sq-mount")) {
      this.shadowRoot.innerHTML = `<style>${STYLES}</style><div class="sq-mount"></div><div class="sq-celebrate-slot"></div>`;
      this.shadowRoot.addEventListener("pointerdown", () => this._unlockAudio());
    }
    const view = `${this._tab}/${this._heroSlot}/${this._shopCat}`;
    const lists = ".sq-item-grid, .sq-tray-grid, .sq-wardrobe-panel";
    const scrolls = view === this._lastView ? [...this.shadowRoot.querySelectorAll(lists)].map((el) => el.scrollTop) : [];
    this._lastView = view;
    this.shadowRoot.querySelector(".sq-mount").innerHTML = `
      <ha-card class="sq-card">
        <div class="sq-root ${isEpic(activeStats) ? "is-epic" : ""}" data-mode="${escHtml(mode)}" style="${heightStyle}${this._artVars()}">
          ${this._renderTopBar(activePlayer, activeStats, unlockStreak)}
          <main class="sq-main">${bodyHtml}</main>
          <div class="sq-toast-slot"></div>
        </div>
      </ha-card>
    `;

    this.shadowRoot.querySelectorAll(lists).forEach((el, i) => (el.scrollTop = scrolls[i] || 0));

    this._renderToastOnly();
    this._bindEvents();
    this._nextCelebration();
  }

  _bindEvents() {
    const root = this.shadowRoot;
    if (!root) return;

    root.querySelectorAll("[data-action]").forEach((el) => {
      const action = el.getAttribute("data-action");
      if (action === "select-chore") {
        el.addEventListener("change", (e) => {
          if (this._hass) {
            this._hass.callService("input_select", "select_option", {
              entity_id: "input_select.game_chore",
              option: e.target.value,
            });
          }
        });
        return;
      }

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (action === "select-player") {
          this._selectPlayer(el.getAttribute("data-player"));
        } else if (action === "set-tab") {
          this._tab = el.getAttribute("data-tab");
          this._render();
        } else if (action === "set-qpanel") {
          this._questPanel = el.getAttribute("data-qpanel");
          this._render();
        } else if (action === "set-hslot") {
          this._heroSlot = el.getAttribute("data-slot");
          this._render();
        } else if (action === "set-shopcat") {
          this._shopCat = el.getAttribute("data-cat");
          this._previewItemId = "";
          this._render();
        } else if (action === "preview-item") {
          this._previewItemId = el.getAttribute("data-id");
          this._render();
        } else if (action === "goto-shop-item") {
          const id = el.getAttribute("data-id");
          this._tab = "shop";
          this._shopCat = id[0];
          this._previewItemId = id;
          this._render();
        } else if (action === "goto-decor-shop") {
          this._tab = "shop";
          this._shopCat = "d";
          this._previewItemId = "";
          this._render();
        } else if (action === "toggle-task") {
          this._toggleTask(Number(el.getAttribute("data-idx")));
        } else if (action === "show-event") {
          this._showEvent(Number(el.getAttribute("data-idx")));
        } else if (action === "claim-chore") {
          const sel = root.querySelector('select[data-action="select-chore"]');
          const label = sel ? sel.value : this._hass?.states["input_select.game_chore"]?.state;
          this._claimBonusChore(label);
        } else if (action === "buy-item") {
          const item = ITEM_BY_ID[el.getAttribute("data-id")];
          if (item) this._buyItem(item);
        } else if (action === "equip") {
          this._equipItem(el.getAttribute("data-slot"), el.getAttribute("data-id"));
        } else if (action === "redeem-reward") {
          this._redeemReward(el.getAttribute("data-reward"));
        } else if (action === "toggle-room-item") {
          this._toggleDecorInRoom(el.getAttribute("data-id"));
        } else if (action === "auto-tidy") {
          this._autoTidyRoom();
        } else if (action === "toggle-glow") {
          this._toggleLanternGlow();
        } else if (action === "nav") {
          this._navigateTo(el.getAttribute("data-target"));
        }
      });
    });

    // Pointer-Event drag-and-drop inside Cottage Stage (window listeners work reliably across Shadow DOM & touch/mouse)
    const stage = root.querySelector("[data-room-stage]");
    if (stage) {
      const onPointerMove = (e) => {
        if (!this._drag) return;
        const dxPct = ((e.clientX - this._drag.startX) / this._drag.rect.width) * 100;
        const dyPct = ((e.clientY - this._drag.startY) / this._drag.rect.height) * 100;
        const nx = Math.max(8, Math.min(92, this._drag.origX + dxPct));
        const ny = Math.max(10, Math.min(92, this._drag.origY + dyPct));
        this._drag.node.style.left = `${nx.toFixed(2)}%`;
        this._drag.node.style.top = `${ny.toFixed(2)}%`;
        const item = this._drag.placed.find((p) => p.id === this._drag.id);
        if (item) {
          item.x = nx;
          item.y = ny;
        }
      };

      const onPointerEnd = async () => {
        if (!this._drag) return;
        const d = this._drag;
        this._drag = null;
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerEnd);
        window.removeEventListener("pointercancel", onPointerEnd);
        d.node.classList.remove("is-dragging");
        const pObj = PLAYERS.find((p) => p.key === this._selectedPlayer);
        if (pObj) {
          await this._saveRoomLayout(pObj, d.placed, d.lanternGlow);
        }
      };

      stage.querySelectorAll("[data-drag-id]").forEach((node) => {
        node.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const id = node.getAttribute("data-drag-id");
          const rect = stage.getBoundingClientRect();
          const stats = this._getPlayerStats(this._selectedPlayer);
          const placed = stats.room.placed.map((p) => ({ ...p }));
          const target = placed.find((p) => p.id === id);
          if (!target) return;

          node.classList.add("is-dragging");
          this._drag = {
            id,
            rect,
            placed,
            lanternGlow: stats.room.lanternGlow,
            node,
            startX: e.clientX,
            startY: e.clientY,
            origX: target.x,
            origY: target.y,
          };
          window.addEventListener("pointermove", onPointerMove);
          window.addEventListener("pointerup", onPointerEnd);
          window.addEventListener("pointercancel", onPointerEnd);
        });
      });
    }
  }
}

const STYLES = `
  :host {
    display: block;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    font-family: var(--primary-font-family, 'Ovo', Georgia, serif);
    color: #2a2420;
    --ink: #2a2420;
    --line: #2a2420;
    --sheet: 255, 255, 255;
    --card: 250, 243, 229;
    --parchment: #f6ebd4;
    --parchment-deep: #ead2aa;
    --gold: #f5b700;
    --emerald: #2d8a68;
    --crimson: #c94032;
    position: relative;
  }

  .sq-mount { height: 100%; }

  * {
    box-sizing: border-box;
  }

  ha-card.sq-card {
    background: rgba(var(--card), 0.88);
    border: 2px solid var(--line);
    border-radius: 22px;
    box-shadow: 0 6px 20px rgba(42, 36, 32, 0.12);
    overflow: hidden;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .sq-root {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    min-height: 0;
    position: relative;
    padding: 10px 14px 12px;
    gap: 8px;
    background: radial-gradient(circle at top left, rgba(246, 235, 212, 0.9), rgba(234, 210, 170, 0.45));
  }

  .sq-root[data-mode="landscape"] {
    height: calc(100dvh - var(--header-height, 56px) - 20px);
    max-height: calc(100dvh - var(--header-height, 56px) - 20px);
    padding: 12px 16px;
    gap: 10px;
  }

  .sq-root[data-mode="portrait"] {
    height: calc(100dvh - var(--header-height, 56px) - 20px);
    max-height: calc(100dvh - var(--header-height, 56px) - 20px);
    padding: 12px 14px;
    gap: 10px;
  }

  .sq-root[data-mode="portrait-half"] {
    padding: 8px 10px 10px;
    gap: 6px;
  }

  /* --- Header --- */
  .sq-header {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 0 0 auto;
  }

  .sq-header-row1 {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .sq-brand {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 1.25em;
    font-weight: 700;
    letter-spacing: 0.01em;
    padding-right: 4px;
  }

  .sq-roster {
    display: flex;
    align-items: center;
    gap: 5px;
    flex: 1 1 auto;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .sq-roster::-webkit-scrollbar { display: none; }

  .sq-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 9px;
    border-radius: 999px;
    border: 2px solid var(--line);
    background: rgba(var(--sheet), 0.78);
    font-family: inherit;
    font-size: 0.9em;
    font-weight: 600;
    color: var(--ink);
    cursor: pointer;
    white-space: nowrap;
    transition: transform 0.12s ease, background 0.12s ease;
  }
  .sq-pill:hover { transform: translateY(-1px); }
  .sq-pill.is-active {
    background: var(--p-col);
    box-shadow: 0 2px 0 var(--line);
  }
  .sq-pill-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--p-col);
    border: 1.5px solid var(--line);
    flex: 0 0 auto;
  }
  .sq-pill.is-active .sq-pill-dot {
    background: var(--panel, #fff);
  }
  .sq-pill-prog {
    font-size: 0.82em;
    opacity: 0.82;
    background: rgba(var(--sheet), 0.65);
    padding: 1px 5px;
    border-radius: 999px;
  }

  .sq-header-right {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
  }

  .sq-balance-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: var(--gold);
    color: var(--ink);
    border: 2px solid var(--line);
    border-radius: 999px;
    padding: 4px 10px;
    font-weight: 700;
    font-size: 0.95em;
  }

  .sq-meta-pill {
    background: rgba(var(--sheet), 0.75);
    border: 1.5px solid var(--line);
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 0.85em;
    font-weight: 600;
    white-space: nowrap;
  }

  .sq-nav-group {
    display: flex;
    gap: 5px;
  }

  .sq-nav-btn {
    background: #393745;
    color: #fffaf0;
    border: 2px solid var(--line);
    border-radius: 999px;
    padding: 4px 10px;
    font-family: inherit;
    font-size: 0.84em;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .sq-nav-btn:hover { background: #4d4a5c; }

  .sq-header-row2 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }

  .sq-tabs {
    display: flex;
    gap: 6px;
  }

  .sq-tab {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 6px 14px;
    border-radius: 12px;
    border: 2px solid var(--line);
    background: rgba(var(--sheet), 0.7);
    font-family: inherit;
    font-size: 0.95em;
    font-weight: 700;
    color: var(--ink);
    cursor: pointer;
  }
  .sq-tab.is-active {
    background: var(--gold);
    box-shadow: 0 2px 0 var(--line);
  }

  .sq-active-summary {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.88em;
    background: rgba(var(--sheet), 0.68);
    border: 1.5px solid rgba(42, 36, 32, 0.45);
    border-radius: 999px;
    padding: 3px 12px;
  }
  .sq-sum-badge {
    background: var(--p-col);
    border: 1.5px solid var(--line);
    border-radius: 999px;
    padding: 1px 8px;
    font-weight: 700;
  }

  /* Tight / Half-screen adjustments */
  .sq-root[data-mode="portrait-half"] .sq-brand { display: none; }
  .sq-root[data-mode="portrait-half"] .sq-meta-pill { display: none; }
  .sq-root[data-mode="portrait-half"] .sq-active-summary { font-size: 0.8em; padding: 2px 8px; }
  .sq-root[data-mode="portrait-half"] .sq-tab { padding: 4px 10px; font-size: 0.88em; }
  .sq-root[data-mode="portrait-half"] .sq-pill { padding: 3px 7px; font-size: 0.82em; }
  .sq-root[data-tight] .sq-active-summary { display: none; }

  /* --- Main Body --- */
  .sq-main {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  /* --- Quest Layouts --- */
  .sq-quest-grid {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    gap: 10px;
  }
  .sq-quest-grid.is-landscape {
    grid-template-columns: minmax(0, 1.52fr) minmax(320px, 0.98fr);
    align-items: stretch;
  }
  .sq-quest-grid.is-half {
    grid-template-columns: minmax(0, 1.45fr) minmax(270px, 1fr);
    align-items: stretch;
  }
  .sq-quest-grid.is-portrait {
    grid-template-rows: auto minmax(0, 1fr);
  }

  .sq-quest-left, .sq-quest-right, .sq-quest-top {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 0;
  }

  .sq-quest-bottom {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 10px;
    min-height: 0;
  }

  /* --- Map Stage --- */
  .sq-map-wrap {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .sq-map-stage {
    position: relative;
    width: 100%;
    max-height: 100%;
    border-radius: 16px;
    border: 2.5px solid var(--line);
    overflow: hidden;
    background: var(--parchment-deep);
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.35);
  }
  .sq-map-stage.is-landscape {
    aspect-ratio: 16 / 9;
    max-width: 100%;
  }
  .sq-map-stage.is-portrait {
    aspect-ratio: 3 / 4;
    width: auto;
    height: 100%;
    max-height: 54dvh;
    max-width: 100%;
    margin: 0 auto;
  }

  .sq-map-bg {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    user-select: none;
  }

  .sq-map-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .sq-map-token {
    position: absolute;
    transform: translate(-50%, -62%);
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 3;
    transition: left 0.45s cubic-bezier(.22, 1, .36, 1), top 0.45s cubic-bezier(.22, 1, .36, 1), transform 0.15s ease;
  }
  .sq-map-token.is-selected {
    z-index: 6;
    transform: translate(-50%, -66%) scale(1.14);
  }

  .sq-token-ring {
    position: relative;
    width: clamp(32px, 3.6vw, 48px);
    height: clamp(32px, 3.6vw, 48px);
    border-radius: 50%;
    background: var(--p-col);
    border: 2.5px solid var(--line);
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.32);
    overflow: hidden;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .sq-map-token.is-selected .sq-token-ring {
    box-shadow: 0 0 0 3px var(--gold), 0 4px 10px rgba(0, 0, 0, 0.4);
  }
  .sq-root[data-mode="portrait-half"] .sq-token-ring {
    width: 30px;
    height: 30px;
  }

  .sq-token-tag {
    margin-top: 1px;
    background: rgba(var(--card), 0.94);
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0 4px;
    font-size: 0.66em;
    font-weight: 700;
    color: var(--ink);
    line-height: 1.2;
  }
  .sq-map-token.is-selected .sq-token-tag {
    background: var(--gold);
  }

  .sq-map-top {
    position: absolute;
    left: 10px;
    right: 10px;
    top: 10px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    z-index: 4;
    pointer-events: none;
  }
  .sq-map-hud, .sq-map-chip {
    background: rgba(var(--card), 0.92);
    border: 2px solid var(--line);
    border-radius: 999px;
    padding: 3px 10px;
    font-family: inherit;
    font-size: 0.8em;
    font-weight: 700;
    color: var(--ink);
    display: flex;
    align-items: center;
    gap: 5px;
  }
  button.sq-map-chip { pointer-events: auto; cursor: pointer; }

  /* --- Living map: sky, weather, lamps --- */
  .sq-sky { position: absolute; inset: 0; pointer-events: none; }
  .sq-bunting { position: absolute; }
  /* Weather stays inside the painted ink border */
  .sq-sky-clip { position: absolute; inset: 3.2% 2% 3.4%; overflow: hidden; border-radius: 6px; }
  .is-portrait .sq-sky-clip { inset: 1.6% 2.2% 1.8%; }
  .sq-fx { position: absolute; inset: 0; }
  .sq-fx-day { display: none; }
  .sq-fx-dusk { background: linear-gradient(#a8557a 0%, #f0a868 55%, #ffd9a0 100%); mix-blend-mode: multiply; opacity: 0.55; }
  .sq-fx-night { background: linear-gradient(#232a63 0%, #35427f 55%, #45578f 100%); mix-blend-mode: multiply; opacity: 0.86; }
  .sq-fx-grey { background: #aab2c4; mix-blend-mode: multiply; opacity: 0.5; }
  .sq-fx-storm { background: linear-gradient(#5d6282, #8b93ab); mix-blend-mode: multiply; opacity: 0.72; }
  .sq-sky[data-phase="night"] .sq-fx-storm, .sq-sky[data-phase="night"] .sq-fx-grey { opacity: 0.3; }
  .sq-fx-frost { background: linear-gradient(rgba(215, 230, 250, 0.2), rgba(255, 255, 255, 0.32)); }
  .sq-fx-sun { background: radial-gradient(circle at 50% -10%, rgba(255, 226, 130, 0.6), rgba(255, 226, 130, 0) 55%); animation: sq-breathe 7s ease-in-out infinite; }
  .sq-fx-fog {
    background:
      radial-gradient(ellipse 45% 18% at 25% 55%, rgba(255, 255, 255, 0.85), transparent),
      radial-gradient(ellipse 50% 16% at 75% 70%, rgba(255, 255, 255, 0.8), transparent),
      radial-gradient(ellipse 55% 14% at 55% 38%, rgba(255, 255, 255, 0.75), transparent),
      rgba(240, 240, 245, 0.38);
    animation: sq-drift 16s ease-in-out infinite alternate;
  }
  .sq-fx-rain, .sq-fx-rain2 { background-image: var(--art-rain); background-size: 260px 260px; animation: sq-rain 1s linear infinite; }
  .sq-fx-rain2 { background-size: 190px 190px; animation: sq-rain2 0.6s linear infinite; opacity: 0.75; }
  .sq-fx-snow { background-image: var(--art-snow); background-size: 300px 300px; animation: sq-snow 11s linear infinite; }
  .sq-fx-wind { background-image: var(--art-wind); background-size: 480px 260px; animation: sq-wind 6s linear infinite; }
  .sq-fx-bolt { background: #f4f0ff; opacity: 0; animation: sq-bolt 7s linear infinite; }
  .sq-sky-clip:has(.sq-fx-grey) .sq-cloud { filter: brightness(0.86) saturate(0.8); }
  .sq-sky-clip:has(.sq-fx-storm) .sq-cloud { filter: brightness(0.6) saturate(0.9); }
  .sq-cloud { position: absolute; left: -20%; animation: sq-cloud linear infinite; }
  .sq-lamp {
    position: absolute;
    width: 7%;
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: radial-gradient(circle, #fff0b0 0 9%, rgba(255, 205, 90, 0.75) 18%, rgba(255, 170, 60, 0.22) 45%, transparent 68%);
    animation: sq-flicker 3.5s ease-in-out infinite;
  }
  .sq-lamp.is-window { width: 9%; opacity: 0.85; }
  .sq-sky[data-phase="dusk"] .sq-lamp { filter: opacity(0.6); }

  @keyframes sq-breathe { 50% { opacity: 0.6; } }
  @keyframes sq-drift { from { transform: translateX(-4%); } to { transform: translateX(4%); } }
  @keyframes sq-rain { to { background-position: 0 260px; } }
  @keyframes sq-rain2 { to { background-position: 0 190px; } }
  @keyframes sq-snow { to { background-position: 0 300px; } }
  @keyframes sq-wind { to { background-position: 480px 0; } }
  @keyframes sq-bolt { 0%, 91%, 94%, 100% { opacity: 0; } 92% { opacity: 0.4; } 95.5% { opacity: 0.25; } }
  @keyframes sq-cloud { to { left: 115%; } }
  @keyframes sq-flicker { 50% { opacity: 0.72; } }

  /* --- Living map: calendar signposts --- */
  .sq-sign {
    position: absolute;
    transform: translate(-50%, -50%);
    z-index: 2;
    width: 16%;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px 5px 12px;
    border: 0;
    background: none;
    isolation: isolate;
    font-family: inherit;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  /* A painted plank; the posts hang below the button */
  .sq-sign::before {
    content: "";
    position: absolute;
    inset: -5px -2px -32%;
    z-index: -1;
    background: var(--art-sign) center / 100% 100% no-repeat;
    filter: drop-shadow(0 2px 2px rgba(20, 15, 20, 0.35));
  }
  .sq-map-stage.is-portrait .sq-sign { width: 27%; }
  .sq-sign-icon { width: 29px; height: 29px; object-fit: contain; flex: 0 0 auto; }
  .sq-map-chip img:not(.sq-ico) { width: 20px; height: 20px; margin: -3px 0; object-fit: contain; }
  .sq-sign-text { min-width: 0; display: flex; flex-direction: column; line-height: 1.15; }
  .sq-sign-time { display: flex; align-items: center; gap: 3px; font-size: 0.78em; font-weight: 700; white-space: nowrap; }
  .sq-sign-time i { width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid var(--line); }
  .sq-sign-name { font-size: 0.9em; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sq-sign.is-past { opacity: 0.62; }
  .sq-sign.is-past .sq-sign-name { text-decoration: line-through; }
  .sq-sign.is-next { z-index: 3; }
  .sq-sign.is-next::before { background-image: var(--art-sign-next); }
  .sq-root[data-mode="portrait-half"] .sq-sign { padding: 1px 6px; gap: 3px; }
  .sq-root[data-mode="portrait-half"] .sq-sign::before { inset: -4px -3px -34%; }
  .sq-root[data-mode="portrait-half"] .sq-sign-icon { width: 20px; height: 20px; }
  .sq-root[data-mode="portrait-half"] .sq-sign-name,
  .sq-root[data-mode="portrait-half"] .sq-sign-time i { display: none; }

  /* --- Weekly boss --- */
  .sq-boss {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 6px 16px 6px 12px;
    /* The painted mountains by Chore Castle, darkened towards the text */
    background:
      linear-gradient(90deg, rgba(52, 28, 62, 0) 0, rgba(52, 28, 62, 0.78) 170px, rgba(52, 28, 62, 0.86)),
      var(--art-peaks) 94% 30% / 230% auto;
    color: #fff6e4;
    border: 2.5px solid var(--line);
    border-radius: 16px;
  }
  .sq-boss-art { width: 112px; height: 112px; margin: -4px 0; flex: 0 0 auto; animation: sq-bob 3s ease-in-out infinite; }
  .sq-boss-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 5px; font-size: 0.9em; }
  .sq-boss-row { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
  .sq-boss-name { font-size: 1.25em; white-space: nowrap; }
  .sq-boss-taunt { flex: 1 1 auto; min-width: 0; font-style: italic; opacity: 0.9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sq-boss-meta { display: flex; gap: 10px; white-space: nowrap; font-weight: 700; }
  .sq-boss-reward { font-weight: 700; color: #ffd98a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sq-boss-bar { display: flex; height: 20px; border: 2px solid var(--line); border-radius: 999px; overflow: hidden; background: rgba(246, 235, 212, 0.28); }
  .sq-boss-bar span { border-right: 1.5px solid var(--line); transition: width 0.4s ease; }
  .sq-boss.is-hit .sq-boss-art { animation: sq-hit 0.6s ease; }
  .sq-boss.is-defeated { background: linear-gradient(90deg, rgba(31, 95, 73, 0.35), rgba(31, 95, 73, 0.9) 170px), var(--art-peaks) 94% 30% / 230% auto; }
  .sq-boss.is-defeated .sq-boss-art { animation: none; transform: rotate(84deg) scale(0.86); filter: saturate(0.45); }
  .sq-root[data-mode="portrait-half"] .sq-boss { padding: 4px 10px 4px 6px; gap: 8px; }
  .sq-root[data-mode="portrait-half"] .sq-boss-art { width: 74px; height: 74px; }
  .sq-root[data-mode="portrait-half"] .sq-boss-info { font-size: 0.8em; gap: 3px; }
  .sq-root[data-mode="portrait-half"] .sq-boss-bar { height: 14px; }
  @keyframes sq-bob { 50% { transform: translateY(-4px); } }
  @keyframes sq-hit { 0%, 100% { transform: none; } 20% { transform: translateX(-9px) rotate(-9deg); filter: brightness(1.8); } 50% { transform: translateX(8px) rotate(8deg); } 75% { transform: translateX(-4px); } }

  /* --- Celebrations --- */
  .sq-celebrate {
    position: absolute;
    inset: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border-radius: 22px;
    background: radial-gradient(circle, rgba(245, 183, 0, 0.55), rgba(42, 36, 32, 0.78) 70%);
    cursor: pointer;
    animation: sq-fade 0.3s ease;
  }
  .sq-cel-card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    max-width: min(86%, 760px);
    padding: 22px 36px;
    background: var(--panel, #fff8e6);
    border: 3px solid var(--line);
    border-radius: 24px;
    box-shadow: 0 8px 0 var(--ink);
    animation: sq-pop 0.6s cubic-bezier(.2, 1.6, .4, 1);
  }
  .sq-cel-card h2 { margin: 10px 0 4px; font-size: 1.9em; }
  .sq-cel-card p { margin: 0; font-size: 1.15em; }
  .sq-cel-card small { margin-top: 12px; opacity: 0.6; }
  .sq-cel-heroes { display: flex; justify-content: center; margin-bottom: -26px; }
  .sq-doll-cel { width: 110px; height: 165px; flex: 0 1 auto; animation: sq-hop 0.7s ease-in-out infinite alternate; }
  .sq-doll-cel:nth-child(even) { animation-delay: -0.35s; }
  .sq-cel-chest { width: 210px; z-index: 1; }
  .sq-cel-boss { width: 260px; animation: sq-topple 1.3s 0.5s ease-in forwards; }
  .sq-confetti i { position: absolute; top: -20px; width: 11px; height: 16px; border-radius: 2px; animation: sq-fall 3s linear infinite; }
  @keyframes sq-fade { from { opacity: 0; } }
  @keyframes sq-pop { from { transform: scale(0.4); } }
  @keyframes sq-hop { to { transform: translateY(-16px); } }
  @keyframes sq-topple { 40% { transform: rotate(-14deg); } 100% { transform: rotate(88deg) translateX(14px); filter: saturate(0.45); } }
  @keyframes sq-fall { to { transform: translate(var(--dx), 110vh) rotate(var(--r)); } }

  @media (prefers-reduced-motion: reduce) {
    .sq-sky *, .sq-boss-art, .sq-boss.is-hit .sq-boss-art, .sq-celebrate, .sq-celebrate * { animation: none !important; }
    .sq-confetti, .sq-cloud { display: none; }
  }

  /* --- Panel Cards (Tasks, Leaderboard, Wardrobe, Tray) --- */
  .sq-panel-card {
    background: rgba(var(--sheet), 0.78);
    border: 2px solid var(--line);
    border-radius: 16px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    min-height: 0;
  }
  .sq-tasks-card { flex: 1.25 1 0; }
  .sq-lb-card { flex: 1 1 0; }

  .sq-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    flex: 0 0 auto;
  }
  .sq-panel-title {
    display: flex;
    align-items: center;
    gap: 7px;
    font-weight: 700;
    font-size: 1.02em;
  }
  .sq-swatch {
    width: 14px;
    height: 14px;
    border-radius: 4px;
    background: var(--p-col);
    border: 1.5px solid var(--line);
  }
  .sq-count-badge {
    font-size: 0.82em;
    font-weight: 700;
    background: var(--parchment);
    border: 1.5px solid var(--line);
    border-radius: 999px;
    padding: 2px 8px;
  }

  .sq-prog-bar {
    height: 8px;
    border-radius: 999px;
    background: rgba(42, 36, 32, 0.12);
    border: 1px solid var(--line);
    overflow: hidden;
    flex: 0 0 auto;
  }
  .sq-prog-fill {
    height: 100%;
    transition: width 0.3s ease;
  }

  .sq-task-list, .sq-lb-list {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding-right: 2px;
  }

  .sq-task-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 9px;
    border-radius: 10px;
    border: 1.5px solid rgba(42, 36, 32, 0.45);
    background: var(--panel, #fffdf8);
    font-family: inherit;
    font-size: 0.92em;
    text-align: left;
    cursor: pointer;
    color: var(--ink);
  }
  .sq-task-row:hover { background: var(--panel-hi, #fff6dc); }
  .sq-task-row.is-done {
    background: rgba(45, 138, 104, 0.12);
    border-color: var(--emerald);
  }
  .sq-task-row.is-done .sq-task-text {
    text-decoration: line-through;
    opacity: 0.65;
  }

  .sq-checkbox {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    border: 2px solid var(--line);
    background: var(--panel, #fff);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    flex: 0 0 auto;
  }
  .sq-task-row.is-done .sq-checkbox {
    background: var(--emerald);
    color: #fff;
  }
  .sq-task-text {
    flex: 1 1 auto;
    line-height: 1.2;
  }
  .sq-task-pts {
    font-size: 0.82em;
    font-weight: 700;
    color: #9e6a00;
    white-space: nowrap;
  }
  .sq-task-row.is-done .sq-task-pts {
    color: var(--emerald);
  }

  .sq-bonus-bar {
    display: flex;
    gap: 6px;
    flex: 0 0 auto;
    padding-top: 2px;
  }
  .sq-select {
    flex: 1 1 auto;
    min-width: 0;
    border: 2px solid var(--line);
    border-radius: 10px;
    padding: 5px 8px;
    font-family: inherit;
    font-size: 0.85em;
    background: var(--panel, #fff);
    color: var(--ink);
  }

  .sq-lb-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 8px;
    border-radius: 10px;
    border: 1.5px solid rgba(42, 36, 32, 0.35);
    background: var(--panel, #fffdf8);
    font-family: inherit;
    cursor: pointer;
    text-align: left;
    color: var(--ink);
  }
  .sq-lb-row.is-selected {
    border: 2px solid var(--line);
    background: var(--panel-hi, #fff3cc);
  }
  .sq-lb-rank {
    width: 22px;
    text-align: center;
    font-weight: 700;
  }
  .sq-lb-ava {
    position: relative;
    width: 34px;
    height: 34px;
    flex: 0 0 auto;
    border-radius: 50%;
    border: 2px solid var(--line);
    background: var(--p-col);
  }
  .sq-lb-info {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .sq-lb-name {
    font-weight: 700;
    font-size: 0.95em;
    text-shadow: 0 0 1px rgba(42, 36, 32, 0.45);
  }
  .sq-lb-sub {
    font-size: 0.76em;
    opacity: 0.82;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .sq-lb-pts {
    font-weight: 700;
    font-size: 0.95em;
    background: var(--gold);
    border: 1.5px solid var(--line);
    border-radius: 999px;
    padding: 2px 8px;
    white-space: nowrap;
  }

  /* --- Shared Buttons & Sub-Switches --- */
  .sq-subswitch {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
    flex: 0 0 auto;
  }
  .sq-subbtn {
    flex: 1 1 auto;
    padding: 5px 8px;
    border-radius: 10px;
    border: 2px solid var(--line);
    background: rgba(var(--sheet), 0.72);
    font-family: inherit;
    font-size: 0.84em;
    font-weight: 700;
    color: var(--ink);
    cursor: pointer;
    white-space: nowrap;
  }
  .sq-subbtn.is-active {
    background: var(--gold);
  }

  .sq-btn-primary {
    padding: 6px 12px;
    border-radius: 10px;
    border: 2px solid var(--line);
    background: var(--gold);
    color: var(--ink);
    font-family: inherit;
    font-weight: 700;
    font-size: 0.88em;
    cursor: pointer;
    white-space: nowrap;
    box-shadow: 0 2px 0 var(--line);
  }
  .sq-btn-primary:hover { filter: brightness(1.04); }
  .sq-btn-primary.is-disabled {
    opacity: 0.52;
    box-shadow: none;
  }

  .sq-btn-sm {
    padding: 4px 9px;
    border-radius: 8px;
    border: 1.5px solid var(--line);
    background: var(--panel, #fff);
    color: var(--ink);
    font-family: inherit;
    font-size: 0.8em;
    font-weight: 700;
    cursor: pointer;
  }
  .sq-btn-sm.is-active { background: var(--emerald); color: #fff; }
  .sq-btn-sm.is-buy { background: var(--gold); }
  .sq-btn-sm.is-shop { background: var(--parchment); }
  .sq-btn-sm.is-cant { opacity: 0.55; }

  /* --- Hero & Shop Split Grid --- */
  .sq-split-grid {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(240px, 0.85fr) minmax(0, 1.45fr);
    gap: 10px;
  }
  .sq-root[data-mode="portrait"] .sq-split-grid {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
  }
  .sq-root[data-mode="portrait-half"] .sq-split-grid {
    grid-template-columns: minmax(230px, 0.82fr) minmax(0, 1.38fr);
  }

  .sq-stage-panel {
    background: rgba(var(--sheet), 0.82);
    border: 2px solid var(--line);
    border-radius: 16px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 0;
  }

  .sq-wardrobe-panel {
    background: rgba(var(--sheet), 0.78);
    border: 2px solid var(--line);
    border-radius: 16px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 0;
  }

  /* --- Paper Doll Renderer --- */
  .sq-doll {
    position: relative;
    width: 210px;
    height: 240px;
    flex: 0 0 auto;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .sq-doll-md { width: 175px; height: 200px; }
  .sq-root[data-mode="landscape"] .sq-doll-lg { width: 340px; height: 390px; }
  .sq-root[data-mode="landscape"] .sq-doll-md { width: 280px; height: 330px; }
  .sq-root[data-mode="portrait"] .sq-doll { width: 260px; height: 300px; }
  .sq-root[data-mode="portrait-half"] .sq-doll-lg { width: 165px; height: 190px; }
  .sq-root[data-mode="portrait-half"] .sq-doll-md { width: 136px; height: 158px; }

  .sq-doll-aura {
    position: absolute;
    inset: 14px 18px 8px;
    border-radius: 50%;
    background: radial-gradient(circle, var(--player-color) 0%, rgba(255, 255, 255, 0) 72%);
    opacity: 0.45;
  }
  .sq-doll .sq-fig { height: 79%; }

  /* The hero: pictures stacked in one 320 x 420 frame. Hats and gear may stick out. */
  .sq-fig {
    position: relative;
    aspect-ratio: 320 / 420;
    flex: 0 0 auto;
    pointer-events: none;
  }
  .sq-fig img {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    max-width: none;
    max-height: none;
    height: auto;
  }
  .sq-fig .sq-fig-hand { clip-path: ellipse(6.6% 5.7% at 25.3% 68.6%); }
  .sq-fig .sq-fig-pet { left: 78%; top: auto; bottom: 0; width: 44%; }

  .sq-face { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; }
  .sq-face .sq-fig { position: absolute; width: 200%; left: -50%; top: -2%; }
  .sq-face.has-hat .sq-fig { width: 150%; left: -25%; top: 22%; }

  .sq-body-pick { display: flex; gap: 8px; }
  .sq-body-pick button {
    position: relative;
    width: 46px;
    height: 46px;
    padding: 0;
    border-radius: 50%;
    border: 2.5px solid rgba(42, 36, 32, 0.4);
    background: var(--parchment);
    cursor: pointer;
  }
  .sq-body-pick button.is-active { border-color: var(--ink); background: var(--gold); box-shadow: 0 0 0 2.5px var(--gold); }

  .sq-ico { width: 1.45em; height: 1.45em; object-fit: contain; vertical-align: -0.36em; margin: -0.2em 0; }
  .sq-nav-btn .sq-ico { filter: drop-shadow(0 0 1px #fffaf0) drop-shadow(0 0 1px #fffaf0); }
  .sq-tab .sq-ico { width: 1.7em; height: 1.7em; }
  .sq-brand .sq-ico { width: 1.3em; height: 1.3em; }
  .sq-reward-emblem .sq-ico { width: 72px; height: 72px; }

  .sq-hero-stats {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .sq-hero-name {
    font-size: 1.15em;
    font-weight: 700;
    text-align: center;
    text-shadow: 0 0 1px rgba(42, 36, 32, 0.5);
  }
  .sq-xp-row, .sq-streak-line {
    display: flex;
    justify-content: space-between;
    font-size: 0.84em;
    font-weight: 600;
  }
  .sq-badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    justify-content: center;
  }
  .sq-badge-chip {
    background: var(--parchment);
    border: 1.5px solid var(--line);
    border-radius: 999px;
    padding: 2px 8px;
    font-size: 0.78em;
    font-weight: 700;
  }

  /* --- Item Grids (Wardrobe & Shop) --- */
  .sq-item-grid {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
    gap: 8px;
    align-content: start;
    padding: 2px;
  }

  .sq-item-card {
    position: relative;
    background: var(--panel, #fffdf8);
    border: 2px solid rgba(42, 36, 32, 0.45);
    border-radius: 14px;
    padding: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    text-align: center;
  }
  .sq-item-card.is-previewing,
  .sq-item-card.is-equipped {
    border-color: var(--ink);
    background: var(--panel-hi, #fff6dc);
    box-shadow: 0 2px 0 var(--line);
  }
  .sq-item-card.is-locked { opacity: 0.88; }

  .sq-item-thumb {
    width: 108px;
    height: 108px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .sq-root[data-mode="portrait-half"] .sq-item-thumb {
    width: 60px;
    height: 60px;
  }
  .sq-item-thumb .sq-fig { height: 100%; }
  .sq-item-thumb > img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .sq-item-name {
    font-size: 0.84em;
    font-weight: 700;
    line-height: 1.15;
  }
  .sq-owned-pill {
    font-size: 0.76em;
    font-weight: 700;
    color: var(--emerald);
  }

  /* --- Shop Try-on & Rewards --- */
  .sq-tryon-box {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .sq-tryon-label {
    font-size: 0.78em;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #6b5a47;
  }
  .sq-decor-preview {
    width: 160px;
    height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--parchment);
    border: 2px solid var(--line);
    border-radius: 14px;
    padding: 10px;
  }
  .sq-decor-preview img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .sq-tryon-info {
    width: 100%;
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .sq-tryon-title { font-size: 1.08em; font-weight: 700; }
  .sq-tryon-desc { font-size: 0.83em; opacity: 0.82; line-height: 1.25; }
  .sq-tryon-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 4px;
  }
  .sq-shop-bal {
    font-weight: 700;
    background: var(--parchment);
    border: 1.5px solid var(--line);
    border-radius: 999px;
    padding: 3px 10px;
  }

  .sq-cottage-banner {
    background: var(--panel-hi, #fff4d6);
    border: 1.5px solid var(--line);
    border-radius: 10px;
    padding: 5px 9px;
    font-size: 0.82em;
    flex: 0 0 auto;
  }

  .sq-rewards-list {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .sq-reward-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    background: var(--panel, #fffdf8);
    border: 2px solid rgba(42, 36, 32, 0.45);
    border-radius: 12px;
    padding: 8px 12px;
  }
  .sq-reward-name { font-weight: 700; font-size: 0.96em; }
  .sq-reward-cost { font-size: 0.82em; color: #9e6a00; font-weight: 700; }
  .sq-reward-hero { text-align: center; padding: 10px; }
  .sq-reward-emblem { font-size: 2.6em; }

  /* --- Cottage Tab --- */
  .sq-cottage-locked-wrap {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .sq-cottage-unlocked-grid {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(250px, 0.85fr);
    gap: 10px;
  }
  .sq-root[data-mode="portrait"] .sq-cottage-unlocked-grid {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
  }

  .sq-cottage-stage-col {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 0;
  }

  .sq-cottage-stage {
    position: relative;
    width: 100%;
    max-height: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 16px;
    border: 2.5px solid var(--line);
    overflow: hidden;
    background: var(--parchment-deep);
    touch-action: none;
    user-select: none;
  }

  .sq-cottage-bg {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    pointer-events: none;
  }

  .sq-evening-glow {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 35%, rgba(255, 200, 90, 0.22), rgba(45, 25, 65, 0.34));
    pointer-events: none;
    z-index: 6;
  }

  .sq-locked-overlay {
    position: absolute;
    inset: 0;
    background: rgba(42, 36, 32, 0.42);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 14px;
  }
  .sq-locked-card {
    background: rgba(var(--card), 0.96);
    border: 2.5px solid var(--line);
    border-radius: 18px;
    padding: 14px 18px;
    max-width: 480px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
  }
  .sq-locked-title { font-size: 1.2em; font-weight: 700; }
  .sq-locked-card p { margin: 0; font-size: 0.92em; }

  .sq-streak-meter {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .sq-streak-stone {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 2px solid var(--line);
    background: var(--panel, #fff);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 0.85em;
  }
  .sq-streak-stone.is-lit { background: var(--gold); }
  .sq-streak-progress-text { font-size: 0.88em; }
  .sq-tier-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    justify-content: center;
    font-size: 0.76em;
    font-weight: 700;
  }
  .sq-tier-pills span {
    background: var(--parchment);
    border: 1px solid var(--line);
    border-radius: 999px;
    padding: 2px 8px;
  }

  .sq-room-item {
    position: absolute;
    transform: translate(-50%, -50%);
    cursor: grab;
    touch-action: none;
    transition: transform 0.1s ease;
  }
  .sq-room-item:hover { filter: drop-shadow(0 0 4px rgba(245, 183, 0, 0.85)); }
  .sq-room-item.is-dragging {
    cursor: grabbing;
    transform: translate(-50%, -50%) scale(1.08);
    filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.35));
    z-index: 20 !important;
  }
  .sq-room-item img {
    display: block;
    width: 100%;
    height: auto;
    pointer-events: none;
  }

  .sq-room-hero {
    position: absolute;
    transform: translate(-50%, -50%);
    width: 13%;
    aspect-ratio: 320 / 420;
    pointer-events: none;
  }
  .sq-room-hint {
    position: absolute;
    left: 10px;
    bottom: 8px;
    background: rgba(var(--card), 0.9);
    border: 1.5px solid var(--line);
    border-radius: 999px;
    padding: 2px 10px;
    font-size: 0.76em;
    font-weight: 700;
    z-index: 8;
    pointer-events: none;
  }

  .sq-cottage-tray-col {
    background: rgba(var(--sheet), 0.8);
    border: 2px solid var(--line);
    border-radius: 16px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 0;
  }
  .sq-tray-actions {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }
  .sq-tray-grid {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 6px;
    align-content: start;
  }
  .sq-tray-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    padding: 6px;
    border-radius: 10px;
    border: 1.5px solid rgba(42, 36, 32, 0.45);
    background: var(--panel, #fffdf8);
    font-family: inherit;
    font-size: 0.78em;
    font-weight: 700;
    cursor: pointer;
    color: var(--ink);
  }
  .sq-tray-item.is-placed {
    border-color: var(--emerald);
    background: rgba(45, 138, 104, 0.14);
  }
  .sq-tray-item img {
    width: 52px;
    height: 52px;
    object-fit: contain;
  }
  .sq-tray-item em {
    font-style: normal;
    font-size: 0.85em;
    opacity: 0.75;
  }

  .sq-empty-note {
    font-size: 0.86em;
    opacity: 0.8;
    padding: 8px;
    text-align: center;
  }

  /* --- Toast --- */
  .sq-toast-slot {
    position: absolute;
    bottom: 14px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 30;
    pointer-events: none;
  }
  .sq-toast {
    padding: 7px 16px;
    border-radius: 999px;
    border: 2px solid var(--line);
    font-weight: 700;
    font-size: 0.92em;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.24);
    white-space: nowrap;
  }
  .sq-toast-gold { background: var(--gold); color: var(--ink); }
  .sq-toast-emerald { background: var(--emerald); color: #fff; }
  .sq-toast-warn { background: var(--crimson); color: #fff; }
  .sq-toast-muted { background: var(--parchment); color: var(--ink); }

  /* --- Epic style --- */
  .sq-root.is-epic {
    --ink: #ece2c8;
    --line: #75623c;
    --sheet: 34, 31, 42;
    --card: 24, 21, 30;
    --panel: #221f2a;
    --panel-hi: #3a3040;
    --parchment: #2c2733;
    --parchment-deep: #17141d;
    --gold: #c99a3c;
    --emerald: #6fb58a;
    color: var(--ink);
    background: radial-gradient(ellipse at 30% 0%, #37304a 0%, #1b1823 48%, #0e0c13 100%);
  }
  .is-epic .sq-brand-title, .is-epic .sq-tab, .is-epic .sq-panel-title, .is-epic .sq-hero-name,
  .is-epic .sq-subbtn, .is-epic .sq-boss-name, .is-epic .sq-tryon-title, .is-epic .sq-item-name,
  .sq-title-thumb { font-family: "Quest Cinzel", "Trajan Pro", Georgia, serif; }
  .is-epic .sq-ico { filter: grayscale(1) sepia(1) saturate(2.1) brightness(1.12); }
  .is-epic .sq-map-bg { filter: saturate(0.62) contrast(1.22) brightness(0.62); }
  .is-epic .sq-boss-art { filter: saturate(0.7) contrast(1.15) brightness(0.8); }
  .is-epic .sq-tab.is-active, .is-epic .sq-subbtn.is-active, .is-epic .sq-btn-primary, .is-epic .sq-btn-sm.is-buy,
  .is-epic .sq-balance-pill, .is-epic .sq-lb-pts, .is-epic .sq-map-token.is-selected .sq-token-tag,
  .is-epic .sq-pill.is-active, .is-epic .sq-sum-badge, .is-epic .sq-streak-stone.is-lit { color: #17120a; }
  .is-epic .sq-pill.is-active .sq-pill-prog { background: rgba(255, 255, 255, 0.45); color: #17120a; }
  .sq-cel-card.is-epic { background: radial-gradient(ellipse at 50% 0%, #3a3150, #14111b 75%); color: #ece2c8; border-color: #c99a3c; }
  .sq-cel-card.is-epic h2 { font-family: "Quest Cinzel", Georgia, serif; color: #f0cf86; }
  .sq-cel-card.is-epic .sq-cel-chest { display: none; }
  .is-epic .sq-tryon-label, .is-epic .sq-tryon-desc, .is-epic .sq-empty-note { color: #b8aa8a; }
  .is-epic .sq-sign, .is-epic .sq-sign * { color: #2a2420; }
  .is-epic select { color: var(--ink); }

  .sq-picks { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 14px; }
  .sq-style-pick { display: flex; border: 2px solid var(--line); border-radius: 999px; overflow: hidden; }
  .sq-style-pick button { border: 0; padding: 7px 16px; font: inherit; font-size: 0.9em; font-weight: 700; color: var(--ink); background: rgba(var(--sheet), 0.7); cursor: pointer; }
  .sq-style-pick button.is-active { background: var(--gold); color: #17120a; }
  .sq-face .sq-face-art { position: absolute; max-width: none; height: auto; width: 400%; left: -147%; top: -56%; }

  /* The epic hero. Children are placed in % of a 900 x 880 scene. */
  .sq-efig { position: relative; z-index: 2; height: 100%; aspect-ratio: 900 / 880; flex: 0 0 auto; }
  .sq-efig img { position: absolute; max-width: none; }
  .sq-efig-hero { left: 15.56%; top: 0; width: 68.89%; height: 100%; }
  .sq-efig-fist { clip-path: ellipse(5.8% 4.3% at var(--hx) var(--hy)); }
  .sq-efig-pet { transform: translateX(-50%); width: auto; }
  .sq-efig-arm { width: auto; }
  .sq-efig-ground { position: absolute; left: 14%; right: 10%; bottom: -1%; height: 11%; background: radial-gradient(ellipse, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0) 68%); }
  .is-epic-doll .sq-doll-aura { display: none; }
  .is-epic .sq-stage-panel { background: radial-gradient(ellipse 62% 56% at 50% 40%, rgba(14, 12, 19, 0) 0%, rgba(14, 12, 19, 0.5) 62%, rgba(14, 12, 19, 0.92) 100%), linear-gradient(180deg, rgba(14, 12, 19, 0.2) 55%, rgba(14, 12, 19, 0.9) 74%), var(--art-mist) center / cover; }
  .is-epic .sq-item-thumb { background: radial-gradient(ellipse 60% 55% at 50% 48%, rgba(190, 165, 130, 0.42), rgba(190, 165, 130, 0) 100%); }
  .sq-root .sq-doll-lg.is-epic-doll, .sq-root .sq-doll-md.is-epic-doll { width: auto; max-width: 100%; }
  .sq-root[data-mode="landscape"] .sq-doll-lg.is-epic-doll { height: 520px; }
  .sq-root[data-mode="landscape"] .sq-doll-md.is-epic-doll { height: 450px; }
  .sq-root[data-mode="portrait"] .sq-doll.is-epic-doll { height: 420px; }
  .sq-root[data-mode="portrait-half"] .sq-doll-lg.is-epic-doll { height: 330px; }
  .sq-root[data-mode="portrait-half"] .sq-doll-md.is-epic-doll { height: 270px; }
  .sq-doll-cel.is-epic-doll { width: 250px; height: 250px; animation: none; }
  .sq-title-thumb { font-size: 1.02em; line-height: 1.25; color: #f0cf86; text-align: center; }
  .sq-root.is-epic .sq-item-thumb { width: 118px; height: 150px; }
  .sq-root.is-epic .sq-item-thumb:has(.sq-title-thumb), .sq-root.is-epic .sq-tab-decor .sq-item-thumb { height: 84px; }
  .sq-item-thumb > img { object-fit: contain; }
`;

customElements.define("skylight-quest-card", SkylightQuestCard);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "skylight-quest-card",
  name: "Skylight Family Quest Card",
  description: "Illustrated folk-art Family Quest board, daily task progress, hero studio, shop, and streak-unlocked cottage decorator.",
});
